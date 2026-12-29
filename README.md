# JIRESSE AI STUDIO 1.0 (socle)
## Installation et déploiement
1. `npm install` puis `npx wrangler login`
2. Base D1 « jiresse » déjà créée (ID dans wrangler.toml)
3. `npx wrangler r2 bucket create jiresse-files` (Cloudflare demande un moyen de paiement pour activer R2)
4. Tables déjà créées (`npm run db` seulement après un changement du SQL)
5. Pour chaque variable de .dev.vars.example : `npx wrangler secret put NOM`
6. Régler APP_URL dans wrangler.toml, puis `npm run deploy`

## Connexion Google
Google Cloud Console > Identifiants > ID client OAuth (application Web).
URI de redirection : APP_URL + `/api/auth/callback/google`

## Gemini
Clé sur Google AI Studio. La génération d’images est payante : ALLOW_PAID reste "false" tant que vous n’avez pas décidé d’activer la facturation.

## GitHub
`git init && git add . && git commit -m "v1" && git branch -M main && git remote add origin URL && git push -u origin main`

## Android
Ouvrir le site dans Chrome > menu > Installer l’application.

## Depuis un téléphone
Utiliser GitHub Codespaces dans le navigateur pour lancer les commandes ci-dessus.

## Pas encore fait
Vidéo Veo, bibliothèque de prompts (tables prêtes), profil, administration, page d’accueil complète, vérification email et mot de passe oublié (service d’envoi requis), image de référence, tests.
