# Medición de Safari de las Sumas

Anónima: solo cantidades, una vez por aparato y cosa. Sin nombres, sin lo que se escribe, sin IP, sin grabar sesiones, sin cookies de terceros.
Pieza: `contador.js` (en el navegador). El juego le avisa con `SumaMedir(tipo, valor)` (función `mide()` en `index.html`).
Con `?yo=1` el aparato no cuenta nada (`?yo=0` vuelve a contar).

## Claves de abacus
Espacio `foniafonia-juegos`, todas con `suma_` delante (`https://abacus.jasoncameron.dev/hit/foniafonia-juegos/suma_…`):
- `m_gente`, `m_vuelve`
- `m_de_<sin|whatsapp|telegram|skool|facebook|instagram|threads|linkedin|correo|colegios|discord|grupo|otro>` (de `?c=`; vale también `wa`, `tg`, `sk`…)
- `m_pais_<es|il|ar|mx|us|uk|…|europa|otro>` (zona horaria del aparato)
- `m_ap_<movil|tableta|ordenador>`
- `m_t1`, `m_t3`, `m_t10`, `m_t20` (minutos de juego)
- `m_empieza_<camp|mis>`, `m_fin_<camp|mis|dedos|junta>`, `m_nivel_<0-3>`
- `m_paso_camp_r<1-8>`, `m_paso_mis_p<1-12>`, `m_paso_dedos_r<n>`, `m_paso_junta_r<n>`
- `m_fallo`, `m_pista`, `m_pant_<pantalla>`
- `h_<pantalla>_<x><y>`: mapa de calor, rejilla de 8 × 5 sobre la ventana (x 0-7, y 0-4)

Pantallas: inicio, aprende, dedos, junta, cfgcamp, cfgmis, juego, podio, finmis, finjunta, maestra.

## Regenerar `calor/`
`python3 scripts/calor.py` → escribe `calor/index.html` (lee abacus desde el navegador; se abre con doble clic o desde la web publicada).

## Pruebas
`node prueba-medicion.js` (sin red ni navegador): con `?yo=1` no hay llamadas a abacus; sin él, cuenta una vez por cosa; el juego trae el contador. No he podido pasar `prueba.js` (necesita jsdom, que no está en este Mac).

## Dónde se publica
**No consta en el repo** (sin remoto, sin `CNAME`, `vercel.json`, `netlify.toml` ni flujo de GitHub). José debe decir dónde está publicado.
Es una carpeta de archivos estáticos, así que valdría cualquiera; la orden exacta no se puede dar sin saber el destino.
Hay que subir también `contador.js` y la carpeta `calor/`. **No se ha publicado nada.**

## Los 9 puntos
1. ✅ Visitas y gente que vuelve (`m_gente`, `m_vuelve`)
2. ✅ De dónde vienen (`?c=`)
3. ✅ País o región (zona horaria)
4. ✅ Móvil, tableta u ordenador
5. ✅ Tiempo de juego (se suma entre toques, huecos de hasta 90 s)
6. ✅ Qué hacen: empiezan, niveles, terminan
7. ✅ En qué paso se paran (ronda o parada)
8. ✅ Mapa de calor por pantalla y cuadrícula. La página `calor/` no lleva captura de fondo (no hay navegador aquí): enseña la rejilla con cifras.
9. ❌ Tipo de perfil: el juego no distingue niño, familia o maestra, así que no se mide.
