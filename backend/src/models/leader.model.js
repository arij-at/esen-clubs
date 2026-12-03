const pool = require('../config/db');
const { createError } = require('../utils/errors');
const notificationService = require('../services/notification.service');

async function getClubByLeader(leaderId) {
  const [rows] = await pool.query(
    `SELECT c.id, c.name, c.description, c.logo, c.leader_id,
            (SELECT COUNT(*) FROM follows f WHERE f.club_id = c.id) AS follower_count
     FROM clubs c WHERE c.leader_id = ?`,
    [leaderId]
  );
  return rows[0] || null;
}

async function updateClub(clubId, { description, logo }) {
  const sets = [];
  const params = [];
  if (description !== undefined) {
    sets.push('description = ?');
    params.push(description);
  }
  if (logo !== undefined) {
    sets.push('logo = ?');
    params.push(logo);
  }
  if (sets.length === 0) return;
  params.push(clubId);
  await pool.query(`UPDATE clubs SET ${sets.join(', ')} WHERE id = ?`, params);
}

async function getStats(clubId) {
  const [[published]] = await pool.query(
    `SELECT COUNT(*) AS n FROM events WHERE club_id = ? AND status IN ('published','cancelled')`,
    [clubId]
  );
  const [[upcoming]] = await pool.query(
    `SELECT COUNT(*) AS n FROM events
     WHERE club_id = ? AND status = 'published' AND date >= CURRENT_DATE`,
    [clubId]
  );
  const [[registrations]] = await pool.query(
    `SELECT COUNT(*) AS n FROM registrations r
     JOIN events e ON e.id = r.event_id
     WHERE e.club_id = ? AND r.status = 'confirmed'`,
    [clubId]
  );
  const [[followers]] = await pool.query(
    'SELECT COUNT(*) AS n FROM follows WHERE club_id = ?',
    [clubId]
  );
  return {
    published_events: published.n,
    upcoming_events: upcoming.n,
    total_registrations: registrations.n,
    followers: followers.n
  };
}

async function getRecentActivity(clubId, limit = 8) {
  const [rows] = await pool.query(
    `SELECT u.first_name, u.last_name, u.email, r.registration_date,
            e.id AS event_id, e.title
     FROM registrations r
     JOIN users u ON u.id = r.user_id
     JOIN events e ON e.id = r.event_id
     WHERE e.club_id = ?
     ORDER BY r.registration_date DESC
     LIMIT ?`,
    [clubId, limit]
  );
  return rows;
}

async function listEvents(clubId) {
  const [rows] = await pool.query(
    `SELECT e.id, e.title, e.date, e.start_time, e.location, e.category, e.image,
            e.max_capacity, e.status, e.created_at,
            (SELECT COUNT(*) FROM registrations r
              WHERE r.event_id = e.id AND r.status = 'confirmed') AS registration_count
     FROM events e
     WHERE e.club_id = ?
     ORDER BY e.date DESC, e.start_time DESC`,
    [clubId]
  );
  return rows;
}

async function getOwnEvent(clubId, eventId) {
  const [rows] = await pool.query(
    `SELECT e.id, e.club_id, e.title, e.description, e.date, e.start_time, e.location,
            e.category, e.image, e.max_capacity, e.status,
            (SELECT COUNT(*) FROM registrations r
              WHERE r.event_id = e.id AND r.status = 'confirmed') AS registration_count
     FROM events e WHERE e.id = ? AND e.club_id = ?`,
    [eventId, clubId]
  );
  return rows[0] || null;
}

const CATEGORIES = ['culture', 'sport', 'technology', 'music', 'community', 'gaming', 'environment', 'other'];

function validateEventPayload({ title, date, start_time, max_capacity, category }) {
  if (!title || String(title).trim().length < 3) {
    throw createError(400, 'Le titre est requis (3 caractères minimum).');
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) {
    throw createError(400, 'Date invalide.');
  }
  if (!/^\d{2}:\d{2}(:\d{2})?$/.test(start_time || '')) {
    throw createError(400, 'Heure de début invalide.');
  }
  const capacity = parseInt(max_capacity, 10);
  if (!Number.isInteger(capacity) || capacity <= 0 || capacity > 10000) {
    throw createError(400, 'La capacité doit être un nombre entier positif.');
  }
  if (!CATEGORIES.includes(category)) {
    throw createError(400, 'Catégorie invalide.');
  }
}

