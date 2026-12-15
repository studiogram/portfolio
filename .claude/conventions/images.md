# Images

- Rendu d'image responsive via le filter/fonction Twig maison **`responsive_image(id)`** (défini dans `includes/classes/Helpers.php`), ex. :
  ```twig
  <img class="block w-full" {{ responsive_image(fields.before) }} alt="{{ fields.label_before }}"/>
  ```
  Variante qui retourne la string : `return_responsive_image(id)`.
- Rester cohérent : ne pas réintroduire `wp_get_attachment_image` / srcset WP bruts dans les blocs — passer par le helper.
- Lazy-loading natif (`loading="lazy"`), pas de lib.
- Les img/svg de bloc ont besoin de `width: X% !important` côté SCSS (reset force 100 %) — voir [scss.md](scss.md).
