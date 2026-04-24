const express = require('express');
const router = express.Router();
const membershipController = require('../controllers/membershipController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// Semua route di bawah hanya bisa diakses oleh Admin Membership atau Super Admin
router.use(authMiddleware);
router.use(checkRole('admin_membership', 'super_admin'));

// Dashboard & Stats
router.get('/stats', membershipController.getStats);
router.get('/levels', membershipController.getLevelInfo);

// Member CRUD
router.get('/members', membershipController.getAllMembers);
router.get('/members/:id', membershipController.getMemberById);
router.post('/members', membershipController.createMember);
router.put('/members/:id', membershipController.updateMember);
router.delete('/members/:id', membershipController.deleteMember);

// Poin Management
router.put('/members/:id/poin/add', membershipController.addPoin);
router.put('/members/:id/poin/deduct', membershipController.deductPoin);

// Search
router.get('/members/search', membershipController.searchMembers);

module.exports = router;