// Very simple token authentication for the mini project.
// A token is:  base64url(payload) + "." + HMAC-SHA256 signature
const crypto = require('crypto');
const config = require('./config');

function hashPassword(password) {
  return crypto.createHash('sha256').update(String(password)).digest('hex');
}

function sign(body) {
  return crypto.createHmac('sha256', config.tokenSecret).update(body).digest('base64url');
}

function createToken(payload) {
  const data = Object.assign({}, payload, {
    exp: Date.now() + config.tokenLifetimeHours * 60 * 60 * 1000
  });
  const body = Buffer.from(JSON.stringify(data)).toString('base64url');
  return body + '.' + sign(body);
}

function verifyToken(token) {
  if (!token || token.indexOf('.') === -1) return null;
  const parts = token.split('.');
  const body = parts[0];
  const a = Buffer.from(parts[1] || '');
  const b = Buffer.from(sign(body));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!data.exp || data.exp < Date.now()) return null;
    return data;
  } catch (e) {
    return null;
  }
}

function readToken(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : '';
}

function requireRole(role) {
  return function (req, res, next) {
    const payload = verifyToken(readToken(req));
    if (!payload) {
      return res.status(401).json({ message: 'Please login to continue' });
    }
    if (payload.role !== role) {
      return res.status(403).json({ message: 'Access denied' });
    }
    req.auth = payload;
    next();
  };
}

module.exports = {
  hashPassword,
  createToken,
  verifyToken,
  requireUser: requireRole('user'),
  requireAdmin: requireRole('admin')
};
