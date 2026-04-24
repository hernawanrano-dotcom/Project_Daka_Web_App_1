const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (user) => {
    return jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE }
    );
};

// Login untuk semua user (admin, customer, kurir)
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email dan password wajib diisi!' });
        }

        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(401).json({ success: false, message: 'Email atau password salah!' });
        }

        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return res.status(401).json({ success: false, message: 'Email atau password salah!' });
        }

        if (user.status !== 'active') {
            return res.status(403).json({ success: false, message: 'Akun Anda tidak aktif. Hubungi admin!' });
        }

        const token = generateToken(user);
        const userResponse = user.toJSON();
        delete userResponse.password;

        res.json({
            success: true,
            message: 'Login berhasil!',
            data: userResponse,
            token
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Terjadi kesalahan server', error: error.message });
    }
};

// Register customer (public)
const registerCustomer = async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'Nama, email, dan password wajib diisi!' });
        }

        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'Email sudah terdaftar!' });
        }

        const user = await User.create({
            name,
            email,
            password,
            role: 'customer',
            phone,
            status: 'active'
        });

        const token = generateToken(user);
        const userResponse = user.toJSON();
        delete userResponse.password;

        res.status(201).json({
            success: true,
            message: 'Registrasi berhasil!',
            data: userResponse,
            token
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Terjadi kesalahan server', error: error.message });
    }
};

// Register admin (khusus super_admin)
const registerAdmin = async (req, res) => {
    try {
        const { name, email, password, role, phone, area } = req.body;

        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'Email sudah terdaftar!' });
        }

        const user = await User.create({
            name,
            email,
            password,
            role,
            phone,
            area,
            status: 'active'
        });

        const userResponse = user.toJSON();
        delete userResponse.password;

        res.status(201).json({
            success: true,
            message: 'Admin berhasil didaftarkan!',
            data: userResponse
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Terjadi kesalahan server', error: error.message });
    }
};

module.exports = { login, registerCustomer, registerAdmin };