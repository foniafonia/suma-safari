#!/usr/bin/env python3
"""Página «cómo juegan» de Safari de las Sumas: cifras y mapa de calor. Genera calor/index.html.

Lee el contador anónimo (solo cantidades, espacio foniafonia-juegos, claves suma_*). No cuenta visitas ni envía nada.
Uso: python3 scripts/calor.py
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALE = RAIZ / 'calor'
SALE.mkdir(exist_ok=True)

PANTALLAS = [
    ('inicio', 'Inicio (el menú)'), ('aprende', 'Aprendemos juntos'), ('dedos', 'Mis dedos'), ('junta', 'Mover y juntar'),
    ('cfgcamp', 'Ajustes del campeonato'), ('cfgmis', 'Ajustes de la misión'), ('juego', 'Jugando (campeonato y misión)'),
    ('podio', 'Podio del campeonato'), ('finmis', 'Final de la misión'), ('finjunta', 'Final de «Mover y juntar»'),
    ('maestra', 'Para la maestra'),
]
GRUPOS = {
    'queHacen': [['Empiezan un campeonato', 'm_empieza_camp'], ['Empiezan una misión', 'm_empieza_mis'],
                 ['Terminan un campeonato', 'm_fin_camp'], ['Terminan una misión', 'm_fin_mis'],
                 ['Terminan «Mis dedos»', 'm_fin_dedos'], ['Terminan «Mover y juntar»', 'm_fin_junta'],
                 ['Se equivocan alguna vez', 'm_fallo'], ['Piden alguna pista', 'm_pista']],
    'niveles': [[t, f'm_nivel_{i}'] for i, t in enumerate(['Primeros pasos (hasta 3)', 'Selva (hasta 5)', 'Sabana (hasta 7)', 'Volcán (hasta 10)'])],
    'pasosCamp': [[f'Resuelven la ronda {r}', f'm_paso_camp_r{r}'] for r in range(1, 9)],
    'pasosMis': [[f'Resuelven la parada {p}', f'm_paso_mis_p{p}'] for p in range(1, 13)],
    'pasosOtros': [[f'«Mis dedos»: pasan de la ronda {r}', f'm_paso_dedos_r{r}'] for r in range(1, 7)] +
                  [[f'«Mover y juntar»: pasan de la ronda {r}', f'm_paso_junta_r{r}'] for r in range(1, 7)],
    'pantallas': [[n, f'm_pant_{i}'] for i, n in PANTALLAS],
    'rato': [['1 minuto o más', 'm_t1'], ['3 minutos o más', 'm_t3'], ['10 minutos o más', 'm_t10'], ['20 minutos o más', 'm_t20']],
    'vuelven': [['Han vuelto otro día', 'm_vuelve']],
    'aparato': [['Móvil', 'm_ap_movil'], ['Tableta', 'm_ap_tableta'], ['Ordenador', 'm_ap_ordenador']],
    'pais': [[n, 'm_pais_' + c] for n, c in [('España', 'es'), ('Israel', 'il'), ('Argentina', 'ar'), ('México', 'mx'), ('Estados Unidos', 'us'),
             ('Reino Unido', 'uk'), ('Venezuela', 've'), ('Colombia', 'co'), ('Chile', 'cl'), ('Perú', 'pe'), ('Uruguay', 'uy'), ('Panamá', 'pa'),
             ('Brasil', 'br'), ('Canadá', 'ca'), ('Francia', 'fr'), ('Otro de Europa', 'europa'), ('Otro sitio', 'otro')]],
    'canal': [[n, 'm_de_' + c] for n, c in [('Sin marca', 'sin'), ('WhatsApp', 'whatsapp'), ('Telegram', 'telegram'), ('Skool', 'skool'),
              ('Facebook', 'facebook'), ('Instagram', 'instagram'), ('Threads', 'threads'), ('LinkedIn', 'linkedin'), ('Correo', 'correo'),
              ('Colegios', 'colegios'), ('Discord', 'discord'), ('Grupo', 'grupo'), ('Otra marca', 'otro')]],
}
SECC = [('queHacen', 'Qué hacen (aparatos)'), ('niveles', 'Niveles que alcanzan'), ('pasosCamp', 'Campeonato: dónde se paran'),
        ('pasosMis', 'Misión: dónde se paran'), ('pasosOtros', '«Mis dedos» y «Mover y juntar»: dónde se paran'),
        ('pantallas', 'Pantallas que ven'), ('rato', 'Cuánto rato juegan'), ('vuelven', 'Gente que vuelve'), ('aparato', 'Con qué juegan'),
        ('pais', 'De dónde son (aproximado, por la hora del aparato)'), ('canal', 'Por qué enlace llegan')]

HTML = r"""<!doctype html>
<html lang="es">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Safari de las Sumas · cómo juegan</title>
<style>
body{margin:0;background:#10202a;color:#f3ecd8;font:17px/1.45 system-ui,sans-serif}
main{max-width:720px;margin:0 auto;padding:16px}
h1{font-size:1.5rem;margin:.2em 0}
h2{font-size:1.15rem;color:#ffd43b;margin:1.6em 0 .5em;border-bottom:1px solid #ffd43b44;padding-bottom:4px}
p{margin:.4em 0}.flojo{opacity:.7;font-size:.9rem}
.fila{display:grid;grid-template-columns:1fr auto;gap:2px 10px;margin:7px 0}
.barra{grid-column:1/-1;height:9px;background:#ffffff14;border-radius:5px;overflow:hidden}
.barra i{display:block;height:100%;width:0;background:#ffd43b;transition:width .3s}
select{width:100%;font:inherit;padding:9px;border-radius:8px;background:#1b3340;color:inherit;border:1px solid #ffd43b66}
.lienzo{position:relative;aspect-ratio:16/9;margin-top:10px;background:#1b3340;border:1px solid #ffffff33}
.celda{position:absolute;width:12.5%;height:20%;display:flex;align-items:center;justify-content:center;font-weight:700;text-shadow:0 1px 4px #000,0 0 3px #000;border:1px dashed #ffffff22;box-sizing:border-box}
</style>
<main>
<h1>Safari de las Sumas · cómo juegan</h1>
<p>Cada número es <b>cuántos aparatos</b>. Sin nombres.</p>
<p class="flojo">Cuenta desde que se publica con medición (espacio del contador: foniafonia-juegos, claves suma_*). <span id="estado">Cargando…</span></p>
__SECCIONES__
<h2>Mapa de calor: dónde tocan</h2>
<p class="flojo">La ventana del aparato se divide en 8 × 5 cuadros. El número es cuántos aparatos tocaron en ese cuadro de esa pantalla.</p>
<select id="cual"><option value="">Elige una pantalla…</option></select>
<p class="flojo" id="cargando"></p>
<div id="calor"></div>
<h2>Tipo de persona</h2>
<p>El juego no distingue niño, familia o maestra: no se mide.</p>
</main>
<script>
const PANTALLAS = __PANTALLAS__;
const GRUPOS = __GRUPOS__;
const BASE = 'https://abacus.jasoncameron.dev/get/foniafonia-juegos/suma_';
const espera = ms => new Promise(r => setTimeout(r, ms));
const guardado = new Map();
let turno = Promise.resolve();
// Una petición cada 0,4 s: el contador admite 30 cada 10 s.
function lee(k) {
  if (guardado.has(k)) return Promise.resolve(guardado.get(k));
  const mia = turno.then(async () => {
    for (let intento = 0; intento < 5; intento++) {
      try {
        const r = await fetch(BASE + k);
        const j = await r.json().catch(() => ({}));
        if (typeof j.value === 'number') { guardado.set(k, j.value); await espera(400); return j.value; }
        if (r.status === 404 || /not found/i.test(j.error || '')) { guardado.set(k, 0); await espera(400); return 0; }
      } catch (e) {}
      await espera(5000);
    }
    return null;
  });
  turno = mia;
  return mia;
}
function fila(donde, texto, clave) {
  const d = document.createElement('div');
  d.className = 'fila';
  d.innerHTML = '<span></span><b>…</b><div class="barra"><i></i></div>';
  d.firstChild.textContent = texto;
  document.getElementById(donde).appendChild(d);
  return { clave, pon(v, base) {
    d.querySelector('b').textContent = v === null ? '¿?' : v;
    d.querySelector('i').style.width = (v && base ? Math.min(100, 100 * v / base) : 0) + '%';
  } };
}
(async () => {
  const filas = [];
  for (const [donde, lista] of Object.entries(GRUPOS)) for (const [n, k] of lista) filas.push(fila(donde, n, k));
  const base = await lee('m_gente');
  for (const f of filas) f.pon(await lee(f.clave), base);
  document.getElementById('estado').textContent = 'Cargado. Recarga la página para actualizar.';
})();
const cual = document.getElementById('cual'), calor = document.getElementById('calor'), cargando = document.getElementById('cargando');
for (const [id, n] of PANTALLAS) cual.add(new Option(n, id));
let vez = 0;
function pinta(celda, v, max) {
  celda.textContent = v || '';
  celda.style.background = v ? `rgba(255,${Math.round(200 - 170 * v / max)},40,${0.28 + 0.5 * v / max})` : 'transparent';
}
cual.onchange = async () => {
  const id = cual.value, mi = ++vez;
  calor.innerHTML = ''; cargando.textContent = '';
  if (!id) return;
  cargando.textContent = 'Cargando (unos 20 segundos)…';
  const l = document.createElement('div');
  l.className = 'lienzo';
  calor.appendChild(l);
  const celdas = [];
  for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) {
    const d = document.createElement('div');
    d.className = 'celda';
    d.style.left = x * 12.5 + '%'; d.style.top = y * 20 + '%';
    l.appendChild(d);
    celdas.push({ d, k: `h_${id}_${x}${y}`, v: 0 });
  }
  for (const c of celdas) {
    c.v = (await lee(c.k)) || 0;
    if (mi !== vez) return;
    const max = Math.max(1, ...celdas.map(o => o.v));
    celdas.forEach(o => pinta(o.d, o.v, max));
  }
  cargando.textContent = celdas.some(c => c.v) ? '' : 'Aún no ha tocado nadie en esta pantalla desde que se mide.';
};
</script>
</html>
"""
secciones = '\n'.join(f'<h2>{t}</h2><div id="{k}"></div>' for k, t in SECC)
(SALE / 'index.html').write_text(HTML.replace('__PANTALLAS__', json.dumps(PANTALLAS, ensure_ascii=False))
    .replace('__SECCIONES__', secciones).replace('__GRUPOS__', json.dumps(GRUPOS, ensure_ascii=False)), encoding='utf-8')
print(SALE / 'index.html', len(PANTALLAS), 'pantallas')
