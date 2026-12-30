import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { createAuthClient } from "better-auth/react";
import "./style.css";
import Profile from "./Profile";
import Home from "./Home";
import Prompts from "./Prompts";
const auth = createAuthClient();
const field = "w-full rounded-lg bg-neutral-900 border border-neutral-700 p-3";
const gold = "w-full rounded-lg bg-gold text-black font-semibold p-3 disabled:opacity-50";

function Login({ start, back }: { start: boolean; back: () => void }) {
  const [f, set] = useState({ name: "", email: "", password: "" }), [signup, setSignup] = useState(start), [err, setErr] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = signup ? await auth.signUp.email(f) : await auth.signIn.email(f);
    setErr(r.error?.message ?? "");
  };
  const input = (k: keyof typeof f, label: string, type = "text") =>
    <input className={field} type={type} placeholder={label} aria-label={label} required value={f[k]} onChange={e => set({ ...f, [k]: e.target.value })} />;
  return <form onSubmit={submit} className="space-y-3">
    {signup && input("name", "Nom")}{input("email", "Adresse email", "email")}{input("password", "Mot de passe (8 caractères min.)", "password")}
    <button className={gold}>{signup ? "Créer mon compte" : "Se connecter"}</button>
    <button type="button" className={field} onClick={() => auth.signIn.social({ provider: "google" })}>Continuer avec Google</button>
    <button type="button" className="underline" onClick={() => setSignup(!signup)}>{signup ? "J’ai déjà un compte" : "Créer un compte"}</button>
    <p role="alert" className="text-red-400">{err}</p>
    <button type="button" className="underline" onClick={back}>Retour à l’accueil</button>
  </form>;
}
function Studio() {
  const [prompt, setPrompt] = useState(""), [busy, setBusy] = useState(false), [msg, setMsg] = useState(""), [items, setItems] = useState<any[]>([]);
  const load = () => fetch("/api/gallery").then(r => r.ok ? r.json() : Promise.reject()).then(setItems).catch(() => setMsg("Galerie inaccessible. Vérifiez la connexion."));
  useEffect(() => { load(); }, []);
  const generate = async () => {
    setBusy(true); setMsg("");
    try {
      const r = await fetch("/api/generate/image", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt }) });
      if (!r.ok) setMsg(((await r.json()) as any).error); else await load();
    } catch { setMsg("Connexion interrompue. Réessayez."); }
    setBusy(false);
  };
  return <div className="space-y-3">
    <textarea className={field} rows={4} aria-label="Prompt" placeholder="Décrivez votre image" value={prompt} onChange={e => setPrompt(e.target.value)} />
    <button className={gold} disabled={busy || !prompt.trim()} onClick={generate}>{busy ? "Génération en cours…" : "Générer"}</button>
    <p role="alert">{msg}</p>
    <h2 className="text-xl text-gold">Galerie</h2>
    {!items.length && <p>Aucune création pour le moment.</p>}
    {items.map(i => <figure key={i.id} className="space-y-2">
      <img className="rounded-lg w-full" src={`/api/gallery/${i.id}`} alt={i.prompt} />
      <figcaption>{i.prompt}<br /><small>{i.model}, {new Date(i.createdAt * 1000).toLocaleDateString("fr")}</small></figcaption>
      <div className="flex gap-4 underline">
        <a href={`/api/gallery/${i.id}`} download="jiresse">Télécharger</a>
        <button onClick={() => navigator.clipboard.writeText(i.prompt)}>Copier le prompt</button>
        <button onClick={async () => { if (confirm("Supprimer cette image ?")) { await fetch(`/api/gallery/${i.id}`, { method: "DELETE" }); load(); } }}>Supprimer</button>
      </div>
    </figure>)}
    <button className={field} onClick={async () => { await auth.signOut(); location.reload(); }}>Se déconnecter</button>
  </div>;
}
function App() {
  const { data, isPending } = auth.useSession();
  const [tab, setTab] = useState("studio");
  const [form, setForm] = useState<boolean | null>(null);
  return <main className="mx-auto max-w-md p-5 space-y-6">
    <header className="border-b border-gold pb-4"><h1 className="font-serif text-3xl text-gold">JIRESSE AI STUDIO</h1><p>CREATE WITHOUT LIMITS</p></header>
    {isPending ? <p>Chargement…</p> : data ? <><p>Bienvenue, {data.user.name}</p><nav className="flex gap-6">{[["studio", "Studio"], ["prompts", "Prompts"], ["profile", "Profil"]].map(([k, l]) => <button key={k} className={tab === k ? "text-gold underline" : ""} onClick={() => setTab(k)}>{l}</button>)}</nav>{tab === "studio" ? <Studio /> : tab === "prompts" ? <Prompts /> : <Profile auth={auth} user={data.user} />}</> : form === null ? <Home go={setForm} /> : <Login start={form} back={() => setForm(null)} />}
  </main>;
}
createRoot(document.getElementById("root")!).render(<App />);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js");
