const pool = require('../config/db');
const { createError } = require('../utils/errors');
const notificationService = require('../services/notification.service');

async function registerStudent(userId, eventId) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [events] = await conn.query(
      `SELECT id, title, date, start_time, max_capacity, status
       FROM events WHERE id = ? FOR UPDATE`,
      [eventId]
    );
    const event = events[0];
    if (!event) {
      throw createError(404, 'Événement introuvable.');
    }
    if (event.status !== 'published') {
      throw createError(409, 'Les inscriptions ne sont pas ouvertes pour cet événement.');
    }
    if (new Date(event.date) < new Date(new Date().toDateString())) {
      throw createError(409, 'Cet événement est déjà passé.');
    }

    const [counts] = await conn.query(
      `SELECT COUNT(*) AS total FROM registrations
       WHERE event_id = ? AND status = 'confirmed'`,
      [eventId]
    );
    const confirmed = counts[0].total;

    const [existing] = await conn.query(
      'SELECT id, status FROM registrations WHERE user_id = ? AND event_id = ? FOR UPDATE',
      [userId, eventId]
    );

    let status;
    if (existing.length > 0) {
      if (existing[0].status === 'confirmed') {
        throw createError(409, 'Vous êtes déjà inscrit à cet événement.');
      }
      if (confirmed >= event.max_capacity) {
        throw createError(409, 'Cet événement est complet.');
      }
      await conn.query(
        `UPDATE registrations
         SET status = 'confirmed', registration_date = NOW()
         WHERE id = ?`,
        [existing[0].id]
      );
      status = 'confirmed';
    } else {
      if (confirmed >= event.max_capacity) {
        throw createError(409, 'Cet événement est complet.');
      }
      await conn.query(
        `INSERT INTO registrations (user_id, event_id, status)
         VALUES (?, ?, 'confirmed')`,
        [userId, eventId]
      );
      status = 'confirmed';
    }

    await conn.commit();

    const [users] = await pool.query('SELECT * FROM users WHERE id = ?', [userId]);
    await notificationService.registrationConfirmed(users[0], event).catch((err) => {
      console.error('Confirmation notification failed:', err.message);
    });

    return {
      status,
      event: {
        id: event.id,
        title: event.title,
        date: event.date,
        startTime: event.start_time
      },
      available: event.max_capacity - confirmed - 1
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function cancelRegistration(userId, eventId) {
  const [existing] = await pool.query(
    `SELECT id, status FROM registrations WHERE user_id = ? AND event_id = ?`,
    [userId, eventId]
  );
  if (existing.length === 0 || existing[0].status === 'cancelled') {
    throw createError(404, 'Aucune inscription active trouvée.');
  }
  await pool.query(
    `UPDATE registrations SET status = 'cancelled' WHERE id = ?`,
    [existing[0].id]
  );
  return { cancelled: true };
}

async function listByUser(userId) {
  const [rows] = await pool.query(
    `SELECT r.id, r.registration_date, r.status,
            e.id AS event_id, e.title, e.date, e.start_time, e.location,
            e.category, e.image, e.status AS event_status,
            c.id AS club_id, c.name AS club_name
     FROM registrations r
     JOIN events e ON e.id = r.event_id
     JOIN clubs c ON c.id = e.club_id
     WHERE r.user_id = ?
     ORDER BY e.date DESC, e.start_time DESC`,
    [userId]
  );
  return rows;
}

async function getActive(userId, eventId) {
  const [rows] = await pool.query(
    `SELECT id FROM registrations
     WHERE user_id = ? AND event_id = ? AND status = 'confirmed'`,
    [userId, eventId]
  );
  return rows.length > 0;
}

module.exports = { registerStudent, cancelRegistration, listByUser, getActive };
