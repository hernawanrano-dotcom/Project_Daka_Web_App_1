const Order = require('../models/Order');
const Chat = require('../models/Chat');
const User = require('../models/User');
const { Op } = require('sequelize');

// ========== ORDER MANAGEMENT ==========

// GET semua order (untuk Admin CS)
const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.findAll({
            order: [['created_at', 'DESC']]
        });
        res.json({ success: true, orders });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET order by ID
const getOrderById = async (req, res) => {
    try {
        const { id } = req.params;
        const order = await Order.findByPk(id);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order tidak ditemukan' });
        }
        res.json({ success: true, order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// UPDATE status order (jadwalkan, dll)
const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, scheduleDate, scheduleDay, note } = req.body;

        const order = await Order.findByPk(id);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order tidak ditemukan' });
        }

        if (status) order.status = status;
        if (scheduleDate) order.scheduleDate = scheduleDate;
        if (scheduleDay) order.scheduleDay = scheduleDay;
        if (note) order.notes = note ? `${order.notes || ''}\n${note}` : order.notes;

        await order.save();

        res.json({ success: true, message: 'Status order berhasil diupdate', order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// CANCEL order
const cancelOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const { cancelReason } = req.body;

        const order = await Order.findByPk(id);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order tidak ditemukan' });
        }

        order.status = 'dibatalkan';
        order.cancelReason = cancelReason;
        order.cancelBy = req.user.role;

        await order.save();

        res.json({ success: true, message: 'Order berhasil dibatalkan', order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ========== CREATE ORDER (DARI CUSTOMER) ==========
const createOrder = async (req, res) => {
    try {
        const {
            customerId,
            pengirim, pengirimTelp, pengirimAlamat, pengirimShareloc,
            penerima, penerimaTelp, penerimaAlamat, penerimaShareloc,
            scheduleDay, scheduleDate, notes
        } = req.body;

        if (!pengirim || !penerima) {
            return res.status(400).json({ success: false, message: 'Data pengirim dan penerima wajib diisi!' });
        }

        const noResi = 'DAKA' + Date.now().toString().slice(-8);

        // Parse koordinat dari shareloc
        let pengirimLat = null, pengirimLng = null;
        let penerimaLat = null, penerimaLng = null;

        if (pengirimShareloc && pengirimShareloc.includes('q=')) {
            const coords = pengirimShareloc.split('q=')[1]?.split(',');
            if (coords && coords.length >= 2) {
                pengirimLat = parseFloat(coords[0]);
                pengirimLng = parseFloat(coords[1]);
            }
        }

        if (penerimaShareloc && penerimaShareloc.includes('q=')) {
            const coords = penerimaShareloc.split('q=')[1]?.split(',');
            if (coords && coords.length >= 2) {
                penerimaLat = parseFloat(coords[0]);
                penerimaLng = parseFloat(coords[1]);
            }
        }

        const order = await Order.create({
            noResi,
            customerId,
            pengirim,
            pengirimTelp,
            pengirimAlamat,
            pengirimLat,
            pengirimLng,
            pengirimShareloc,
            penerima,
            penerimaTelp,
            penerimaAlamat,
            penerimaLat,
            penerimaLng,
            penerimaShareloc,
            scheduleDate,
            scheduleDay,
            status: 'diterima',
            notes
        });

        res.status(201).json({
            success: true,
            message: 'Order berhasil dibuat!',
            noResi: order.noResi,
            order
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ========== CHAT MANAGEMENT ==========

// GET semua chat
const getAllChats = async (req, res) => {
    try {
        const chats = await Chat.findAll({
            order: [['timestamp', 'ASC']]
        });
        
        // Tambahkan info customer
        const customerIds = [...new Set(chats.map(c => c.customerId))];
        const customers = await User.findAll({
            where: { id: customerIds, role: 'customer' },
            attributes: ['id', 'name', 'email', 'phone']
        });
        
        res.json({ success: true, chats, customers });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET chat by customer ID
const getChatByCustomer = async (req, res) => {
    try {
        const { customerId } = req.params;
        const chats = await Chat.findAll({
            where: { customerId },
            order: [['timestamp', 'ASC']]
        });
        
        const customer = await User.findByPk(customerId, {
            attributes: ['id', 'name', 'email', 'phone']
        });
        
        res.json({ success: true, chats, customer });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// SEND message (dari admin ke customer)
const sendMessage = async (req, res) => {
    try {
        const { customerId, message } = req.body;
        
        if (!customerId || !message) {
            return res.status(400).json({ success: false, message: 'Customer ID dan pesan wajib diisi' });
        }
        
        const chat = await Chat.create({
            customerId,
            sender: 'admin',
            message,
            read: false
        });
        
        res.json({ success: true, message: 'Pesan terkirim', chat });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// MARK chat as read
const markAsRead = async (req, res) => {
    try {
        const { chatId } = req.body;
        
        const chat = await Chat.findByPk(chatId);
        if (!chat) {
            return res.status(404).json({ success: false, message: 'Chat tidak ditemukan' });
        }
        
        chat.read = true;
        await chat.save();
        
        res.json({ success: true, message: 'Chat ditandai sudah dibaca' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET unread count
const getUnreadCount = async (req, res) => {
    try {
        const unreadCount = await Chat.count({
            where: { sender: 'customer', read: false }
        });
        
        res.json({ success: true, unreadCount });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getAllOrders,
    getOrderById,
    updateOrderStatus,
    cancelOrder,
    createOrder,
    getAllChats,
    getChatByCustomer,
    sendMessage,
    markAsRead,
    getUnreadCount
};