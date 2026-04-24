const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Member = sequelize.define('Member', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    name: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(100), unique: true, allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: true },
    poin: { type: DataTypes.INTEGER, defaultValue: 0 },
    level: { type: DataTypes.ENUM('Silver', 'Gold', 'Platinum'), defaultValue: 'Silver' },
    status: { type: DataTypes.ENUM('active', 'inactive'), defaultValue: 'active' },
    join_date: { type: DataTypes.DATEONLY, allowNull: true }
}, {
    tableName: 'members',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = Member;