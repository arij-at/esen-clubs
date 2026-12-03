function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  next();
}

function requireLeader(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (req.session.role !== 'leader') {
    return res.status(403).json({ error: 'Club leader access only.' });
  }
  next();
}

module.exports = { requireAuth, requireLeader };
