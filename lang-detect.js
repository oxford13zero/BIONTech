// ============================================================
// BION · Idioma automático (sitio público y plataforma /app)
// Primera visita, sin elección guardada:
//   1. navegador en español  → español
//   2. si no, país (/api/geo): España y países hispanohablantes de América → español; el resto → inglés
//   3. si no se sabe el país → inglés
// La elección (detectada o con el botón ES/EN) se guarda en 'bion_lang', compartida por el sitio y la app.
// Se carga en <head>: mientras se consulta el país, oculta la página (máx. 1,5 s) para no mostrar
// primero un idioma y luego el otro.
// ============================================================
(function () {
  var KEY = 'bion_lang', OLD_APP_KEY = 'bion_app_lang';
  // España, Guinea Ecuatorial, Puerto Rico y los países hispanohablantes de América
  var ES_COUNTRIES = ['AR', 'BO', 'CL', 'CO', 'CR', 'CU', 'DO', 'EC', 'ES', 'GQ', 'GT', 'HN', 'MX', 'NI', 'PA', 'PE', 'PR', 'PY', 'SV', 'UY', 'VE'];

  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function saved() {
    var v = read(KEY) || read(OLD_APP_KEY);
    return v === 'es' || v === 'en' ? v : null;
  }
  function browserSpanish() {
    var l = (navigator.languages && navigator.languages[0]) || navigator.language || '';
    return /^es(-|$)/i.test(l);
  }
  // Idioma para mostrar de inmediato (sin esperar el país)
  function initial() { return saved() || (browserSpanish() ? 'es' : 'en'); }
  function needsCountry() { return !saved() && !browserSpanish(); }

  var root = document.documentElement, hidden = false;
  function show() { if (hidden) { root.classList.remove('lang-pending'); hidden = false; } }
  if (needsCountry()) {
    var st = document.createElement('style');
    st.textContent = 'html.lang-pending body{visibility:hidden}';
    (document.head || root).appendChild(st);
    root.classList.add('lang-pending');
    hidden = true;
    setTimeout(show, 1500);
  }

  // Entrega el idioma definitivo a cb(lang, fuente); fuente: saved | browser | country | fallback
  function resolve(cb) {
    if (!needsCountry()) { cb(initial(), saved() ? 'saved' : 'browser'); show(); return; }
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 1200);
    fetch('/api/geo', { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (d) {
        var c = String((d && d.country) || '').toUpperCase();
        cb(c ? (ES_COUNTRIES.indexOf(c) >= 0 ? 'es' : 'en') : 'en', c ? 'country' : 'fallback');
      })
      .catch(function () { cb('en', 'fallback'); })
      .then(function () { clearTimeout(timer); show(); });
  }

  window.BionLang = { KEY: KEY, ES_COUNTRIES: ES_COUNTRIES, saved: saved, initial: initial, resolve: resolve };
})();
