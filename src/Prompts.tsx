import { useEffect, useState } from "react";
const cats = ["Photographie","Cinéma","Publicité","Réseaux sociaux","Portrait","Paysage","Animation","Vidéo","Art numérique","Marketing"];
const field = "w-full rounded-lg bg-neutral-900 border border-neutral-700 p-3";
const empty = { id: "", title: "", body: "", category: cats[0] };

export default function Prompts() {
  const [items, setItems] = useState<any[]>([]), [f, setF] = useState(empty), [q, setQ] = useState(""), [cat, setCat] = useState(""), [fav, setFav] = useState(false), [msg, setMsg] = useState("");
  const load = () => fetch("/api/prompts").then(r => r.ok ? r.json() : Promise.reject()).then(setItems).catch(() => setMsg("Bibliothèque inaccessible."));
  useEffect(() => { load(); }, []);
  const send = async (url: string, method: string, body?: unknown) => {
    try {
      const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
      if (!r.ok) { setMsg(((await r.json()) as any).error); return false; }
      setMsg(""); await load(); return true;
    } catch { setMsg("Connexion interrompue."); return false; }
  };
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await send(f.id ? `/api/prompts/${f.id}` : "/api/prompts", f.id ? "PUT" : "POST", f)) setF(empty);
  };
  const shown = items.filter(p => (!cat || p.category === cat) && (!fav || p.favorite) && (p.title + " " + p.body).toLowerCase().includes(q.toLowerCase()));
  return <div className="space-y-3">
    <form onSubmit={save} className="space-y-3">
      <h2 className="text-xl text-gold">{f.id ? "Modifier le prompt" : "Nouveau prompt"}</h2>
      <input className={field} required maxLength={100} placeholder="Titre" aria-label="Titre" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} />
      <textarea className={field} required maxLength={2000} rows={3} placeholder="Texte du prompt" aria-label="Texte du prompt" value={f.body} onChange={e => setF({ ...f, body: e.target.value })} />
      <select className={field} aria-label="Catégorie" value={f.category} onChange={e => setF({ ...f, category: e.target.value })}>{cats.map(c => <option key={c}>{c}</option>)}</select>
      <button className="w-full rounded-lg bg-gold text-black font-semibold p-3">Enregistrer</button>
      {f.id && <button type="button" className="underline" onClick={() => setF(empty)}>Annuler</button>}
    </form>
    <p role="alert">{msg}</p>
    <input className={field} placeholder="Rechercher" aria-label="Rechercher" value={q} onChange={e => setQ(e.target.value)} />
    <select className={field} aria-label="Filtrer par catégorie" value={cat} onChange={e => setCat(e.target.value)}><option value="">Toutes les catégories</option>{cats.map(c => <option key={c}>{c}</option>)}</select>
    <label className="flex gap-2"><input type="checkbox" checked={fav} onChange={e => setFav(e.target.checked)} />Favoris seulement</label>
    {!shown.length && <p>Aucun prompt à afficher.</p>}
    {shown.map(p => <article key={p.id} className="rounded-lg border border-neutral-700 p-3 space-y-2">
      <h3 className="text-gold">{p.favorite ? "★ " : ""}{p.title}</h3>
      <small>{p.category}</small><p className="whitespace-pre-wrap">{p.body}</p>
      <div className="flex flex-wrap gap-4 underline">
        <button onClick={() => navigator.clipboard.writeText(p.body).then(() => setMsg("Prompt copié."))}>Copier</button>
        <button onClick={() => send(`/api/prompts/${p.id}/favorite`, p.favorite ? "DELETE" : "PUT")}>{p.favorite ? "Retirer des favoris" : "Favori"}</button>
        <button onClick={() => { setF(p); window.scrollTo(0, 0); }}>Modifier</button>
        <button onClick={() => { if (confirm("Supprimer ce prompt ?")) send(`/api/prompts/${p.id}`, "DELETE"); }}>Supprimer</button>
      </div>
    </article>)}
  </div>;
}
