/* node prueba-medicion.js — comprueba la medición sin red ni navegador (contador.js en un entorno simulado):
   1) con ?yo=1 no se llama a abacus; 2) sin ?yo se cuenta una vez por cosa; 3) el juego trae el contador y sus avisos; 4) nada personal en las claves. */
var fs = require('fs'), path = require('path'), vm = require('vm'), fallos = 0;
function ok(n, c, x) { if (!c) fallos++; console.log((c ? 'ok     ' : 'FALLO  ') + n + (x !== undefined ? '  ' + x : '')); }
var codigo = fs.readFileSync(path.join(__dirname, 'contador.js'), 'utf8');
function corre(search, almacen) {
  var llamadas = [], oyentes = {}, ls = almacen || {};
  var win = { innerWidth: 1000, innerHeight: 500, addEventListener: function () {} };
  var ctx = {
    location: { search: search }, URLSearchParams: URLSearchParams, Date: Date, Math: Math, Intl: Intl, Number: Number, String: String, setTimeout: function () { return 1; },
    localStorage: { getItem: function (k) { return k in ls ? ls[k] : null; }, setItem: function (k, v) { ls[k] = String(v); }, removeItem: function (k) { delete ls[k]; } },
    Image: function () { var o = this; Object.defineProperty(o, 'src', { set: function (v) { llamadas.push(v); } }); },
    matchMedia: function () { return { matches: false }; }, screen: { width: 1920, height: 1080 },
    document: { hidden: false, addEventListener: function (t, f) { oyentes[t] = f; } }, window: win
  };
  ctx.globalThis = ctx; ctx.window = win; vm.createContext(ctx); vm.runInContext(codigo, ctx);
  return { llamadas: llamadas, oyentes: oyentes, ctx: ctx, ls: ls, win: win };
}
function vacia(r) { r.oyentes.visibilitychange && (r.ctx.document.hidden = true, r.oyentes.visibilitychange()); }
// 1) ?yo=1
var a = corre('?yo=1'); a.ctx.window.SumaMedir && a.ctx.window.SumaMedir('empieza', 'camp');
ok('Con ?yo=1 no se llama a abacus', a.llamadas.length === 0 && !a.oyentes.pointerdown);
// 2) normal, canal y toques
var b = corre('?c=whatsapp');
b.win.SumaMedir('pantalla', 'juego'); b.win.SumaMedir('empieza', 'camp'); b.win.SumaMedir('paso', 'camp_r1');
b.oyentes.pointerdown({ clientX: 100, clientY: 100 }); b.oyentes.pointerdown({ clientX: 110, clientY: 105 }); b.oyentes.pointerdown({ clientX: 900, clientY: 450 });
vacia(b);
var u = b.llamadas.map(function (l) { return l.replace('https://abacus.jasoncameron.dev/hit/foniafonia-juegos/', '').replace(/\?t=.*/, ''); });
ok('Sin ?yo se llama al espacio foniafonia-juegos con claves suma_', u.length > 5 && u.every(function (k) { return /^suma_[a-z0-9_]+$/.test(k); }), u.length + ' llamadas');
['suma_m_gente', 'suma_m_de_whatsapp', 'suma_m_ap_ordenador', 'suma_m_empieza_camp', 'suma_m_paso_camp_r1', 'suma_h_juego_01', 'suma_h_juego_74'].forEach(function (k) { ok('Cuenta ' + k, u.indexOf(k) >= 0); });
ok('Dos toques en la misma zona cuentan una vez', u.filter(function (k) { return k === 'suma_h_juego_01'; }).length === 1);
ok('Hay clave de país por zona horaria', u.some(function (k) { return /^suma_m_pais_/.test(k); }));
// 3) otra apertura en el mismo aparato: no repite
var c = corre('', b.ls); vacia(c);
ok('El mismo aparato no repite lo ya contado', !c.llamadas.some(function (l) { return /suma_m_gente|suma_m_ap_/.test(l); }));
// 4) el juego
var html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
ok('index.html carga contador.js', /<script src="contador.js"><\/script>/.test(html));
['pantalla', 'empieza', 'fin', 'nivel', 'paso', 'fallo', 'pista'].forEach(function (t) { ok('El juego avisa «' + t + '»', html.indexOf("mide('" + t + "'") >= 0); });
try { new vm.Script(html.split('<script>')[1].split('</script>')[0]); ok('El script del juego sigue siendo válido', true); } catch (e) { ok('El script del juego sigue siendo válido', false, e.message); }
ok('Sin servicios de terceros de medición', !/clarity|hotjar|google-analytics|gtag/i.test(html + codigo));
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien'); process.exit(fallos ? 1 : 0);
