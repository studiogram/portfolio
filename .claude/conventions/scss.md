# SCSS

- Un `styles.scss` de bloc qui utilise un mixin `lg`/`rem` (ou tout `@include` des mixins maison) **doit commencer par** :
  ```scss
  @use "mixins" as *;
  ```
  Sinon webpack sert silencieusement du CSS périmé (le `@use` doit être la première règle). C'est l'inverse de certains thèmes où Vite prepend les vars — ici le `@use` explicite est requis.
- Build Tailwind v4 (CLI, lancé à part) + Vite ; SCSS co-localisé par bloc, émis en `dist/blocks/<slug>/styles.min.css`.
- Ordre des classes Tailwind : `prettier-plugin-tailwindcss` + `rustywind` (`npm run format:classes`).

## Grille

`.grider` / `[data-block-type]` sous `.studiogram` = `repeat(12)` mobile / `repeat(24)` desktop.

- Placement contenu standard = `.col-content` (col 2, span 10 mobile / span 22 desktop), ou pattern centré `col-span-14 col-start-6` desktop (cf. `blocks/faq/block.twig`).
- Utiliser `col-start` + `col-end`/span, **jamais** `col-start` + `col-span` conflictuels (le span clobber le start).
- Sticky casse dans les blocs (overflow) → pin via GSAP ScrollTrigger, pas `position: sticky`. Hold centré dans un parent = tween transform scrub, pas pin (jump sous Lenis) ni sticky.
- Les images/svg de bloc ont besoin de `width: X% !important` (le reset force `width: 100%`).

## Couleurs de fond (`.bg-*`)

Poser `.bg-{slug}` pose **aussi la couleur de texte contrastée** (`assets/css/commons/blocks.scss:4,28`) → n'importe quel bloc peut passer en dark proprement. Une classe `.bg-{slug}` est générée pour chaque slug de la palette. Résolution côté PHP par `background()` / `block_classes()` (voir [twig.md](twig.md)).
