# Storefront shelves and quick previews

The homepage leads from the spotlight into the Y8 collection, genre shortcuts and the searchable catalog. The collection links to the existing HTML5 library and its puzzle filter. Game rows and discovery cards open a lightweight preview on mouse hover or via the eye button. Escape closes the preview. The genre menu supports mouse hover, keyboard and touch. Basic metadata comes from the reviewed Y8 snapshot or discovery response. Missing fields are omitted.

Validation: frontend lint, typecheck, 55 tests, contract drift check and production build passed. Manual Edge checks covered opening and closing a preview from the keyboard and a sparse game at a 360px viewport. No API, database or configuration changes. Roll back by redeploying the previous release.
