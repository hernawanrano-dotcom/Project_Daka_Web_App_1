const express = require('express');
const router = express.Router();
const hrController = require('../controllers/hrController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// Semua route di bawah hanya bisa diakses oleh Admin HR atau Super Admin
router.use(authMiddleware);
router.use(checkRole('admin_hr', 'super_admin'));

// Dashboard & Stats
router.get('/stats', hrController.getStats);

// Employee CRUD
router.get('/employees', hrController.getAllEmployees);
router.get('/employees/:id', hrController.getEmployeeById);
router.post('/employees', hrController.createEmployee);
router.put('/employees/:id', hrController.updateEmployee);
router.delete('/employees/:id', hrController.deleteEmployee);

// Filter & Search
router.get('/employees/role/:role', hrController.getEmployeesByRole);
router.get('/employees/status/:status', hrController.getEmployeesByStatus);
router.get('/employees/search', hrController.searchEmployees);

module.exports = router;