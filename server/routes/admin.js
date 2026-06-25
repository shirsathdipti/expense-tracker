const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const {
  getUsers,
  deleteUser,
  getAllTransactions,
  deleteTransaction,
  getStats,
  makeAdmin
} = require('../controllers/adminController');

router.get('/stats', auth, admin, getStats);
router.get('/users', auth, admin, getUsers);
router.delete('/users/:id', auth, admin, deleteUser);
router.put('/users/:id/make-admin', auth, admin, makeAdmin);
router.get('/transactions', auth, admin, getAllTransactions);
router.delete('/transactions/:id', auth, admin, deleteTransaction);

module.exports = router;