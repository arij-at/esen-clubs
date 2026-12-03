const registrationModel = require('../models/registration.model');

function handleAppError(res, err) {
  if (err && err.isAppError) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error(err);
  return res.status(500).json({ error: 'Internal server error.' });
}

async function register(req, res) {
  try {
    const result = await registrationModel.registerStudent(req.session.userId, Number(req.params.id));
    res.status(201).json(result);
  } catch (err) {
    handleAppError(res, err);
  }
}

async function cancel(req, res) {
  try {
    const result = await registrationModel.cancelRegistration(req.session.userId, Number(req.params.id));
    res.json(result);
  } catch (err) {
    handleAppError(res, err);
  }
}

async function myRegistrations(req, res) {
  const rows = await registrationModel.listByUser(req.session.userId);
  const now = new Date().toISOString().slice(0, 10);
  const upcoming = rows.filter((r) => r.status === 'confirmed' && r.date >= now && r.event_status !== 'cancelled');
  const history = rows.filter((r) => !(r.status === 'confirmed' && r.date >= now && r.event_status !== 'cancelled'));
  res.json({ upcoming, history });
}

module.exports = { register, cancel, myRegistrations };
