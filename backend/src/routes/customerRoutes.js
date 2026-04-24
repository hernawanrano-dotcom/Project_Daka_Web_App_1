const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const authMiddleware = require('../middleware/authMiddleware');

// Semua route di bawah ini memerlukan autentikasi
router.use(authMiddleware);

// Order routes
router.get('/orders/:customerId', customerController.getCustomerOrders);
router.get('/order/:id', customerController.getOrderDetail);
router.get('/order/track/:noResi', customerController.trackOrder);
router.put('/order/:id/cancel', customerController.cancelCustomerOrder);

// Chat routes
router.get('/chats/:customerId', customerController.getCustomerChats);
router.post('/chat/send', customerController.sendCustomerChat);

// Profile routes
router.get('/profile/:id', customerController.getCustomerProfile);
router.put('/profile/:id', customerController.updateCustomerProfile);

module.exports = router;