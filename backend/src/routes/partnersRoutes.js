const express = require('express');
const router = express.Router();
const partnersController = require('../controllers/partnersController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// Semua route di bawah hanya bisa diakses oleh Admin Partners atau Super Admin
router.use(authMiddleware);
router.use(checkRole('admin_partners', 'super_admin'));

// Dashboard & Stats
router.get('/stats', partnersController.getStats);

// Partner CRUD
router.get('/partners', partnersController.getAllPartners);
router.get('/partners/:id', partnersController.getPartnerById);
router.post('/partners', partnersController.createPartner);
router.put('/partners/:id', partnersController.updatePartner);
router.delete('/partners/:id', partnersController.deletePartner);

// Revenue Share
router.put('/partners/:id/revenue-share', partnersController.updateRevenueShare);

// Filter & Search
router.get('/partners/type/:type', partnersController.getPartnersByType);
router.get('/partners/status/:status', partnersController.getPartnersByStatus);
router.get('/partners/search', partnersController.searchPartners);

module.exports = router;