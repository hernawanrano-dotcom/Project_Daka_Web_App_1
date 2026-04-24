const Partner = require('../models/Partner');
const { Op } = require('sequelize');

// ========== PARTNER MANAGEMENT ==========

// GET semua partner
const getAllPartners = async (req, res) => {
    try {
        const partners = await Partner.findAll({
            order: [['created_at', 'DESC']]
        });
        res.json({ success: true, partners });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET partner by ID
const getPartnerById = async (req, res) => {
    try {
        const { id } = req.params;
        const partner = await Partner.findByPk(id);
        
        if (!partner) {
            return res.status(404).json({ success: false, message: 'Mitra tidak ditemukan' });
        }
        
        res.json({ success: true, partner });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// CREATE partner
const createPartner = async (req, res) => {
    try {
        const { name, type, contact, email, address, revenue_share, status, join_date } = req.body;

        if (!name) {
            return res.status(400).json({ success: false, message: 'Nama mitra wajib diisi!' });
        }

        const partner = await Partner.create({
            name,
            type: type || 'courier',
            contact: contact || null,
            email: email || null,
            address: address || null,
            revenue_share: revenue_share || 80,
            status: status || 'active',
            join_date: join_date || new Date().toISOString().split('T')[0]
        });

        res.status(201).json({
            success: true,
            message: 'Mitra berhasil ditambahkan!',
            partner
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// UPDATE partner
const updatePartner = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, type, contact, email, address, revenue_share, status } = req.body;

        const partner = await Partner.findByPk(id);
        if (!partner) {
            return res.status(404).json({ success: false, message: 'Mitra tidak ditemukan' });
        }

        if (name) partner.name = name;
        if (type) partner.type = type;
        if (contact) partner.contact = contact;
        if (email) partner.email = email;
        if (address) partner.address = address;
        if (revenue_share !== undefined) partner.revenue_share = revenue_share;
        if (status) partner.status = status;

        await partner.save();

        res.json({
            success: true,
            message: 'Mitra berhasil diupdate!',
            partner
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// DELETE partner
const deletePartner = async (req, res) => {
    try {
        const { id } = req.params;
        const partner = await Partner.findByPk(id);
        
        if (!partner) {
            return res.status(404).json({ success: false, message: 'Mitra tidak ditemukan' });
        }
        
        await partner.destroy();
        
        res.json({ success: true, message: 'Mitra berhasil dihapus!' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ========== REVENUE SHARE MANAGEMENT ==========

// UPDATE revenue share
const updateRevenueShare = async (req, res) => {
    try {
        const { id } = req.params;
        const { revenue_share } = req.body;

        if (!revenue_share || revenue_share < 0 || revenue_share > 100) {
            return res.status(400).json({ success: false, message: 'Revenue share harus antara 0-100!' });
        }

        const partner = await Partner.findByPk(id);
        if (!partner) {
            return res.status(404).json({ success: false, message: 'Mitra tidak ditemukan' });
        }

        partner.revenue_share = revenue_share;
        await partner.save();

        res.json({
            success: true,
            message: 'Revenue share berhasil diupdate!',
            partner
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ========== STATISTIK PARTNERS ==========

// GET dashboard stats
const getStats = async (req, res) => {
    try {
        const totalPartners = await Partner.count();
        const activePartners = await Partner.count({ where: { status: 'active' } });
        const inactivePartners = await Partner.count({ where: { status: 'inactive' } });
        
        const courierPartners = await Partner.count({ where: { type: 'courier' } });
        const aggregatorPartners = await Partner.count({ where: { type: 'aggregator' } });
        
        const avgRevenueShare = await Partner.sum('revenue_share') || 0;
        const avgRevenueShareValue = totalPartners > 0 ? Math.round(avgRevenueShare / totalPartners) : 0;
        
        // Top partners by revenue share
        const topPartners = await Partner.findAll({
            where: { status: 'active' },
            order: [['revenue_share', 'DESC']],
            limit: 5
        });
        
        res.json({
            success: true,
            stats: {
                total: totalPartners,
                active: activePartners,
                inactive: inactivePartners,
                courier: courierPartners,
                aggregator: aggregatorPartners,
                avgRevenueShare: avgRevenueShareValue,
                topPartners
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET partners by type
const getPartnersByType = async (req, res) => {
    try {
        const { type } = req.params;
        const partners = await Partner.findAll({
            where: { type },
            order: [['name', 'ASC']]
        });
        
        res.json({ success: true, partners });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET partners by status
const getPartnersByStatus = async (req, res) => {
    try {
        const { status } = req.params;
        const partners = await Partner.findAll({
            where: { status },
            order: [['name', 'ASC']]
        });
        
        res.json({ success: true, partners });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// SEARCH partners
const searchPartners = async (req, res) => {
    try {
        const { q } = req.query;
        
        const partners = await Partner.findAll({
            where: {
                [Op.or]: [
                    { name: { [Op.like]: `%${q}%` } },
                    { email: { [Op.like]: `%${q}%` } },
                    { contact: { [Op.like]: `%${q}%` } }
                ]
            },
            order: [['name', 'ASC']]
        });
        
        res.json({ success: true, partners });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getAllPartners,
    getPartnerById,
    createPartner,
    updatePartner,
    deletePartner,
    updateRevenueShare,
    getStats,
    getPartnersByType,
    getPartnersByStatus,
    searchPartners
};