const pool = require('../config/db');
const config = require('../config/config');
const { today, daysFromToday, withStatus } = require('../config/helpers');

// POST /api/borrow   body: { bookId }
exports.borrowBook = async (req, res) => {
  const body = req.body || {};
  const bookId = Number(body.bookId !== undefined ? body.bookId : body.book_id) || 0;
  const userId = req.auth.id;

  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [books] = await conn.query('SELECT * FROM books WHERE id = ? FOR UPDATE', [bookId]);
    if (books.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Book not found' });
    }

    // Same user cannot borrow the same book twice
    const [already] = await conn.query(
      "SELECT id FROM borrow_records WHERE user_id = ? AND book_id = ? AND status <> 'Returned'",
      [userId, bookId]
    );
    if (already.length > 0) {
      await conn.rollback();
      return res.status(409).json({ message: 'You have already borrowed this book' });
    }

    if (Number(books[0].available_quantity) < 1) {
      await conn.rollback();
      return res.status(400).json({ message: 'Book is currently unavailable' });
    }

    const borrowDate = today();
    const dueDate = daysFromToday(config.loanDays);

    await conn.query('UPDATE books SET available_quantity = available_quantity - 1 WHERE id = ?', [bookId]);
    const [insert] = await conn.query(
      "INSERT INTO borrow_records (user_id, book_id, borrow_date, due_date, status) VALUES (?, ?, ?, ?, 'Borrowed')",
      [userId, bookId, borrowDate, dueDate]
    );
    await conn.commit();

    return res.status(201).json({
      message: 'Book borrowed successfully.',
      recordId: insert.insertId,
      borrowDate,
      dueDate
    });
  } catch (err) {
    if (conn) await conn.rollback().catch(() => {});
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong. Please try again.' });
  } finally {
    if (conn) conn.release();
  }
};

// GET /api/my-books   -> books the logged-in user currently has
exports.getMyBooks = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT r.id, r.book_id, r.borrow_date, r.due_date, r.return_date, r.status,
              b.title, b.author, b.isbn
         FROM borrow_records r
         JOIN books b ON b.id = r.book_id
        WHERE r.user_id = ? AND r.status <> 'Returned'
        ORDER BY r.borrow_date DESC, r.id DESC`,
      [req.auth.id]
    );
    return res.json(rows.map(withStatus));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
};

// POST /api/return/:id   (:id is the borrow record id)
exports.returnBook = async (req, res) => {
  const recordId = Number(req.params.id) || 0;

  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [records] = await conn.query(
      'SELECT * FROM borrow_records WHERE id = ? AND user_id = ? FOR UPDATE',
      [recordId, req.auth.id]
    );
    if (records.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Borrow record not found' });
    }
    if (records[0].status === 'Returned') {
      await conn.rollback();
      return res.status(400).json({ message: 'Book has already been returned' });
    }

    await conn.query(
      "UPDATE borrow_records SET status = 'Returned', return_date = ? WHERE id = ?",
      [today(), recordId]
    );
    await conn.query('UPDATE books SET available_quantity = available_quantity + 1 WHERE id = ?', [records[0].book_id]);
    await conn.commit();

    return res.json({ message: 'Book returned successfully.' });
  } catch (err) {
    if (conn) await conn.rollback().catch(() => {});
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong. Please try again.' });
  } finally {
    if (conn) conn.release();
  }
};
