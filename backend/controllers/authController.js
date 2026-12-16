const pool = require('../config/db');
const config = require('../config/config');
const { hashPassword, createToken } = require('../config/auth');
const { isValidEmail, isValidPhone, isBlank } = require('../config/helpers');

// POST /api/register
exports.register = async (req, res) => {
  const body = req.body || {};
  const name = String(body.name || body.fullName || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const confirmPassword = String(body.confirmPassword || '');
  const phone = String(body.phone || '').trim();

  if (isBlank(name) || isBlank(email) || isBlank(password) || isBlank(confirmPassword) || isBlank(phone)) {
    return res.status(400).json({ message: 'Please fill all required fields' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ message: 'Password does not match' });
  }
  if (!isValidPhone(phone)) {
    return res.status(400).json({ message: 'Please enter a valid phone number' });
  }

  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Email already registered' });
    }
    await pool.query(
      'INSERT INTO users (name, email, password, phone) VALUES (?, ?, ?, ?)',
      [name, email, hashPassword(password), phone]
    );
    return res.status(201).json({ message: 'Registration successful. You can now log in.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Email already registered' });
    }
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
};

// POST /api/login
exports.login = async (req, res) => {
  const body = req.body || {};
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');

  if (isBlank(email) || isBlank(password)) {
    return res.status(400).json({ message: 'Please fill all required fields' });
  }

  try {
    const [rows] = await pool.query('SELECT id, name, email, password FROM users WHERE email = ?', [email]);
    if (rows.length === 0 || rows[0].password !== hashPassword(password)) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const user = rows[0];
    const token = createToken({ role: 'user', id: user.id, email: user.email, name: user.name });
    return res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
};

// POST /api/admin/login
exports.adminLogin = async (req, res) => {
  const body = req.body || {};
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');

  if (isBlank(email) || isBlank(password)) {
    return res.status(400).json({ message: 'Please fill all required fields' });
  }

  try {
    const [rows] = await pool.query('SELECT id, email, password FROM admins WHERE email = ?', [email]);
    if (rows.length === 0 || rows[0].password !== hashPassword(password)) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const admin = rows[0];
    const token = createToken({ role: 'admin', id: admin.id, email: admin.email });
    return res.json({
      message: 'Login successful',
      token,
      admin: { id: admin.id, email: admin.email }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
};

// Called once on server start: makes sure the demo admin from config.js exists.
exports.ensureDemoAdmin = async () => {
  const email = config.admin.email.toLowerCase();
  const hash = hashPassword(config.admin.password);
  const [rows] = await pool.query('SELECT id, password FROM admins WHERE email = ?', [email]);
  if (rows.length === 0) {
    await pool.query('INSERT INTO admins (email, password) VALUES (?, ?)', [email, hash]);
  } else if (rows[0].password !== hash) {
    await pool.query('UPDATE admins SET password = ? WHERE id = ?', [hash, rows[0].id]);
  }
};
