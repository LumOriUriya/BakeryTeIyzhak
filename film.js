/* Scroll films: real 4K footage cut into frames, scrubbed by the scroll on a canvas.
   Video films (FILMS[id].video): one video with sound; each chapter plays its own time range (t0..t1) when the scroll reaches it.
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
    var me = { sec: sec, tick: tick, resize: resize, render: render, wake: function () { want = true; load(); } };
    // video films (the client's own clips, with sound): each chapter plays its part of one video in real time
    var vid = null, vChap = -1, sound = null;
    if (F.video) {
      sec.classList.add("is-video");
      vid = el("video", { "class": "film-vid", playsinline: "", muted: "", preload: "metadata", "aria-hidden": "true", poster: ROOT + "film/" + id + "/d/" + pad(F.chapters[0].still) + ".webp" });
      vid.muted = true; vid.src = ROOT + F.video;
      if (F.vx != null) vid.style.objectPosition = (F.vx * 100) + "% 50%";
      stage.insertBefore(vid, cv);
      sound = el("button", { type: "button", "class": "film-sound", "aria-pressed": "false" }, [el("i", { "aria-hidden": "true" }), el("span")]);
      stage.appendChild(sound);
      sound.addEventListener("click", function () {
        vid.muted = !vid.muted; soundLabel();
        if (!vid.muted && vid.paused && vChap >= 0 && vid.currentTime < F.chapters[vChap].t1 - 0.1) vid.play().catch(function () {});
      });
      vid.addEventListener("timeupdate", vtime);
      vid.addEventListener("canplaythrough", function () { sec.classList.add("ready"); });
    }
    function soundLabel() {
      if (!sound) return;
      sound.setAttribute("aria-pressed", vid.muted ? "false" : "true");
      $("span", sound).textContent = t(vid.muted ? "soundOn" : "soundOff");
      sound.classList.toggle("on", !vid.muted);
    }
    function vtime() {
      if (vChap < 0) return;
      var C = F.chapters[vChap], tt = vid.currentTime;
      if (tt >= C.t1 - 0.06 && !vid.paused) vid.pause();
      Array.prototype.forEach.call(steps.querySelectorAll("i"), function (bar, k) {
        var Ck = F.chapters[k], f = k < vChap ? 1 : k > vChap ? 0 : clamp((tt - Ck.t0) / (Ck.t1 - Ck.t0), 0, 1);
        bar.style.transform = "scaleX(" + f.toFixed(4) + ")";
      });
    }
    function vplay(c, ok) {
      if (!ok) { if (vChap !== -1) { vChap = -1; vid.pause(); try { vid.currentTime = F.chapters[0].t0; } catch (e) {} } return; }
      if (vChap === c) return;
      vChap = c; vid.preload = "auto";
      try { vid.currentTime = F.chapters[c].t0; } catch (e) {}
      vid.play().catch(function () {});
    }

    function pickSet() { return innerWidth / innerHeight < 0.9 ? "m" : "d"; }
    function src(i) { return ROOT + "film/" + id + "/" + set + "/" + pad(i + 1) + ".webp"; }
    function load() {
      if (vid) { if (want) vid.preload = "auto"; return; }
      var s = pickSet();
      if (!want || s === set) return;
      set = s; frames = new Array(N); loaded = 0; lastIdx = -1;
      var order = [], seen = {};
      [16, 8, 4, 2, 1].forEach(function (st) { for (var i = 0; i < N; i += st) if (!seen[i]) { seen[i] = 1; order.push(i); } });
      var mySet = set, active_ = 0;
      (function next() {
        while (active_ < 6 && order.length) {
          (function (i) {
            var im = new Image(); active_++; im.decoding = "async";
            im.onload = function () {
              active_--; if (mySet !== set) return;
              frames[i] = im; loaded++; kick();
              if (bar) bar.style.transform = "scaleX(" + (loaded / N) + ")";
              if (loaded === N) sec.classList.add("ready");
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
    function draw(p) {
      var idx = clamp(Math.round(p * (N - 1)), 0, N - 1), im = nearest(idx);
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
      if (r.bottom < -50 || r.top > innerHeight + 50) { if (vid && vChap !== -1) { vChap = -1; vid.pause(); } return false; }
      var p = progress();
      if (pS < 0) pS = p;
      pS += (p - pS) * 0.16;
      if (Math.abs(p - pS) < 0.0002) pS = p;
      var c = chapterAt(pS), C = F.chapters[c], u = clamp((pS - C.from) / (C.to - C.from), 0, 1);
      if (vid) vplay(c, !(F.intro && c === 0 && u < 0.45)); else draw(pS);
      if (c !== active) { active = c; setChapter(); }
      var showIntro = F.intro && c === 0;
      var last = c === F.chapters.length - 1;
      var po = (showIntro ? ss(0.52, 0.66, u) : ss(0.04, 0.2, u)) * (last ? 1 : 1 - ss(0.84, 0.97, u));
      panel.style.opacity = po.toFixed(3);
      panel.style.transform = "translate3d(0," + ((1 - po) * 18).toFixed(1) + "px,0)";
      if (!vid) Array.prototype.forEach.call(steps.querySelectorAll("i"), function (bar, k) { var Ck = F.chapters[k]; bar.style.transform = "scaleX(" + clamp((pS - Ck.from) / (Ck.to - Ck.from), 0, 1).toFixed(4) + ")"; });
      var wo = ss(0, 0.18, u) * (c === F.chapters.length - 1 ? 1 : 1 - ss(0.85, 1, u));
      if (showIntro) wo *= ss(0.6, 0.9, u);
      if (word) word.style.opacity = (wo * 0.9).toFixed(3);
      if (word) word.style.transform = "translate3d(" + ((u - 0.5) * (H.dir === "rtl" ? 6 : -6)).toFixed(2) + "vw,0,0) scale(" + (1.06 - u * 0.06).toFixed(4) + ")";
      if (intro) {
        var io = showIntro ? ss(0.12, 0.45, u) : 1;
        intro.style.opacity = (1 - io).toFixed(3);
        intro.style.transform = "translate3d(0," + (-io * 8).toFixed(2) + "vh,0)";
        intro.style.pointerEvents = io > 0.5 ? "none" : "";
      }
      cta.classList.toggle("on", c === F.chapters.length - 1 && u > 0.35);
      return Math.abs(p - pS) > 0.0002 || (!vid && lastIdx < 0);
    }
    function setChapter() {
      var C = F.chapters[active];
      if (word) word.textContent = tr(C.word);
      $(".fp-idx", panel).textContent = String(active + 1).padStart(2, "0") + " \u2014 " + String(F.chapters.length).padStart(2, "0");
      $(".fp-name", panel).textContent = tr(C.name);
      $(".fp-line", panel).textContent = tr(C.line);
      Array.prototype.forEach.call(steps.querySelectorAll("button"), function (b, k) {
        if (k === active) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      });
    }
    function jump(k) {
      var r = sec.getBoundingClientRect(), span = r.height - innerHeight, C = F.chapters[k];
      var target = scrollY + r.top + span * (C.from + (C.to - C.from) * (F.intro && k === 0 ? 0.9 : 0.45));
      scrollTo({ top: target, behavior: motionOn() ? "smooth" : "auto" });
    }
    function render() {
      // chapter buttons (real controls), the flat list, and texts in the current language
      steps.innerHTML = "";
      F.chapters.forEach(function (C, k) {
        var b = el("button", { type: "button" }, [el("span", { "class": "st-bar", "aria-hidden": "true" }, [el("i")]), el("span", { "class": "st-t", text: tr(C.name) })]);
        b.addEventListener("click", function () { jump(k); });
        steps.appendChild(el("li", {}, [b]));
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
      if (vid) {
        // motion off: a normal player with controls (sound plays when the visitor presses play)
        var off = !motionOn();
        vid.controls = off; vid.setAttribute("aria-hidden", off ? "false" : "true");
        if (off) { vChap = -1; vid.pause(); vid.muted = false; vid.setAttribute("aria-label", tr(F.title)); vid.preload = "metadata"; }
        else vid.muted = sound.getAttribute("aria-pressed") !== "true";
        soundLabel();
      }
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