async function createEvent(clubId, data, file) {
  validateEventPayload(data);
  const [result] = await pool.query(
    `INSERT INTO events (club_id, title, description, date, start_time, location, category, image, max_capacity, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      clubId,
      data.title.trim(),
      data.description || null,
      data.date,
      data.start_time.length === 5 ? data.start_time + ':00' : data.start_time,
      data.location || null,
      data.category,
      data.image || (file ? `events/${file.filename}` : null),
      parseInt(data.max_capacity, 10),
      data.status === 'published' ? 'published' : 'draft'
    ]
  );
  return result.insertId;
}

async function updateEvent(clubId, eventId, data, file) {
  const event = await getOwnEvent(clubId, eventId);
  if (!event) throw createError(404, 'Événement introuvable.');
  if (event.status === 'cancelled') {
    throw createError(409, 'Un événement annulé ne peut plus être modifié.');
  }

  validateEventPayload({
    title: data.title ?? event.title,
    date: data.date ?? event.date,
    start_time: data.start_time ?? event.start_time,
    max_capacity: data.max_capacity ?? event.max_capacity,
    category: data.category ?? event.category
  });

  const confirmed = event.registration_count;
  const newCapacity = parseInt(data.max_capacity ?? event.max_capacity, 10);
  if (newCapacity < confirmed) {
    throw createError(409, `La capacité ne peut pas être inférieure au nombre d'inscrits (${confirmed}).`);
  }

  await pool.query(
    `UPDATE events
     SET title = ?, description = ?, date = ?, start_time = ?, location = ?,
         category = ?, image = ?, max_capacity = ?
     WHERE id = ? AND club_id = ?`,
    [
      (data.title ?? event.title).trim(),
      data.description ?? event.description,
      data.date ?? event.date,
      data.start_time ?? event.start_time,
      data.location ?? event.location,
      data.category ?? event.category,
      file ? `events/${file.filename}` : (data.image ?? event.image),
      newCapacity,
      eventId,
      clubId
    ]
  );

  if (event.status === 'published') {
    await notifyRegistered(eventId, 'event_updated',
      `L'événement « ${event.title} » a été mis à jour. Vérifiez les nouvelles informations.`);
  }
  return true;
}

async function setEventStatus(clubId, eventId, status) {
  const event = await getOwnEvent(clubId, eventId);
  if (!event) throw createError(404, 'Événement introuvable.');

  if (status === 'published') {
    if (event.status !== 'draft') {
      throw createError(409, 'Seul un événement en brouillon peut être publié.');
    }
    await pool.query(`UPDATE events SET status = 'published' WHERE id = ?`, [eventId]);
    await notifyFollowers(clubId, eventId, event.title);
    return { status: 'published' };
  }

  if (status === 'cancelled') {
    if (event.status === 'cancelled') {
      throw createError(409, 'Cet événement est déjà annulé.');
    }
    await pool.query(`UPDATE events SET status = 'cancelled' WHERE id = ?`, [eventId]);
    await notifyRegistered(eventId, 'event_cancelled',
      `L'événement « ${event.title} » a été annulé par le club. Les inscriptions sont fermées.`);
    return { status: 'cancelled' };
  }

  throw createError(400, 'Statut invalide.');
}

async function deleteEvent(clubId, eventId) {
  const event = await getOwnEvent(clubId, eventId);
  if (!event) throw createError(404, 'Événement introuvable.');
  if (event.registration_count > 0) {
    throw createError(
      409,
      `Impossible de supprimer : ${event.registration_count} inscription(s) active(s). Annulez l'événement à la place.`
    );
  }
  await pool.query('DELETE FROM events WHERE id = ? AND club_id = ?', [eventId, clubId]);
  return { deleted: true };
}

async function listParticipants(clubId, eventId) {
  const event = await getOwnEvent(clubId, eventId);
  if (!event) throw createError(404, 'Événement introuvable.');
  const [rows] = await pool.query(
    `SELECT u.id, u.first_name, u.last_name, u.email, r.registration_date
     FROM registrations r
     JOIN users u ON u.id = r.user_id
     WHERE r.event_id = ? AND r.status = 'confirmed'
     ORDER BY r.registration_date`,
    [eventId]
  );
  return { event, participants: rows };
}

async function notifyRegistered(eventId, type, message) {
  const [events] = await pool.query('SELECT * FROM events WHERE id = ?', [eventId]);
  if (type === 'event_updated') {
    await notificationService.eventUpdated(events[0]).catch((err) => {
      console.error('event_updated notifications failed:', err.message);
    });
  } else if (type === 'event_cancelled') {
    await notificationService.eventCancelled(events[0]).catch((err) => {
      console.error('event_cancelled notifications failed:', err.message);
    });
  }
}

async function notifyFollowers(clubId, eventId, title) {
  const [clubRows] = await pool.query('SELECT name FROM clubs WHERE id = ?', [clubId]);
  const [events] = await pool.query('SELECT * FROM events WHERE id = ?', [eventId]);
  await notificationService.newEventPublished(clubRows[0].name, events[0]).catch((err) => {
    console.error('new_event notifications failed:', err.message);
  });
}

module.exports = {
  getClubByLeader, updateClub, getStats, getRecentActivity,
  listEvents, getOwnEvent, createEvent, updateEvent,
  setEventStatus, deleteEvent, listParticipants, CATEGORIES
};
