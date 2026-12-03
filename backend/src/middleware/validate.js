const ESEN_EMAIL = /^[a-z0-9]+\.[a-z0-9]+@esen\.tn$/i;

function isValidEsenEmail(email) {
  return typeof email === 'string' && ESEN_EMAIL.test(email.trim());
}

function requireFields(...fields) {
  return (req, res, next) => {
    const missing = fields.filter((f) => {
      const v = req.body[f];
      return v === undefined || v === null || String(v).trim() === '';
    });
    if (missing.length > 0) {
      return res.status(400).json({ error: `Missing required field(s): ${missing.join(', ')}` });
    }
    next();
  };
}

function validateId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(404).json({ error: 'Ressource introuvable.' });
  }
  next();
}

function errorHandler(err, req, res, next) {
  if (err.code === '23505' || err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'This record already exists.' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON payload.' });
  }
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'File too large (max 3 MB).' });
  }
  if (err.message && err.message.includes('images are allowed')) {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error.' });
}

module.exports = { isValidEsenEmail, requireFields, validateId, errorHandler };
