const cron = require('node-cron');
const { sendEventReminders } = require('../services/notification.service');

function startReminderJob() {
  cron.schedule('15 * * * *', async () => {
    try {
      const sent = await sendEventReminders();
      if (sent > 0) console.log(`[reminder] ${sent} event(s) processed`);
    } catch (err) {
      console.error('[reminder] job failed:', err.message);
    }
  });
  console.log('[reminder] 24h reminder job scheduled (hourly at :15)');
}

module.exports = { startReminderJob };
