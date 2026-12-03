const bcrypt = require('bcryptjs');
const User = require('../models/user.model');
const PasswordReset = require('../models/passwordReset.model');
const { isValidEsenEmail, requireFields } = require('../middleware/validate');
const { sendMail } = require('../services/mailer');
const env = require('../config/env');
const pool = require('../config/db');

const SALT_ROUNDS = 10;

async function register(req, res) {
  const { firstName, lastName, email, password } = req.body;

  if (!isValidEsenEmail(email)) {
    return res.status(400).json({ error: 'Please use your ESEN email address (nom.prenom@esen.tn).' });
  }
  if (!password || password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
  }

  const existing = await User.findByEmail(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({
    firstName: String(firstName).trim(),
    lastName: String(lastName).trim(),
    email: email.trim().toLowerCase(),
    passwordHash,
    role: 'student'
  });

  req.session.userId = user.id;
  req.session.role = user.role;
  res.status(201).json({ user });
}

async function login(req, res) {
  const { email, password } = req.body;
  if (!isValidEsenEmail(email) || !password) {
    return res.status(400).json({ error: 'Invalid email or password.' });
  }

  const row = await User.findByEmail(email);
  if (!row) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const ok = await bcrypt.compare(password, row.password_hash);
  if (!ok) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  req.session.regenerate((err) => {
    if (err) return res.status(500).json({ error: 'Session error.' });
    req.session.userId = row.id;
    req.session.role = row.role;
    res.json({ user: User.PublicUser(row) });
  });
}

async function logout(req, res) {
  req.session.destroy(() => res.clearCookie('esen.sid').status(204).end());
}

async function me(req, res) {
  const row = await User.findById(req.session.userId);
  if (!row) {
    return req.session.destroy(() => res.status(401).json({ error: 'Session expired.' }));
  }
  res.json({ user: User.PublicUser(row) });
}

async function forgotPassword(req, res) {
  const { email } = req.body;
  if (!isValidEsenEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid ESEN email address.' });
  }

  const row = await User.findByEmail(email);
  if (row) {
    const token = await PasswordReset.createResetToken(row.id);
    const link = `${env.clientUrl}/reset-password?token=${token}`;
    await sendMail({
      to: row.email,
      subject: 'ESEN Clubs — Reset your password',
      text: `Hello ${row.first_name},\n\nReset your password with this link (valid 1 hour):\n${link}\n\nIf you did not request this, ignore this email.`,
      html: `<p>Hello ${row.first_name},</p><p>Reset your password with this link (valid 1 hour):</p><p><a href="${link}">${link}</a></p><p>If you did not request this, ignore this email.</p>`
    });
  }

  res.json({ message: 'If this email exists, a reset link has been sent.' });
}

async function resetPassword(req, res) {
  const { token, password } = req.body;
  if (!token || !password || password.length < 8) {
    return res.status(400).json({ error: 'Token required and password must be at least 8 characters.' });
  }

  const reset = await PasswordReset.findValidReset(token);
  if (!reset) {
    return res.status(400).json({ error: 'Invalid or expired reset link.' });
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, reset.user_id]);
  await PasswordReset.markUsed(reset.id);

  res.json({ message: 'Password updated. You can now log in.' });
}

module.exports = { register, login, logout, me, forgotPassword, resetPassword, requireFields };
