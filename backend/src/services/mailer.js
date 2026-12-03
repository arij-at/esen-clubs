const nodemailer = require('nodemailer');
const env = require('../config/env');

let transporter = null;
if (env.smtp.host) {
  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: { user: env.smtp.user, pass: env.smtp.pass }
  });
}

async function sendMail({ to, subject, text, html }) {
  if (!transporter) {
    console.log(`[mail:dev] To: ${to} | Subject: ${subject}\n${text}\n`);
    return { dev: true };
  }
  return transporter.sendMail({ from: env.smtp.from, to, subject, text, html });
}

module.exports = { sendMail };
