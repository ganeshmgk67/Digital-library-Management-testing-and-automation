const express = require('express');
const path = require('path');
const config = require('./config/config');
const pool = require('./config/db');
const { ensureDemoAdmin } = require('./controllers/authController');

const app = express();

app.use(express.json());

// The frontend is served by this same server -> http://localhost:3000/index.html
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// REST API
app.use('/api', require('./routes/authRoutes'));
app.use('/api', require('./routes/bookRoutes'));
app.use('/api', require('./routes/borrowRoutes'));
app.use('/api', require('./routes/adminRoutes'));

app.use('/api', (req, res) => {
  res.status(404).json({ message: 'API endpoint not found' });
});

// Error handler (e.g. invalid JSON body)
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid request body' });
  }
  console.error(err);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

async function start() {
  try {
    await pool.query('SELECT 1');
    await ensureDemoAdmin();
  } catch (err) {
    console.error('\nCould not start the Digital Library server.');
    if (err.code === 'ECONNREFUSED') {
      console.error('-> MySQL is not running (or the host/port in config/config.js is wrong).');
    } else if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('-> Wrong MySQL user/password. Edit backend/config/config.js.');
    } else if (err.code === 'ER_BAD_DB_ERROR' || err.code === 'ER_NO_SUCH_TABLE') {
      console.error('-> The database is not created yet. Run:  npm run init-db');
    }
    console.error('\nDetails:', err.message);
    process.exit(1);
  }

  app.listen(config.port, () => {
    console.log('Digital Library is running.');
    console.log('User login  : http://localhost:' + config.port + '/index.html');
    console.log('Admin login : http://localhost:' + config.port + '/admin-login.html');
  });
}

start();
