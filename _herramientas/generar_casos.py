"""Genera las fichas de casos (casos/<slug>.html) desde casos.json.

Uso:  python -X utf8 _herramientas/generar_casos.py
Para sumar un caso: agregar un objeto a casos.json (mismas claves que los otros),
poner sus imágenes en assets/img/casos/<carpeta>/ y volver a correr el script.
El sitemap se actualiza solo. No inventar datos: todo sale de lo que ya está aprobado.
"""
import html, json, re
from pathlib import Path

R = Path(__file__).resolve().parent.parent
CASOS = json.loads((R / "_herramientas/casos.json").read_text(encoding="utf-8"))
INDEX = (R / "index.html").read_text(encoding="utf-8")
CSP = re.search(r'<meta http-equiv="Content-Security-Policy"[^>]+>', INDEX).group(0)
GOTA = re.search(r'<symbol id="gota".*?</symbol>', INDEX, re.S).group(0)
FUENTES = re.search(r'<link href="https://fonts.googleapis.com/css2[^>]+>', INDEX).group(0)
VER = re.search(r'style\.css\?v=(\d+)', INDEX).group(1)
SITIO = "https://tintamate.com"
a = lambda t: html.escape(t, quote=True)
texto = lambda t: re.sub(r"<[^>]+>", "", t)


def pliegos(g):
    if "pantallas" in g:
        out = []
        for i, nombre in enumerate(g["pantallas"], 1):
            out.append(f'<figure class="cg__pantalla"><img src="../{g["base"]}{i}.webp" alt="{a(g["alt"])}: {a(nombre.lower())}" width="{g["w"]}" height="{g["h"]}" loading="lazy" decoding="async"><figcaption>{a(nombre)}</figcaption></figure>')
        return f'<div class="cg__grid cg__grid--pantallas">{"".join(out)}</div>'
    out = []
    for par in g["spreads"].split(";"):
        izq, der = (int(x) for x in par.split(","))
        img = lambda n: f'<img src="../{g["base"]}{n:0{g["pad"]}d}.webp" alt="" width="{g["w"]}" height="{g["h"]}" loading="lazy" decoding="async">'
        out.append(f'<figure class="cg__pliego" role="img" aria-label="{a(g["alt"])}, páginas {izq} y {der}"><div>{img(izq)}{img(der)}</div><figcaption>pp. {izq}–{der}</figcaption></figure>')
    return f'<div class="cg__grid">{"".join(out)}</div>'


