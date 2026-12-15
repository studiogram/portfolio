---
name: new-block
description: Scaffolder un nouveau bloc ACF/Gutenberg dans le thème studiogram, éventuellement depuis un node Figma. À utiliser quand l'utilisateur dit "nouveau bloc", "créer un bloc", "scaffolder un bloc", "Figma vers bloc", "new block", ou "/new-block <slug>".
---

# Scaffolder un bloc ACF studiogram

Transforme le rituel répétitif d'ajout de bloc en une étape. L'enregistrement est par convention : déposer `blocks/<slug>/` avec un `block.json` enregistre le bloc (`includes/classes/Gutemberg.php`), et Vite détecte `blocks/<slug>/scripts.js` comme entrée au démarrage (`vite.config.js`). Aucun manifeste à éditer.

## Règles dures (ne jamais casser)
- **AUCUN COMMENTAIRE** dans les fichiers générés (PHP, JS, SCSS, Twig).
- **Ne jamais lancer** `npm run build` / `npm run dev` — un watch tourne dans le terminal de l'utilisateur.
- Captures de debug → dossier scratchpad, jamais la racine du projet.
- Le bump `modified` de l'`acf-json` est **obligatoire**, pas optionnel (étape 4).

## Entrées
À collecter, en ne demandant que ce qui manque :
- `slug` — kebab-case, ex. `témoignages` → `temoignages`.
- `title` — nom d'affichage français, ex. `Témoignages`.
- `category` — `studiogram` (défaut) ou `headers` (blocs d'en-tête full-bleed).
- `figma` — URL/lien de node Figma, optionnel.

## 1. Extraction Figma (seulement si un node Figma est fourni)
Ne pas réinventer — suivre le pipeline maison :
- `mcp__figma__get_screenshot` pour la référence de layout ; `get_design_context` pour structure, tokens, spacing.
- SVG décoratif / blob de fond : `get_design_context` sur le node **groupe vectoriel** → renvoie une seule URL d'asset `.svg` → `curl -L` → inliner les paths dans `views/svg/<slug>.twig`, puis `{% include 'views/svg/<slug>.twig' %}` depuis le twig du bloc.
- Garder les pièges SVG-Figma connus : la frost `foreignObject`/`backdrop-filter` casse dans Safari → utiliser la technique de redraw de `home.twig` ; GSAP sur un élément SVG avec un `transform` attr de base l'écrase → l'envelopper dans un `<g>` propre et garder le `transform` sur l'élément interne.

Mapper le design sur la grille : `.grider` / `[data-block-type]` sous `.studiogram` = `repeat(12)` mobile / `repeat(24)` desktop. Contenu standard = `col-span-10 col-start-2` mobile / `col-span-22 col-start-2` desktop (ou le pattern centré 14/6 comme dans `blocks/faq/block.twig`). Utiliser `col-start` + `col-end`/span, jamais `col-start` + `col-span` conflictuels.

## 2. Scaffolder `blocks/<slug>/`
Créer ces fichiers. Substituer `<slug>`, `<title>`, `<category>`, `<Type>` (PascalCase du slug), `data-block-type="<slug>"`.

### `block.json`
```json
{
    "name": "studiogram/<slug>",
    "title": "<title>",
    "category": "<category>",
    "icon": "block-default",
    "keywords": ["<slug>"],
    "acf": {
        "mode": "preview"
    },
    "script": "file:../../dist/blocks/<slug>/scripts.min.js",
    "style": "file:../../dist/blocks/<slug>/styles.min.css",
    "supports": {
        "mode": false,
        "color": {
            "background": false,
            "heading": false,
            "link": false,
            "text": false
        }
    }
}
```
Retirer `"script"`/`"style"` si le bloc n'a pas de JS/SCSS. Choisir un vrai dashicon pour `icon`.

### `block.php`
```php
<?php

use Timber\Timber;

$context['block'] = $block;
$context['fields'] = $fields;

Timber::render('blocks/' . basename(__DIR__) . '/block.twig', $context);
```
Optionnel — `render_block` rend le twig directement si absent. N'ajouter un `block.php` que si le bloc prépare du contexte supplémentaire (catégories, schema, etc.) ; sinon, s'en passer.

### `block.twig`
```twig
<section {{ block_id }} data-block-type="<slug>" data-block-id="{{ block.id }}" class="{{ block_classes(fields) }}">
	{% include 'views/partials/block/borders.twig' %}

	{% if fields.title %}
		<h2 class="text-xxl col-span-10 col-start-2 lg:col-span-22">{{ fields.title }}</h2>
	{% endif %}
</section>
```
Garder les attrs `block_id` / `data-block-type` / `block_classes(fields)` et l'include `borders.twig` — ils câblent le groupe Block générique (fond/bordures/spacing) et la grille. Construire le vrai markup depuis la référence Figma.

### `scripts.js` (omettre si pas de comportement)
Minimal (un bloc CSS-only a quand même besoin de l'import scss pour builder) :
```js
import "./styles.scss";
```
Bloc interactif — étendre `BlockParent` comme `blocks/before-after/scripts.js` :
```js
import "./styles.scss";
import BlockEvents from "../../assets/js/blocks/BlockEvents";
import BlockParent from "../../assets/js/blocks/BlockParent";

const blockName = "<slug>";

class <Type> extends BlockParent {
    constructor(element) {
        super(element);
        this.element = element;
        this.init();
    }

    init() {}

    destroy() {}
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => new BlockEvents(blockName, <Type>));
} else {
    new BlockEvents(blockName, <Type>);
}
```
Gater tout mouvement sur `this.reduced` / `reducedMotion()`. Appairer `:hover` avec `.is-hover` (Lenis fige `:hover` au scroll). Réutiliser les attributs `data-scroll` (Scrolls.js) avant d'écrire du JS scroll custom.

### `styles.scss` (omettre si pas de styles)
**Doit commencer par la ligne `@use` si le bloc utilise un mixin `lg`/`rem` — sinon webpack sert silencieusement du CSS périmé :**
```scss
@use "mixins" as *;

[data-block-type="<slug>"] {
}
```

### `preview.jpg`
Signaler à l'utilisateur que c'est à lui de l'ajouter (image d'aperçu éditeur, affichée via `acf.mode: "preview"`).

## 3. Groupe de champs ACF → `acf-json/group_<key>.json`
Modèle : `acf-json/group_6b0info00000.json`. Générer une `key` unique (ex. `group_<slug-ish>` ou un suffixe hex aléatoire de 13 car.) et des clés `field_*` correspondantes. `location` doit cibler `block == studiogram/<slug>` (échapper le slash : `studiogram\/<slug>`). Squelette avec un champ texte :
```json
{
    "key": "group_<key>",
    "title": "Block <title>",
    "fields": [
        {
            "key": "field_<key>t",
            "label": "Titre",
            "name": "title",
            "type": "text",
            "required": 0,
            "wrapper": { "width": "", "class": "", "id": "" }
        }
    ],
    "location": [
        [
            { "param": "block", "operator": "==", "value": "studiogram\/<slug>" }
        ]
    ],
    "menu_order": 0,
    "position": "normal",
    "style": "seamless",
    "label_placement": "top",
    "instruction_placement": "label",
    "active": true,
    "show_in_rest": 0,
    "modified": <LANCER: date +%s>
}
```
**Mettre `modified` à la sortie de `date +%s`** sinon l'admin n'affiche pas « sync available ».

Notes :
- Le groupe **Block générique** (`group_6ace48452a86c` : background/bordures/spacing) s'applique à tout bloc via `block == all`. Pour un bloc `headers` qui ne doit PAS l'obtenir, ajouter `studiogram/<slug>` aux exclusions `!=` de ce groupe **et** bumper son `modified`.
- Les blocs de contenu avec titre/intro peuvent réutiliser le groupe partagé « Block header » au lieu de redéfinir les champs.

## 4. Passation (afficher ces points — NE PAS les faire)
- **Redémarrer `npm run dev`** — une nouvelle entrée `scripts.js` n'est pas bundlée avant redémarrage de Vite. (Sauter si le bloc n'a pas de `scripts.js`.)
- Dans l'admin : synchroniser le nouveau groupe ACF (le bump `modified` le fait apparaître).
- Placer le bloc sur une page dans Gutenberg et ajouter contenu/images — il ne peut pas être vérifié live tant qu'il n'est pas placé.

## Auto-vérification avant de conclure
- Aucun commentaire dans les fichiers générés.
- `block.json` `name` = `studiogram/<slug>` ; chemins `script`/`style` pointent vers `dist/blocks/<slug>/`.
- `scripts.js` (si présent) importe `./styles.scss`.
- `styles.scss` (si présent) commence par `@use "mixins" as *;`.
- `location` ACF correspond au slug ; `modified` est un `date +%s` frais.
