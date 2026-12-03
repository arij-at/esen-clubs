const leaderModel = require('../models/leader.model');

function handleAppError(res, err) {
  if (err && err.isAppError) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error(err);
  return res.status(500).json({ error: 'Internal server error.' });
}

async function overview(req, res) {
  const club = req.club;
  const [stats, activity, upcoming] = await Promise.all([
    leaderModel.getStats(club.id),
    leaderModel.getRecentActivity(club.id),
    (async () => {
      const events = await leaderModel.listEvents(club.id);
      return events
        .filter((e) => e.status === 'published' && e.date >= new Date().toISOString().slice(0, 10))
        .sort((a, b) => (a.date + a.start_time).localeCompare(b.date + b.start_time))
        .slice(0, 5);
    })()
  ]);
  res.json({ club, stats, activity, upcoming });
}

async function updateClub(req, res) {
  try {
    const { description } = req.body;
    if (description !== undefined && String(description).length > 2000) {
      return res.status(400).json({ error: 'Description trop longue (2000 caractères max).' });
    }
    const updates = { description };
    if (req.file) {
      updates.logo = `clubs/${req.file.filename}`;
    }
    await leaderModel.updateClub(req.club.id, updates);
    res.json({ club: await leaderModel.getClubByLeader(req.session.userId) });
  } catch (err) {
    handleAppError(res, err);
  }
}

async function listEvents(req, res) {
  res.json({ events: await leaderModel.listEvents(req.club.id) });
}

async function getEvent(req, res) {
  const event = await leaderModel.getOwnEvent(req.club.id, Number(req.params.id));
  if (!event) return res.status(404).json({ error: 'Événement introuvable.' });
  res.json({ event });
}

async function createEvent(req, res) {
  try {
    const id = await leaderModel.createEvent(req.club.id, req.body, req.file);
    res.status(201).json({ id });
  } catch (err) {
    handleAppError(res, err);
  }
}

async function updateEvent(req, res) {
  try {
    await leaderModel.updateEvent(req.club.id, Number(req.params.id), req.body, req.file);
    res.json({ updated: true });
  } catch (err) {
    handleAppError(res, err);
  }
}

async function publishEvent(req, res) {
  try {
    res.json(await leaderModel.setEventStatus(req.club.id, Number(req.params.id), 'published'));
  } catch (err) {
    handleAppError(res, err);
  }
}

async function cancelEvent(req, res) {
  try {
    res.json(await leaderModel.setEventStatus(req.club.id, Number(req.params.id), 'cancelled'));
  } catch (err) {
    handleAppError(res, err);
  }
}

async function deleteEvent(req, res) {
  try {
    res.json(await leaderModel.deleteEvent(req.club.id, Number(req.params.id)));
  } catch (err) {
    handleAppError(res, err);
  }
}

async function participants(req, res) {
  try {
    const { event, participants } = await leaderModel.listParticipants(req.club.id, Number(req.params.id));
    res.json({ event: { id: event.id, title: event.title, date: event.date, max_capacity: event.max_capacity, status: event.status }, participants });
  } catch (err) {
    handleAppError(res, err);
  }
}

module.exports = {
  overview, updateClub, listEvents, getEvent, createEvent,
  updateEvent, publishEvent, cancelEvent, deleteEvent, participants
};
