---
name: new-block
description: Scaffold a new ACF/Gutenberg block in the studiogram theme, optionally from a Figma node. Use when the user says "new block", "create a block", "scaffold a block", "Figma to block", or "/new-block <slug>".
---

# Scaffold a studiogram ACF block

Turns the repeatable block ritual into one step. Registration is convention-based: dropping `blocks/<slug>/` with a `block.json` auto-registers the block (`includes/classes/Gutemberg.php`), and Vite auto-discovers `blocks/<slug>/scripts.js` as an entry at startup (`vite.config.js`). No manifest to edit.

## Hard rules (never break)
- **NO COMMENTS** in any generated file (PHP, JS, SCSS, Twig).
- **Never run** `npm run build` / `npm run dev` — a watcher runs in the user's terminal.
- Debug screenshots go to the scratchpad dir, never the project root.
- The `acf-json` `modified` bump is **mandatory**, not optional (see step 4).

## Inputs
Collect, asking only for what's missing:
- `slug` — kebab-case, e.g. `témoignages` → `temoignages`.
- `title` — French display name, e.g. `Témoignages`.
- `category` — `studiogram` (default) or `headers` (full-bleed header blocks).
- `figma` — optional Figma node URL/link.

## 1. Figma extraction (only if a Figma node is given)
Don't reinvent — follow the house pipeline:
- `mcp__figma__get_screenshot` for the layout reference; `get_design_context` for structure, tokens, spacing.
- Decorative background / blob SVG: call `get_design_context` on the **vector group** node → it returns one `.svg` asset URL → `curl -L` it → inline the paths into `views/svg/<slug>.twig`, and `{% include 'views/svg/<slug>.twig' %}` from the block twig.
- Carry the known Figma-SVG gotchas: Safari `foreignObject`/`backdrop-filter` frost breaks → use the `home.twig` redraw technique; GSAP on an SVG element with a baseline `transform` attr wipes it → wrap in a clean `<g>` and keep `transform` on the inner element.

Map the design into the grid: `.grider` / `[data-block-type]` under `.studiogram` is `repeat(12)` mobile / `repeat(24)` desktop. Standard content = `col-span-10 col-start-2` mobile / `col-span-22 col-start-2` desktop (or the 14/6 centered pattern as in `blocks/faq/block.twig`). Use `col-start` + `col-end`/span, never conflicting `col-start` + `col-span`.

## 2. Scaffold `blocks/<slug>/`
Create these files. Substitute `<slug>`, `<title>`, `<category>`, `<Type>` (PascalCase of slug), `data-block-type="<slug>"`.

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
Drop `"script"`/`"style"` if the block has no JS/SCSS. Pick a real dashicon for `icon`.

### `block.php`
```php
<?php

use Timber\Timber;

$context['block'] = $block;
$context['fields'] = $fields;

Timber::render('blocks/' . basename(__DIR__) . '/block.twig', $context);
```
Optional — `render_block` falls back to rendering the twig directly if absent. Only add a `block.php` when the block needs to prep extra context (categories, schema, etc.); otherwise skip it.

### `block.twig`
```twig
<section {{ block_id }} data-block-type="<slug>" data-block-id="{{ block.id }}" class="{{ block_classes(fields) }}">
	{% include 'views/partials/block/borders.twig' %}

	{% if fields.title %}
		<h2 class="text-xxl col-span-10 col-start-2 lg:col-span-22">{{ fields.title }}</h2>
	{% endif %}
</section>
```
Keep the `block_id` / `data-block-type` / `block_classes(fields)` attrs and the `borders.twig` include — they wire the generic Block group (bg/borders/spacing) and the grid. Build the real markup from the Figma reference.

### `scripts.js` (omit if no behavior)
Minimal (CSS-only block still needs the scss import to build):
```js
import "./styles.scss";
```
Interactive block — extend `BlockParent` like `blocks/before-after/scripts.js`:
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
Gate any motion on `this.reduced` / `reducedMotion()`. Pair `:hover` with `.is-hover` (Lenis freezes `:hover` on scroll). Reuse `data-scroll` attributes (Scrolls.js) before writing custom scroll JS.

### `styles.scss` (omit if no styles)
**Must start with the `@use` line if it uses any `lg`/`rem` mixin — else webpack silently serves stale CSS:**
```scss
@use "mixins" as *;

[data-block-type="<slug>"] {
}
```

### `preview.jpg`
Tell the user this is theirs to add (editor preview image, shown because `acf.mode: "preview"`).

## 3. ACF field group → `acf-json/group_<key>.json`
Model `acf-json/group_6b0info00000.json`. Generate a fresh unique `key` (e.g. `group_<slug-ish>` or a random 13-hex suffix) and matching `field_*` keys. `location` must target `block == studiogram/<slug>` (escape the slash as `studiogram\/<slug>`). Example skeleton with one text field:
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
    "modified": <RUN: date +%s>
}
```
**Set `modified` to the output of `date +%s`** or the admin won't show "sync available".

Notes:
- The generic **Block** group (`group_6ace48452a86c`: background/borders/spacing) auto-applies to every block via `block == all`. For a `headers`-category block that must NOT get it, add `studiogram/<slug>` to that group's `!=` exclusions **and** bump its `modified`.
- Content blocks needing a title/intro can reuse the shared "Block header" group instead of redefining fields.

## 4. Hand-off (print these — do NOT do them)
- **Restart `npm run dev`** — a brand-new `scripts.js` entry isn't bundled until Vite restarts. (Skip if the block has no `scripts.js`.)
- In the admin: sync the new ACF group (the `modified` bump surfaces it).
- Place the block on a page in Gutenberg and add content/images — it can't be verified live until placed.

## Self-check before finishing
- No comments in any generated file.
- `block.json` `name` = `studiogram/<slug>`; `script`/`style` paths point at `dist/blocks/<slug>/`.
- `scripts.js` (if present) imports `./styles.scss`.
- `styles.scss` (if present) opens with `@use "mixins" as *;`.
- ACF `location` value matches the slug; `modified` is a fresh `date +%s`.
