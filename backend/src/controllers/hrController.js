const Employee = require('../models/Employee');
const User = require('../models/User');
const { Op } = require('sequelize');

// ========== EMPLOYEE MANAGEMENT ==========

// GET semua employee
const getAllEmployees = async (req, res) => {
    try {
        const employees = await Employee.findAll({
            order: [['created_at', 'DESC']]
        });
        res.json({ success: true, employees });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET employee by ID
const getEmployeeById = async (req, res) => {
    try {
        const { id } = req.params;
        const employee = await Employee.findByPk(id);
        
        if (!employee) {
            return res.status(404).json({ success: false, message: 'Karyawan tidak ditemukan' });
        }
        
        res.json({ success: true, employee });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// CREATE employee
const createEmployee = async (req, res) => {
    try {
        const {
            nik, name, email, tempat_lahir, tanggal_lahir, gender, marital_status,
            agama, alamat_ktp, alamat_domisili, phone, home_phone, role, divisi,
            join_date, salary, allowance, bank_name, bank_account, bank_owner,
            npwp, bpjs_kes, bpjs_tk, pendidikan, institusi, jurusan, area, status
        } = req.body;

        if (!name || !email) {
            return res.status(400).json({ success: false, message: 'Nama dan email wajib diisi!' });
        }

        // Cek email sudah terdaftar
        const existingEmployee = await Employee.findOne({ where: { email } });
        if (existingEmployee) {
            return res.status(400).json({ success: false, message: 'Email sudah terdaftar!' });
        }

        const employee = await Employee.create({
            nik, name, email, tempat_lahir, tanggal_lahir, gender, marital_status,
            agama, alamat_ktp, alamat_domisili, phone, home_phone, role, divisi,
            join_date, salary, allowance, bank_name, bank_account, bank_owner,
            npwp, bpjs_kes, bpjs_tk, pendidikan, institusi, jurusan, area, status: status || 'active'
        });

        res.status(201).json({
            success: true,
            message: 'Karyawan berhasil ditambahkan!',
            employee
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// UPDATE employee
const updateEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        const employee = await Employee.findByPk(id);
        if (!employee) {
            return res.status(404).json({ success: false, message: 'Karyawan tidak ditemukan' });
        }

        await employee.update(updates);

        res.json({
            success: true,
            message: 'Karyawan berhasil diupdate!',
            employee
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// DELETE employee
const deleteEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        const employee = await Employee.findByPk(id);
        
        if (!employee) {
            return res.status(404).json({ success: false, message: 'Karyawan tidak ditemukan' });
        }
        
        await employee.destroy();
        
        res.json({ success: true, message: 'Karyawan berhasil dihapus!' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ========== STATISTIK HR ==========

// GET dashboard stats
const getStats = async (req, res) => {
    try {
        const totalEmployees = await Employee.count();
        const activeEmployees = await Employee.count({ where: { status: 'active' } });
        const inactiveEmployees = await Employee.count({ where: { status: 'inactive' } });
        const cutiEmployees = await Employee.count({ where: { status: 'cuti' } });
        const resignEmployees = await Employee.count({ where: { status: 'resign' } });
        
        const totalGaji = await Employee.sum('salary') || 0;
        const totalTunjangan = await Employee.sum('allowance') || 0;
        
        // Role distribution
        const roleDistribution = {};
        const employees = await Employee.findAll({ attributes: ['role'] });
        employees.forEach(emp => {
            roleDistribution[emp.role] = (roleDistribution[emp.role] || 0) + 1;
        });
        
        res.json({
            success: true,
            stats: {
                total: totalEmployees,
                active: activeEmployees,
                inactive: inactiveEmployees,
                cuti: cutiEmployees,
                resign: resignEmployees,
                totalGaji,
                totalTunjangan,
                totalBiayaKaryawan: totalGaji + totalTunjangan,
                roleDistribution
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET employees by role
const getEmployeesByRole = async (req, res) => {
    try {
        const { role } = req.params;
        const employees = await Employee.findAll({
            where: { role },
            order: [['name', 'ASC']]
        });
        
        res.json({ success: true, employees });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET employees by status
const getEmployeesByStatus = async (req, res) => {
    try {
        const { status } = req.params;
        const employees = await Employee.findAll({
            where: { status },
            order: [['name', 'ASC']]
        });
        
        res.json({ success: true, employees });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// SEARCH employees
const searchEmployees = async (req, res) => {
    try {
        const { q } = req.query;
        
        const employees = await Employee.findAll({
            where: {
                [Op.or]: [
                    { name: { [Op.like]: `%${q}%` } },
                    { email: { [Op.like]: `%${q}%` } },
                    { nik: { [Op.like]: `%${q}%` } },
                    { phone: { [Op.like]: `%${q}%` } }
                ]
            },
            order: [['name', 'ASC']]
        });
        
        res.json({ success: true, employees });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getAllEmployees,
    getEmployeeById,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    getStats,
    getEmployeesByRole,
    getEmployeesByStatus,
    searchEmployees
};