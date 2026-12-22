# Genera una pagina por fecha (/f/<serie>-<fecha>/) con imagen de vista previa para WhatsApp.
# Lee los datos de americanos que ya estan en index.html (am-data). No cambia datos.
# Lo corre publicar.sh y tambien la accion de GitHub cada vez que el organizador guarda.
import re, json, os, sys, hashlib, shutil, html, datetime
from PIL import Image, ImageDraw, ImageFont

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = os.path.join(R, '_build', 'fonts')
SITE = 'https://clubpadelrocas.cl'
SERIES = ['s1', 's2']
LOGO = os.path.join(R, 'icon-512.png')
DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']
DC = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom']
MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
LIME = (215, 232, 58); WHITE = (255, 255, 255); SOFT = (205, 222, 205)


def font(name, size, wght=None):
    f = ImageFont.truetype(os.path.join(F, name), size)
    if wght:
        try: f.set_variation_by_axes([wght])
        except Exception: pass
    return f


def fecha_larga(d):
    d = datetime.date.fromisoformat(d)
    return '%s %d de %s' % (DIAS[d.weekday()], d.day, MESES[d.month - 1])


def fecha_corta(d):
    d = datetime.date.fromisoformat(d)
    return '%s %d %s' % (DC[d.weekday()], d.day, MESES[d.month - 1][:3])


def pn(p):
    return ' / '.join(x.split(' ')[0] if len(' / '.join(p)) > 30 else x for x in p)


def estado(f, hoy):
    if f.get('played') or (f.get('table') or []):
        return 'Resultados' if f.get('complete', True) else 'En juego'
    return 'Próxima fecha' if f['date'] >= hoy else 'Fecha'


def imagen(serie, f, titulo, out):
    W, H = 1200, 630
    im = Image.new('RGB', (W, H))
    top, bot = (11, 36, 25), (42, 100, 34)
    g = Image.linear_gradient('L').rotate(-90).resize((W, H))
    im = Image.composite(Image.new('RGB', (W, H), bot), Image.new('RGB', (W, H), top), g)
    d = ImageDraw.Draw(im)
    try:
        lg = Image.open(LOGO).convert('RGBA').resize((120, 120))
        im.paste(lg, (60, 50), lg)
    except Exception:
        pass
    d.text((205, 62), serie.upper(), font=font('Montserrat.ttf', 34, 800), fill=LIME)
    d.text((205, 104), fecha_larga(f['date']).capitalize(), font=font('Montserrat.ttf', 30, 600), fill=SOFT)
    d.text((60, 196), titulo.upper(), font=font('BarlowCondensed-ExtraBold.ttf', 96), fill=WHITE)
    P = f.get('pairs') or []
    T = f.get('table') or []
    fn = font('Montserrat.ttf', 30, 600)
    def fit(p, pre='', post=''):
        for t in (pre + ' / '.join(p) + post, pre + ' / '.join(x.split(' ')[0] for x in p) + post):
            if d.textlength(t, font=fn) <= 540: return t
        return t
    y0 = 330
    if T:
        win = f.get('complete', True)
        rc = (min(len(T), 6) + 1) // 2
        for i, r in enumerate(T[:6]):
            col, row = divmod(i, rc)
            d.text((60 + col * 560, y0 + row * 66), fit(P[r['i']], '%d°  ' % (i + 1), '  · %d PG' % r.get('pg', 0)), font=fn, fill=LIME if i == 0 and win else WHITE)
    elif P:
        rc = (min(len(P), 6) + 1) // 2
        for i, p in enumerate(P[:6]):
            col, row = divmod(i, rc)
            d.text((60 + col * 560, y0 + row * 66), fit(p), font=fn, fill=WHITE)
    else:
        d.text((60, y0), 'Inscripciones abiertas', font=fn, fill=WHITE)
    d.text((60, 560), 'clubpadelrocas.cl', font=font('Montserrat.ttf', 26, 700), fill=SOFT)
    im.save(out, 'JPEG', quality=86)


def pagina(sid, serie, f, titulo, img_v):
    slug = sid + '-' + f['id']
    t = '%s · %s · %s' % (serie, titulo, fecha_corta(f['date']))
    P = f.get('pairs') or []
    desc = ' · '.join(' / '.join(p) for p in P) or 'Revisa la fecha en la página del club.'
    dest = '/#f-' + sid + '-' + f['id']
    e = lambda s: html.escape(s, quote=True)
    return ('<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1">'
            '<title>%s</title><meta name="description" content="%s">'
            '<meta property="og:type" content="website"><meta property="og:site_name" content="Club Padel Rocas">'
            '<meta property="og:title" content="%s"><meta property="og:description" content="%s">'
            '<meta property="og:url" content="%s/f/%s/">'
            '<meta property="og:image" content="%s/f/%s/og.jpg?v=%s"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
            '<meta name="twitter:card" content="summary_large_image">'
            '<meta http-equiv="refresh" content="0;url=%s"><link rel="canonical" href="%s/">'
            '<script>location.replace(%s)</script></head>'
            '<body style="font-family:sans-serif;padding:24px"><a href="%s">Ver la fecha en clubpadelrocas.cl</a></body></html>'
            ) % (e(t), e(desc), e(t), e(desc), SITE, slug, SITE, slug, img_v, e(dest), SITE, json.dumps(dest), e(dest))


def main():
    w = open(os.path.join(R, 'index.html'), encoding='utf-8').read()
    a = json.loads(re.search(r'<script id="am-data" type="application/json">(.*?)</script>', w, re.S).group(1))
    hoy = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=3)).date().isoformat()
    base = os.path.join(R, 'f'); os.makedirs(base, exist_ok=True)
    keep = set(); n = 0
    for s in a['series']:
        if s['id'] not in SERIES: continue
        for f in s.get('fechas', []):
            slug = s['id'] + '-' + f['id']; keep.add(slug)
            dd = os.path.join(base, slug); os.makedirs(dd, exist_ok=True)
            titulo = estado(f, hoy)
            key = json.dumps([s['name'], titulo, f.get('date'), f.get('pairs'), f.get('table'), f.get('complete')], ensure_ascii=False, sort_keys=True)
            v = hashlib.sha1(key.encode()).hexdigest()[:10]
            stamp = os.path.join(dd, '.v')
            if not (os.path.exists(stamp) and open(stamp).read() == v and os.path.exists(os.path.join(dd, 'og.jpg'))):
                imagen(s['name'], f, titulo, os.path.join(dd, 'og.jpg'))
                open(stamp, 'w').write(v); n += 1
            open(os.path.join(dd, 'index.html'), 'w', encoding='utf-8').write(pagina(s['id'], s['name'], f, titulo, v))
    for x in os.listdir(base):
        if x not in keep: shutil.rmtree(os.path.join(base, x), ignore_errors=True)
    print('fechas:', len(keep), 'imagenes nuevas:', n)


if __name__ == '__main__':
    main()
