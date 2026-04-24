const express = require('express');
const router = express.Router();
const csController = require('../controllers/csController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// Semua route di bawah hanya bisa diakses oleh Admin CS atau Super Admin atau Customer (untuk create order)
router.use(authMiddleware);

// Order routes (untuk admin CS)
router.get('/orders', checkRole('admin_cs', 'super_admin'), csController.getAllOrders);
router.get('/orders/:id', checkRole('admin_cs', 'super_admin'), csController.getOrderById);
router.put('/orders/:id/status', checkRole('admin_cs', 'super_admin'), csController.updateOrderStatus);
router.put('/orders/:id/cancel', checkRole('admin_cs', 'super_admin'), csController.cancelOrder);

// Customer create order (bisa diakses customer yang sudah login)
router.post('/orders', csController.createOrder);

// Chat routes (untuk admin CS)
router.get('/chats', checkRole('admin_cs', 'super_admin'), csController.getAllChats);
router.get('/chats/customer/:customerId', checkRole('admin_cs', 'super_admin'), csController.getChatByCustomer);
router.post('/chat/send', checkRole('admin_cs', 'super_admin'), csController.sendMessage);
router.post('/chat/mark-read', checkRole('admin_cs', 'super_admin'), csController.markAsRead);
router.get('/chat/unread', checkRole('admin_cs', 'super_admin'), csController.getUnreadCount);

module.exports = router;