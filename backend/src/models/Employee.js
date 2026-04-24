const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Employee = sequelize.define('Employee', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    nik: { type: DataTypes.STRING(50), unique: true, allowNull: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(100), unique: true, allowNull: false },
    tempat_lahir: { type: DataTypes.STRING(100), allowNull: true },
    tanggal_lahir: { type: DataTypes.DATEONLY, allowNull: true },
    gender: { type: DataTypes.ENUM('Laki-laki', 'Perempuan'), allowNull: true },
    marital_status: { type: DataTypes.ENUM('Belum Kawin', 'Kawin', 'Cerai'), allowNull: true },
    agama: { type: DataTypes.STRING(20), allowNull: true },
    alamat_ktp: { type: DataTypes.TEXT, allowNull: true },
    alamat_domisili: { type: DataTypes.TEXT, allowNull: true },
    phone: { type: DataTypes.STRING(20), allowNull: true },
    home_phone: { type: DataTypes.STRING(20), allowNull: true },
    role: { type: DataTypes.STRING(50), allowNull: false },
    divisi: { type: DataTypes.STRING(100), allowNull: true },
    join_date: { type: DataTypes.DATEONLY, allowNull: true },
    salary: { type: DataTypes.INTEGER, defaultValue: 0 },
    allowance: { type: DataTypes.INTEGER, defaultValue: 0 },
    bank_name: { type: DataTypes.STRING(50), allowNull: true },
    bank_account: { type: DataTypes.STRING(50), allowNull: true },
    bank_owner: { type: DataTypes.STRING(100), allowNull: true },
    npwp: { type: DataTypes.STRING(50), allowNull: true },
    bpjs_kes: { type: DataTypes.STRING(50), allowNull: true },
    bpjs_tk: { type: DataTypes.STRING(50), allowNull: true },
    pendidikan: { type: DataTypes.STRING(20), allowNull: true },
    institusi: { type: DataTypes.STRING(100), allowNull: true },
    jurusan: { type: DataTypes.STRING(100), allowNull: true },
    area: { type: DataTypes.STRING(100), allowNull: true },
    status: { type: DataTypes.ENUM('active', 'inactive', 'cuti', 'resign'), defaultValue: 'active' }
}, {
    tableName: 'employees',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = Employee;