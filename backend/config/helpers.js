// Small helper functions shared by the controllers.

function pad(n) {
  return String(n).padStart(2, '0');
}

// Date -> 'YYYY-MM-DD' (server local time)
function formatDate(d) {
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}

function today() {
  return formatDate(new Date());
}

function daysFromToday(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return formatDate(d);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
  return /^[0-9+\-\s]{7,15}$/.test(phone);
}

function isBlank(value) {
  return value === undefined || value === null || String(value).trim() === '';
}

// A record that has not been returned and whose due date has passed is reported
// as 'Overdue'. (Overdue is calculated when reading - it is never stored.)
function withStatus(record) {
  const out = Object.assign({}, record);
  if (out.status !== 'Returned' && String(out.due_date).slice(0, 10) < today()) {
    out.status = 'Overdue';
  }
  return out;
}

module.exports = { today, daysFromToday, isValidEmail, isValidPhone, isBlank, withStatus };
