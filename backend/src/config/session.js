const session = require('express-session');
const MySQLStore = require('express-mysql-session');
const pool = require('./db');

module.exports = {
  store: new (MySQLStore(session))({ createDatabaseTable: true }, pool),
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60 * 24 * 7
  }
};
