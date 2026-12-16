const mysql = require('mysql2/promise');
const config = require('./config');

// dateStrings:true returns DATE columns as plain 'YYYY-MM-DD' strings
const pool = mysql.createPool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  ssl: config.db.ssl ? {} : undefined,
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true
});

module.exports = pool;
