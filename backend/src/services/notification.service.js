const pool = require('../config/db');
const { sendMail } = require('./mailer');

function wrapHtml(title, body) {
  return `
  <div style="font-family:Segoe UI,Arial,sans-serif;max-width:560px;margin:0 auto;color:#12212e">
    <div style="background:#043a60;color:#fff;padding:18px 24px;border-radius:10px 10px 0 0">
      <strong style="font-size:18px;letter-spacing:1px">ESEN CLUBS</strong>
    </div>
    <div style="border:1px solid #dde5ec;border-top:none;padding:24px;border-radius:0 0 10px 10px">
      <h2 style="margin:0 0 12px;color:#043a60;font-size:18px">${title}</h2>
      ${body}
      <p style="margin-top:24px;font-size:12px;color:#7b8b9c">
        ESEN Clubs — École Supérieure de l'Économie Numérique, Université de La Manouba.
        Connectez-vous sur la plateforme pour gérer vos inscriptions.
      </p>
    </div>
  </div>`;
}

function eventLine(event) {
  const date = new Date(event.date + 'T' + (event.start_time || '00:00:00'));
  const dateStr = date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const timeStr = (event.start_time || '').slice(0, 5);
  return `<p style="margin:8px 0"><strong>${event.title}</strong><br>
    📅 ${dateStr}${timeStr ? ' · 🕑 ' + timeStr : ''}${event.location ? ' · 📍 ' + event.location : ''}</p>`;
}

async function notifyMany(userRows, eventId, type, message, emailBuilder) {
  for (const user of userRows) {
    await pool.query(
      'INSERT INTO notifications (user_id, event_id, type, message) VALUES (?, ?, ?, ?)',
      [user.id, eventId, type, message]
    );
    if (emailBuilder) {
      try {
        await sendMail(emailBuilder(user));
      } catch (err) {
        console.error(`Email to ${user.email} failed:`, err.message);
      }
    }
  }
}

async function registrationConfirmed(user, event) {
  const message = `Votre inscription à « ${event.title} » est confirmée.`;
  await pool.query(
    'INSERT INTO notifications (user_id, event_id, type, message) VALUES (?, ?, ?, ?)',
    [user.id, event.id, 'confirmation', message]
  );
  await sendMail({
    to: user.email,
    subject: `Inscription confirmée — ${event.title}`,
    text: `Bonjour ${user.first_name},\n\nVotre inscription à « ${event.title} » est confirmée.\n\nRappel : connectez-vous à ESEN Clubs pour annuler si nécessaire.`,
    html: wrapHtml(
      'Inscription confirmée',
      `<p>Bonjour ${user.first_name},</p><p>votre inscription est confirmée pour :</p>${eventLine(event)}<p>À bientôt !</p>`
    )
  });
}

async function eventUpdated(event) {
  const [users] = await pool.query(
    `SELECT u.id, u.first_name, u.last_name, u.email
     FROM registrations r JOIN users u ON u.id = r.user_id
     WHERE r.event_id = ? AND r.status = 'confirmed'`,
    [event.id]
  );
  const message = `L'événement « ${event.title} » a été mis à jour. Vérifiez les nouvelles informations.`;
  await notifyMany(users, event.id, 'event_updated', message, (u) => ({
    to: u.email,
    subject: `Modification — ${event.title}`,
    text: `Bonjour ${u.first_name},\n\nL'événement « ${event.title} » auquel vous êtes inscrit a été modifié.\nConnectez-vous pour voir les nouvelles informations.`,
    html: wrapHtml(
      'Événement modifié',
      `<p>Bonjour ${u.first_name},</p><p>l'événement auquel vous êtes inscrit a été modifié :</p>${eventLine(event)}<p>Connectez-vous pour vérifier les détails à jour.</p>`
    )
  }));
}

