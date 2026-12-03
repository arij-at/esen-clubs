const app = require('./app');
const env = require('./config/env');
const { startReminderJob } = require('./jobs/reminder');

startReminderJob();

process.on('unhandledRejection', (err) => {
  console.error('Unhandled rejection:', err);
});

app.listen(env.port, () => {
  console.log(`ESEN Clubs API running on http://localhost:${env.port}`);
});
