const Transaction = require('../models/Transaction');
const Order = require('../models/Order');
const { Op } = require('sequelize');

// ========== TRANSAKSI ==========

// GET semua transaksi
const getAllTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.findAll({
            order: [['tanggal', 'DESC']]
        });
        res.json({ success: true, transactions });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET transaksi by tanggal range
const getTransactionsByDate = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        let where = {};
        if (startDate && endDate) {
            where.tanggal = {
                [Op.between]: [startDate, endDate]
            };
        } else if (startDate) {
            where.tanggal = { [Op.gte]: startDate };
        } else if (endDate) {
            where.tanggal = { [Op.lte]: endDate };
        }
        
        const transactions = await Transaction.findAll({
            where,
            order: [['tanggal', 'DESC']]
        });
        
        res.json({ success: true, transactions });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// CREATE transaksi
const createTransaction = async (req, res) => {
    try {
        const { tanggal, jenis, kategori, keterangan, nominal } = req.body;
        
        if (!tanggal || !jenis || !kategori || !nominal) {
            return res.status(400).json({ success: false, message: 'Semua field wajib diisi!' });
        }
        
        const transaction = await Transaction.create({
            tanggal,
            jenis,
            kategori,
            keterangan,
            nominal
        });
        
        res.status(201).json({ success: true, message: 'Transaksi berhasil ditambahkan', transaction });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// UPDATE transaksi
const updateTransaction = async (req, res) => {
    try {
        const { id } = req.params;
        const { tanggal, jenis, kategori, keterangan, nominal } = req.body;
        
        const transaction = await Transaction.findByPk(id);
        if (!transaction) {
            return res.status(404).json({ success: false, message: 'Transaksi tidak ditemukan' });
        }
        
        if (tanggal) transaction.tanggal = tanggal;
        if (jenis) transaction.jenis = jenis;
        if (kategori) transaction.kategori = kategori;
        if (keterangan) transaction.keterangan = keterangan;
        if (nominal) transaction.nominal = nominal;
        
        await transaction.save();
        
        res.json({ success: true, message: 'Transaksi berhasil diupdate', transaction });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// DELETE transaksi
const deleteTransaction = async (req, res) => {
    try {
        const { id } = req.params;
        const transaction = await Transaction.findByPk(id);
        
        if (!transaction) {
            return res.status(404).json({ success: false, message: 'Transaksi tidak ditemukan' });
        }
        
        await transaction.destroy();
        
        res.json({ success: true, message: 'Transaksi berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ========== REKAP & LAPORAN ==========

// GET rekap pendapatan per kategori
const getRekapPendapatan = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        let where = { jenis: 'pendapatan' };
        if (startDate && endDate) {
            where.tanggal = { [Op.between]: [startDate, endDate] };
        } else if (startDate) {
            where.tanggal = { [Op.gte]: startDate };
        } else if (endDate) {
            where.tanggal = { [Op.lte]: endDate };
        }
        
        const transactions = await Transaction.findAll({ where });
        
        const rekap = {
            Tunai: 0, Qris: 0, Transfer: 0, Corporate: 0, Paylater: 0,
            ProgramLain: 0, Kulonprogo: 0, Klaten: 0, COD: 0, Kargo: 0, PerKg: 0
        };
        
        transactions.forEach(t => {
            if (rekap.hasOwnProperty(t.kategori)) {
                rekap[t.kategori] += t.nominal;
            } else {
                rekap.ProgramLain += t.nominal;
            }
        });
        
        const total = Object.values(rekap).reduce((a, b) => a + b, 0);
        
        res.json({ success: true, rekap, total });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET rekap pengeluaran per kategori
const getRekapPengeluaran = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        let where = { jenis: 'pengeluaran' };
        if (startDate && endDate) {
            where.tanggal = { [Op.between]: [startDate, endDate] };
        } else if (startDate) {
            where.tanggal = { [Op.gte]: startDate };
        } else if (endDate) {
            where.tanggal = { [Op.lte]: endDate };
        }
        
        const transactions = await Transaction.findAll({ where });
        
        const rekap = {
            Operasional: 0, Kasbon: 0, BelanjaLain: 0, Bulanan: 0, Hutang: 0
        };
        
        transactions.forEach(t => {
            if (rekap.hasOwnProperty(t.kategori)) {
                rekap[t.kategori] += t.nominal;
            } else {
                rekap.BelanjaLain += t.nominal;
            }
        });
        
        const total = Object.values(rekap).reduce((a, b) => a + b, 0);
        
        res.json({ success: true, rekap, total });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET laba rugi (pendapatan - pengeluaran)
const getLabaRugi = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        let where = {};
        if (startDate && endDate) {
            where.tanggal = { [Op.between]: [startDate, endDate] };
        } else if (startDate) {
            where.tanggal = { [Op.gte]: startDate };
        } else if (endDate) {
            where.tanggal = { [Op.lte]: endDate };
        }
        
        const transactions = await Transaction.findAll({ where });
        
        const totalPendapatan = transactions
            .filter(t => t.jenis === 'pendapatan')
            .reduce((sum, t) => sum + t.nominal, 0);
        
        const totalPengeluaran = transactions
            .filter(t => t.jenis === 'pengeluaran')
            .reduce((sum, t) => sum + t.nominal, 0);
        
        const laba = totalPendapatan - totalPengeluaran;
        
        res.json({
            success: true,
            totalPendapatan,
            totalPengeluaran,
            laba,
            labaStatus: laba >= 0 ? 'Untung' : 'Rugi'
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET dashboard summary
const getDashboardSummary = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        
        // Pendapatan hari ini
        const todayIncome = await Transaction.findAll({
            where: {
                tanggal: today,
                jenis: 'pendapatan'
            }
        });
        const pendapatanHariIni = todayIncome.reduce((sum, t) => sum + t.nominal, 0);
        
        // Pengeluaran hari ini
        const todayExpense = await Transaction.findAll({
            where: {
                tanggal: today,
                jenis: 'pengeluaran'
            }
        });
        const pengeluaranHariIni = todayExpense.reduce((sum, t) => sum + t.nominal, 0);
        
        // Total paket hari ini (dari order)
        const totalPaket = await Order.count({
            where: { scheduleDate: today }
        });
        
        // Total hutang & piutang
        const hutang = await Transaction.sum('nominal', {
            where: { jenis: 'pengeluaran', kategori: 'Hutang' }
        }) || 0;
        
        const piutang = await Transaction.sum('nominal', {
            where: { jenis: 'pendapatan', kategori: 'Piutang' }
        }) || 0;
        
        res.json({
            success: true,
            summary: {
                pendapatanHariIni,
                pengeluaranHariIni,
                labaHariIni: pendapatanHariIni - pengeluaranHariIni,
                totalPaket,
                hutang,
                piutang,
                selisihHutangPiutang: hutang - piutang
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getAllTransactions,
    getTransactionsByDate,
    createTransaction,
    updateTransaction,
    deleteTransaction,
    getRekapPendapatan,
    getRekapPengeluaran,
    getLabaRugi,
    getDashboardSummary
};