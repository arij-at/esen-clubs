const express = require('express');
const path = require('path');
const session = require('express-session');
const sessionConfig = require('./config/session');
const { errorHandler } = require('./middleware/validate');

const app = express();

app.use(express.json({ limit: '1mb' }));
app.use(
  session({
    store: sessionConfig.store,
    secret: process.env.SESSION_SECRET,
    name: 'esen.sid',
    resave: false,
    saveUninitialized: false,
    cookie: sessionConfig.cookie
  })
);

app.use('/uploads', express.static(path.resolve(__dirname, 'uploads')));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/clubs', require('./routes/club.routes'));
app.use('/api/events', require('./routes/event.routes'));
app.use('/api/registrations', require('./routes/registration.routes'));
app.use('/api/follows', require('./routes/follow.routes'));
app.use('/api/notifications', require('./routes/notification.routes'));
app.use('/api/leader', require('./routes/leader.routes'));

app.use(errorHandler);

module.exports = app;
