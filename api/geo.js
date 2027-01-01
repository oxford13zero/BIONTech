// ============================================================
// País del visitante — /api/geo
// Vercel informa el país de cada visita en la cabecera x-vercel-ip-country (ej. "CL").
// Lo usan el sitio y la plataforma para elegir el idioma en la primera visita
// (ver /lang-detect.js). No guarda nada; fuera de Vercel devuelve country: null.
// ============================================================
module.exports = function handler(req, res) {
  const raw = String((req.headers && req.headers['x-vercel-ip-country']) || '').toUpperCase();
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ country: /^[A-Z]{2}$/.test(raw) ? raw : null });
};
