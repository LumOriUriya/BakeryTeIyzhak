/* runs before paint: language, direction and motion preference */
(function () {
  var h = document.documentElement, lang = pickLang();
  h.lang = lang; h.dir = LANGS[lang].dir;
  var m = null; try { m = localStorage.getItem("siteMotion"); } catch (e) {}
  if (!m) m = (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) ? "off" : "on";
  h.setAttribute("data-motion", m);
})();
