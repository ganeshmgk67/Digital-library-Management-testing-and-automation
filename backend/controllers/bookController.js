const pool = require('../config/db');
const { isBlank } = require('../config/helpers');

function addAvailableFlag(book) {
  return Object.assign({}, book, { available: Number(book.available_quantity) > 0 });
}

// Reads and validates the book fields sent by the admin form.
// Returns { error } or { data }.
function readBookFields(body) {
  body = body || {};
  const data = {
    title: String(body.title || '').trim(),
    author: String(body.author || '').trim(),
    isbn: String(body.isbn || '').trim(),
    category: String(body.category || '').trim(),
    description: String(body.description || '').trim(),
    publishedYear: String(body.publishedYear !== undefined ? body.publishedYear : (body.published_year || '')).trim(),
    quantity: String(body.quantity !== undefined ? body.quantity : '').trim()
  };

  if (isBlank(data.title) || isBlank(data.author) || isBlank(data.isbn) ||
      isBlank(data.category) || isBlank(data.publishedYear) || isBlank(data.quantity)) {
    return { error: 'Please fill all required fields' };
  }

  const year = Number(data.publishedYear);
  const thisYear = new Date().getFullYear();
  if (!Number.isInteger(year) || year < 1000 || year > thisYear) {
    return { error: 'Published year must be a valid year' };
  }

  const quantity = Number(data.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1000) {
    return { error: 'Quantity must be a whole number of at least 1' };
  }

  data.publishedYear = year;
  data.quantity = quantity;
  return { data };
}

// GET /api/books?search=text
exports.getBooks = async (req, res) => {
  const search = String(req.query.search || req.query.q || '').trim();
  try {
    let rows;
    if (search) {
      const like = '%' + search + '%';
      [rows] = await pool.query(
        'SELECT * FROM books WHERE title LIKE ? OR author LIKE ? OR category LIKE ? OR isbn LIKE ? ORDER BY title',
        [like, like, like, like]
      );
    } else {
      [rows] = await pool.query('SELECT * FROM books ORDER BY title');
    }
    return res.json(rows.map(addAvailableFlag));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
};

// GET /api/books/:id
exports.getBookById = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM books WHERE id = ?', [Number(req.params.id) || 0]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Book not found' });
    }
    return res.json(addAvailableFlag(rows[0]));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
};

// POST /api/books   (admin)
exports.addBook = async (req, res) => {
  const result = readBookFields(req.body);
  if (result.error) {
    return res.status(400).json({ message: result.error });
  }
  const b = result.data;

  try {
    const [dup] = await pool.query('SELECT id FROM books WHERE isbn = ?', [b.isbn]);
    if (dup.length > 0) {
      return res.status(409).json({ message: 'ISBN already exists' });
    }
    const [insert] = await pool.query(
      'INSERT INTO books (title, author, isbn, category, description, published_year, quantity, available_quantity) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [b.title, b.author, b.isbn, b.category, b.description, b.publishedYear, b.quantity, b.quantity]
    );
    return res.status(201).json({ message: 'Book added successfully.', id: insert.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'ISBN already exists' });
    }
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
};

// PUT /api/books/:id   (admin)
exports.updateBook = async (req, res) => {
  const id = Number(req.params.id) || 0;
  const result = readBookFields(req.body);

  try {
    const [rows] = await pool.query('SELECT * FROM books WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Book not found' });
    }
    if (result.error) {
      return res.status(400).json({ message: result.error });
    }
    const b = result.data;
    const current = rows[0];

    const borrowedCopies = current.quantity - current.available_quantity;
    if (b.quantity < borrowedCopies) {
      return res.status(400).json({ message: 'Quantity cannot be less than the number of copies currently borrowed' });
    }

    const [dup] = await pool.query('SELECT id FROM books WHERE isbn = ? AND id <> ?', [b.isbn, id]);
    if (dup.length > 0) {
      return res.status(409).json({ message: 'ISBN already exists' });
    }

    await pool.query(
      'UPDATE books SET title = ?, author = ?, isbn = ?, category = ?, description = ?, published_year = ?, quantity = ?, available_quantity = ? WHERE id = ?',
      [b.title, b.author, b.isbn, b.category, b.description, b.publishedYear, b.quantity, b.quantity - borrowedCopies, id]
    );
    return res.json({ message: 'Book updated successfully.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'ISBN already exists' });
    }
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
};

// DELETE /api/books/:id   (admin)
exports.deleteBook = async (req, res) => {
  const id = Number(req.params.id) || 0;
  try {
    const [rows] = await pool.query('SELECT id FROM books WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Book not found' });
    }
    const [active] = await pool.query(
      "SELECT COUNT(*) AS total FROM borrow_records WHERE book_id = ? AND status <> 'Returned'",
      [id]
    );
    if (Number(active[0].total) > 0) {
      return res.status(400).json({ message: 'Cannot delete a book that is currently borrowed' });
    }
    await pool.query('DELETE FROM books WHERE id = ?', [id]);
    return res.json({ message: 'Book deleted successfully.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
};
