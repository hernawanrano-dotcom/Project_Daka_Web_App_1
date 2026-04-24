const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// Public routes
router.post('/customer/register', authController.registerCustomer);
router.post('/login', authController.login);

// Admin only (super_admin)
router.post('/admin/register', authMiddleware, checkRole('super_admin'), authController.registerAdmin);

module.exports = router;