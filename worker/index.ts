import { betterAuth } from "better-auth";
const auth = (env: any) => betterAuth({
  database: env.DB, baseURL: env.APP_URL, secret: env.BETTER_AUTH_SECRET,
  emailAndPassword: { enabled: true },
  socialProviders: env.GOOGLE_CLIENT_ID ? { google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET } } : {},
});
const json = (d: unknown, status = 200) => Response.json(d, { status });

export default { async fetch(req: Request, env: any) {
  const url = new URL(req.url), p = url.pathname;
  if (p === "/api/health") return json({ ok: true });
  if (p.startsWith("/api/auth/")) return auth(env).handler(req);
  const s = await auth(env).api.getSession({ headers: req.headers });
  if (!s) return json({ error: "Connectez-vous." }, 401);
  const uid = s.user.id;
  if (req.method !== "GET" && req.headers.get("Origin") !== url.origin) return json({ error: "Origine refusée." }, 403);

  if (p === "/api/generate/image" && req.method === "POST") {
    if (env.ALLOW_PAID !== "true" || !env.GOOGLE_GEMINI_API_KEY)
      return json({ error: "Génération d’images temporairement indisponible." }, 503);
    const body: any = await req.json().catch(() => null);
    const prompt = String(body?.prompt ?? "").trim();
    if (!prompt || prompt.length > 2000) return json({ error: "Prompt requis (2000 caractères maximum)." }, 400);
    const id = crypto.randomUUID();
    // Réservation atomique : empêche de dépasser le quota avec des requêtes simultanées
    const r = await env.DB.prepare("INSERT INTO generation(id,userId,type,prompt,model,status) SELECT ?1,?2,'image',?3,?4,'pending' WHERE (SELECT COUNT(*) FROM generation WHERE userId=?2 AND createdAt>unixepoch()-86400)<?5")
      .bind(id, uid, prompt, env.IMAGE_MODEL, Number(env.DAILY_LIMIT)).run();
    if (!r.meta.changes) return json({ error: "Limite quotidienne atteinte." }, 429);
    const fail = async (status: number, message: string) => {
      await env.DB.batch([
        env.DB.prepare("UPDATE generation SET status='failed' WHERE id=?").bind(id),
        env.DB.prepare("INSERT INTO api_logs(userId,route,status,message) VALUES(?,?,?,?)").bind(uid, p, status, message)]);
      return json({ error: status === 429 ? "Quota Google atteint." : "Gemini n’a pas produit d’image." }, 502);
    };
    const g = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${env.IMAGE_MODEL}:generateContent`, {
      method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env.GOOGLE_GEMINI_API_KEY },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }) });
    if (!g.ok) return fail(g.status, (await g.text()).slice(0, 500));
    const d: any = await g.json();
    const img = d.candidates?.[0]?.content?.parts?.find((x: any) => x.inlineData)?.inlineData;
    if (!img) return fail(200, "Réponse sans image");
    const key = `images/${crypto.randomUUID()}`;
    await env.FILES.put(key, Uint8Array.from(atob(img.data), c => c.charCodeAt(0)), { httpMetadata: { contentType: img.mimeType } });
    await env.DB.prepare("UPDATE generation SET status='done',fileKey=? WHERE id=?").bind(key, id).run();
    return json({ id });
  }
  if (p === "/api/gallery") return json((await env.DB.prepare("SELECT id,prompt,model,createdAt FROM generation WHERE userId=? AND status='done' ORDER BY createdAt DESC LIMIT 50").bind(uid).all()).results);
  const m = p.match(/^\/api\/gallery\/([\w-]+)$/);
  if (m) {
    const row = await env.DB.prepare("SELECT fileKey FROM generation WHERE id=? AND userId=? AND status='done'").bind(m[1], uid).first();
    if (!row) return json({ error: "Introuvable." }, 404);
    if (req.method === "DELETE") {
      await env.FILES.delete(row.fileKey);
      // La ligne reste (sans contenu) pour que la suppression ne rende pas de quota
      await env.DB.prepare("UPDATE generation SET status='deleted',fileKey=NULL,prompt='' WHERE id=?").bind(m[1]).run();
      return json({ ok: true });
    }
    const f = await env.FILES.get(row.fileKey);
    return f ? new Response(f.body, { headers: { "Content-Type": f.httpMetadata.contentType, "Cache-Control": "private, no-store" } }) : json({ error: "Introuvable." }, 404);
  }
  return json({ error: "Route inconnue." }, 404);
} };
