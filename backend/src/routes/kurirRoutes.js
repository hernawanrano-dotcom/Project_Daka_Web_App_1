const express = require('express');
const router = express.Router();
const kurirController = require('../controllers/kurirController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// Semua route di bawah hanya bisa diakses oleh Kurir atau Admin Kurir atau Super Admin
router.use(authMiddleware);
router.use(checkRole('kurir', 'admin_kurir', 'super_admin'));

// Stats
router.get('/stats', kurirController.getStats);

// Pickup routes
router.get('/pickup', kurirController.getPickupOrders);
router.put('/pickup/:id/start', kurirController.startPickup);
router.put('/pickup/:id/complete', kurirController.completePickup);
router.post('/pickup/assign', kurirController.assignPickup);

// Delivery routes
router.get('/delivery', kurirController.getDeliveryOrders);
router.put('/delivery/:id/start', kurirController.startDelivery);
router.put('/delivery/:id/complete', kurirController.completeDelivery);
router.post('/delivery/assign', kurirController.assignDelivery);

// Cancel order
router.put('/orders/:id/cancel', kurirController.cancelOrder);

module.exports = router;