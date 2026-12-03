const pool = require('../config/db');
const { createError } = require('../utils/errors');

async function followClub(userId, clubId) {
  const [clubs] = await pool.query('SELECT id, name FROM clubs WHERE id = ?', [clubId]);
  if (clubs.length === 0) {
    throw createError(404, 'Club introuvable.');
  }
  const [existing] = await pool.query(
    'SELECT id FROM follows WHERE user_id = ? AND club_id = ?',
    [userId, clubId]
  );
  if (existing.length > 0) {
    throw createError(409, 'Vous suivez déjà ce club.');
  }
  await pool.query(
    'INSERT INTO follows (user_id, club_id) VALUES (?, ?)',
    [userId, clubId]
  );
  return { following: true, clubName: clubs[0].name };
}

async function unfollowClub(userId, clubId) {
  const [result] = await pool.query(
    'DELETE FROM follows WHERE user_id = ? AND club_id = ?',
    [userId, clubId]
  );
  if (result.affectedRows === 0) {
    throw createError(404, 'Vous ne suivez pas ce club.');
  }
  return { following: false };
}

async function listByUser(userId) {
  const [rows] = await pool.query(
    `SELECT c.id, c.name, c.description, c.logo,
            (SELECT COUNT(*) FROM events e
              WHERE e.club_id = c.id AND e.status = 'published'
                AND e.date >= CURRENT_DATE) AS upcoming_events,
            f.created_at AS followed_at
     FROM follows f
     JOIN clubs c ON c.id = f.club_id
     WHERE f.user_id = ?
     ORDER BY c.name`,
    [userId]
  );
  return rows;
}

async function isFollowing(userId, clubId) {
  const [rows] = await pool.query(
    'SELECT id FROM follows WHERE user_id = ? AND club_id = ?',
    [userId, clubId]
  );
  return rows.length > 0;
}

async function isFollowingAny(userId, clubIds) {
  if (clubIds.length === 0) return {};
  const [rows] = await pool.query(
    'SELECT club_id FROM follows WHERE user_id = ? AND club_id IN (?)',
    [userId, clubIds]
  );
  const map = {};
  rows.forEach((r) => { map[r.club_id] = true; });
  return map;
}

module.exports = { followClub, unfollowClub, listByUser, isFollowing, isFollowingAny };
