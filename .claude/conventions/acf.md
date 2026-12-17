# ACF

Stack : **ACF Pro**, local JSON dans `acf-json/`.

- Après édition d'un `acf-json/*.json`, `modified` doit valoir maintenant sinon l'admin n'affiche pas « sync available ». **Automatisé** par le hook `PostToolUse` `.claude/hooks/acf-bump-modified.php` (câblé dans `.claude/settings.json`) : toute édition via Claude le bumpe seule. En édition manuelle hors Claude, le faire soi-même (`date +%s`).
- Un groupe de bloc cible `location` = `block == studiogram/<slug>` (échapper le slash : `studiogram\/<slug>`). Modèle minimal : `acf-json/group_6b0info00000.json`. Clé `group_*` unique + clés `field_*` uniques.
- Le groupe **Block générique** (`group_6ace48452a86c` : background / bordures / spacing) s'applique à tout bloc via `block == all`, **sauf** ceux listés dans ses exclusions `!=` (les headers spéciaux). Pour exclure un bloc `headers`, l'ajouter aux `!=` **et** bumper son `modified`.
- Blocs de contenu avec titre/intro : réutiliser le groupe partagé « Block header » plutôt que redéfinir les champs. Image via groupe dédié (cf. `header-about` : `group_6b00headabt0`).
- Rendre `views/partials/block/borders.twig` dans le twig pour les overlays « Bordures ».
