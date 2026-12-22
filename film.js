/* Films (2026-12-22, client: "למה זה לא וידאו רגיל פשוט"): every film is a run of ordinary sections, one after another.
   Nothing follows the scroll position. The opening section (logo, title) and each chapter section hold one ordinary muted
   looping <video> of the same real footage (film/<id>/loop/h<k>-d|m.mp4, poster film/<id>/poster/h<k>-d|m.webp), with the
   chapter's stage list (current stage lit, accent word), its line, and the CTA on the last one beside it.
   Videos: the opening one autoplays; the others start downloading a screen ahead (one shared IntersectionObserver sets
   preload="auto"), play on entry and pause on exit. Portrait screens get the 720 px files.
   Motion off (button or reduced motion): no autoplay, the posters show; the play button in the opening turns motion on.
   Films with sound (FILMS[id].audio): a button plays the track while the film is on screen (not tied to scrolling). */
(function () {
  "use strict";
  var H = document.documentElement, ROOT = H.getAttribute("data-root") || "";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var motionOn = function () { return H.getAttribute("data-motion") !== "off"; };
  var portrait = matchMedia("(max-aspect-ratio: 9/10)");
  var el = function (tag, attrs, kids) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) { if (k === "text") e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  };
  var vids = [], want = [];

  // ---------- plain video helpers ----------
  function setSrc(v) {
    var s = portrait.matches ? v.getAttribute("data-m") : v.getAttribute("data-d");
    var p = portrait.matches ? v.getAttribute("data-pm") : v.getAttribute("data-pd");
    if (p && v.getAttribute("poster") !== p) v.setAttribute("poster", p);
    if (v.getAttribute("data-on") === s) return false;
    // the opening video lists its two files as <source media> in the page, so it starts downloading while the page parses
    if (!v.getAttribute("data-on") && v.querySelector("source")) { v.setAttribute("data-on", s); return false; }
    v.setAttribute("data-on", s); v.src = s; return true;
  }
  function warm(v) { if (!motionOn()) return; v.preload = "auto"; if (setSrc(v)) v.load(); }
  // play() before the first frames are buffered fires "waiting" (a visible stall): start once the browser can play through
  function start(v) {
    if (!motionOn() || want.indexOf(v) < 0) return;
    if (v.readyState < 3) { if (!v._wait) { v._wait = 1; v.addEventListener("canplay", function () { v._wait = 0; start(v); }, { once: true }); } return; }
    var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
  }
  function mkVideo(id, k, hero) {
    var b = ROOT + "film/" + id + "/";
    var v = el("video", { "class": "film-v", muted: "", loop: "", playsinline: "", preload: hero ? "auto" : "none", "aria-hidden": "true", tabindex: "-1", disablepictureinpicture: "",
      "data-d": b + "loop/h" + k + "-d.mp4?v=7", "data-m": b + "loop/h" + k + "-m.mp4?v=7", "data-pd": b + "poster/h" + k + "-d.webp?v=7", "data-pm": b + "poster/h" + k + "-m.webp?v=7" });
    v.muted = true; v.defaultMuted = true;
    return v;
  }
  var near = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) warm(e.target); }); }, { rootMargin: "100% 0px" });
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target, i = want.indexOf(v);
      if (e.isIntersecting) { if (i < 0) want.push(v); warm(v); start(v); }
      else { if (i >= 0) want.splice(i, 1); v.pause(); }
    });
  }, { threshold: 0.1 });
  function watch(v) { vids.push(v); setSrc(v); near.observe(v); seen.observe(v); }

  // ---------- one film ----------
  function Film(sec) {
    var id = sec.getAttribute("data-film"), F = FILMS[id], n = F.chapters.length, off = F.intro ? 1 : 0;
    if (F.accent) sec.style.setProperty("--accent", F.accent);
    var intro = $(".film-stage", sec);
    intro.classList.add("film-open");
    // the opening: the hold-0 loop in place of the old canvas; it autoplays (motion on)
    var cv = $(".film-cv", intro), v0 = $("video.film-v", intro) || mkVideo(id, 0, true);
    if (cv) cv.parentNode.replaceChild(v0, cv);
    // the page markup autoplays it so it starts before the scripts run; motion off stops it here
    v0.autoplay = motionOn(); if (!v0.autoplay) v0.pause();
    watch(v0);
    // the old single-stage parts move into the chapter sections
    var oldPanel = $(".film-panel", intro), oldSteps = $(".film-steps", intro), oldCta = $(".film-cta", intro), load = $(".film-load", intro), flat = $(".film-flat", sec);
    [oldPanel, oldSteps, oldCta, load, flat].forEach(function (x) { if (x) x.parentNode.removeChild(x); });

    // sound (films with a track): plays while the film is on screen, after the visitor turns it on
    var aud = null, sound = null, inView = false;
    if (F.audio) {
      aud = new Audio(); aud.preload = "none"; aud.loop = true; aud.src = ROOT + F.audio;
      sound = el("button", { type: "button", "class": "film-sound", "aria-pressed": "false" }, [el("i", { "aria-hidden": "true" }), el("span")]);
      intro.appendChild(sound);
      sound.addEventListener("click", function () {
        var on = sound.getAttribute("aria-pressed") !== "true";
        sound.setAttribute("aria-pressed", on ? "true" : "false");
        if (on) { aud.preload = "auto"; syncSound(); } else aud.pause();
        soundLabel();
      });
      new IntersectionObserver(function (es) { inView = es[0].isIntersecting; syncSound(); }).observe(sec);
    }
    function soundOn() { return !!sound && sound.getAttribute("aria-pressed") === "true"; }
    function syncSound() { if (!aud) return; if (soundOn() && inView && motionOn()) { var pr = aud.play(); if (pr && pr.catch) pr.catch(function () {}); } else aud.pause(); }
    function soundLabel() { if (!sound) return; $("span", sound).textContent = t(soundOn() ? "soundOff" : "soundOn"); sound.classList.toggle("on", soundOn()); }

    // chapter sections
    var chs = F.chapters.map(function (C, k) {
      var box = el("div", { "class": "film-stage film-ch" + (k === n - 1 ? " last" : ""), id: "film-" + id + "-" + (k + 1) });
      var v = mkVideo(id, k + off, false);
      box.appendChild(v);
      box.appendChild(el("div", { "class": "film-scrim", "aria-hidden": "true" }));
      if (C.word) box.appendChild(el("p", { "class": "film-word", "aria-hidden": "true" }));
      box.appendChild(el("div", { "class": "film-panel" }, [el("p", { "class": "fp-idx" }), el("h2", { "class": "fp-name" }), el("p", { "class": "fp-line" })]));
      box.appendChild(el("ol", { "class": "film-steps" }));
      if (k === n - 1) box.appendChild(el("div", { "class": "film-cta" }, [el("a", { "class": "btn btn-light" }, [el("span", { "class": "fc-t" })])]));
      sec.appendChild(box); watch(v);
      return box;
    });

    // a stage line like "Whipped by *steam*": the word between stars gets the film's accent colour
    function tagEl(C) {
      var span = el("span", { "class": "st-t" });
      tr(C.tag || C.name).split(/(\*[^*]+\*)/).forEach(function (part) {
        if (!part) return;
        var accent = part.charAt(0) === "*", host = accent ? el("em") : span;
        (accent ? part.slice(1, -1) : part).split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          if (/^\s+$/.test(w)) host.appendChild(document.createTextNode(w)); else host.appendChild(el("span", { "class": "w lit", text: w }));
        });
        if (accent) span.appendChild(host);
      });
      return span;
    }
    function render() {
      chs.forEach(function (box, k) {
        var C = F.chapters[k], w = $(".film-word", box);
        if (w) w.textContent = tr(C.word);
        $(".fp-idx", box).textContent = String(k + 1).padStart(2, "0") + " \u2014 " + String(n).padStart(2, "0");
        $(".fp-name", box).textContent = tr(C.name);
        $(".fp-line", box).textContent = tr(C.line);
        // the stage list: earlier stages done, this one lit, later ones waiting; each line jumps to its section
        var steps = $(".film-steps", box); steps.innerHTML = ""; steps.setAttribute("aria-label", tr(F.title));
        F.chapters.forEach(function (Cj, j) {
          var num = el("span", { "class": "st-n", "aria-hidden": "true", text: String(j + 1).padStart(2, "0") });
          var b = el("a", { href: "#film-" + id + "-" + (j + 1) }, [el("span", { "class": "st-row" }, [num, tagEl(Cj)]), el("span", { "class": "st-bar", "aria-hidden": "true" }, [el("i")])]);
          if (j === k) b.setAttribute("aria-current", "step");
          steps.appendChild(el("li", { "class": j < k ? "done" : j === k ? "on" : "" }, [el("span", { "class": "st-dot", "aria-hidden": "true" }), b]));
        });
        var cta = $(".film-cta a", box);
        if (cta) { cta.href = F.cta.href; $(".fc-t", cta).textContent = t(F.cta.key); if (F.cta.ext) { cta.target = "_blank"; cta.rel = "noopener"; } }
      });
      soundLabel();
    }
    // the lit stage's bar follows its own video's clock (never the scroll)
    chs.forEach(function (box) {
      var v = $("video", box);
      v.addEventListener("timeupdate", function () { var i = $(".film-steps [aria-current] .st-bar i", box); if (i && v.duration) i.style.transform = "scaleX(" + (v.currentTime / v.duration).toFixed(3) + ")"; });
    });
    render();
    return { render: render, sync: function () { v0.autoplay = motionOn(); syncSound(); } };
  }

  function init() {
    if (!window.FILMS) return;
    var films = Array.prototype.map.call(document.querySelectorAll(".film[data-film]"), Film);
    if (!films.length) return;
    function sync() {
      films.forEach(function (f) { f.sync(); });
      if (motionOn()) vids.forEach(function (v) { if (want.indexOf(v) >= 0) { warm(v); start(v); } });
      else vids.forEach(function (v) { v.pause(); });
    }
    if (portrait.addEventListener) portrait.addEventListener("change", function () { vids.forEach(function (v) { if (v.getAttribute("data-on")) { if (setSrc(v)) { v.load(); start(v); } } }); });
    document.addEventListener("bt:render", function () { films.forEach(function (f) { f.render(); }); });
    document.addEventListener("bt:motion", sync);
    sync();
    window.BTFilm = { n: function () { return films.length; }, vids: function () { return vids.map(function (v) { return { src: v.currentSrc, t: +v.currentTime.toFixed(2), playing: !v.paused }; }); } };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
