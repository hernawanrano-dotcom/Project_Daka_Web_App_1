const Order = require('../models/Order');
const User = require('../models/User');
const { Op } = require('sequelize');

// Helper untuk mendapatkan tanggal WIB (UTC+7)
function getTodayWIB() {
    const now = new Date();
    now.setHours(now.getHours() + 7);
    return now.toISOString().split('T')[0];
}

// ========== ORDER MANAGEMENT UNTUK KURIR ==========

// GET order pickup yang diassign ke kurir ini
const getPickupOrders = async (req, res) => {
    try {
        const kurirId = req.user.id;
        const today = getTodayWIB();
        
        const orders = await Order.findAll({
            where: {
                assignedPickupKurirId: kurirId,
                scheduleDate: today,
                status: { [Op.not]: 'dibatalkan' },
                pickupStatus: { [Op.ne]: 'done' }
            },
            order: [['created_at', 'ASC']]
        });
        
        res.json({ success: true, orders });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET order delivery yang diassign ke kurir ini
const getDeliveryOrders = async (req, res) => {
    try {
        const kurirId = req.user.id;
        const today = getTodayWIB();
        
        const orders = await Order.findAll({
            where: {
                assignedDeliveryKurirId: kurirId,
                scheduleDate: today,
                status: { [Op.not]: 'dibatalkan' },
                deliveryStatus: { [Op.ne]: 'done' }
            },
            order: [['created_at', 'ASC']]
        });
        
        res.json({ success: true, orders });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ========== GET ORDER YANG SUDAH DIJADWALKAN (UNTUK ADMIN KURIR) ==========
const getScheduledOrders = async (req, res) => {
    try {
        const { date } = req.query;
        const targetDate = date || getTodayWIB();
        
        const orders = await Order.findAll({
            where: {
                scheduleDate: targetDate,
                status: 'dijadwalkan'
            },
            order: [['created_at', 'ASC']]
        });
        
        res.json({ success: true, orders });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// START pickup (ubah status jadi progress)
const startPickup = async (req, res) => {
    try {
        const { id } = req.params;
        
        const order = await Order.findByPk(id);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order tidak ditemukan' });
        }
        
        if (order.assignedPickupKurirId !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Order ini bukan untuk Anda' });
        }
        
        order.pickupStatus = 'progress';
        order.status = 'proses_pickup';
        await order.save();
        
        res.json({ success: true, message: 'Pickup dimulai', order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// START delivery (ubah status jadi progress)
const startDelivery = async (req, res) => {
    try {
        const { id } = req.params;
        
        const order = await Order.findByPk(id);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order tidak ditemukan' });
        }
        
        if (order.assignedDeliveryKurirId !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Order ini bukan untuk Anda' });
        }
        
        order.deliveryStatus = 'progress';
        order.status = 'proses_delivery';
        await order.save();
        
        res.json({ success: true, message: 'Delivery dimulai', order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// COMPLETE pickup dengan foto
const completePickup = async (req, res) => {
    try {
        const { id } = req.params;
        const { photo } = req.body;
        
        const order = await Order.findByPk(id);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order tidak ditemukan' });
        }
        
        if (order.assignedPickupKurirId !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Order ini bukan untuk Anda' });
        }
        
        order.pickupStatus = 'done';
        order.pickupPhoto = photo;
        order.status = 'proses_delivery';
        await order.save();
        
        res.json({ success: true, message: 'Pickup selesai', order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// COMPLETE delivery dengan foto
const completeDelivery = async (req, res) => {
    try {
        const { id } = req.params;
        const { photo } = req.body;
        
        const order = await Order.findByPk(id);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order tidak ditemukan' });
        }
        
        if (order.assignedDeliveryKurirId !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Order ini bukan untuk Anda' });
        }
        
        order.deliveryStatus = 'done';
        order.deliveryPhoto = photo;
        order.status = 'selesai';
        await order.save();
        
        res.json({ success: true, message: 'Delivery selesai', order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// CANCEL order oleh kurir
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
        order.cancelBy = 'kurir';
        await order.save();
        
        res.json({ success: true, message: 'Order dibatalkan', order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET statistik kurir
const getStats = async (req, res) => {
    try {
        const kurirId = req.user.id;
        const today = getTodayWIB();
        
        const pickupOrders = await Order.findAll({
            where: {
                assignedPickupKurirId: kurirId,
                scheduleDate: today,
                status: { [Op.not]: 'dibatalkan' }
            }
        });
        
        const deliveryOrders = await Order.findAll({
            where: {
                assignedDeliveryKurirId: kurirId,
                scheduleDate: today,
                status: { [Op.not]: 'dibatalkan' }
            }
        });
        
        const stats = {
            totalPickup: pickupOrders.length,
            totalDelivery: deliveryOrders.length,
            pickupProgress: pickupOrders.filter(o => o.pickupStatus === 'progress').length,
            deliveryProgress: deliveryOrders.filter(o => o.deliveryStatus === 'progress').length,
            pickupDone: pickupOrders.filter(o => o.pickupStatus === 'done').length,
            deliveryDone: deliveryOrders.filter(o => o.deliveryStatus === 'done').length
        };
        
        res.json({ success: true, stats });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ASSIGN pickup ke kurir
const assignPickup = async (req, res) => {
    try {
        const { orderId, kurirId, kurirName } = req.body;
        
        const order = await Order.findByPk(orderId);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order tidak ditemukan' });
        }
        
        order.assignedPickupKurirId = kurirId;
        order.assignedPickupKurirName = kurirName;
        await order.save();
        
        res.json({ success: true, message: 'Pickup berhasil diassign', order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ASSIGN delivery ke kurir
const assignDelivery = async (req, res) => {
    try {
        const { orderId, kurirId, kurirName } = req.body;
        
        const order = await Order.findByPk(orderId);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order tidak ditemukan' });
        }
        
        order.assignedDeliveryKurirId = kurirId;
        order.assignedDeliveryKurirName = kurirName;
        await order.save();
        
        res.json({ success: true, message: 'Delivery berhasil diassign', order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getPickupOrders,
    getDeliveryOrders,
    getScheduledOrders,
    startPickup,
    startDelivery,
    completePickup,
    completeDelivery,
    cancelOrder,
    getStats,
    assignPickup,
    assignDelivery
};