const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// Semua route di bawah hanya bisa diakses oleh Super Admin
router.use(authMiddleware);
router.use(checkRole('super_admin'));

// CRUD User
router.get('/users', adminController.getAllUsers);           // GET semua user
router.get('/users/:id', adminController.getUserById);       // GET user by ID
router.post('/users', adminController.createUser);           // POST tambah user
router.put('/users/:id', adminController.updateUser);        // PUT edit user
router.delete('/users/:id', adminController.deleteUser);     // DELETE hapus user

module.exports = router;