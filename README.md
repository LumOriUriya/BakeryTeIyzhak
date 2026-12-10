# BakeryTeIyzhak

Lumou demo site for the Tel Yitzhak Bakery (@bakery_telyzhak), built with the owners' permission.
Content (logo, photos, menu, prices, hours, story) comes from their Instagram and their ordering site bakery.telyzhak.co.il; every "order" link goes to that site.

- `index.html` / `styles.css` / `app.js`: static, no build, no network calls, CSP `'self'`.
- Scroll film: `#story` (sticky stage). Their real sufganiya photos (`img/story/`, colour-matched to one backdrop) change on scroll, with original canvas particles per flavour. Edit the sequence in `data.js` → `STORY`.
- Texts: `i18n.js` (he/en/ru/ar; ru/ar need a native-speaker pass). Menu, branches, prices: `data.js`.
- The motion button (or reduced-motion) turns the film into a plain list.
