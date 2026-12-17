# Blocs ACF (pattern studiogram)

Stack : **Timber v2 (Twig)** + classes service PSR-4 câblées dans `functions.php`. Build **Vite 6** + Tailwind v4 CLI. Pas de Gulp, pas de `BlockRegistrar` PHP — rendu Twig.

Enregistrement **par convention, sans manifeste** : déposer un dossier `blocks/<slug>/` contenant un `block.json` suffit. `register_acf_blocks()` scanne `blocks/*/` et enregistre (`includes/classes/Gutemberg.php`), `limit_block_type()` allowliste `studiogram/<dir>`. Vite glob `blocks/*/scripts.js` comme entrées au démarrage.

Squelette d'un bloc `blocks/<slug>/` :

- `block.json` — `name: "studiogram/<slug>"` (= `data-block-type` runtime), `category` (`studiogram` ou `headers`), `acf.mode: "preview"`, `script`/`style` → `file:../../dist/blocks/<slug>/scripts.min.js|styles.min.css`, `supports.color` tout à `false`. Modèle : `blocks/before-after/block.json`.
- `block.php` — passthrough Timber générique (`$context['block']`/`$context['fields']` puis `Timber::render`). **Optionnel** : `render_block` rend le twig directement si absent. N'en ajouter un que si le bloc prépare du contexte (catégories, schema…).
- `block.twig` — markup. Garder `{{ block_id }}` / `data-block-type="<slug>"` / `{{ block_classes(fields) }}` et `{% include 'views/partials/block/borders.twig' %}` (câble le groupe Block générique + la grille).
- `scripts.js` (optionnel) — doit au minimum `import "./styles.scss"` (c'est ce qui fait entrer le CSS dans le build).
- `styles.scss` (optionnel) — voir [scss.md](scss.md).
- `preview.jpg` — image d'aperçu éditeur (job de l'utilisateur).
- groupe ACF `acf-json/group_*.json` — voir [acf.md](acf.md).

Build → `dist/blocks/<slug>/{scripts.min.js,styles.min.css}`, enqueue via `block.json` **uniquement si le bloc est présent**, front **et** éditeur.

Un nouveau `scripts.js` déclenche un redémarrage auto de Vite (`scripts/dev-vite.mjs`) — voir [workflow.md](workflow.md).

Scaffolding automatisé : skill `/new-block` (`.claude/skills/new-block/SKILL.md`).
