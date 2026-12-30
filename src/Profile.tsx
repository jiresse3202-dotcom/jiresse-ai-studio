import { useState } from "react";
const field = "w-full rounded-lg bg-neutral-900 border border-neutral-700 p-3";

export default function Profile({ auth, user }: { auth: any; user: any }) {
  const [name, setName] = useState(user.name), [password, setPassword] = useState(""), [msg, setMsg] = useState("");
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await auth.updateUser({ name: name.trim() });
    setMsg(r.error ? "Le nom n’a pas été enregistré." : "Nom enregistré.");
  };
  const remove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirm("Supprimer définitivement votre compte et tous vos prompts ?")) return;
    const r = await auth.deleteUser({ password });
    if (r.error) setMsg("Suppression refusée. Vérifiez votre mot de passe.");
    else location.reload();
  };
  return <div className="space-y-6">
    <dl className="space-y-1">
      <dt className="text-gold">Adresse email</dt><dd>{user.email}</dd>
      <dt className="text-gold">Inscription</dt><dd>{new Date(user.createdAt).toLocaleDateString("fr")}</dd>
    </dl>
    <form onSubmit={save} className="space-y-3">
      <input className={field} required maxLength={60} aria-label="Nom" value={name} onChange={e => setName(e.target.value)} />
      <button className="w-full rounded-lg bg-gold text-black font-semibold p-3">Enregistrer le nom</button>
    </form>
    <p role="alert">{msg}</p>
    <button className={field} onClick={async () => { await auth.signOut(); location.reload(); }}>Se déconnecter</button>
    <form onSubmit={remove} className="space-y-3 border-t border-red-900 pt-4">
      <h2 className="text-red-400">Supprimer mon compte</h2>
      <input className={field} type="password" required aria-label="Mot de passe" placeholder="Votre mot de passe" value={password} onChange={e => setPassword(e.target.value)} />
      <button className="w-full rounded-lg border border-red-500 text-red-400 p-3">Supprimer définitivement</button>
    </form>
  </div>;
}