async function eventCancelled(event) {
  const [users] = await pool.query(
    `SELECT u.id, u.first_name, u.last_name, u.email
     FROM registrations r JOIN users u ON u.id = r.user_id
     WHERE r.event_id = ? AND r.status = 'confirmed'`,
    [event.id]
  );
  const message = `L'événement « ${event.title} » a été annulé par le club. Les inscriptions sont fermées.`;
  await notifyMany(users, event.id, 'event_cancelled', message, (u) => ({
    to: u.email,
    subject: `Annulation — ${event.title}`,
    text: `Bonjour ${u.first_name},\n\nL'événement « ${event.title} » a été annulé par le club organisateur.\nNous vous pardonons pour ce désagrément.`,
    html: wrapHtml(
      'Événement annulé',
      `<p>Bonjour ${u.first_name},</p><p>l'événement suivant a été <strong>annulé</strong> par le club organisateur :</p>${eventLine(event)}<p>Vos autres inscriptions ne sont pas affectées.</p>`
    )
  }));
}

async function newEventPublished(clubName, event) {
  const [users] = await pool.query(
    `SELECT u.id, u.first_name, u.last_name, u.email
     FROM follows f JOIN users u ON u.id = f.user_id
     WHERE f.club_id = ?
       AND NOT EXISTS (
         SELECT 1 FROM notifications n
         WHERE n.user_id = u.id AND n.event_id = ? AND n.type = 'new_event'
       )`,
    [event.club_id, event.id]
  );
  const message = `Nouvel événement du club ${clubName} : « ${event.title} ».`;
  await notifyMany(users, event.id, 'new_event', message, (u) => ({
    to: u.email,
    subject: `Nouvel événement — ${clubName}`,
    text: `Bonjour ${u.first_name},\n\n${clubName} vient de publier un nouvel événement : « ${event.title} ».\nInscrivez-vous sur ESEN Clubs !`,
    html: wrapHtml(
      'Nouvel événement de ' + clubName,
      `<p>Bonjour ${u.first_name},</p><p>${clubName} vient de publier un nouvel événement :</p>${eventLine(event)}<p><a href="#" style="color:#0077c8">Inscrivez-vous sur la plateforme</a> — les places sont limitées.</p>`
    )
  }));
}

async function sendEventReminders() {
  const [events] = await pool.query(
    `SELECT e.id, e.title, e.date, e.start_time, e.location
     FROM events e
     WHERE e.status = 'published'
       AND TIMESTAMP(e.date, e.start_time) BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 24 HOUR)
       AND NOT EXISTS (SELECT 1 FROM event_reminders m WHERE m.event_id = e.id)`
  );

  for (const event of events) {
    await pool.query('INSERT IGNORE INTO event_reminders (event_id) VALUES (?)', [event.id]);
    const [users] = await pool.query(
      `SELECT u.id, u.first_name, u.last_name, u.email
       FROM registrations r JOIN users u ON u.id = r.user_id
       WHERE r.event_id = ? AND r.status = 'confirmed'`,
      [event.id]
    );
    const message = `Rappel : « ${event.title} » commence dans moins de 24 heures.`;
    await notifyMany(users, event.id, 'reminder', message, (u) => ({
      to: u.email,
      subject: `Rappel — ${event.title} commence bientôt`,
      text: `Bonjour ${u.first_name},\n\nRappel : l'événement « ${event.title} » commence dans moins de 24 heures.\n${event.location ? 'Lieu : ' + event.location : ''}`,
      html: wrapHtml(
        'Votre événement approche',
        `<p>Bonjour ${u.first_name},</p><p>rappel : l'événement auquel vous êtes inscrit commence <strong>dans moins de 24 heures</strong> :</p>${eventLine(event)}<p>On vous y attend !</p>`
      )
    }));
    console.log(`[reminder] sent for event ${event.id} to ${users.length} student(s)`);
  }
  return events.length;
}

module.exports = { registrationConfirmed, eventUpdated, eventCancelled, newEventPublished, sendEventReminders };
