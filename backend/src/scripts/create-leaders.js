const bcrypt = require('bcryptjs');
const pool = require('../config/db');

// Usage: node src/scripts/create-leaders.js <common-password>
// Creates a leader account for every club that has no leader yet,
// using the default email map below. Clubs already assigned are skipped.
const EMAILS = {
  'Enactus ESEN Manouba': 'enactus.leader@esen.tn',
  'Apollo ESEN': 'apollo.leader@esen.tn',
  GreenESEN: 'green.esen@esen.tn',
  'Joker ESEN': 'joker.leader@esen.tn',
  EsenChessClub: 'esen.chess@esen.tn',
  'ESEN HIVE CLUB': 'esen.hive@esen.tn',
  'Esen Ambassadors': 'esen.ambassadors@esen.tn',
  'ESEN Microsoft Community': 'esen.microsoft@esen.tn'
};

async function createLeader(club, password) {
  const email = EMAILS[club.name];
  if (!email) {
    console.log(`- ${club.name}: no default email, skipped (use assign-leader.js)`);
    return;
  }
  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  const [parts] = email.split('@');
  const [first, ...rest] = parts.split('.');
  const hash = await bcrypt.hash(password, 10);
  let userId;
  if (existing.length > 0) {
    userId = existing[0].id;
    await pool.query(`UPDATE users SET role = 'leader', password_hash = ? WHERE id = ?`, [hash, userId]);
  } else {
    const [result] = await pool.query(
      `INSERT INTO users (first_name, last_name, email, password_hash, role)
       VALUES (?, ?, ?, ?, 'leader')`,
      [first, rest.join(' ') || 'Leader', email, hash]
    );
    userId = result.insertId;
  }
  await pool.query('UPDATE clubs SET leader_id = ? WHERE id = ?', [userId, club.id]);
  console.log(`+ ${club.name} -> ${email}`);
}

async function main() {
  const password = process.argv[2];
  if (!password || password.length < 6) {
    console.error('Usage: node src/scripts/create-leaders.js <password> (min 6 characters)');
    process.exit(1);
  }
  const [clubs] = await pool.query(
    `SELECT c.id, c.name FROM clubs c LEFT JOIN users u ON u.id = c.leader_id
     WHERE c.leader_id IS NULL OR u.id IS NULL ORDER BY c.id`
  );
  if (clubs.length === 0) {
    console.log('All clubs already have a leader.');
    process.exit(0);
  }
  for (const club of clubs) {
    await createLeader(club, password);
  }
  process.exit(0);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
