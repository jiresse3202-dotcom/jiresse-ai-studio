const sections = [
  ["Bibliothèque de prompts", "Disponible", "Enregistrez vos meilleures idées, classez-les par catégorie, retrouvez-les et copiez-les en un geste."],
  ["Génération d’images", "Pas encore active", "Décrivez une scène pour en faire une image, puis gardez-la dans votre galerie privée."],
  ["Génération de vidéos", "En préparation", "Transformer un texte ou une image en vidéo. Cette fonction n’est pas encore construite."],
];
const gold = "w-full rounded-lg bg-gold text-black font-semibold p-3";

export default function Home({ go }: { go: (signup: boolean) => void }) {
  return <div className="space-y-8">
    <section className="space-y-4 text-center">
      <img src="/logo.svg" alt="Logo JIRESSE AI STUDIO" className="mx-auto w-40 rounded-full border border-gold" />
      <h2 className="font-serif text-4xl leading-tight">Vos idées, prêtes à devenir des créations</h2>
      <p className="text-neutral-300">Un studio en français pour préparer vos prompts et conserver vos créations, depuis votre téléphone.</p>
      <button className={gold} onClick={() => go(true)}>Commencer</button>
      <button className="w-full rounded-lg border border-gold text-gold p-3" onClick={() => go(false)}>Se connecter</button>
    </section>
    {sections.map(([title, status, text]) => <section key={title} className="border-t border-neutral-800 pt-4 space-y-1">
      <h3 className="font-serif text-2xl text-gold">{title}</h3>
      <p className="text-sm text-neutral-400">{status}</p>
      <p>{text}</p>
    </section>)}
    <section className="border-t border-neutral-800 pt-4 space-y-1">
      <h3 className="font-serif text-2xl text-gold">Ce que vous pouvez faire</h3>
      <ul className="list-disc pl-5"><li>Aucun paiement n’est demandé.</li><li>Vos prompts sont visibles par vous seul dans l’application.</li><li>Le site s’installe sur l’écran d’accueil Android.</li></ul>
    </section>
    <footer className="border-t border-gold pt-4 text-center text-sm text-neutral-400">© 2026 JIRESSE AI STUDIO, version 1.0</footer>
  </div>;
}
