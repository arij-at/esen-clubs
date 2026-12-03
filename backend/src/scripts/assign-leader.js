const bcrypt = require('bcryptjs');
const pool = require('../config/db');

// Usage: node src/scripts/assign-leader.js <prenom.nom@esen.tn> <password> "<Club name>"
// Creates the leader account (or updates its password) and assigns the club.
async function main() {
  const [email, password, clubName] = process.argv.slice(2);
  if (!email || !password || !clubName) {
    console.error('Usage: node src/scripts/assign-leader.js <prenom.nom@esen.tn> <password> "<Club name>"');
    process.exit(1);
  }

  const [clubs] = await pool.query('SELECT id, name FROM clubs WHERE name = ?', [clubName]);
  if (clubs.length === 0) {
    console.error(`Club not found: "${clubName}". Existing clubs:`);
    const [all] = await pool.query('SELECT name FROM clubs ORDER BY name');
    all.forEach((c) => console.error(' -', c.name));
    process.exit(1);
  }

  const [users] = await pool.query('SELECT id, role FROM users WHERE email = ?', [email]);
  let userId;
  if (users.length === 0) {
    const [parts] = email.split('@');
    const [first, ...rest] = parts.split('.');
    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      `INSERT INTO users (first_name, last_name, email, password_hash, role)
       VALUES (?, ?, ?, ?, 'leader')`,
      [first || email, rest.join(' ') || '—', email, hash]
    );
    userId = result.insertId;
    console.log('Leader account created.');
  } else {
    userId = users[0].id;
    const hash = await bcrypt.hash(password, 10);
    await pool.query(`UPDATE users SET role = 'leader', password_hash = ? WHERE id = ?`, [hash, userId]);
    console.log('Existing account promoted to leader.');
  }

  await pool.query('UPDATE clubs SET leader_id = ? WHERE id = ?', [userId, clubs[0].id]);
  console.log(`Club "${clubs[0].name}" assigned to ${email}.`);
  process.exit(0);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
