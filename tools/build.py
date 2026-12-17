"""Builds the style sub-sites from tools/template.html.
   Each style is its own page: /Supgania/, /Coffee/, /Croissant/, /Breakfast/. The root index.html is the default style.
   Run from the repo root:  python tools/build.py"""
import io, os

DEFAULT = "coffee"
# order = order in the style menu; folder = the sub-site address (case matters on GitHub Pages)
STYLES = [
    {"id": "sufganiya", "folder": "Supgania", "nav": "nStory"},
    {"id": "coffee", "folder": "Coffee", "nav": "nCoffee"},
    {"id": "matcha", "folder": "Matcha", "nav": "nMatcha"},
    {"id": "croissant", "folder": "Croissant", "nav": "nCroissant"},
    {"id": "breakfast", "folder": "Breakfast", "nav": "nBreakfast"},
]

def rd(p): return io.open(p, encoding="utf-8").read()
def wr(p, s):
    os.makedirs(os.path.dirname(p) or ".", exist_ok=True)
    io.open(p, "w", encoding="utf-8", newline="\n").write(s)

T = rd("tools/template.html")
SUF = rd("tools/hero-sufganiya.html")

def film_hero(fid, R):
    return f'''  <!-- scroll film: real 4K footage, scrubbed by the scroll (film.js) -->
  <section id="film" class="film" data-film="{fid}" aria-labelledby="heroTitle">
    <div class="film-stage">
      <canvas class="film-cv" aria-hidden="true"></canvas>
      <div class="film-scrim" aria-hidden="true"></div>
      <div class="film-intro">
        <img class="film-logo" src="{R}img/logo.png" alt="" width="440" height="319" />
        <p class="kicker" data-t="heroKicker">EST. 2017</p>
        <h1 id="heroTitle" data-t="heroTitle">הבייקרי של תל יצחק</h1>
        <p class="lead" data-t="heroSub"></p>
        <p class="cue" aria-hidden="true"><span data-t="scroll">גללו למטה</span><i></i></p>
      </div>
      <div class="film-panel" aria-hidden="true"><p class="fp-idx"></p><p class="fp-name"></p><p class="fp-line"></p></div>
      <ol class="film-steps"></ol>
      <div class="film-cta"><a class="btn btn-light"><span class="fc-t"></span></a></div>
      <p class="film-load" aria-hidden="true"><i></i></p>
    </div>
    <div class="film-flat"><h2></h2><ol></ol></div>
  </section>

'''

def page(style, R):
    sid = style["id"]
    picks = "\n".join(
        f'        <li><a class="keep-lang" href="{R}{s["folder"]}/" data-t="{s["nav"]}"'
        + (' aria-current="page"' if s["id"] == sid else "") + "></a></li>"
        for s in STYLES)
    if sid == "sufganiya":
        hero = SUF.replace('src="img/', f'src="{R}img/')
        pre = f'<link rel="preload" href="{R}img/story/plain.jpg" as="image" />\n'
        filmjs, anchor = "", "story"
    else:
        hero, pre = film_hero(sid, R), ""
        filmjs, anchor = f'<script src="{R}film.js?v=20261217a" defer></script>', "film"
    s = T
    for k, v in {"{{HERO}}": hero, "{{PRELOAD}}": pre, "{{FILMJS}}": filmjs, "{{ANCHOR}}": anchor,
                 "{{NAVKEY}}": style["nav"], "{{PICKS}}": picks, "{{S}}": sid, "{{R}}": R}.items():
        s = s.replace(k, v)
    assert "{{" not in s, sid
    return s

for st in STYLES:
    wr(os.path.join(st["folder"], "index.html"), page(st, "../"))
wr("index.html", page(next(s for s in STYLES if s["id"] == DEFAULT), ""))
print("built:", ", ".join(s["folder"] for s in STYLES), "+ index.html (" + DEFAULT + ")")
