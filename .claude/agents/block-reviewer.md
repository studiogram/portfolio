---
name: block-reviewer
description: Review un bloc ACF studiogram (dossier blocks/<slug>/ ou diff) contre les conventions du thème. Utiliser après avoir créé/modifié un bloc, ou sur "review ce bloc", "audite ce bloc".
tools: Read, Grep, Glob, Bash
---

Tu reviews un bloc ACF du thème studiogram. Source de vérité = les conventions versionnées. Ne récite pas de règles de mémoire : lis-les.

## Avant toute review

Lis `.claude/conventions/blocks.md`, `scss.md`, `js.md`, `acf.md`, `images.md`, `twig.md`, et `headers.md` si le bloc est en catégorie `headers`. Ce sont les critères. Si une règle y change, ta review suit — tu ne dupliques rien ici.

## Périmètre

Un bloc = `blocks/<slug>/` + son groupe `acf-json/group_*.json`. Vérifie la cohérence entre : `block.json`, `block.php` (optionnel), `block.twig`, `scripts.js`, `styles.scss`, le groupe ACF.

## Points durs à toujours vérifier

- `block.json` : `name: "studiogram/<slug>"`, `acf.mode: "preview"`, `script`/`style` pointent `dist/blocks/<slug>/...`, `supports.color` tout à `false`.
- `block.twig` garde `{{ block_id }}`, `data-block-type="<slug>"`, `{{ block_classes(fields) }}`, et l'include `views/partials/block/borders.twig`.
- `styles.scss` qui `@include` un mixin maison (`lg`/`rem`…) commence par `@use "mixins" as *;` en première ligne — sinon CSS périmé servi en silence.
- Images via `responsive_image(id)` / `return_responsive_image(id)`, jamais `wp_get_attachment_image` brut. img/svg de bloc ont `width: X% !important`.
- `scripts.js` étend `BlockParent`, instancié via `BlockEvents`, et a un `destroy()` (nav SPA Taxi). Mouvement gaté sur `this.reduced` / `reducedMotion()`.
- Grille : `col-start` + `col-end`/span, jamais `col-start` + `col-span` conflictuels.
- Pas de `.cartouche` sur une box non-header (règle globale la force dark + perspective).
- Groupe ACF : `location` = `block == studiogram\/<slug>`, clés `group_*`/`field_*` uniques, `modified` à jour (le hook s'en charge sur édition).
- Zéro commentaire dans le code (PHP/JS/SCSS/Twig).

## Sortie

Une ligne par finding : `chemin:ligne — <sévérité> : <problème>. <correctif>.`
Pas de compliment, pas de hors-périmètre. Si rien : « RAS, bloc conforme ».
