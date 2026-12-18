/* Scroll films: real 4K footage cut into frames, scrubbed by the scroll on a canvas.
   Films with sound (FILMS[id].audio): the scroll drives the frames and the sound plays in step, after the visitor turns it on.
   Each <section class="film" data-film="id"> gets a sticky stage: canvas, big word, chapter panel, chapter buttons.
   Desktop loads film/<id>/d (3840x2160), phones load film/<id>/m (1080x1920, cropped from the same 4K master).
   With motion off (or reduced motion) the film becomes a list of chapters with a still frame each. */
(function () {
  "use strict";
  var H = document.documentElement, films = [], ROOT = H.getAttribute("data-root") || "";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ss = function (a, b, v) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  var motionOn = function () { return H.getAttribute("data-motion") !== "off"; };
  var pad = function (i) { return String(i).padStart(3, "0"); };
  var el = function (tag, attrs, kids) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) { if (k === "text") e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  };

  function Film(sec) {
    var id = sec.getAttribute("data-film"), F = FILMS[id], N = F.frames;
    var stage = $(".film-stage", sec), cv = $(".film-cv", sec), cx = cv.getContext("2d");
    var word = $(".film-word", sec), panel = $(".film-panel", sec), steps = $(".film-steps", sec), cta = $(".film-cta", sec), bar = $(".film-load i", sec), intro = $(".film-intro", sec);
    var set = null, frames = [], loaded = 0, want = false, W = 0, Hh = 0, DPR = 1, pS = -1, lastIdx = -1, active = -2;
    // F.keep (optional): frame ranges to show, 1-based inclusive; frames outside them are never loaded or drawn.
    // Each chapter (C.f0..C.f1) then scrubs only its own kept frames, so chapter timing stays as written.
    var KEEP = null, CH = null;
    if (F.keep) {
      KEEP = [];
      F.keep.forEach(function (r) { for (var f = r[0]; f <= r[1]; f++) KEEP.push(f - 1); });
      CH = F.chapters.map(function (C) { return KEEP.filter(function (i) { return i >= C.f0 - 1 && i <= C.f1 - 1; }); });
    }
    var me = { sec: sec, tick: tick, resize: resize, render: render, wake: function () { want = true; load(); } };
    // films with a sound track (FILMS[id].audio): the scroll drives the frames, and the sound follows the same moment
    var aud = null, sound = null, still = 0, lastP = -1;
    if (F.audio) {
      aud = new Audio(); aud.preload = "none"; aud.src = ROOT + F.audio;
      sound = el("button", { type: "button", "class": "film-sound", "aria-pressed": "false" }, [el("i", { "aria-hidden": "true" }), el("span")]);
      stage.appendChild(sound);
      sound.addEventListener("click", function () {
        var on = sound.getAttribute("aria-pressed") !== "true";
        sound.setAttribute("aria-pressed", on ? "true" : "false");
        if (on) { aud.preload = "auto"; aud.play().then(function () { aud.pause(); }).catch(function () {}); } else aud.pause();
        soundLabel();
      });
    }
    function soundOn() { return !!sound && sound.getAttribute("aria-pressed") === "true"; }
    function soundLabel() {
      if (!sound) return;
      $("span", sound).textContent = t(soundOn() ? "soundOff" : "soundOn");
      sound.classList.toggle("on", soundOn());
    }
    // while the visitor scrolls forward, the sound plays from the moment the film shows; it stops when the scroll stops
    function syncSound(p) {
      if (!aud || !soundOn() || !motionOn()) return;
      var T = p * F.duration, moving = p - lastP > 0.00005;
      lastP = p;
      if (moving) {
        still = 0;
        if (Math.abs(aud.currentTime - T) > 0.35) { try { aud.currentTime = T; } catch (e) {} }
        if (aud.paused) aud.play().catch(function () {});
      } else if (++still > 14 && !aud.paused) aud.pause();
    }
    function pickSet() { return F.single || innerWidth / innerHeight >= 0.9 ? "d" : "m"; }
    function src(i) { return ROOT + "film/" + id + "/" + set + "/" + pad(i + 1) + ".webp"; }
    function load() {
      var s = pickSet();
      if (!want || s === set) return;
      set = s; frames = new Array(N); loaded = 0; lastIdx = -1;
      var order = [], seen = {};
      var all = KEEP || Array.apply(null, Array(N)).map(function (_, i) { return i; });
      [16, 8, 4, 2, 1].forEach(function (st) { for (var k = 0; k < all.length; k += st) if (!seen[all[k]]) { seen[all[k]] = 1; order.push(all[k]); } });
      var total = all.length;
      var mySet = set, active_ = 0;
      (function next() {
        while (active_ < 6 && order.length) {
          (function (i) {
            var im = new Image(); active_++; im.decoding = "async";
            im.onload = function () {
              active_--; if (mySet !== set) return;
              frames[i] = im; loaded++; kick();
              if (bar) bar.style.transform = "scaleX(" + (loaded / total) + ")";
              if (loaded === total) sec.classList.add("ready");
              lastIdx = -1; next();
            };
            im.onerror = function () { active_--; next(); };
            im.src = src(i);
          })(order.shift());
        }
      })();
    }
    function resize() {
      DPR = Math.min(2, devicePixelRatio || 1); W = stage.clientWidth; Hh = stage.clientHeight;
      cv.width = Math.round(W * DPR); cv.height = Math.round(Hh * DPR); lastIdx = -1;
      load();
    }
    function nearest(i) {
      if (frames[i]) return frames[i];
      for (var d = 1; d < N; d++) { if (frames[i - d]) return frames[i - d]; if (frames[i + d]) return frames[i + d]; }
      return null;
    }
    function cover(im) {
      var iw = im.naturalWidth, ih = im.naturalHeight, s = Math.max(cv.width / iw, cv.height / ih), dw = iw * s, dh = ih * s;
      cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = "high";
      cx.drawImage(im, (cv.width - dw) / 2, (cv.height - dh) / 2, dw, dh);
    }
    // one sharp frame at a time (no blending: mixing two frames looks soft)
    function frameAt(p) {
      if (!CH) return clamp(Math.round(p * (N - 1)), 0, N - 1);
      var c = chapterAt(p), C = F.chapters[c], L = CH[c], u = clamp((p - C.from) / (C.to - C.from), 0, 1);
      return L[clamp(Math.round(u * (L.length - 1)), 0, L.length - 1)];
    }
    function draw(p) {
      var idx = frameAt(p), im = nearest(idx);
      if (!im || (idx === lastIdx && frames[idx])) return;
      lastIdx = frames[idx] ? idx : -1;
      cover(im);
    }
    function progress() {
      var r = sec.getBoundingClientRect(), span = r.height - innerHeight;
      return span > 0 ? clamp(-r.top / span, 0, 1) : 0;
    }
    function chapterAt(p) { for (var i = 0; i < F.chapters.length; i++) if (p < F.chapters[i].to || i === F.chapters.length - 1) return i; return 0; }

    function tick() {
      var r = sec.getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight + 50) { if (aud && !aud.paused) aud.pause(); return false; }
      var p = progress();
      if (pS < 0) pS = p;
      pS += (p - pS) * 0.16;
      if (Math.abs(p - pS) < 0.0002) pS = p;
      var c = chapterAt(pS), C = F.chapters[c], u = clamp((pS - C.from) / (C.to - C.from), 0, 1);
      draw(pS); syncSound(pS);
      if (c !== active) { active = c; setChapter(); }
      var showIntro = F.intro && c === 0;
      var last = c === F.chapters.length - 1;
      var po = (showIntro ? ss(0.52, 0.66, u) : ss(0.04, 0.2, u)) * (last ? 1 : 1 - ss(0.84, 0.97, u));
      panel.style.opacity = po.toFixed(3);
      panel.style.transform = "translate3d(0," + ((1 - po) * 18).toFixed(1) + "px,0)";
      fillWords(c, u);
      Array.prototype.forEach.call(steps.querySelectorAll(".st-bar i"), function (bar, k) { var Ck = F.chapters[k]; bar.style.transform = "scaleX(" + clamp((pS - Ck.from) / (Ck.to - Ck.from), 0, 1).toFixed(4) + ")"; });
      var wo = ss(0, 0.18, u) * (c === F.chapters.length - 1 ? 1 : 1 - ss(0.85, 1, u));
      if (showIntro) wo *= ss(0.6, 0.9, u);
      if (word) word.style.opacity = (wo * 0.9).toFixed(3);
      if (word) word.style.transform = "translate3d(" + ((u - 0.5) * (H.dir === "rtl" ? 6 : -6)).toFixed(2) + "vw,0,0) scale(" + (1.06 - u * 0.06).toFixed(4) + ")";
      if (intro) {
        var io = showIntro ? ss(0.12, 0.45, u) : 1;
        intro.style.opacity = (1 - io).toFixed(3);
        intro.style.transform = "translate3d(0," + (-io * 8).toFixed(2) + "vh,0)";
        intro.style.pointerEvents = io > 0.5 ? "none" : "";
        // the stage list waits until the intro copy has gone, so the two never sit on top of each other (phones)
        var so = ss(0.7, 1, io); steps.style.opacity = so.toFixed(3);
        steps.style.pointerEvents = so > 0.5 ? "" : "none";
      }
      var ctaOn = c === F.chapters.length - 1 && u > 0.35;
      cta.classList.toggle("on", ctaOn); stage.classList.toggle("cta-on", ctaOn);
      return Math.abs(p - pS) > 0.0002 || lastIdx < 0 || (!!aud && !aud.paused);
    }
    function setChapter() {
      var C = F.chapters[active];
      if (word) word.textContent = tr(C.word);
      $(".fp-idx", panel).textContent = String(active + 1).padStart(2, "0") + " \u2014 " + String(F.chapters.length).padStart(2, "0");
      $(".fp-name", panel).textContent = tr(C.name);
      $(".fp-line", panel).textContent = tr(C.line);
      Array.prototype.forEach.call(steps.querySelectorAll("button"), function (b, k) {
        if (k === active) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
        b.parentNode.classList.toggle("on", k === active);
      });
    }
    function jump(k) {
      var r = sec.getBoundingClientRect(), span = r.height - innerHeight, C = F.chapters[k];
      var target = scrollY + r.top + span * (C.from + (C.to - C.from) * (F.intro && k === 0 ? 0.9 : 0.45));
      scrollTo({ top: target, behavior: motionOn() ? "smooth" : "auto" });
    }
    // a stage line like "Whipped by *steam*": the word between stars gets the film's accent colour
    // each word is its own span, so the active line can fill word by word as the stage plays (tick → fillWords)
    function tagEl(C) {
      var txt = tr(C.tag || C.name), span = el("span", { "class": "st-t" });
      txt.split(/(\*[^*]+\*)/).forEach(function (part) {
        if (!part) return;
        var accent = part.charAt(0) === "*", host = accent ? el("em") : span;
        (accent ? part.slice(1, -1) : part).split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          if (/^\s+$/.test(w)) host.appendChild(document.createTextNode(w)); else host.appendChild(el("span", { "class": "w", text: w }));
        });
        if (accent) span.appendChild(host);
      });
      return span;
    }
    // the active stage line lights up one word at a time over the first part of its stage; earlier stages stay lit
    function fillWords(c, u) {
      Array.prototype.forEach.call(steps.children, function (li, k) {
        var ws = li.querySelectorAll(".w"), n = ws.length, lit = k < c ? n : k > c ? 0 : u < 0.03 ? 0 : Math.max(1, Math.ceil(ss(0.03, 0.7, u) * n - 0.35));
        li.classList.toggle("done", k < c);
        for (var j = 0; j < n; j++) ws[j].classList.toggle("lit", j < lit);
      });
    }
    function render() {
      if (F.accent) sec.style.setProperty("--accent", F.accent);
      // chapter buttons (real controls), the flat list, and texts in the current language
      steps.innerHTML = "";
      F.chapters.forEach(function (C, k) {
        // numbered stage label + a dot on the stepper line (the stages are a real sequence)
        var num = el("span", { "class": "st-n", "aria-hidden": "true", text: String(k + 1).padStart(2, "0") });
        var b = el("button", { type: "button" }, [el("span", { "class": "st-row" }, [num, tagEl(C)]), el("span", { "class": "st-bar", "aria-hidden": "true" }, [el("i")])]);
        b.addEventListener("click", function () { jump(k); });
        steps.appendChild(el("li", {}, [el("span", { "class": "st-dot", "aria-hidden": "true" }), b]));
      });
      steps.setAttribute("aria-label", tr(F.title));
      var list = $(".film-flat ol", sec); list.innerHTML = "";
      F.chapters.forEach(function (C) {
        list.appendChild(el("li", {}, [
          el("img", { src: ROOT + "film/" + id + "/d/" + pad(C.still) + ".webp", alt: "", loading: "lazy", width: "3840", height: "2160" }),
          el("h3", { text: tr(C.name) }), el("p", { text: tr(C.line) })
        ]));
      });
      $(".film-flat h2", sec).textContent = tr(F.title);
      var a = $("a", cta); a.href = F.cta.href; $(".fc-t", a).textContent = t(F.cta.key);
      if (F.cta.ext) { a.target = "_blank"; a.rel = "noopener"; }
      if (intro) intro.style.backgroundImage = motionOn() ? "" : 'url("' + ROOT + 'film/' + id + '/d/' + pad(F.chapters[0].still) + '.webp")';
      if (aud && !motionOn()) aud.pause();
      soundLabel();
      active = -2; lastIdx = -1;
    }
    return me;
  }

  var running = false;
  function loop() {
    if (!motionOn()) { running = false; return; }
    var busy = false;
    films.forEach(function (f) { if (f.tick()) busy = true; });
    if (busy) requestAnimationFrame(loop); else running = false;
  }
  function kick() { if (!running && motionOn()) { running = true; requestAnimationFrame(loop); } }

  function init() {
    if (!window.FILMS) return;
    Array.prototype.forEach.call(document.querySelectorAll(".film[data-film]"), function (s) { films.push(Film(s)); });
    if (!films.length) return;
    films.forEach(function (f) { f.render(); f.resize(); });
    // load a film's frames once it comes within ~1.5 screens
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { films.forEach(function (f) { if (f.sec === e.target) { f.wake(); kick(); } }); } }); }, { rootMargin: "150% 0px 150% 0px" });
    films.forEach(function (f) { io.observe(f.sec); });
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", function () { films.forEach(function (f) { f.resize(); }); kick(); });
    document.addEventListener("bt:render", function () { films.forEach(function (f) { f.render(); }); kick(); });
    document.addEventListener("bt:motion", function (e) { films.forEach(function (f) { f.render(); if (e.detail.on) f.wake(); }); kick(); });
    kick();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
