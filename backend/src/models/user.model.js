const pool = require('../config/db');

const PublicUser = (row) => ({
  id: row.id,
  firstName: row.first_name,
  lastName: row.last_name,
  email: row.email,
  role: row.role,
  createdAt: row.created_at
});

async function findByEmail(email) {
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0] || null;
}

async function findById(id) {
  const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
  return rows[0] || null;
}

async function create({ firstName, lastName, email, passwordHash, role = 'student' }) {
  const [result] = await pool.query(
    `INSERT INTO users (first_name, last_name, email, password_hash, role)
     VALUES (?, ?, ?, ?, ?)`,
    [firstName, lastName, email, passwordHash, role]
  );
  return {
    id: result.insertId,
    firstName,
    lastName,
    email,
    role,
    createdAt: new Date()
  };
}

module.exports = { findByEmail, findById, create, PublicUser };
