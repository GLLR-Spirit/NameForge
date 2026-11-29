# NameForge — durcissement de sécurité

Date : 29 novembre 2026
Base : main au commit 1d69315520fc3772619bbb00e37b709c77e6348b.
Portée : scripts locaux, configuration Vite, workflows GitHub Actions et exclusions Git.

## Changements
- Vite et les scripts dev/preview écoutent sur 127.0.0.1.
- Suppression de allowedHosts: true et activation de strictPort.
- Désactivation explicite des source maps de production; minification esbuild conservée.
- Remplacement de npm install par npm ci dans les workflows concernés.
- Alignement Node.js sur 22.19.0 dans les workflows concernés.
- Exclusion des configurations locales, clés/certificats, journaux et sorties de tests/build.
- Le workflow de validation Cloudflare Pages est conservé; aucun workflow historique de déploiement GitHub Pages n'est réintroduit.

## Limites
.gitignore ne retire pas les secrets déjà suivis par Git ni de l'historique. Tout secret exposé doit être révoqué/renouvelé et l'historique audité séparément.
La minification et l'absence de source maps ne rendent pas le JavaScript livré au navigateur confidentiel.
Cette modification n'est pas un audit exhaustif des dépendances, du code applicatif, de l'historique Git ni des paramètres GitHub/Cloudflare.
Les contrôles CI doivent réussir sur cette branche avant toute fusion. Aucun résultat de test n'est présumé.
