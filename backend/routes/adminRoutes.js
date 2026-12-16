const express = require('express');
const router = express.Router();
const admin = require('../controllers/adminController');
const { requireAdmin } = require('../config/auth');

router.get('/users', requireAdmin, admin.getUsers);
router.get('/borrow-records', requireAdmin, admin.getBorrowRecords);

module.exports = router;
