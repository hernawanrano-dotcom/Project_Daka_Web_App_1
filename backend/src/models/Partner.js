const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Partner = sequelize.define('Partner', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    name: { type: DataTypes.STRING(100), allowNull: false },
    type: { type: DataTypes.ENUM('courier', 'aggregator'), allowNull: true },
    contact: { type: DataTypes.STRING(20), allowNull: true },
    email: { type: DataTypes.STRING(100), allowNull: true },
    address: { type: DataTypes.TEXT, allowNull: true },
    revenue_share: { type: DataTypes.INTEGER, defaultValue: 80 },
    status: { type: DataTypes.ENUM('active', 'inactive'), defaultValue: 'active' },
    join_date: { type: DataTypes.DATEONLY, allowNull: true }
}, {
    tableName: 'partners',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = Partner;