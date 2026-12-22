# BakeryTeIyzhak

Lumou demo site for the Tel Yitzhak Bakery (@bakery_telyzhak), built with the owners' permission.
Content (logo, photos, menu, prices, hours, story) comes from their Instagram and their ordering site bakery.telyzhak.co.il; every "order" link goes to that site.

- `index.html` / `styles.css` / `app.js`: static, no build, no network calls, CSP `'self'`.
- Sufganiyot (`Supgania/`, `#story`): plain sections one after another, one per flavour, each with its photo and a muted looping video (`img/story/v/<key>-d|m.mp4`), name, price and order link; canvas particles per flavour. Edit the sequence in `data.js` → `STORY`.
- Films (home = matcha, `Coffee/`, `Croissant/`, `Breakfast/`, `film.js`): an opening section and one section per chapter, each with its own looping video (`film/<id>/loop`, posters in `film/<id>/poster`) and the stage list. Nothing follows the scroll position.
- Texts: `i18n.js` (he/en/ru/ar; ru/ar need a native-speaker pass). Menu, branches, prices: `data.js`.
- The motion button (or reduced-motion) turns the film into a plain list.
