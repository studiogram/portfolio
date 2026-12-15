# Headers & cartouche

## Catégorie `headers`

Blocs d'en-tête full-bleed. `block_classes(fields, is_header = true)` (`includes/classes/Helpers.php:434`) → ils n'obtiennent **que la couleur de fond, pas le spacing** (les autres blocs reçoivent aussi le spacing). Un header qui ne doit pas hériter du groupe Block générique → l'exclure via `!=` (voir [acf.md](acf.md)).

## Piège `.cartouche`

Règle globale `[data-block-type] .cartouche` (`assets/css/commons/blocks.scss:88`) force : fond `dark`, texte `light`, `border-radius`, `overflow: hidden`, `transform: perspective(600px)` origine bas-centre.

→ **Ne jamais poser la classe `.cartouche` sur une box non-header** : elle devient noire + perspective involontaire. Pour une box header stylée, c'est l'effet voulu ; ailleurs, utiliser une autre classe.

## Entrée header partagée

Animation d'entrée commune via `cartoucheEnter` (`assets/js/actions/cartoucheEnter.js`), déclenchée sur le signal de fin de cover `app:intro` / `window.__introDone`. Réutiliser cet util pour les entrées de header plutôt que réécrire une anim.
