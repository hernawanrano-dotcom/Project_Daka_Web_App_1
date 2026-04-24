const Member = require('../models/Member');
const { Op } = require('sequelize');

// ========== MEMBER MANAGEMENT ==========

// GET semua member
const getAllMembers = async (req, res) => {
    try {
        const members = await Member.findAll({
            order: [['created_at', 'DESC']]
        });
        res.json({ success: true, members });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET member by ID
const getMemberById = async (req, res) => {
    try {
        const { id } = req.params;
        const member = await Member.findByPk(id);
        
        if (!member) {
            return res.status(404).json({ success: false, message: 'Member tidak ditemukan' });
        }
        
        res.json({ success: true, member });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// CREATE member
const createMember = async (req, res) => {
    try {
        const { name, email, phone, poin, level, status, join_date } = req.body;

        if (!name || !email) {
            return res.status(400).json({ success: false, message: 'Nama dan email wajib diisi!' });
        }

        // Cek email sudah terdaftar
        const existingMember = await Member.findOne({ where: { email } });
        if (existingMember) {
            return res.status(400).json({ success: false, message: 'Email sudah terdaftar!' });
        }

        const member = await Member.create({
            name,
            email,
            phone: phone || null,
            poin: poin || 0,
            level: level || 'Silver',
            status: status || 'active',
            join_date: join_date || new Date().toISOString().split('T')[0]
        });

        res.status(201).json({
            success: true,
            message: 'Member berhasil ditambahkan!',
            member
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// UPDATE member
const updateMember = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, phone, poin, level, status } = req.body;

        const member = await Member.findByPk(id);
        if (!member) {
            return res.status(404).json({ success: false, message: 'Member tidak ditemukan' });
        }

        if (name) member.name = name;
        if (email) member.email = email;
        if (phone) member.phone = phone;
        if (poin !== undefined) member.poin = poin;
        if (level) member.level = level;
        if (status) member.status = status;

        await member.save();

        res.json({
            success: true,
            message: 'Member berhasil diupdate!',
            member
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// DELETE member
const deleteMember = async (req, res) => {
    try {
        const { id } = req.params;
        const member = await Member.findByPk(id);
        
        if (!member) {
            return res.status(404).json({ success: false, message: 'Member tidak ditemukan' });
        }
        
        await member.destroy();
        
        res.json({ success: true, message: 'Member berhasil dihapus!' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ========== POIN MANAGEMENT ==========

// TAMBAH poin member
const addPoin = async (req, res) => {
    try {
        const { id } = req.params;
        const { poin, reason } = req.body;

        if (!poin) {
            return res.status(400).json({ success: false, message: 'Jumlah poin wajib diisi!' });
        }

        const member = await Member.findByPk(id);
        if (!member) {
            return res.status(404).json({ success: false, message: 'Member tidak ditemukan' });
        }

        member.poin += poin;
        
        // Auto upgrade level berdasarkan poin
        if (member.poin >= 1000) {
            member.level = 'Platinum';
        } else if (member.poin >= 500) {
            member.level = 'Gold';
        } else {
            member.level = 'Silver';
        }

        await member.save();

        res.json({
            success: true,
            message: `${poin} poin berhasil ditambahkan! Alasan: ${reason || '-'}`,
            member
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// KURANGI poin member
const deductPoin = async (req, res) => {
    try {
        const { id } = req.params;
        const { poin, reason } = req.body;

        if (!poin) {
            return res.status(400).json({ success: false, message: 'Jumlah poin wajib diisi!' });
        }

        const member = await Member.findByPk(id);
        if (!member) {
            return res.status(404).json({ success: false, message: 'Member tidak ditemukan' });
        }

        if (member.poin < poin) {
            return res.status(400).json({ success: false, message: 'Poin tidak mencukupi!' });
        }

        member.poin -= poin;

        await member.save();

        res.json({
            success: true,
            message: `${poin} poin berhasil dikurangi! Alasan: ${reason || '-'}`,
            member
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ========== STATISTIK MEMBERSHIP ==========

// GET dashboard stats
const getStats = async (req, res) => {
    try {
        const totalMembers = await Member.count();
        const activeMembers = await Member.count({ where: { status: 'active' } });
        const inactiveMembers = await Member.count({ where: { status: 'inactive' } });
        
        const silverMembers = await Member.count({ where: { level: 'Silver' } });
        const goldMembers = await Member.count({ where: { level: 'Gold' } });
        const platinumMembers = await Member.count({ where: { level: 'Platinum' } });
        
        const totalPoin = await Member.sum('poin') || 0;
        const avgPoin = totalPoin / (totalMembers || 1);
        
        // Top 5 members by poin
        const topMembers = await Member.findAll({
            order: [['poin', 'DESC']],
            limit: 5
        });
        
        res.json({
            success: true,
            stats: {
                total: totalMembers,
                active: activeMembers,
                inactive: inactiveMembers,
                silver: silverMembers,
                gold: goldMembers,
                platinum: platinumMembers,
                totalPoin,
                avgPoin: Math.round(avgPoin),
                topMembers
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET level info
const getLevelInfo = async (req, res) => {
    try {
        const levels = [
            {
                name: 'Silver',
                minPoin: 0,
                diskon: 5,
                benefits: ['Diskon 5%', 'Gratis Ongkir 5x/bulan']
            },
            {
                name: 'Gold',
                minPoin: 500,
                diskon: 10,
                benefits: ['Diskon 10%', 'Gratis Ongkir 10x/bulan', 'Priority Support']
            },
            {
                name: 'Platinum',
                minPoin: 1000,
                diskon: 15,
                benefits: ['Diskon 15%', 'Gratis Ongkir Unlimited', 'VIP Support', 'Birthday Gift']
            }
        ];
        
        res.json({ success: true, levels });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// SEARCH members
const searchMembers = async (req, res) => {
    try {
        const { q } = req.query;
        
        const members = await Member.findAll({
            where: {
                [Op.or]: [
                    { name: { [Op.like]: `%${q}%` } },
                    { email: { [Op.like]: `%${q}%` } },
                    { phone: { [Op.like]: `%${q}%` } }
                ]
            },
            order: [['name', 'ASC']]
        });
        
        res.json({ success: true, members });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getAllMembers,
    getMemberById,
    createMember,
    updateMember,
    deleteMember,
    addPoin,
    deductPoin,
    getStats,
    getLevelInfo,
    searchMembers
};