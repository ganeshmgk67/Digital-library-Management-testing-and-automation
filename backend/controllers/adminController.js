const pool = require('../config/db');
const { withStatus } = require('../config/helpers');

// GET /api/users   (admin)
exports.getUsers = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.email, u.phone, u.created_at,
              (SELECT COUNT(*) FROM borrow_records r
                WHERE r.user_id = u.id AND r.status <> 'Returned') AS borrowed_count
         FROM users u
        ORDER BY u.id`
    );
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
};

// GET /api/borrow-records   (admin)
exports.getBorrowRecords = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT r.id, r.user_id, r.book_id, r.borrow_date, r.due_date, r.return_date, r.status,
              u.name AS user_name, u.email AS user_email, b.title AS book_title
         FROM borrow_records r
         JOIN users u ON u.id = r.user_id
         JOIN books b ON b.id = r.book_id
        ORDER BY r.id DESC`
    );
    return res.json(rows.map(withStatus));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
};
