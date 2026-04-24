const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Order = sequelize.define('Order', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    noResi: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true
    },
    customerId: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    pengirim: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    pengirimTelp: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    pengirimAlamat: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    pengirimLat: {
        type: DataTypes.DECIMAL(10, 8),
        allowNull: true
    },
    pengirimLng: {
        type: DataTypes.DECIMAL(11, 8),
        allowNull: true
    },
    pengirimShareloc: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    penerima: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    penerimaTelp: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    penerimaAlamat: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    penerimaLat: {
        type: DataTypes.DECIMAL(10, 8),
        allowNull: true
    },
    penerimaLng: {
        type: DataTypes.DECIMAL(11, 8),
        allowNull: true
    },
    penerimaShareloc: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    scheduleDate: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },
    scheduleDay: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('diterima', 'dijadwalkan', 'proses_pickup', 'proses_delivery', 'selesai', 'dibatalkan'),
        defaultValue: 'diterima'
    },
    assignedPickupKurirId: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    assignedPickupKurirName: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    assignedDeliveryKurirId: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    assignedDeliveryKurirName: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    pickupStatus: {
        type: DataTypes.ENUM('pending', 'progress', 'done'),
        defaultValue: 'pending'
    },
    deliveryStatus: {
        type: DataTypes.ENUM('pending', 'progress', 'done'),
        defaultValue: 'pending'
    },
    pickupPhoto: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    deliveryPhoto: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    cancelReason: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    cancelBy: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'orders',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = Order;