/* BakeryTeIyzhak: i18n, the scroll film, menu, branches, Instagram strip. Vanilla JS, no network calls. */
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
      motionLabel(); syncFlat(); if (m === "on") kick(); else stillFrame();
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
  function syncFlat() { var f = $("#flat"); if (f) f.classList.toggle("show", !motionOn()); }

  var io;
  function reveal() {
    if (!("IntersectionObserver" in window)) { $$(".rv").forEach(function (n) { n.classList.add("in"); }); return; }
    io = io || new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px 6% 0px" });
    $$(".rv:not(.in)").forEach(function (n) { io.observe(n); });
  }

  /* ---------- the scroll film ---------- */
  var story, stage, plate, imgs = [], vids = [], introV = null, cv, cx, W = 0, Hh = 0, DPR = 1, parts = [], idx = -2, pS = 0, lastP = 0, vel = 0, ptr = { x: -9999, y: -9999, tx: 0, ty: 0 };
  var T0 = 0.085, T1 = 0.87, N, L;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ss = function (a, b, v) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

  function setupStory() {
    story = $("#story"); stage = $("#stage"); plate = $("#plate"); cv = $("#fx"); cx = cv.getContext("2d");
    N = STORY.length; L = (T1 - T0) / N;
    STORY.concat([FINALE]).forEach(function (s, i) {
      var im = el("img", { src: ROOT + "img/story/" + s.key + ".jpg", alt: "", "class": s.key, width: "800", height: "800", decoding: "async" });
      if (i > 1) im.loading = "lazy";
      plate.appendChild(im); imgs.push(im);
      // living stop (2026-12-20, "כל האופציות צריך להיות וידאו"): a real video loop of this very photo (AI video image-to-video,
      // start image = the photo, eased back to frame 0) plays over it while it is on stage; the photo stays under it.
      var v = mkVideo(ROOT + "img/story/v/" + s.key + "-" + vset() + ".mp4", i < 2 ? "auto" : "none");
      v.className = s.key + " lv"; plate.appendChild(v); vids.push(v);
    });
    // the opening: the 12-sufganiya box, alive, beside the title
    introV = $(".intro-v");
    if (introV) { introV.poster = ROOT + "img/story/box.jpg"; prepVideo(introV); introV.src = ROOT + "img/story/v/box-" + vset() + ".mp4"; introV.preload = "auto"; }
    var d = $("#dots"); STORY.forEach(function () { d.appendChild(el("li")); });
    resize();
    addEventListener("resize", resize);
    addEventListener("pointermove", function (e) { ptr.x = e.clientX; ptr.y = e.clientY; ptr.tx = e.clientX / innerWidth - .5; ptr.ty = e.clientY / innerHeight - .5; }, { passive: true });
    addEventListener("scroll", kick, { passive: true });
    stillFrame(); kick();
  }
  window.BTSup = { vids: function () { return vids.map(function (v) { return { t: +v.currentTime.toFixed(2), paused: v.paused, o: v.style.opacity }; }); },
    intro: function () { return introV ? { t: +introV.currentTime.toFixed(2), paused: introV.paused } : null; } };
  function vset() { return Math.min(innerWidth, innerHeight * 1.2) < 700 ? "m" : "d"; }
  function prepVideo(v) {
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.tabIndex = -1;
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
    v.addEventListener("playing", function () { v._go = true; });
    return v;
  }
  function mkVideo(src, pre) { var v = prepVideo(document.createElement("video")); v.preload = pre; v.src = src; return v; }
  function vPlay(v) { if (v.paused) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } }
  function vStop(v, rewind) { if (!v.paused) v.pause(); if (rewind && v.currentTime > 0) { try { v.currentTime = 0; } catch (e) {} } v._go = false; }
  function resize() {
    if (!cv) return;
    DPR = Math.min(2, devicePixelRatio || 1); W = stage.clientWidth; Hh = stage.clientHeight;
    cv.width = W * DPR; cv.height = Hh * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  function progress() {
    var r = story.getBoundingClientRect(), span = r.height - innerHeight;
    return span > 0 ? clamp(-r.top / span, 0, 1) : 0;
  }
  var running = false;
  function kick() { if (!running && motionOn() && story) { running = true; requestAnimationFrame(frame); } }
  function stillFrame() {
    if (!imgs.length) return;
    imgs.forEach(function (im, i) { im.style.opacity = i === 0 ? "" : "0"; im.style.transform = "scale(1.1) translateY(12%)"; im.style.filter = ""; });
    vids.forEach(function (v) { v.style.opacity = "0"; vStop(v, true); });
    if (introV) { if (motionOn()) vPlay(introV); else vStop(introV, true); }
    $("#intro").style.opacity = 1; $("#intro").style.transform = "";
    parts.length = 0; if (cx) cx.clearRect(0, 0, W, Hh);
    stage.style.removeProperty("--tone");
  }

  function frame(now) {
    if (!motionOn()) { running = false; stillFrame(); return; }
    var p = progress();
    pS += (p - pS) * 0.14;
    vel = vel * 0.85 + (pS - lastP) * 60; lastP = pS;
    draw(pS, now || 0);
        var r = story.getBoundingClientRect(), visible = r.bottom > 0 && r.top < innerHeight;
    if (!visible) { running = false; return; }
    requestAnimationFrame(frame);
  }
  
  function draw(p, now) {
    var intro = $("#intro");
    var io_ = ss(0.0, 0.07, p);
    intro.style.opacity = String(1 - io_);
    intro.style.transform = "translate3d(0," + (-io_ * 14) + "vh,0) scale(" + (1 - io_ * 0.06) + ")";
    intro.style.pointerEvents = io_ > 0.5 ? "none" : "";
    if (introV) { if (io_ < 0.999) vPlay(introV); else vStop(introV, false); }
    $("#storyTitle").style.opacity = String(ss(T0 - 0.01, T0 + 0.02, p) * (1 - ss(T0 + L * 0.7, T0 + L * 0.95, p)));
    $("#dots").style.opacity = String(ss(T0 - 0.02, T0 + 0.01, p) * (1 - ss(T1, T1 + 0.03, p)));

    // which flavour, and where inside it
    var raw = (p - T0) / L, i = clamp(Math.floor(raw), 0, N - 1), u = p < T0 ? 0 : clamp(raw - i, 0, 1);
    var inFinale = p >= T1;
    var active = p < T0 ? -1 : inFinale ? N : i;

    // pastries
    imgs.forEach(function (im, k) {
      var s = k < N ? STORY[k] : { s: 1.08 };
      var start = k === 0 ? 0.015 : T0 + k * L, enter, exit;
      if (k === 0) enter = ss(0.015, T0 + L * 0.12, p);
      else enter = ss(start - L * 0.16, start + L * 0.14, p);
      exit = k === N ? 0 : ss(T0 + (k + 1) * L - L * 0.14, T0 + (k + 1) * L + L * 0.16, p);
      var o = enter * (1 - exit);
      var v = vids[k];
      if (o <= 0.001) { if (im.style.opacity !== "0") { im.style.opacity = "0"; v.style.opacity = "0"; } vStop(v, true); return; }
      var tilt = clamp(vel * 40, -10, 10);
      // the motion at a stop is the real video loop now (2026-12-20); code only moves the pastry in and out
      var sc = s.s * (0.78 + 0.22 * enter) * (1 + 0.18 * exit);
      var rot = (1 - enter) * -18 + exit * 14 + tilt + ptr.tx * 4;
      var ty = (1 - enter) * (k === 0 ? 34 : 10) - exit * 6 + ptr.ty * -2;
      var tx = ptr.tx * -2.5;
      var tf = "translate3d(" + tx + "%," + ty + "%,0) rotate(" + rot.toFixed(2) + "deg) scale(" + sc.toFixed(4) + ")";
      var fl = exit > 0.01 ? "blur(" + (exit * 10).toFixed(1) + "px)" : "";
      im.style.opacity = String(o); im.style.transform = tf; im.style.filter = fl;
      if (v.preload !== "auto") v.preload = "auto";
      if (vids[k + 1] && vids[k + 1].preload !== "auto") vids[k + 1].preload = "auto";
      vPlay(v);
      v.style.opacity = v._go && v.readyState >= 2 ? String(o) : "0"; v.style.transform = tf; v.style.filter = fl;
    });

    // text panel, word, tone, dots, cta
    if (active !== idx) { idx = active; onChange(); }
    var panel = $("#panel"), fin = $("#finale");
    var po = active >= 0 && !inFinale ? ss(0.1, 0.24, u) * (1 - ss(0.8, 0.94, u)) : 0;
    panel.style.opacity = String(po);
    panel.style.transform = "translate3d(0," + ((1 - po) * 22) + "px,0)";
    var fo = ss(T1 + 0.015, T1 + 0.05, p);
    fin.style.opacity = String(fo); fin.style.transform = "translate3d(0," + ((1 - fo) * 22) + "px,0)";
    var wo = active >= 0 && !inFinale ? ss(0.0, 0.16, u) * (1 - ss(0.86, 1, u)) : 0;
    var word = stage.querySelector(".word");
    word.style.opacity = String(wo);
    stage.style.setProperty("--fill", (100 - ss(0.08, 0.8, u) * 100).toFixed(1) + "%");
    stage.style.setProperty("--wx", ((u - 0.5) * (H.dir === "rtl" ? 9 : -9) + 1.2 * Math.sin(now / 1900)).toFixed(2) + "vw");
    $(".story-cta").classList.toggle("on", (active >= 0 && !inFinale && po > 0.5) || fo > 0.5);

    // particles: a steady fall plus extra while scrolling
    var fx = active < 0 ? "flour" : inFinale ? "finale" : STORY[active].fx;
    var rate = (active < 0 ? 0.9 : inFinale ? 0.9 : 0.6) + Math.min(1.6, Math.abs(vel) * 90);
    if (p > 0.995 && Math.abs(vel) < 0.001) rate = 0.15;
    emitN(fx, rate);
    stepParts();
  }

  function onChange() {
    var d = $$("#dots li"); d.forEach(function (n, k) { n.classList.toggle("on", k === idx); });
    var cta = $("#storyCta"), txt = $("#storyCtaText");
    if (idx >= 0 && idx < N) {
      var s = STORY[idx];
      $("#pIdx").textContent = String(idx + 1).padStart(2, "0") + " / " + String(N).padStart(2, "0");
      $("#pName").textContent = tr(s.name);
      $("#pLine").textContent = tr(s.line);
      $("#pPrice").textContent = money(s.price);
      $("#wordO").textContent = $("#wordF").textContent = tr(s.word);
      stage.style.setProperty("--tone", s.tone);
      cta.href = B.product(s.id); txt.textContent = t("orderLong");
      cta.setAttribute("aria-label", t("orderLong") + ": " + tr(s.name) + " " + t("newTab"));
      burst(s.fx, 70);
    } else if (idx === N) {
      $("#fName").textContent = tr(FINALE.name);
      $("#fPrice").textContent = money(FINALE.price);
      stage.style.setProperty("--tone", "#E7DED1");
      cta.href = B.product(FINALE.id); txt.textContent = t("finaleCta");
      cta.setAttribute("aria-label", t("finaleCta") + ": " + tr(FINALE.name) + " " + t("newTab"));
      burst("finale", 140);
    } else {
      stage.style.removeProperty("--tone");
      cta.href = B.order; txt.textContent = t("orderLong"); cta.removeAttribute("aria-label");
    }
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
  function plateCenter() { var r = plate.getBoundingClientRect(), s = stage.getBoundingClientRect(); return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2, r: r.width / 2 }; }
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
    var sr = stage.getBoundingClientRect(), px = ptr.x - sr.left, py = ptr.y - sr.top;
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
      idx = -2; if (motionOn()) kick();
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
