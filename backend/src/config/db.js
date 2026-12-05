const mysql = require('mysql2/promise');
const env = require('./env');

const url = new URL(env.databaseUrl);

const pool = mysql.createPool({
  host: url.hostname,
  port: parseInt(url.port || '3306', 10),
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password || ''),
  database: url.pathname.replace(/^\//, ''),
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
  charset: 'utf8mb4_unicode_ci',
  allowPublicKeyRetrieval: true
});

module.exports = pool;
