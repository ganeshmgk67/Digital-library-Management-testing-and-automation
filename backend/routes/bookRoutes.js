const express = require('express');
const router = express.Router();
const books = require('../controllers/bookController');
const { requireAdmin } = require('../config/auth');

router.get('/books', books.getBooks);
router.get('/books/:id', books.getBookById);
router.post('/books', requireAdmin, books.addBook);
router.put('/books/:id', requireAdmin, books.updateBook);
router.delete('/books/:id', requireAdmin, books.deleteBook);

module.exports = router;
