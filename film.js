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
    var tLast = 0, set = null, frames = [], loaded = 0, want = false, W = 0, Hh = 0, DPR = 1, pS = -1, lastIdx = -1, active = -2;
    // F.keep (optional): frame ranges to show, 1-based inclusive; frames outside them are never loaded or drawn.
    // Each chapter (C.f0..C.f1) then scrubs only its own kept frames, so chapter timing stays as written.
    var KEEP = null, CH = null;
    if (F.keep) {
      KEEP = [];
      F.keep.forEach(function (r) { for (var f = r[0]; f <= r[1]; f++) KEEP.push(f - 1); });
      CH = F.chapters.map(function (C) { return KEEP.filter(function (i) { return i >= C.f0 - 1 && i <= C.f1 - 1; }); });
    }
    var me = { sec: sec, tick: tick, resize: resize, render: render, wake: function () { want = true; load(); preloadLoops(false); },
      preload: function () { if (want) preloadLoops(true); }, stop: function () { stopLoops(); },
      loop: function () { var L = loops[hold]; return { hold: hold, t: L ? +L.v.currentTime.toFixed(2) : 0, playing: !!(L && !L.v.paused && L.go), live: live }; } };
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
    function cover(im, w, h, alpha, z) {
      var iw = w || im.naturalWidth, ih = h || im.naturalHeight, s = Math.max(cv.width / iw, cv.height / ih) * (z || 1), dw = iw * s, dh = ih * s;
      var fy = z > 1 ? (F.heroFocus || 0.5) : 0.5, y0 = clamp(cv.height / 2 - fy * dh, cv.height - dh, 0);
      cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = "high";
      cx.globalAlpha = alpha == null ? 1 : alpha;
      cx.drawImage(im, (cv.width - dw) / 2, y0, dw, dh);
      cx.globalAlpha = 1;
    }
    // one sharp frame at a time (no blending: mixing two frames looks soft).
    // Living holds (2026-12-20, "אין כאן וידאו"): each chapter scrubs to its still frame, HOLDS there while a loop of
    // the same real footage plays over it (film/<id>/loop/h<k>-<d|m>.mp4, an eased ping-pong that opens on that exact
    // frame), then scrubs on. A film with an intro also holds on its first frame, so the hero moves as the page opens.
    var HA = 0.42, HB = 0.72, HERO = 0.14, INA = 0.5, INB = 0.8;
    function seg(p) {
      var c = chapterAt(p), C = F.chapters[c], u = clamp((p - C.from) / (C.to - C.from), 0, 1);
      var L = CH ? CH[c] : null, a, b, st;
      if (L) { a = 0; b = L.length - 1; st = L.indexOf(C.still - 1); if (st < 0) st = Math.round(b / 2); }
      else { a = Math.round(C.from * (N - 1)); b = Math.round(C.to * (N - 1)); st = clamp(C.still - 1, a, b); }
      var intro0 = F.intro && c === 0, ha = intro0 ? INA : HA, hb = intro0 ? INB : HB, pos, h = -1;
      if (intro0 && u <= HERO) { pos = a; h = 0; }
      else if (u < ha) { var s0 = intro0 ? HERO : 0; pos = a + (st - a) * ss(s0, ha, u); }
      else if (u <= hb) { pos = st; h = (F.intro ? 1 : 0) + c; }
      else pos = st + (b - st) * ss(hb, 1, u);
      var i = Math.round(pos);
      return { idx: L ? L[clamp(i, 0, L.length - 1)] : clamp(i, 0, N - 1), h: h };
    }
    function frameAt(p) { return seg(p).idx; }
    // F.heroZoom (landscape screens only): the opening hold is framed closer on the product, so its motion fills the
    // screen from second 1; the zoom eases back to the film's own framing while the first chapter scrubs in.
    function zoomAt(p) {
      if (!F.heroZoom || !F.intro || !Hh || W / Hh < 0.9 || chapterAt(p) !== 0) return 1;
      var C = F.chapters[0], u = clamp((p - C.from) / (C.to - C.from), 0, 1);
      return 1 + (F.heroZoom - 1) * (1 - ss(HERO, INA, u));
    }
    var lastZ = 1;
    // ---- hold loops: hidden muted inline videos, drawn onto the canvas over the still
    var LV = "5", loops = [], hold = -1, holdAt = 0, wd = 0, vLast = -1, live = false;
    var nLoops = F.chapters.length + (F.intro ? 1 : 0);
    function vset() { return F.single ? "d" : pickSet(); }
    function loopEl(k) {
      var L = loops[k];
      if (!L) {
        var v = document.createElement("video");
        v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = "none"; v.tabIndex = -1;
        v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
        v.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none";
        L = loops[k] = { v: v, set: "", go: false };
        v.addEventListener("playing", function () { L.go = true; });
        document.body.appendChild(v);
      }
      var st = vset();
      if (L.set !== st) { L.set = st; L.go = false; L.v.src = ROOT + "film/" + id + "/loop/h" + k + "-" + st + ".mp4?v=" + LV; }
      return L;
    }
    function preloadLoops(all) { for (var k = 0; k < (all ? nLoops : 1); k++) { var L = loopEl(k); if (L.v.preload !== "auto") L.v.preload = "auto"; } }
    function play(L) { var pr = L.v.play(); if (pr && pr.catch) pr.catch(function () {}); }
    function setHold(h) {
      if (h === hold) return;
      var prev = loops[hold]; hold = h; holdAt = performance.now();
      if (prev) setTimeout(function () { if (loops[hold] !== prev) prev.v.pause(); }, 400);
      if (h < 0) { if (live) { live = false; lastIdx = -1; } return; }
      var L = loopEl(h); L.v.preload = "auto"; L.go = false;
      try { L.v.currentTime = 0; } catch (e) {}
      play(L);
    }
    function stopLoops() { loops.forEach(function (L) { if (L) L.v.pause(); }); hold = -1; if (live) { live = false; lastIdx = -1; } }
    function liveLoop() {
      var L = loops[hold], now = performance.now(); if (!L) return null;
      if (L.v.paused && now - wd > 700) { wd = now; play(L); }
      if (!L.go && !L.v.paused && L.v.readyState >= 3 && L.v.currentTime > 0) L.go = true;
      if (!L.go || L.v.readyState < 2 || !L.v.videoWidth) { holdAt = now; return null; }
      return { v: L.v, a: clamp((now - holdAt) / 450, 0, 1) };
    }
    function draw(p) {
      var sg = seg(p), idx = sg.idx, im = nearest(idx), z = zoomAt(p), zc = Math.abs(z - lastZ) > 0.0005;
      lastZ = z;
      setHold(sg.h);
      var lv = sg.h >= 0 ? liveLoop() : null;
      if (lv && lv.a >= 1) {                       // the loop alone: repaint on each new video frame
        if (live && lv.v.currentTime === vLast && !zc) return;
        live = true; vLast = lv.v.currentTime; cover(lv.v, lv.v.videoWidth, lv.v.videoHeight, 1, z); return;
      }
      if (!im) return;
      if (!lv && !live && idx === lastIdx && frames[idx] && !zc) return;
      lastIdx = frames[idx] ? idx : -1; live = !!lv;
      cover(im, 0, 0, 1, z);
      if (lv) cover(lv.v, lv.v.videoWidth, lv.v.videoHeight, lv.a, z);   // crossfade in over the last scrub frame
    }
    function progress() {
      var r = sec.getBoundingClientRect(), span = r.height - innerHeight;
      return span > 0 ? clamp(-r.top / span, 0, 1) : 0;
    }
    function chapterAt(p) { for (var i = 0; i < F.chapters.length; i++) if (p < F.chapters[i].to || i === F.chapters.length - 1) return i; return 0; }

    function tick() {
      var r = sec.getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight + 50) { if (aud && !aud.paused) aud.pause(); if (hold >= 0) stopLoops(); return false; }
      var p = progress(), now = performance.now(), dt = Math.min(64, now - (tLast || now)); tLast = now;
      if (pS < 0) pS = p;
      pS += (p - pS) * (1 - Math.exp(-dt / 140));   // time-based glide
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
      return Math.abs(p - pS) > 0.0002 || lastIdx < 0 || hold >= 0 || (!!aud && !aud.paused);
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
      var target = scrollY + r.top + span * (C.from + (C.to - C.from) * (F.intro && k === 0 ? 0.64 : 0.56));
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
      if (!motionOn()) stopLoops();
      soundLabel();
      active = -2; lastIdx = -1;
    }
    return me;
  }

  var running = false;
  function loop() {
    if (!motionOn()) { running = false; films.forEach(function (f) { f.stop(); }); return; }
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
    var pre = function () { films.forEach(function (f) { f.preload(); }); };
    if (document.readyState === "complete") setTimeout(pre, 300); else addEventListener("load", pre);
    window.BTFilm = { loop: function () { return films[0] && films[0].loop(); }, n: function () { return films.length; } };
    addEventListener("resize", function () { films.forEach(function (f) { f.resize(); }); kick(); });
    document.addEventListener("bt:render", function () { films.forEach(function (f) { f.render(); }); kick(); });
    document.addEventListener("bt:motion", function (e) { films.forEach(function (f) { f.render(); if (e.detail.on) f.wake(); }); kick(); });
    kick();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
