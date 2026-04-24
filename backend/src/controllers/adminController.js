const User = require('../models/User');
const bcrypt = require('bcryptjs');

// GET semua user
const getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: { exclude: ['password'] },
            order: [['created_at', 'DESC']]
        });
        res.json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET user by ID
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findByPk(id, {
            attributes: { exclude: ['password'] }
        });
        if (!user) {
            return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
        }
        res.json({ success: true, data: user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// CREATE user (untuk Admin HR & Super Admin)
const createUser = async (req, res) => {
    try {
        const { name, email, password, role, phone, area, status } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'Nama, email, dan password wajib diisi!' });
        }

        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'Email sudah terdaftar!' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: role || 'customer',
            phone: phone || null,
            area: area || null,
            status: status || 'active'
        });

        const userResponse = user.toJSON();
        delete userResponse.password;

        res.status(201).json({
            success: true,
            message: 'User berhasil ditambahkan!',
            data: userResponse
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// UPDATE user
const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, phone, area, role, status, password } = req.body;

        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
        }

        if (name) user.name = name;
        if (email) user.email = email;
        if (phone) user.phone = phone;
        if (area) user.area = area;
        if (role) user.role = role;
        if (status) user.status = status;
        if (password) {
            user.password = await bcrypt.hash(password, 10);
        }

        await user.save();

        const userResponse = user.toJSON();
        delete userResponse.password;

        res.json({
            success: true,
            message: 'User berhasil diupdate!',
            data: userResponse
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// DELETE user
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findByPk(id);
        
        if (!user) {
            return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
        }
        
        await user.destroy();
        res.json({ success: true, message: 'User berhasil dihapus!' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
};