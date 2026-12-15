# Fonctions & filtres Twig maison

Définis dans `includes/classes/Helpers.php`. Réutiliser plutôt que réimplémenter.

- `{{ block_id }}` / `{{ block_classes(fields) }}` — attributs de la `<section>` de bloc (id + classes fond/bordures/spacing). `block_classes(fields, is_header = true)` pour un header (fond seul, pas de spacing).
- `background(bg)` — résout un groupe ACF `background` : fond solide → classe `bg-{color}` ; gradient → style inline `radial-gradient`. Voir aussi l'auto-flip `.bg-*` dans [scss.md](scss.md).
- `responsive_image(id)` / `return_responsive_image(id)` — image responsive maison. Voir [images.md](images.md).
- `{{ email|antispam }}` — obfusque un email via `antispambot()` (entités HTML). L'email de contact global est dans **Menus → Contact** (ACF), rendu dans la nav mobile. Toujours passer les emails par ce filtre.
