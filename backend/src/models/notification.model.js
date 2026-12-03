const pool = require('../config/db');

async function create({ userId, eventId = null, type, message }) {
  const [result] = await pool.query(
    `INSERT INTO notifications (user_id, event_id, type, message)
     VALUES (?, ?, ?, ?)`,
    [userId, eventId, type, message]
  );
  return result.insertId;
}

async function listByUser(userId) {
  const [rows] = await pool.query(
    `SELECT n.id, n.type, n.message, n.is_read, n.created_at,
            n.event_id, e.title AS event_title
     FROM notifications n
     LEFT JOIN events e ON e.id = n.event_id
     WHERE n.user_id = ?
     ORDER BY n.created_at DESC
     LIMIT 100`,
    [userId]
  );
  return rows;
}

async function countUnread(userId) {
  const [rows] = await pool.query(
    'SELECT COUNT(*) AS unread FROM notifications WHERE user_id = ? AND is_read = FALSE',
    [userId]
  );
  return rows[0].unread;
}

async function markRead(id, userId) {
  await pool.query(
    'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
    [id, userId]
  );
}

async function markAllRead(userId) {
  await pool.query(
    'UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE',
    [userId]
  );
}

module.exports = { create, listByUser, countUnread, markRead, markAllRead };
