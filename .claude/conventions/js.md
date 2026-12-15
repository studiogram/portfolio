# JS

Libs globales (via `assets/js/main.js`) : **GSAP, Lenis, Swiper, Three.js**, SPA **Taxi** (`@unseenco/taxi`).

## JS de bloc

- Étend `BlockParent`, instancié via `BlockEvents` (cf. `blocks/before-after/scripts.js`) :
  ```js
  import "./styles.scss";
  import BlockEvents from "../../assets/js/blocks/BlockEvents";
  import BlockParent from "../../assets/js/blocks/BlockParent";

  const blockName = "<slug>";

  class <Type> extends BlockParent {
      constructor(element) { super(element); this.element = element; this.init(); }
      init() {}
      destroy() {}
  }

  if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => new BlockEvents(blockName, <Type>));
  } else {
      new BlockEvents(blockName, <Type>);
  }
  ```
- `BlockEvents` enregistre l'init pour le chargement initial / éditeur **et** la nav SPA Taxi. Un bloc rencontré pour la première fois via nav Taxi boote par `assets/js/blocks/BlockLoader.js`. Prévoir `destroy()` (Taxi réinjecte / détruit le DOM entre pages).

## Mouvement & scroll

- Gater le mouvement sur `this.reduced` / `reducedMotion()` (`assets/js/utils/motion.js`) — ne pas réinliner `matchMedia`.
- Lenis fige `:hover` pendant le scroll → appairer chaque `:hover` avec la classe globale `.is-hover` (posée par `Smooth.js`).
- Enter-edges IntersectionObserver non fiables sous Lenis → utiliser GSAP **ScrollTrigger**.
- Réutiliser le vocabulaire `data-scroll` de `Scrolls.js` (`fade`/`scale`/`perspective`/`reveal-circle`…) avant d'écrire du JS scroll custom.
- GSAP sur un élément SVG avec un `transform` attr de base : l'envelopper dans un `<g>` propre et garder le `transform` sur l'élément interne (GSAP écrase `transform` sinon).

## AJAX

- `window.localize` (via `wp_localize_script`, `Theme.php`) expose `ajaxurl` + `nonce`. Nonce vérifié côté PHP par `check_ajax_referer('ajax-nonce', 'nonce')`.
