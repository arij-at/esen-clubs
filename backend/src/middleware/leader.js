const leaderModel = require('../models/leader.model');
const { createError } = require('../utils/errors');

function requireClub(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (req.session.role !== 'leader') {
    return res.status(403).json({ error: 'Club leader access only.' });
  }
  next();
}

async function loadClub(req, res, next) {
  const club = await leaderModel.getClubByLeader(req.session.userId);
  if (!club) {
    return res.status(404).json({ error: "Aucun club ne vous est attribué. Contactez l'administration ESEN." });
  }
  req.club = club;
  next();
}

module.exports = { requireClub, loadClub, createError };
