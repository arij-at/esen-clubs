const pool = require('../config/db');

async function listPublishedEvents({ search, clubId, category, from, to }) {
  const conditions = [`e.status = 'published'`, `e.date >= CURRENT_DATE`];
  const params = [];

  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(e.title LIKE ? OR e.description LIKE ?)`);
    params.push(params[params.length - 1]);
  }
  if (clubId) {
    params.push(clubId);
    conditions.push(`e.club_id = ?`);
  }
  if (category) {
    params.push(category);
    conditions.push(`e.category = ?`);
  }
  if (from) {
    params.push(from);
    conditions.push(`e.date >= ?`);
  }
  if (to) {
    params.push(to);
    conditions.push(`e.date <= ?`);
  }

  const [rows] = await pool.query(
    `SELECT e.id, e.title, e.description, e.date, e.start_time, e.location, e.category,
            e.image, e.max_capacity,
            (SELECT COUNT(*) FROM registrations r
              WHERE r.event_id = e.id AND r.status = 'confirmed') AS registration_count,
            c.id AS club_id, c.name AS club_name, c.logo AS club_logo
     FROM events e
     JOIN clubs c ON c.id = e.club_id
     WHERE ${conditions.join(' AND ')}
     ORDER BY e.date, e.start_time`,
    params
  );
  return rows;
}

async function getEvent(id) {
  const [rows] = await pool.query(
    `SELECT e.id, e.title, e.description, e.date, e.start_time, e.location, e.category,
            e.image, e.max_capacity, e.status,
            (SELECT COUNT(*) FROM registrations r
              WHERE r.event_id = e.id AND r.status = 'confirmed') AS registration_count,
            c.id AS club_id, c.name AS club_name, c.logo AS club_logo
     FROM events e
     JOIN clubs c ON c.id = e.club_id
     WHERE e.id = ?`,
    [id]
  );
  return rows[0] || null;
}

module.exports = { listPublishedEvents, getEvent };
