const express = require('express');
const router = express.Router();
const borrow = require('../controllers/borrowController');
const { requireUser } = require('../config/auth');

router.post('/borrow', requireUser, borrow.borrowBook);
router.get('/my-books', requireUser, borrow.getMyBooks);
router.post('/return/:id', requireUser, borrow.returnBook);

module.exports = router;
