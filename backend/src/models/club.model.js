const pool = require('../config/db');

const CATEGORIES = ['culture', 'sport', 'technology', 'music', 'community', 'gaming', 'environment', 'other'];

async function listClubs() {
  const [rows] = await pool.query(
    `SELECT c.id, c.name, c.description, c.logo,
            COUNT(DISTINCT f.user_id) AS follower_count
     FROM clubs c
     LEFT JOIN follows f ON f.club_id = c.id
     GROUP BY c.id
     ORDER BY c.name`
  );
  return rows;
}

async function getClub(id) {
  const [rows] = await pool.query(
    `SELECT c.id, c.name, c.description, c.logo,
            COUNT(DISTINCT f.user_id) AS follower_count
     FROM clubs c
     LEFT JOIN follows f ON f.club_id = c.id
     WHERE c.id = ?
     GROUP BY c.id`,
    [id]
  );
  return rows[0] || null;
}

async function getClubUpcomingEvents(clubId) {
  const [rows] = await pool.query(
    `SELECT e.id, e.title, e.date, e.start_time, e.location, e.category, e.image,
            e.max_capacity,
            (SELECT COUNT(*) FROM registrations r
              WHERE r.event_id = e.id AND r.status = 'confirmed') AS registration_count
     FROM events e
     WHERE e.club_id = ? AND e.status = 'published' AND e.date >= CURRENT_DATE
     ORDER BY e.date, e.start_time`,
    [clubId]
  );
  return rows;
}

module.exports = { listClubs, getClub, getClubUpcomingEvents, CATEGORIES };
