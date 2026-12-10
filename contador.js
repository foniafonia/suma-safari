// Recuento anónimo de «Safari de las Sumas» en el espacio común de los juegos de Fönia (foniafonia-juegos), con claves suma_*.
// Solo cantidades: cada aparato cuenta una vez por cosa. No envía nombres, ni lo que se escribe, ni IP, ni graba sesiones.
// Con ?yo=1 el aparato deja de contar (?yo=0 vuelve a contar). Los toques no se mandan uno a uno: cada aparato marca
// una vez cada cuadro de la rejilla (8 × 5) de cada pantalla, y todo sale en tandas.
;(function () {
  var BASE = 'https://abacus.jasoncameron.dev/hit/foniafonia-juegos/'
  var P = 'suma_'
  var QS
  try {
    QS = new URLSearchParams(location.search)
  } catch (e) {
    QS = { get: function () { return null } }
  }
  var w = typeof window !== 'undefined' ? window : globalThis
  w.SumaMedir = function () {}
  try {
    if (QS.get('yo') === '1') localStorage.setItem('suma-no-contar', '1')
    if (QS.get('yo') === '0') localStorage.removeItem('suma-no-contar')
    if (localStorage.getItem('suma-no-contar') === '1') return
  } catch (e) {}

  var enviados = []
  var cola = []
  var pendientes = {}
  var espera = 0
  function pide(k) {
    try {
      new Image().src = BASE + k + '?t=' + Date.now().toString(36)
    } catch (e) {}
  }
  // El contador admite 30 peticiones cada 10 s por conexión: nunca más de 22; lo que sobra espera su turno.
  function vacia() {
    var ahora = Date.now()
    while (enviados.length && ahora - enviados[0] > 10000) enviados.shift()
    while (cola.length && enviados.length < 22) {
      var x = cola.shift()
      enviados.push(ahora)
      try {
        localStorage.setItem(x, '1')
      } catch (e) {}
      pide(x.replace(/^suma-contado-/, P))
    }
    if (cola.length && !espera)
      espera = setTimeout(function () {
        espera = 0
        vacia()
      }, 1000)
  }
  function unaVez(k) {
    var marca = 'suma-contado-' + k
    try {
      if (pendientes[k] || localStorage.getItem(marca)) return
    } catch (e) {
      return // si no se puede guardar, no se cuenta, para no repetir
    }
    pendientes[k] = true
    cola.push(marca)
  }

  // ---- Al abrir ----
  var CANALES = { wa: 'whatsapp', whatsapp: 'whatsapp', tg: 'telegram', telegram: 'telegram', sk: 'skool', skool: 'skool',
    fb: 'facebook', facebook: 'facebook', ig: 'instagram', instagram: 'instagram', th: 'threads', threads: 'threads',
    ln: 'linkedin', linkedin: 'linkedin', ma: 'correo', correo: 'correo', co: 'colegios', colegios: 'colegios',
    ds: 'discord', discord: 'discord', gw: 'grupo', grupo: 'grupo' }
  var d = new Date()
  var hoy = d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2)
  var yaVino = false
  try {
    var primero = localStorage.getItem('suma-primer-dia')
    yaVino = !!primero && primero !== hoy
    if (!primero) localStorage.setItem('suma-primer-dia', hoy)
  } catch (e) {}
  unaVez('m_gente')
  if (yaVino) unaVez('m_vuelve')
  var c = (QS.get('c') || '').toLowerCase()
  unaVez('m_de_' + (c ? CANALES[c] || 'otro' : 'sin'))
  try {
    var tactil = matchMedia('(pointer: coarse)').matches
    unaVez('m_ap_' + (!tactil ? 'ordenador' : Math.min(screen.width, screen.height) < 600 ? 'movil' : 'tableta'))
  } catch (e) {}
  // País aproximado, por la zona horaria del aparato (no se pide nada a nadie)
  try {
    var zona = Intl.DateTimeFormat().resolvedOptions().timeZone || ''
    var paises = [
      ['es', /^(Europe\/Madrid|Atlantic\/Canary|Africa\/Ceuta)$/],
      ['il', /^Asia\/(Jerusalem|Tel_Aviv)$/],
      ['ar', /^America\/(Argentina\/|Buenos_Aires|Cordoba)/],
      ['mx', /^America\/(Mexico_City|Monterrey|Tijuana|Cancun|Merida|Chihuahua|Hermosillo|Matamoros|Mazatlan|Ojinaga|Bahia_Banderas|Ciudad_Juarez)$/],
      ['ve', /^America\/Caracas$/],
      ['co', /^America\/Bogota$/],
      ['cl', /^(America\/(Santiago|Punta_Arenas)|Pacific\/Easter)$/],
      ['pe', /^America\/Lima$/],
      ['uy', /^America\/Montevideo$/],
      ['pa', /^America\/Panama$/],
      ['br', /^America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Manaus|Belem)$/],
      ['ca', /^America\/(Toronto|Vancouver|Montreal|Edmonton|Winnipeg|Halifax|Regina)$/],
      ['us', /^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Detroit|Anchorage|Indiana\/|Kentucky\/|Boise)|Pacific\/Honolulu|US\/)/],
      ['uk', /^Europe\/London$/],
      ['fr', /^Europe\/Paris$/],
      ['europa', /^Europe\//],
    ]
    var pais = 'otro'
    for (var i = 0; i < paises.length; i++)
      if (paises[i][1].test(zona)) {
        pais = paises[i][0]
        break
      }
    unaVez('m_pais_' + pais)
  } catch (e) {}

  // ---- Qué hace y dónde se para: el juego avisa con SumaMedir(tipo, valor) ----
  var pantalla = 'inicio'
  var BIEN = /^[a-z0-9_]{1,30}$/
  w.SumaMedir = function (tipo, v) {
    try {
      v = String(v || '')
      if (!BIEN.test(v) && tipo !== 'fallo' && tipo !== 'pista') return
      if (tipo === 'pantalla') {
        pantalla = v
        unaVez('m_pant_' + v) // pantallas vistas
      } else if (tipo === 'empieza') unaVez('m_empieza_' + v)
      else if (tipo === 'fin') unaVez('m_fin_' + v)
      else if (tipo === 'nivel') unaVez('m_nivel_' + v)
      else if (tipo === 'paso') unaVez('m_paso_' + v)
      else if (tipo === 'fallo') unaVez('m_fallo')
      else if (tipo === 'pista') unaVez('m_pista')
      actividad()
    } catch (e) {}
  }

  // ---- Tiempo de juego: se suma al tocar o avisar el juego (sin reloj): cada hueco de hasta 90 s entre dos
  // toques cuenta como tiempo jugado. Se guarda y se manda en la misma tanda.
  var ultimo = Date.now()
  var tanda = 0
  function actividad() {
    var ahora = Date.now()
    var hueco = ahora - ultimo
    ultimo = ahora
    if (hueco > 0 && hueco <= 90000 && !document.hidden) {
      try {
        var s = (Number(localStorage.getItem('suma-segundos')) || 0) + Math.round(hueco / 1000)
        localStorage.setItem('suma-segundos', String(s))
        if (s >= 60) unaVez('m_t1')
        if (s >= 180) unaVez('m_t3')
        if (s >= 600) unaVez('m_t10')
        if (s >= 1200) unaVez('m_t20')
      } catch (e) {}
    }
    // Una sola tanda a la vez: sale 3 s después del último toque.
    if (!tanda)
      tanda = setTimeout(function () {
        tanda = 0
        vacia()
      }, 3000)
  }

  // ---- Mapa de calor: rejilla de 8 × 5 sobre la ventana, por pantalla; cada aparato marca cada cuadro una vez ----
  document.addEventListener(
    'pointerdown',
    function (e) {
      try {
        var W = window.innerWidth, H = window.innerHeight
        if (W && H) {
          var x = Math.floor((e.clientX / W) * 8)
          var y = Math.floor((e.clientY / H) * 5)
          if (x >= 0 && x < 8 && y >= 0 && y < 5) unaVez('h_' + pantalla + '_' + x + y)
        }
        actividad()
      } catch (err) {}
    },
    true,
  )
  // Al cerrar o esconder la página, sale lo que quede.
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) vacia()
  })
  w.addEventListener('pagehide', vacia)
  vacia()
})()