def pagina(c, i):
    url = f"{SITIO}/casos/{c['slug']}.html"
    otros = [x for x in CASOS if x is not c]
    tapas = "".join(f'<img src="../{s}" alt="{a(alt)}" width="{w}" height="{h}" decoding="async"{" fetchpriority=\"high\"" if k == 0 else ""}>' for k, (s, w, h, alt) in enumerate(c["tapas"]))
    specs = "".join(f"<div><dt>{a(k)}</dt><dd>{a(v)}</dd></div>" for k, v in c["specs"])
    servicios = "".join(f"<li>{a(s)}</li>" for s in c["servicios"])
    galerias = "".join(
        f'<section class="cg" aria-labelledby="g{n}"><header class="cg__head"><h2 id="g{n}">{a(g["titulo"])}</h2>'
        + (f'<p>{a(g["nota"])}</p>' if g.get("nota") else "") + f"</header>{pliegos(g)}</section>"
        for n, g in enumerate(c["galerias"]))
    op = ""
    if c.get("opinion"):
        o = c["opinion"]
        op = (f'<section class="sec cop"><div class="wrap"><p class="eyebrow">Lo que dice el autor</p><blockquote>«{a(o["texto"])}»</blockquote>'
              f'<p class="cop__quien"><b>{a(o["autor"])}</b> · <a href="{a(o["url"])}" target="_blank" rel="noopener">Ver el libro en Amazon</a></p></div></section>')
    nota = f'<p class="cnota">{a(c["nota"])}</p>' if c.get("nota") else ""
    otros_html = "".join(f'<a href="{x["slug"]}.html"><img src="../{x["tapas"][0][0]}" alt="" width="{x["tapas"][0][1]}" height="{x["tapas"][0][2]}" loading="lazy" decoding="async"><b>{a(x["titulo"])}</b><span>{a(x["tipo"])}</span></a>' for x in otros)
    ld = [
        {"@context": "https://schema.org", "@type": "CreativeWork", "name": texto(c["titulo"]), "description": c["seo_desc"], "url": url,
         "image": f"{SITIO}/{c['tapas'][0][0]}", "creator": {"@id": f"{SITIO}/#estudio"}},
        {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Inicio", "item": f"{SITIO}/"},
            {"@type": "ListItem", "position": 2, "name": "Casos", "item": f"{SITIO}/#mas-casos"},
            {"@type": "ListItem", "position": 3, "name": texto(c["titulo"]), "item": url}]},
    ]
    lds = "\n".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in ld)
    return f"""<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
{CSP}
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{a(c["seo_title"])}</title>
<meta name="description" content="{a(c["seo_desc"])}">
<meta name="theme-color" content="#f8f4ee">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Tinta Mate">
<meta property="og:locale" content="es_AR">
<meta property="og:title" content="{a(texto(c["titulo"]))} · Tinta Mate">
<meta property="og:description" content="{a(c["seo_desc"])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITIO}/{c['tapas'][0][0]}">
<meta name="twitter:card" content="summary_large_image">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="{url}">
<link rel="icon" href="../assets/img/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
{FUENTES}
<link rel="stylesheet" href="../assets/css/style.css?v={VER}">
<link rel="stylesheet" href="../assets/css/caso.css?v={VER}">
{lds}
</head>
<body class="pcaso">
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>{GOTA}</defs></svg>
<!-- Generado por _herramientas/generar_casos.py desde casos.json: no editar a mano. -->
<header class="cbar">
  <a href="../" class="cbar__logo" aria-label="Tinta Mate, inicio"><svg><use href="#gota"/></svg><span><b>tinta</b>mate</span></a>
  <nav aria-label="Principal"><a href="../#mas-casos">Casos</a><a href="../#servicios">Servicios</a><a href="../#packs">Packs</a><a href="../#contacto" class="cbar__cta">Pide tu presupuesto</a></nav>
</header>
<main>
<section class="chero">
  <div class="wrap chero__grid">
    <div>
      <nav class="cmigas" aria-label="Estás en"><a href="../">Inicio</a> / <a href="../#mas-casos">Casos</a> / <span aria-current="page">{a(texto(c["titulo"]))}</span></nav>
      <p class="eyebrow">Caso · {a(c["tipo"])}</p>
      <h1>{c["h1"]}</h1>
      <p class="chero__lead">{c["resumen"]}</p>
    </div>
    <div class="chero__tapas chero__tapas--{len(c["tapas"])}">{tapas}</div>
  </div>
</section>
<section class="sec cbloque">
  <div class="wrap cbloque__grid">
    <div><h2 class="cbloque__t">Qué pedía <em>el libro</em></h2><p>{c["pedido"]}</p></div>
    <div><h2 class="cbloque__t">Cómo se <em>resolvió</em></h2><p>{c["solucion"]}</p></div>
    <div><h2 class="cbloque__t">Qué hizo <em>el estudio</em></h2><ul class="cserv">{servicios}</ul></div>
  </div>
  <div class="wrap"><dl class="caso__specs cspecs">{specs}</dl>{nota}</div>
</section>
<section class="sec cgal"><div class="wrap">{galerias}</div></section>
{op}
<section class="sec ccta">
  <div class="wrap ccta__grid">
    <h2>¿Tu libro pide <em>algo parecido</em>?</h2>
    <div><p>Cuenta qué tienes y qué necesitas: la respuesta llega con un presupuesto detallado y sin cargo.</p>
    <a href="../#contacto" class="btn btn--ink">Pedir presupuesto</a></div>
  </div>
</section>
<section class="sec cotros" aria-label="Otros casos"><div class="wrap"><p class="eyebrow">Otros casos</p><div class="cotros__grid">{otros_html}</div></div></section>
</main>
<footer class="footer">
  <div class="wrap footer__grid">
    <a href="../" class="logo-big" aria-label="Volver al inicio"><svg><use href="#gota"/></svg><span><b>tinta</b>mate</span></a>
    <p class="footer__tag">Del manuscrito al libro <em>publicado</em>.</p>
    <nav class="footer__nav" aria-label="Pie"><a href="../privacidad.html">Privacidad</a><a href="../#servicios">Servicios</a><a href="../#trabajos">Trabajos</a><a href="../#packs">Packs</a><a href="../#contacto">Contacto</a></nav>
    <p class="footer__copy">© 2026 <span class="tm">Tinta Mate</span> · Estudio editorial en Argentina, para todo el mundo hispanohablante.</p>
  </div>
</footer>
</body>
</html>
"""


(R / "casos").mkdir(exist_ok=True)
for i, c in enumerate(CASOS):
    (R / "casos" / f"{c['slug']}.html").write_text(pagina(c, i), encoding="utf-8")
    print("casos/" + c["slug"] + ".html")

# sitemap: inicio, privacidad y un renglón por caso
urls = [f"{SITIO}/", f"{SITIO}/privacidad.html"] + [f"{SITIO}/casos/{c['slug']}.html" for c in CASOS]
(R / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + "".join(f"  <url><loc>{u}</loc><lastmod>2026-12-16</lastmod></url>\n" for u in urls) + "</urlset>\n", encoding="utf-8")
print("sitemap.xml:", len(urls), "direcciones")
