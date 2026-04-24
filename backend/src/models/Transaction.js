const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Transaction = sequelize.define('Transaction', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    tanggal: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    jenis: {
        type: DataTypes.ENUM('pendapatan', 'pengeluaran'),
        allowNull: false
    },
    kategori: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
    keterangan: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    nominal: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    tableName: 'transactions',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = Transaction;