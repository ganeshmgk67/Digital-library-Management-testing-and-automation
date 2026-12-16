// Creates the database, tables and seed data by running db/database.sql.
// Usage:  npm run init-db      (running it again resets all data)
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const config = require('../config/config');

async function run() {
  const connection = await mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    multipleStatements: true
  });

  const sql = fs.readFileSync(path.join(__dirname, 'database.sql'), 'utf8');
  await connection.query(sql);
  await connection.end();

  console.log('Database "digital_library" created and seed data loaded.');
}

run().catch((err) => {
  console.error('Database setup failed:', err.message);
  if (err.code === 'ER_ACCESS_DENIED_ERROR') {
    console.error('-> Check the MySQL user/password in backend/config/config.js');
  } else if (err.code === 'ECONNREFUSED') {
    console.error('-> Start the MySQL server first.');
  }
  process.exit(1);
});
