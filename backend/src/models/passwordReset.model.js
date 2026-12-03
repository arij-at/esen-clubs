const crypto = require('crypto');
const pool = require('../config/db');

async function createResetToken(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  await pool.query(
    `INSERT INTO password_resets (user_id, token_hash, expires_at)
     VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR))`,
    [userId, tokenHash]
  );
  return token;
}

async function findValidReset(token) {
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const [rows] = await pool.query(
    `SELECT * FROM password_resets
     WHERE token_hash = ? AND used = FALSE AND expires_at > NOW()`,
    [tokenHash]
  );
  return rows[0] || null;
}

async function markUsed(id) {
  await pool.query('UPDATE password_resets SET used = TRUE WHERE id = ?', [id]);
}

module.exports = { createResetToken, findValidReset, markUsed };
