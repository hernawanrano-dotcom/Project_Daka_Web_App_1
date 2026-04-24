const Order = require('../models/Order');
const Chat = require('../models/Chat');
const User = require('../models/User');
const { Op } = require('sequelize');

// ========== ORDER CUSTOMER ==========

// GET semua order customer
const getCustomerOrders = async (req, res) => {
    try {
        const { customerId } = req.params;
        
        // Validasi akses (customer hanya bisa lihat order sendiri)
        if (req.user.id != customerId && req.user.role !== 'super_admin') {
            return res.status(403).json({ success: false, message: 'Akses ditolak!' });
        }
        
        const orders = await Order.findAll({
            where: { customerId },
            order: [['created_at', 'DESC']]
        });
        
        res.json({ success: true, orders });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET detail order
const getOrderDetail = async (req, res) => {
    try {
        const { id } = req.params;
        
        const order = await Order.findByPk(id);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order tidak ditemukan' });
        }
        
        // Validasi akses
        if (req.user.id != order.customerId && req.user.role !== 'super_admin') {
            return res.status(403).json({ success: false, message: 'Akses ditolak!' });
        }
        
        res.json({ success: true, order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// TRACKING order
const trackOrder = async (req, res) => {
    try {
        const { noResi } = req.params;
        
        const order = await Order.findOne({ where: { noResi } });
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order tidak ditemukan' });
        }
        
        // Timeline tracking
        const timeline = [];
        
        // 1. Order Diterima
        timeline.push({
            status: 'Order Diterima',
            date: order.created_at,
            location: 'Online',
            completed: true
        });
        
        // 2. Dijadwalkan
        if (order.scheduleDate) {
            timeline.push({
                status: 'Dijadwalkan',
                date: order.scheduleDate,
                location: order.scheduleDay || '-',
                completed: order.status !== 'diterima'
            });
        }
        
        // 3. Proses Pickup
        if (order.pickupStatus === 'progress' || order.pickupStatus === 'done') {
            timeline.push({
                status: 'Proses Pickup',
                date: order.updated_at,
                location: 'Kurir menuju lokasi pickup',
                completed: order.pickupStatus === 'done'
            });
        }
        
        // 4. Proses Delivery
        if (order.deliveryStatus === 'progress' || order.deliveryStatus === 'done') {
            timeline.push({
                status: 'Proses Delivery',
                date: order.updated_at,
                location: 'Kurir menuju lokasi delivery',
                completed: order.deliveryStatus === 'done'
            });
        }
        
        // 5. Selesai
        if (order.status === 'selesai') {
            timeline.push({
                status: 'Selesai',
                date: order.updated_at,
                location: 'Paket telah diterima penerima',
                completed: true
            });
        }
        
        // 6. Dibatalkan
        if (order.status === 'dibatalkan') {
            timeline.push({
                status: 'Dibatalkan',
                date: order.cancelDate || order.updated_at,
                location: order.cancelReason || '-',
                completed: true
            });
        }
        
        res.json({
            success: true,
            order: {
                id: order.id,
                noResi: order.noResi,
                status: order.status,
                pengirim: order.pengirim,
                pengirimAlamat: order.pengirimAlamat,
                pengirimShareloc: order.pengirimShareloc,
                penerima: order.penerima,
                penerimaAlamat: order.penerimaAlamat,
                penerimaShareloc: order.penerimaShareloc,
                scheduleDate: order.scheduleDate,
                scheduleDay: order.scheduleDay,
                cancelReason: order.cancelReason,
                timeline
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// CANCEL order by customer
const cancelCustomerOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const { cancelReason } = req.body;
        
        const order = await Order.findByPk(id);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order tidak ditemukan' });
        }
        
        // Validasi akses
        if (req.user.id != order.customerId && req.user.role !== 'super_admin') {
            return res.status(403).json({ success: false, message: 'Akses ditolak!' });
        }
        
        // Cek apakah order bisa dibatalkan
        if (order.status !== 'diterima' && order.status !== 'dijadwalkan') {
            return res.status(400).json({ success: false, message: 'Order tidak dapat dibatalkan karena sudah dalam proses pengiriman!' });
        }
        
        order.status = 'dibatalkan';
        order.cancelReason = cancelReason || 'Dibatalkan oleh customer';
        order.cancelBy = 'customer';
        await order.save();
        
        res.json({ success: true, message: 'Order berhasil dibatalkan', order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ========== CHAT CUSTOMER ==========

// GET chat by customer
const getCustomerChats = async (req, res) => {
    try {
        const { customerId } = req.params;
        
        // Validasi akses
        if (req.user.id != customerId && req.user.role !== 'super_admin') {
            return res.status(403).json({ success: false, message: 'Akses ditolak!' });
        }
        
        const chats = await Chat.findAll({
            where: { customerId },
            order: [['timestamp', 'ASC']]
        });
        
        res.json({ success: true, chats });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// SEND chat from customer
const sendCustomerChat = async (req, res) => {
    try {
        const { message } = req.body;
        const customerId = req.user.id;
        
        if (!message) {
            return res.status(400).json({ success: false, message: 'Pesan tidak boleh kosong!' });
        }
        
        const chat = await Chat.create({
            customerId,
            sender: 'customer',
            message,
            read: false
        });
        
        res.json({ success: true, message: 'Pesan terkirim', chat });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ========== PROFILE CUSTOMER ==========

// UPDATE profile customer
const updateCustomerProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, phone, password } = req.body;
        
        // Validasi akses
        if (req.user.id != id && req.user.role !== 'super_admin') {
            return res.status(403).json({ success: false, message: 'Akses ditolak!' });
        }
        
        const customer = await User.findByPk(id);
        if (!customer) {
            return res.status(404).json({ success: false, message: 'Customer tidak ditemukan' });
        }
        
        if (name) customer.name = name;
        if (email) customer.email = email;
        if (phone) customer.phone = phone;
        if (password) customer.password = password;
        
        await customer.save();
        
        const customerResponse = customer.toJSON();
        delete customerResponse.password;
        
        res.json({ success: true, message: 'Profil berhasil diupdate', customer: customerResponse });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET profile customer
const getCustomerProfile = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (req.user.id != id && req.user.role !== 'super_admin') {
            return res.status(403).json({ success: false, message: 'Akses ditolak!' });
        }
        
        const customer = await User.findByPk(id, {
            attributes: { exclude: ['password'] }
        });
        
        if (!customer) {
            return res.status(404).json({ success: false, message: 'Customer tidak ditemukan' });
        }
        
        res.json({ success: true, customer });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getCustomerOrders,
    getOrderDetail,
    trackOrder,
    cancelCustomerOrder,
    getCustomerChats,
    sendCustomerChat,
    updateCustomerProfile,
    getCustomerProfile
};