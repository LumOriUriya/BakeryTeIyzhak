/* BakeryTeIyzhak: i18n, the sufganiyot sections, menu, branches, Instagram strip. Vanilla JS, no network calls. */
(function () {
  "use strict";
  var H = document.documentElement, B = window.BRAND, $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var lang = H.lang;
  var isHome = !!$("#menu"), hasStory = !!$("#story");
  var ROOT = H.getAttribute("data-root") || "";
  var nf = function (n) { return new Intl.NumberFormat(lang === "ar" ? "en-US" : lang, { maximumFractionDigits: 2 }).format(n); };
  var money = window.btMoney = function (n) { return lang === "he" || lang === "ar" ? nf(n) + " ₪" : "₪" + nf(n); };
  var el = function (tag, attrs, kids) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) { if (k === "text") e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  };
  var ltr = function (s) { return el("span", { "class": "ltr", dir: "ltr", text: s }); };

  /* ---------- language ---------- */
  function applyText() {
    $$("[data-t]").forEach(function (n) { n.textContent = t(n.getAttribute("data-t")); });
    $$("[data-ta]").forEach(function (n) {
      n.getAttribute("data-ta").split(";").forEach(function (p) { var kv = p.split(":"); n.setAttribute(kv[0], t(kv[1])); });
    });
    document.title = isHome ? t("_title") : t("aTitle") + " · " + t("heroTitle");
    var md = $('meta[name="description"]'); if (md) md.setAttribute("content", t("_desc"));
    $$("a.ext").forEach(function (a) {
      var s = a.querySelector(".nt"); if (!s) { s = el("span", { "class": "sr nt" }); a.appendChild(s); }
      s.textContent = " " + t("newTab");
    });
    $$("a.keep-lang").forEach(function (a) { a.href = a.getAttribute("href").split("?")[0] + "?lang=" + lang; });
    var y = $("#year"); if (y) y.textContent = new Date().getFullYear();
    motionLabel();
  }
  function setupLang() {
    var s = $("#lang"); if (!s) return;
    s.innerHTML = "";
    Object.keys(LANGS).forEach(function (k) { var o = el("option", { value: k, lang: k, text: LANGS[k].label }); if (k === lang) o.selected = true; s.appendChild(o); });
    s.addEventListener("change", function () {
      lang = s.value; H.lang = lang; H.dir = LANGS[lang].dir;
      try { localStorage.setItem("siteLang", lang); } catch (e) {}
      var u = new URL(location.href); u.searchParams.delete("lang"); history.replaceState(null, "", u);
      render();
    });
  }

  /* ---------- motion ---------- */
  function motionOn() { return H.getAttribute("data-motion") !== "off"; }
  function motionLabel() {
    var b = $("#motion"); if (!b) return;
    b.setAttribute("aria-pressed", motionOn() ? "false" : "true");
    $("#motionLabel").textContent = motionOn() ? t("motionOff") : t("motionOn");
    b.title = $("#motionLabel").textContent;
  }
  function setupMotion() {
    var b = $("#motion"); if (!b) return;
    var hp = $("#heroPlay"); if (hp) hp.addEventListener("click", function () { if (!motionOn()) b.click(); }); // reduced motion: play from the poster
    b.addEventListener("click", function () {
      var m = motionOn() ? "off" : "on";
      H.setAttribute("data-motion", m);
      try { localStorage.setItem("siteMotion", m); } catch (e) {}
      motionLabel(); syncFlat(); stillFrame(); kick();
      document.dispatchEvent(new CustomEvent("bt:motion", { detail: { on: m === "on" } }));
    });
  }

  /* ---------- sections ---------- */
  function renderMenu() {
    var tabs = $("#tabs"), grid = $("#grid"); if (!tabs) return;
    var cur = tabs.getAttribute("data-cur") || CATS[0].id;
    tabs.innerHTML = "";
    CATS.forEach(function (c) {
      var b = el("button", { type: "button", "aria-pressed": String(c.id === cur), text: tr(c.name) });
      b.addEventListener("click", function () { tabs.setAttribute("data-cur", c.id); renderMenu(); });
      tabs.appendChild(b);
    });
    $("#deal").hidden = cur !== "cookies";
    // chapter header of the open category; the section takes the category's colour (page chrome only, never the photos)
    var C = CATS.filter(function (c) { return c.id === cur; })[0] || CATS[0], chap = $("#chap");
    if (!chap) { chap = el("div", { id: "chap", "class": "chap" }); grid.parentNode.insertBefore(chap, grid); }
    chap.innerHTML = "";
    chap.appendChild(el("h3", { "class": "chap-t", text: tr(C.name) }));
    if (C.line) chap.appendChild(el("p", { "class": "chap-l", text: tr(C.line) }));
    var sec = $("#menu");
    if (C.tone) sec.style.setProperty("--tone", C.tone); else sec.style.removeProperty("--tone");
    if (C.rule) sec.style.setProperty("--rule", C.rule); else sec.style.removeProperty("--rule");
    sec.setAttribute("data-cat", C.id);
    grid.innerHTML = "";
    MENU.filter(function (p) { return p.cat === cur; }).forEach(function (p) {
      var name = tr(p.name), heOnly = !p.name[lang];
      var a = el("a", { href: p.id ? B.product(p.id) : B.order, target: "_blank", rel: "noopener" });
      a.textContent = name; if (heOnly) a.setAttribute("lang", "he");
      a.appendChild(el("span", { "class": "sr", text: " " + t("newTab") }));
      // price row sits on one baseline at the bottom of every card, whatever the length of the name
      var meta = el("p", { "class": "meta" }, [
        el("span", { "class": "pr" }, [p.price == null ? null : el("span", { "class": "price", text: money(p.price) }), p.unit ? el("span", { "class": "unit", dir: "ltr", text: p.unit }) : null]),
        el("span", { "class": "go", "aria-hidden": "true", text: t("cardCta") })
      ]);
      var li = el("li", { "class": "card rv" }, [
        el("div", { "class": "ph" }, [el("img", { src: p.img || ROOT + "img/menu/" + p.id + ".jpg", alt: "", loading: "lazy", width: "600", height: "600" })]),
        el("h4", {}, [a]), meta
      ]);
      grid.appendChild(li);
    });
    reveal();
  }
  function renderBranches() {
    var w = $("#branches"); if (!w) return; w.innerHTML = "";
    B.branches.forEach(function (b) {
      var dl = el("dl", { "class": "hours" });
      b.hours.forEach(function (h) { dl.appendChild(el("dt", { text: tr(h.d) })); dl.appendChild(el("dd", {}, [ltr(tr(h.h))])); });
      var maps = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(b.maps);
      var act = el("p", { "class": "actions" }, [
        extBtn(maps, t("directions")),
        B.showPhones ? el("a", { "class": "btn", href: "tel:" + B.phone.replace(/-/g, "") }, [document.createTextNode(t("call") + " "), ltr(B.phone)]) : null,
        B.showPhones ? extBtn("https://wa.me/" + B.whatsapp, t("whatsapp")) : null
      ]);
      w.appendChild(el("article", { "class": "branch rv", "aria-labelledby": "br-" + b.id }, [
        el("h3", { id: "br-" + b.id, text: tr(b.name) }),
        el("p", { "class": "addr", text: tr(b.address) }),
        el("h4", { text: t("hours") }), dl, act
      ]));
    });
  }
  function extBtn(href, label) {
    return el("a", { "class": "btn", href: href, target: "_blank", rel: "noopener" }, [document.createTextNode(label), el("span", { "class": "sr", text: " " + t("newTab") })]);
  }
  function renderIG() {
    var u = $("#ig"); if (!u) return; u.innerHTML = "";
    IG.forEach(function (f) {
      u.appendChild(el("li", { "class": "rv" }, [el("a", { href: B.instagram, target: "_blank", rel: "noopener" }, [
        el("img", { src: ROOT + "img/" + f + ".jpg", alt: t("igAlt") + " " + t("newTab"), loading: "lazy", width: "600", height: "600" })
      ])]));
    });
  }
  function renderFoot() {
    var u = $("#footContact"); if (!u) return; u.innerHTML = "";
    if (B.showPhones) u.appendChild(el("li", {}, [el("a", { href: "tel:" + B.phone.replace(/-/g, "") }, [ltr(B.phone)])]));
    if (B.showPhones) u.appendChild(el("li", {}, [el("a", { href: "https://wa.me/" + B.whatsapp, target: "_blank", rel: "noopener" }, [document.createTextNode(t("whatsapp") + " "), ltr(B.whatsappShow), el("span", { "class": "sr", text: " " + t("newTab") })])]));
    u.appendChild(el("li", {}, [el("a", { href: "mailto:" + B.email }, [ltr(B.email)])]));
    u.appendChild(el("li", { text: tr(B.branches[0].address) }));
  }
  function renderFlat() {
    var u = $("#flatList"); if (!u) return; u.innerHTML = "";
    STORY.concat([FINALE]).forEach(function (s) {
      var a = el("a", { href: B.product(s.id), target: "_blank", rel: "noopener" }, [document.createTextNode(t("cardCta")), el("span", { "class": "sr", text: " · " + tr(s.name) + " " + t("newTab") })]);
      u.appendChild(el("li", {}, [
        el("img", { src: ROOT + "img/story/" + s.key + ".jpg", alt: "", loading: "lazy", width: "800", height: "800" }),
        el("h3", { text: tr(s.name) }),
        s.line ? el("p", { text: tr(s.line) }) : null,
        el("p", {}, [el("b", { text: money(s.price) }), document.createTextNode(" · "), a])
      ]));
    });
  }
  function syncFlat() {}   // the sufganiyot are plain sections now (setupStory); the old list stays hidden

  var io;
  function reveal() {
    if (!("IntersectionObserver" in window)) { $$(".rv").forEach(function (n) { n.classList.add("in"); }); return; }
    io = io || new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px 6% 0px" });
    $$(".rv:not(.in)").forEach(function (n) { io.observe(n); });
  }

  /* ---------- the sufganiyot (2026-12-22, client: "למה זה לא וידאו רגיל פשוט") ----------
     Plain sections one after another, never tied to the scroll position: the opening (logo, title, the box alive), then one
     section per flavour (its giant word, the photo with its real video loop over it, name, line, price, order link, dots),
     then the mixed box. Each loop is an ordinary muted <video> (poster = the photo): one shared IntersectionObserver
     starts the download a screen ahead, a second one plays it on entry and pauses it on exit. The particles of the flavour
     on screen fall on their own clock. Motion off: posters only, no particles. */
  var story, stage, plate, vids = [], want = [], introV = null, cv, cx, W = 0, Hh = 0, DPR = 1, parts = [], idx = -2, vel = 0, ptr = { x: -9999, y: -9999, tx: 0, ty: 0 };
  var secs = [], N;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  function vset() { return Math.min(innerWidth, innerHeight * 1.2) < 700 ? "m" : "d"; }
  function prepVideo(v) {
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.tabIndex = -1;
    v.setAttribute("muted", ""); v.setAttribute("loop", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
    return v;
  }
  function setSrc(v) { var s = ROOT + "img/story/v/" + v.getAttribute("data-k") + "-" + vset() + ".mp4?v=2"; if (v.getAttribute("data-on") === s) return false; v.setAttribute("data-on", s); v.src = s; return true; }
  function warm(v) { if (!motionOn()) return; v.preload = "auto"; if (setSrc(v)) v.load(); }
  function start(v) {
    if (!motionOn() || want.indexOf(v) < 0) return;
    if (v.readyState < 3) { if (!v._wait) { v._wait = 1; v.addEventListener("canplay", function () { v._wait = 0; start(v); }, { once: true }); } return; }
    var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
  }
  function mkVideo(key) {
    var v = prepVideo(el("video", { "class": key + " lv", preload: "none", poster: ROOT + "img/story/" + key + ".jpg", "data-k": key, disablepictureinpicture: "" }));
    vids.push(v); return v;
  }

  function setupStory() {
    story = $("#story"); stage = $("#stage"); cv = $("#fx"); cx = cv.getContext("2d");
    N = STORY.length;
    // the opening: the 12-sufganiya box, alive, beside the title (autoplays with motion on)
    introV = $(".intro-v");
    if (introV) { prepVideo(introV); introV.poster = ROOT + "img/story/box.jpg"; introV.setAttribute("data-k", "box"); introV.preload = "auto"; introV.autoplay = motionOn(); vids.push(introV); }
    // the old single stage's parts: the title, the panel, the finale, the dots and the CTA become per-section copies
    ["#plate", ".word", "#panel", "#finale", "#dots", ".story-cta", "#storyTitle"].forEach(function (s) { var n = $(s, stage); if (n) n.parentNode.removeChild(n); });
    stage.classList.add("st-open"); stage.setAttribute("data-i", "-1");
    STORY.concat([FINALE]).forEach(function (s, i) {
      var fin = i === N, sec = el("div", { "class": "stage st-sec" + (fin ? " st-fin" : ""), id: "sup-" + s.key, "data-i": String(i) });
      sec.style.setProperty("--tone", fin ? "#E7DED1" : s.tone);
      if (i === 0) sec.appendChild(el("p", { "class": "story-title" }, [el("span", { "data-t": "storyTitle" }), el("small", { "data-t": "storyHint" })]));
      if (!fin) sec.appendChild(el("div", { "class": "word", "aria-hidden": "true" }, [el("span", { "class": "word-o" }), el("span", { "class": "word-f" })]));
      var pl = el("div", { "class": "plate", "aria-hidden": "true" }, [
        el("img", { src: ROOT + "img/story/" + s.key + ".jpg", alt: "", "class": s.key, width: "800", height: "800", loading: "lazy", decoding: "async" }), mkVideo(s.key)]);
      pl.style.setProperty("--s", String(s.s || 1.08));
      sec.appendChild(pl);
      if (!fin) {
        sec.appendChild(el("div", { "class": "panel" }, [
          el("p", { "class": "kicker" }, [el("span", { "data-t": "storyKicker" }), document.createTextNode(" · "), el("span", { "class": "p-idx" })]),
          el("h2", { "class": "p-name" }), el("p", { "class": "p-line" }),
          el("p", { "class": "p-price" }, [el("span", { "class": "p-pr" }), document.createTextNode(" "), el("small", { "data-t": "each" })])]));
        var dots = el("ol", { "class": "dots", "aria-hidden": "true" });
        STORY.forEach(function (_, k) { dots.appendChild(el("li", { "class": k === i ? "on" : "" })); });
        sec.appendChild(dots);
      } else {
        sec.appendChild(el("div", { "class": "finale" }, [el("p", { "class": "kicker", "data-t": "finaleTitle" }), el("h2", { "class": "f-name" }), el("p", { "class": "p-price f-price" })]));
      }
      sec.appendChild(el("div", { "class": "story-cta" }, [el("a", { "class": "btn btn-ink ext", target: "_blank", rel: "noopener" }, [el("span", { "class": "cta-t" })])]));
      story.insertBefore(sec, $("#flat"));
      secs.push(sec);
    });
    // particles: one canvas fixed over the screen while the sufganiyot are on it
    stage.removeChild(cv); story.insertBefore(cv, story.firstChild);
    var near = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) warm(e.target); }); }, { rootMargin: "100% 0px" });
    var seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target, k = want.indexOf(v);
        if (e.isIntersecting) { if (k < 0) want.push(v); warm(v); start(v); } else { if (k >= 0) want.splice(k, 1); v.pause(); }
      });
    }, { threshold: 0.1 });
    vids.forEach(function (v) { setSrc(v); near.observe(v); seen.observe(v); });
    // which flavour is on screen (for the particles)
    var cur = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { var i = +e.target.getAttribute("data-i"); if (i !== idx) { idx = i; plate = $(".plate", e.target); if (i >= 0) burst(i < N ? STORY[i].fx : "finale", i < N ? 70 : 140); } } });
    }, { threshold: 0.55 });
    cur.observe(stage); secs.forEach(function (s) { cur.observe(s); });
    var all = new IntersectionObserver(function (es) { storyIn = es[0].isIntersecting; if (storyIn) kick(); }, { threshold: 0 });
    all.observe(story);
    renderStory();
    resize();
    addEventListener("resize", function () { resize(); vids.forEach(function (v) { if (v.getAttribute("data-on") && setSrc(v)) { v.load(); start(v); } }); });
    addEventListener("pointermove", function (e) { ptr.x = e.clientX; ptr.y = e.clientY; ptr.tx = e.clientX / innerWidth - .5; ptr.ty = e.clientY / innerHeight - .5; }, { passive: true });
    stillFrame(); kick();
  }
  function renderStory() {
    if (!secs.length) return;
    secs.forEach(function (sec, i) {
      var fin = i === N, s = fin ? FINALE : STORY[i], a = $(".story-cta a", sec), txt = $(".cta-t", a);
      $$("[data-t]", sec).forEach(function (n) { n.textContent = t(n.getAttribute("data-t")); });
      if (!fin) {
        $(".p-idx", sec).textContent = String(i + 1).padStart(2, "0") + " / " + String(N).padStart(2, "0");
        $(".p-name", sec).textContent = tr(s.name); $(".p-line", sec).textContent = tr(s.line); $(".p-pr", sec).textContent = money(s.price);
        $(".word-o", sec).textContent = $(".word-f", sec).textContent = tr(s.word);
        txt.textContent = t("orderLong");
      } else { $(".f-name", sec).textContent = tr(FINALE.name); $(".f-price", sec).textContent = money(FINALE.price); txt.textContent = t("finaleCta"); }
      a.href = B.product(s.id);
      a.setAttribute("aria-label", txt.textContent + ": " + tr(s.name) + " " + t("newTab"));
    });
  }
  window.BTSup = { vids: function () { return vids.map(function (v) { return { k: v.getAttribute("data-k"), t: +v.currentTime.toFixed(2), paused: v.paused }; }); } };
  function resize() {
    if (!cv) return;
    DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; Hh = innerHeight;
    cv.width = W * DPR; cv.height = Hh * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  var running = false, storyIn = true;
  function kick() { if (!running && motionOn() && story && storyIn) { running = true; requestAnimationFrame(frame); } }
  function stillFrame() {
    if (introV) introV.autoplay = motionOn();
    if (motionOn()) vids.forEach(function (v) { if (want.indexOf(v) >= 0) { warm(v); start(v); } });
    else vids.forEach(function (v) { v.pause(); });
    parts.length = 0; if (cx) cx.clearRect(0, 0, W, Hh);
  }
  function frame() {
    if (!motionOn() || !storyIn) { running = false; if (cx) cx.clearRect(0, 0, W, Hh); return; }
    var fx = idx < 0 ? "flour" : idx >= N ? "finale" : STORY[idx].fx;
    emitN(fx, idx < 0 || idx >= N ? 0.9 : 0.6);
    stepParts();
    requestAnimationFrame(frame);
  }

  /* particle recipes (original drawings on canvas) */
  var SPR = ["#E53935", "#FDD835", "#43A047", "#1E88E5", "#FB8C00", "#EC407A", "#FFFFFF", "#8E24AA"];
  var R = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (a) { return a[(Math.random() * a.length) | 0]; };
  var acc = 0;
  function emitN(fx, rate) { acc += rate; while (acc >= 1) { acc -= 1; if (parts.length < 170) parts.push(make(fx, false)); } }
  function burst(fx, n) {
    if (!motionOn()) return;
    var c = plateCenter();
    parts.forEach(function (o) { o.max = Math.min(o.max, o.life + 45); });
    for (var k = 0; k < n && parts.length < 320; k++) {
      var q = make(fx, true), a = Math.random() * Math.PI * 2, sp = R(2.5, 9) * q.z;
      q.x = c.x + Math.cos(a) * c.r * 0.35; q.y = c.y + Math.sin(a) * c.r * 0.3;
      q.vx = Math.cos(a) * sp; q.vy = Math.sin(a) * sp - R(1, 4);
      parts.push(q);
    }
  }
  function plateCenter() { var r = plate.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; }
  function make(fx, isBurst) {
    if (fx === "finale") fx = pick(["sugar", "sprinkles", "jam", "pistachio", "popcorn", "brulee"]);
    var z = R(0.55, 1.35), q = { fx: fx, x: R(-20, W + 20), y: R(-40, Hh * 0.55), vx: R(-0.4, 0.4), vy: R(0.6, 1.8) * z, z: z, a: R(0, 6.28), va: R(-0.08, 0.08), life: 0, max: R(260, 520), g: 0.035 * z };
    switch (fx) {
      case "flour": q.y = R(0, Hh); q.vy = R(-0.5, -0.12); q.vx = R(-0.25, 0.25); q.g = -0.001; q.r = R(1, 3.2) * z; q.c = "255,255,255"; q.al = R(0.35, 0.8);
        if (Math.random() < 0.18) { q.leaf = true; q.r = R(7, 13) * z; q.c = pick(["63,74,38", "92,110,52", "128,146,74"]); q.y = R(-40, -10); q.vy = R(0.5, 1.2); q.g = 0.004; q.al = 0.85; }
        break;
      case "sugar": q.r = R(0.9, 2.8) * z; q.c = "255,255,255"; q.al = R(0.55, 0.95); q.vy = R(0.4, 1.3) * z; q.g = 0.006; break;
      case "jam": if (Math.random() < 0.55) { q.drop = true; q.r = R(3, 7.5) * z; q.c = pick(["158,20,48", "184,28,58", "130,12,36"]); q.al = 0.95; } else { q.r = R(0.9, 2.4) * z; q.c = "255,255,255"; q.al = 0.85; q.g = 0.006; } break;
      case "caramel": q.drop = Math.random() < 0.6; q.r = q.drop ? R(3, 7) * z : R(1, 2.4) * z; q.c = q.drop ? pick(["160,98,40", "186,122,58", "122,70,28"]) : "255,250,240"; q.al = 0.92; break;
      case "brulee": q.shard = true; q.r = R(4, 11) * z; q.c = pick(["206,140,52", "222,166,74", "176,104,34", "240,196,110"]); q.al = R(0.6, 0.9); q.va = R(-0.12, 0.12); break;
      case "sprinkles": q.rod = true; q.r = R(5, 9) * z; q.c = pick(SPR); q.al = 1; q.va = R(-0.2, 0.2); break;
      case "pistachio": if (Math.random() < 0.22) { q.berry = true; q.r = R(6, 10) * z; q.c = "176,18,59"; } else { q.shard = true; q.r = R(2.5, 6.5) * z; q.c = pick(["141,164,68", "110,139,61", "181,196,106", "96,120,48"]); } q.al = 0.95; break;
      case "popcorn": q.puff = true; q.r = R(5, 10) * z; q.c = pick(["246,232,196", "236,206,150", "214,160,84"]); q.al = 0.97; q.va = R(-0.06, 0.06); break;
    }
    if (isBurst) { q.max = R(90, 170); q.g = Math.max(q.g, 0.12 * z); }
    return q;
  }
  function stepParts() {
    cx.clearRect(0, 0, W, Hh);
    var px = ptr.x, py = ptr.y;
    for (var k = parts.length - 1; k >= 0; k--) {
      var q = parts[k];
      q.life++; q.vy += q.g; q.vx *= 0.992; q.vy *= q.vy > 4 ? 0.985 : 1;
      if (q.leaf) { q.vx += Math.sin((q.life + q.a * 40) / 30) * 0.05; }
      var dx = q.x - px, dy = q.y - py, d2 = dx * dx + dy * dy;
      if (d2 < 9000) { var f = (1 - d2 / 9000) * 0.9; var d = Math.sqrt(d2) || 1; q.vx += dx / d * f; q.vy += dy / d * f; }
      q.x += q.vx; q.y += q.vy - clamp(vel, -0.3, 0.3) * 8 * q.z; q.a += q.va;
      var fade = Math.min(1, q.life / 20) * (1 - Math.max(0, (q.life - q.max + 60) / 60));
      if (q.life > q.max || q.y > Hh + 40 || q.y < -120 || q.x < -60 || q.x > W + 60) { parts.splice(k, 1); continue; }
      drawPart(q, Math.max(0, fade) * q.al);
    }
  }
  function drawPart(q, al) {
    var c = cx; c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.globalAlpha = al;
    if (q.rod) { c.fillStyle = q.c; rr(c, -q.r / 2, -1.6 * q.z, q.r, 3.2 * q.z, 1.6 * q.z); c.fill(); }
    else if (q.leaf) {
      c.fillStyle = "rgb(" + q.c + ")"; c.beginPath(); c.moveTo(-q.r, 0); c.quadraticCurveTo(0, -q.r * 0.7, q.r, 0); c.quadraticCurveTo(0, q.r * 0.7, -q.r, 0); c.fill();
      c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-q.r * 0.8, 0); c.lineTo(q.r * 0.8, 0); c.stroke();
    } else if (q.drop) {
      var g = c.createRadialGradient(-q.r * 0.3, -q.r * 0.35, q.r * 0.1, 0, 0, q.r);
      g.addColorStop(0, "rgba(255,255,255,.75)"); g.addColorStop(0.25, "rgb(" + q.c + ")"); g.addColorStop(1, "rgb(" + q.c + ")");
      c.rotate(-q.a); c.fillStyle = g; c.beginPath(); c.moveTo(0, -q.r * 1.7); c.bezierCurveTo(q.r, -q.r * 0.4, q.r, q.r, 0, q.r); c.bezierCurveTo(-q.r, q.r, -q.r, -q.r * 0.4, 0, -q.r * 1.7); c.fill();
    } else if (q.shard) {
      c.fillStyle = "rgb(" + q.c + ")"; c.beginPath(); c.moveTo(-q.r, -q.r * 0.3); c.lineTo(q.r * 0.2, -q.r * 0.8); c.lineTo(q.r, q.r * 0.4); c.lineTo(-q.r * 0.3, q.r * 0.7); c.closePath(); c.fill();
      c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.moveTo(-q.r * 0.6, -q.r * 0.3); c.lineTo(q.r * 0.1, -q.r * 0.6); c.lineTo(0, -q.r * 0.1); c.fill();
    } else if (q.berry) {
      for (var b = 0; b < 7; b++) { var a = b / 7 * 6.28; c.fillStyle = b % 2 ? "rgb(" + q.c + ")" : "rgb(198,34,78)"; c.beginPath(); c.arc(Math.cos(a) * q.r * 0.45, Math.sin(a) * q.r * 0.45, q.r * 0.42, 0, 6.28); c.fill(); }
      c.fillStyle = "rgba(255,255,255,.4)"; c.beginPath(); c.arc(-q.r * 0.25, -q.r * 0.3, q.r * 0.18, 0, 6.28); c.fill();
    } else if (q.puff) {
      for (var m = 0; m < 5; m++) { var aa = m / 5 * 6.28; c.fillStyle = "rgb(" + q.c + ")"; c.beginPath(); c.arc(Math.cos(aa) * q.r * 0.5, Math.sin(aa) * q.r * 0.45, q.r * 0.55, 0, 6.28); c.fill(); }
      c.fillStyle = "rgba(196,130,48,.55)"; c.beginPath(); c.arc(q.r * 0.2, q.r * 0.25, q.r * 0.35, 0, 6.28); c.fill();
    } else {
      c.fillStyle = "rgba(" + q.c + ",1)"; c.shadowColor = "rgba(255,255,255,.6)"; c.shadowBlur = q.r * 1.5;
      c.beginPath(); c.arc(0, 0, q.r, 0, 6.28); c.fill();
    }
    c.restore();
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  /* ---------- header ---------- */
  function setupHeader() {
    var h = $("#top"); if (!h) return;
    if (!hasStory) { h.classList.add("solid"); return; }
    var on = function () { h.classList.toggle("solid", scrollY > 40 && (!story || story.getBoundingClientRect().bottom < 80 || !motionOn())); };
    addEventListener("scroll", on, { passive: true }); on();
  }

  function render() {
    applyText();
    if (isHome) {
      renderMenu(); renderBranches(); renderIG(); renderFoot(); renderFlat(); syncFlat();
      renderStory(); if (motionOn()) kick();
    }
    setupLangOptions();
    document.dispatchEvent(new CustomEvent("bt:render", { detail: { lang: lang } }));
    $$(".sec-head, .about-text, .about-media").forEach(function (n) { n.classList.add("rv"); });
    reveal();
  }
  function setupLangOptions() { var s = $("#lang"); if (s) s.value = lang; }

  // style picker in the header: a button that opens the list of style sub-sites
  function setupPick() {
    var b = $("#pickBtn"), m = $("#pickMenu"); if (!b || !m) return;
    function set(open) { b.setAttribute("aria-expanded", open ? "true" : "false"); m.hidden = !open; }
    b.addEventListener("click", function (e) { e.stopPropagation(); set(m.hidden); if (!m.hidden) { var a = m.querySelector("a"); if (a) a.focus(); } });
    document.addEventListener("click", function (e) { if (!m.hidden && !m.contains(e.target)) set(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !m.hidden) { set(false); b.focus(); } });
    m.addEventListener("focusout", function (e) { if (!m.hidden && e.relatedTarget && !m.contains(e.relatedTarget) && e.relatedTarget !== b) set(false); });
  }
  // narrow screens (<=980px): the header keeps the logo, the order button and one menu button;
  // the nav links, style picker, language, motion and sign-in move into the sheet that button opens
  function setupSheet() {
    var btn = $("#menuBtn"), sheet = $("#sheet"), tools = $(".tools"), top = $("#top"); if (!btn || !sheet) return;
    var nav = $("#top nav"), order = $(".order-top"), mq = matchMedia("(max-width: 980px)");
    var parts = [nav, $(".pick"), $('label[for="lang"]'), $("#lang"), $("#motion"), $(".signin")].filter(Boolean);
    function place() {
      if (mq.matches) {
        var row = $(".sheet-row", sheet) || el("div", { "class": "sheet-row" });
        parts.forEach(function (n) { if (n === nav) sheet.insertBefore(n, sheet.firstChild); else row.appendChild(n); });
        sheet.appendChild(row);
      } else {
        set(false);
        parts.forEach(function (n) { if (n === nav) top.insertBefore(n, tools); else tools.insertBefore(n, order); });
      }
    }
    function set(open) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      sheet.hidden = !open; top.classList.toggle("open", open);
    }
    btn.addEventListener("click", function (e) {
      e.stopPropagation(); var open = sheet.hidden; set(open);
      if (open) { var a = sheet.querySelector("a, button, select"); if (a) a.focus(); }
    });
    sheet.addEventListener("click", function (e) { if (e.target.closest && e.target.closest('.nav a')) set(false); });
    document.addEventListener("click", function (e) { if (!sheet.hidden && !sheet.contains(e.target) && e.target !== btn) set(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || sheet.hidden) return;
      var pm = $("#pickMenu"); if (pm && !pm.hidden) return; // the style list closes first
      set(false); btn.focus();
    }, true);
    if (mq.addEventListener) mq.addEventListener("change", place); else mq.addListener(place);
    place();
  }
  /* ---------- LumOU DB: products + site settings edited in admin.html ----------
     Read-only REST call with the public key. Any failure (schema not set up, offline) keeps the data.js menu. */
  function loadDB() {
    var D = window.DB; if (!isHome || !D || !window.fetch) return;
    var h = { apikey: D.key, Authorization: "Bearer " + D.key, "Accept-Profile": D.schema };
    var get = function (q) { return fetch(D.url + "/rest/v1/" + q, { headers: h }).then(function (r) { if (!r.ok) throw r.status; return r.json(); }); };
    get("products?select=*&active=eq.true&order=sort.asc,id.asc").then(function (rows) {
      if (!rows || !rows.length) return;
      var known = CATS.map(function (c) { return c.id; });
      rows = rows.filter(function (r) { return known.indexOf(r.category) >= 0; }); if (!rows.length) return;
      window.MENU = rows.map(function (r) {
        return { cat: r.category, id: r.slug || "", price: r.price == null ? null : +r.price, unit: r.unit || "", img: (r.images || [])[0] || "",
          name: { he: r.name, en: r.name_en || "", ru: r.name_ru || "", ar: r.name_ar || "" } };
      });
      var tabs = $("#tabs");
      if (tabs && !MENU.some(function (p) { return p.cat === tabs.getAttribute("data-cur"); })) tabs.removeAttribute("data-cur");
      if (tabs && !tabs.getAttribute("data-cur") && MENU.length) { var first = CATS.filter(function (c) { return MENU.some(function (p) { return p.cat === c.id; }); })[0]; if (first) tabs.setAttribute("data-cur", first.id); }
      CATS = CATS.filter(function (c) { return MENU.some(function (p) { return p.cat === c.id; }); });
      renderMenu();
    }).catch(function () {});
    get("settings?select=data&id=eq.1").then(function (rows) {
      var d = rows && rows[0] && rows[0].data; if (!d) return;
      ["phone", "whatsapp", "email", "instagram", "facebook"].forEach(function (k) { if (d[k]) B[k] = String(d[k]); });
      if (d.whatsapp) B.whatsappShow = d.whatsappShow || ("0" + String(d.whatsapp).replace(/^972/, "")).replace(/^(\d{3})(\d{3})(\d+)$/, "$1-$2-$3");
      renderBranches(); renderFoot(); reveal();
    }).catch(function () {});
  }

  function init() {
    setupLang(); setupMotion();
    if (hasStory) setupStory();
    setupHeader();
    setupPick();
    setupSheet();
    render();
    loadDB();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
