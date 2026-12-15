# Workflow

- **Après chaque changement front (bloc, SCSS, JS), vérifier dans le navigateur** avant de dire que c'est fait : attendre le rebuild du watch, puis ouvrir la page concernée (`https://studiogram.localhost/...`) et confirmer DOM / anim / console via les outils Chrome. Ne pas conclure sur la seule compilation.
- Le watch (`npm run dev`) tourne dans le terminal de l'utilisateur et rebuild sur save. **Ne jamais lancer `npm run build` / `npm run dev` soi-même.**
- Ajout d'une **nouvelle entrée** (nouveau `blocks/<slug>/scripts.js`) ou changement de `vite.config.js` → nécessite un **redémarrage du watch** (les entrées sont glob-ées au démarrage de Vite). Le signaler à l'utilisateur, ne pas le faire.
- Un bloc ne peut pas être vérifié live tant qu'il n'est pas **placé dans Gutenberg** avec son contenu — c'est le job de l'utilisateur.
- Captures de debug → dossier scratchpad, **jamais** la racine du projet ; les supprimer (et `.playwright-mcp`) une fois fini.
- **Aucun commentaire** dans le code généré (PHP, JS, SCSS, Twig) sauf demande explicite. Code auto-explicatif.
