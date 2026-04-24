const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const sequelize = require('./src/config/database');
const { getTodayWIB, getCurrentWIB, formatDateWIB, formatDateTimeWIB } = require('./src/utils/dateHelper');

// Import models
const User = require('./src/models/User');
const Order = require('./src/models/Order');
const Transaction = require('./src/models/Transaction');
const Employee = require('./src/models/Employee');
const Member = require('./src/models/Member');
const Partner = require('./src/models/Partner');
const Chat = require('./src/models/Chat');

// Import routes
const authRoutes = require('./src/routes/authRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const csRoutes = require('./src/routes/csRoutes');
const kurirRoutes = require('./src/routes/kurirRoutes');
const keuanganRoutes = require('./src/routes/keuanganRoutes');
const hrRoutes = require('./src/routes/hrRoutes');
const membershipRoutes = require('./src/routes/membershipRoutes');
const partnersRoutes = require('./src/routes/partnersRoutes');
const customerRoutes = require('./src/routes/customerRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ============ MIDDLEWARE UNTUK WIB ============
app.use((req, res, next) => {
    req.wib = {
        now: getCurrentWIB(),
        today: getTodayWIB()
    };
    next();
});

// ============ ENDPOINT WIB UNTUK FRONTEND ============
app.get('/api/time/wib', (req, res) => {
    res.json({
        success: true,
        now: getCurrentWIB().toISOString(),
        today: getTodayWIB(),
        datetime: formatDateTimeWIB(new Date())
    });
});

// ============ ENDPOINT CS ORDERS (LANGSUNG, TANPA ROUTER) ============
app.get('/api/cs/orders', async (req, res) => {
    try {
        const orders = await Order.findAll({
            order: [['created_at', 'DESC']]
        });
        res.json({ success: true, orders });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============ ENDPOINT UPDATE ORDER STATUS ============
app.put('/api/order/status', async (req, res) => {
    try {
        const { orderId, assignedPickupKurirId, assignedPickupKurirName, assignedDeliveryKurirId, assignedDeliveryKurirName, status, pickupStatus, deliveryStatus } = req.body;
        
        const order = await Order.findByPk(orderId);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order tidak ditemukan' });
        }
        
        if (assignedPickupKurirId) order.assignedPickupKurirId = assignedPickupKurirId;
        if (assignedPickupKurirName) order.assignedPickupKurirName = assignedPickupKurirName;
        if (assignedDeliveryKurirId) order.assignedDeliveryKurirId = assignedDeliveryKurirId;
        if (assignedDeliveryKurirName) order.assignedDeliveryKurirName = assignedDeliveryKurirName;
        if (status) order.status = status;
        if (pickupStatus) order.pickupStatus = pickupStatus;
        if (deliveryStatus) order.deliveryStatus = deliveryStatus;
        
        await order.save();
        res.json({ success: true, message: 'Order berhasil diupdate', order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============ ENDPOINT ADMIN USERS (untuk ambil daftar kurir) ============
app.get('/api/admin/users', async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: ['id', 'name', 'email', 'role', 'status', 'area']
        });
        res.json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// ENDPOINT UNTUK FINANCIAL TRANSACTIONS
// ============================================

// GET semua transaksi keuangan
app.get('/api/keuangan/transactions', async (req, res) => {
    try {
        const [rows] = await sequelize.query('SELECT * FROM financial_transactions ORDER BY tanggal DESC');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// POST tambah transaksi keuangan
app.post('/api/keuangan/transactions', async (req, res) => {
    try {
        const { tanggal, jenis_transaksi, kategori, sub_kategori, nominal, metode, bank_tujuan, orderId, customerId, keterangan } = req.body;
        const [result] = await sequelize.query(
            `INSERT INTO financial_transactions (tanggal, jenis_transaksi, kategori, sub_kategori, nominal, metode, bank_tujuan, orderId, customerId, keterangan) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            {
                replacements: [tanggal, jenis_transaksi, kategori, sub_kategori, nominal, metode, bank_tujuan, orderId, customerId, keterangan]
            }
        );
        res.json({ success: true, id: result.insertId });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// DELETE transaksi keuangan
app.delete('/api/keuangan/transactions/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await sequelize.query('DELETE FROM financial_transactions WHERE id = ?', { replacements: [id] });
        res.json({ success: true, message: 'Transaksi dihapus' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// GET rekap pendapatan per kategori (untuk chart/dashboard)
app.get('/api/keuangan/rekap/pendapatan', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        let query = `SELECT kategori, SUM(nominal) as total FROM financial_transactions 
                     WHERE jenis_transaksi = 'pendapatan'`;
        if (startDate && endDate) {
            query += ` AND tanggal BETWEEN '${startDate}' AND '${endDate}'`;
        }
        query += ` GROUP BY kategori`;
        const [rows] = await sequelize.query(query);
        
        // Format untuk frontend
        const rekap = {};
        rows.forEach(row => {
            rekap[row.kategori] = row.total;
        });
        
        res.json({ success: true, rekap, total: Object.values(rekap).reduce((a,b) => a + b, 0) });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// GET rekap pengeluaran per kategori
app.get('/api/keuangan/rekap/pengeluaran', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        let query = `SELECT kategori, sub_kategori, SUM(nominal) as total FROM financial_transactions 
                     WHERE jenis_transaksi = 'pengeluaran'`;
        if (startDate && endDate) {
            query += ` AND tanggal BETWEEN '${startDate}' AND '${endDate}'`;
        }
        query += ` GROUP BY kategori, sub_kategori`;
        const [rows] = await sequelize.query(query);
        
        const rekap = {};
        rows.forEach(row => {
            rekap[row.kategori] = (rekap[row.kategori] || 0) + row.total;
        });
        
        res.json({ success: true, rekap, total: Object.values(rekap).reduce((a,b) => a + b, 0) });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// GET laba rugi (pendapatan - pengeluaran)
app.get('/api/keuangan/laba-rugi', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        let query = `SELECT jenis_transaksi, SUM(nominal) as total FROM financial_transactions`;
        if (startDate && endDate) {
            query += ` WHERE tanggal BETWEEN '${startDate}' AND '${endDate}'`;
        }
        query += ` GROUP BY jenis_transaksi`;
        const [rows] = await sequelize.query(query);
        
        let pendapatan = 0, pengeluaran = 0;
        rows.forEach(row => {
            if (row.jenis_transaksi === 'pendapatan') pendapatan = row.total;
            if (row.jenis_transaksi === 'pengeluaran') pengeluaran = row.total;
        });
        
        res.json({ success: true, pendapatan, pengeluaran, laba: pendapatan - pengeluaran });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// GET dashboard summary keuangan
app.get('/api/keuangan/dashboard', async (req, res) => {
    try {
        const today = getTodayWIB();
        
        // Pendapatan hari ini
        const [todayIncome] = await sequelize.query(
            `SELECT SUM(nominal) as total FROM financial_transactions 
             WHERE jenis_transaksi = 'pendapatan' AND tanggal = ?`,
            { replacements: [today] }
        );
        
        // Pengeluaran hari ini
        const [todayExpense] = await sequelize.query(
            `SELECT SUM(nominal) as total FROM financial_transactions 
             WHERE jenis_transaksi = 'pengeluaran' AND tanggal = ?`,
            { replacements: [today] }
        );
        
        // Total order hari ini
        const totalPaket = await Order.count({ where: { scheduleDate: today } });
        
        res.json({
            success: true,
            pendapatanHariIni: todayIncome[0]?.total || 0,
            pengeluaranHariIni: todayExpense[0]?.total || 0,
            labaHariIni: (todayIncome[0]?.total || 0) - (todayExpense[0]?.total || 0),
            totalPaket
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// ENDPOINT UNTUK KURIR DAILY HISTORY
// ============================================

// GET history kurir per hari
app.get('/api/kurir/history', async (req, res) => {
    try {
        const { kurirId, startDate, endDate } = req.query;
        let query = `SELECT kh.*, u.name as kurirName FROM kurir_daily_history kh 
                     JOIN users u ON kh.kurirId = u.id WHERE 1=1`;
        if (kurirId) query += ` AND kh.kurirId = ${kurirId}`;
        if (startDate && endDate) query += ` AND kh.tanggal BETWEEN '${startDate}' AND '${endDate}'`;
        query += ` ORDER BY kh.tanggal DESC`;
        const [rows] = await sequelize.query(query);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// POST update history kurir (dijalankan otomatis setiap end of day atau manual)
app.post('/api/kurir/history/update', async (req, res) => {
    try {
        const { tanggal } = req.body;
        const targetDate = tanggal || getTodayWIB();
        
        // Hitung statistik untuk setiap kurir dari tabel orders
        const [stats] = await sequelize.query(`
            SELECT 
                assignedPickupKurirId as kurirId,
                COUNT(CASE WHEN pickupStatus = 'done' THEN 1 END) as pickupDone,
                COUNT(CASE WHEN deliveryStatus = 'done' THEN 1 END) as deliveryDone,
                COUNT(CASE WHEN assignedPickupKurirId IS NOT NULL THEN 1 END) as totalPickup,
                COUNT(CASE WHEN assignedDeliveryKurirId IS NOT NULL THEN 1 END) as totalDelivery,
                GROUP_CONCAT(CASE WHEN pickupStatus = 'done' THEN noResi END) as pickupResiList,
                GROUP_CONCAT(CASE WHEN deliveryStatus = 'done' THEN noResi END) as deliveryResiList
            FROM orders
            WHERE scheduleDate = '${targetDate}'
            GROUP BY assignedPickupKurirId
        `);
        
        for (const stat of stats) {
            if (stat.kurirId) {
                await sequelize.query(`
                    INSERT INTO kurir_daily_history (kurirId, tanggal, totalPickup, totalDelivery, pickupDone, deliveryDone, pickupResiList, deliveryResiList)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    ON DUPLICATE KEY UPDATE
                    totalPickup = VALUES(totalPickup),
                    totalDelivery = VALUES(totalDelivery),
                    pickupDone = VALUES(pickupDone),
                    deliveryDone = VALUES(deliveryDone),
                    pickupResiList = VALUES(pickupResiList),
                    deliveryResiList = VALUES(deliveryResiList)
                `, [stat.kurirId, targetDate, stat.totalPickup || 0, stat.totalDelivery || 0, stat.pickupDone || 0, stat.deliveryDone || 0, stat.pickupResiList, stat.deliveryResiList]);
            }
        }
        
        res.json({ success: true, message: `History updated for ${targetDate}` });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// ENDPOINT UNTUK OPERATIONAL EXPENSES
// ============================================

// GET semua pengeluaran operasional
app.get('/api/operational/expenses', async (req, res) => {
    try {
        const [rows] = await sequelize.query('SELECT * FROM operational_expenses ORDER BY tanggal DESC');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// POST tambah pengeluaran operasional
app.post('/api/operational/expenses', async (req, res) => {
    try {
        const { tanggal, kategori, deskripsi, nominal, bukti_file, created_by } = req.body;
        const [result] = await sequelize.query(
            `INSERT INTO operational_expenses (tanggal, kategori, deskripsi, nominal, bukti_file, created_by) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            { replacements: [tanggal, kategori, deskripsi, nominal, bukti_file, created_by] }
        );
        res.json({ success: true, id: result.insertId });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// ENDPOINT UNTUK NON OPERATIONAL EXPENSES
// ============================================

// GET semua pengeluaran non operasional
app.get('/api/non-operational/expenses', async (req, res) => {
    try {
        const [rows] = await sequelize.query('SELECT * FROM non_operational_expenses ORDER BY tanggal DESC');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// POST tambah pengeluaran non operasional
app.post('/api/non-operational/expenses', async (req, res) => {
    try {
        const { tanggal, kategori, deskripsi, nominal } = req.body;
        const [result] = await sequelize.query(
            `INSERT INTO non_operational_expenses (tanggal, kategori, deskripsi, nominal) 
             VALUES (?, ?, ?, ?)`,
            { replacements: [tanggal, kategori, deskripsi, nominal] }
        );
        res.json({ success: true, id: result.insertId });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================
// ENDPOINT UNTUK CASH BALANCE (SALDO)
// ============================================

// GET saldo kas
app.get('/api/cash/balance', async (req, res) => {
    try {
        const [rows] = await sequelize.query('SELECT * FROM cash_balance ORDER BY tanggal DESC LIMIT 1');
        res.json({ success: true, data: rows[0] || null });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// POST update saldo kas
app.post('/api/cash/balance', async (req, res) => {
    try {
        const { tanggal, jenis, saldo_awal, uang_masuk, uang_keluar, saldo_akhir } = req.body;
        await sequelize.query(
            `INSERT INTO cash_balance (tanggal, jenis, saldo_awal, uang_masuk, uang_keluar, saldo_akhir) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            { replacements: [tanggal, jenis, saldo_awal, uang_masuk, uang_keluar, saldo_akhir] }
        );
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============ API Routes ============
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/cs', csRoutes);
app.use('/api/kurir', kurirRoutes);
app.use('/api/keuangan', keuanganRoutes);
app.use('/api/hr', hrRoutes);
app.use('/api/membership', membershipRoutes);
app.use('/api/partners', partnersRoutes);
app.use('/api/customer', customerRoutes);

// Serve static files
app.use(express.static(path.join(__dirname, '../frontend')));

// Root endpoint
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/login.html'));
});

// ============ SYNC DATABASE ============
sequelize.sync({ alter: false })
// atau
// sequelize.sync({ alter: true })  // MATIKAN DULU
    .then(() => console.log('📦 Database synchronized'))
    .catch(err => console.error('❌ Sync error:', err.message));

// ============ START SERVER ============
app.listen(PORT, () => {
    console.log(`🚀 Aplikasi Daka Express running on port ${PORT}`);
    console.log(`📁 http://localhost:${PORT}`);
    console.log(`🕐 WIB sekarang: ${formatDateTimeWIB(new Date())}`);
    console.log(`📅 Tanggal WIB hari ini: ${getTodayWIB()}`);
});