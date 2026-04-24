const express = require('express');
const router = express.Router();
const keuanganController = require('../controllers/keuanganController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// Semua route di bawah hanya bisa diakses oleh Admin Keuangan atau Super Admin
router.use(authMiddleware);
router.use(checkRole('admin_keuangan', 'super_admin'));

// Dashboard & Summary
router.get('/dashboard', keuanganController.getDashboardSummary);
router.get('/laba-rugi', keuanganController.getLabaRugi);
router.get('/rekap/pendapatan', keuanganController.getRekapPendapatan);
router.get('/rekap/pengeluaran', keuanganController.getRekapPengeluaran);

// Transaksi CRUD
router.get('/transactions', keuanganController.getAllTransactions);
router.get('/transactions/filter', keuanganController.getTransactionsByDate);
router.post('/transactions', keuanganController.createTransaction);
router.put('/transactions/:id', keuanganController.updateTransaction);
router.delete('/transactions/:id', keuanganController.deleteTransaction);

module.exports = router;