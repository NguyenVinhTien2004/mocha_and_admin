const { pool } = require('../config/database');

class Customer {
    // Tạo khách hàng mới hoặc cập nhật nếu đã tồn tại
    static async createOrUpdate(customerData) {
        const { full_name, phone, email, address } = customerData;
        
        try {
            // Kiểm tra khách hàng đã tồn tại chưa (theo SĐT)
            const [existing] = await pool.execute(
                'SELECT id FROM customers WHERE phone = ?',
                [phone]
            );
            
            if (existing.length > 0) {
                // Cập nhật thông tin khách hàng
                await pool.execute(
                    'UPDATE customers SET full_name = ?, email = ?, address = ?, updated_at = NOW() WHERE phone = ?',
                    [full_name, email, address, phone]
                );
                return existing[0].id;
            } else {
                // Tạo khách hàng mới
                const [result] = await pool.execute(
                    'INSERT INTO customers (full_name, phone, email, address) VALUES (?, ?, ?, ?)',
                    [full_name, phone, email, address]
                );
                return result.insertId;
            }
        } catch (error) {
            throw new Error('Lỗi khi tạo/cập nhật khách hàng: ' + error.message);
        }
    }
    
    // Lấy thông tin khách hàng theo ID
    static async getById(id) {
        try {
            const [rows] = await pool.execute(
                'SELECT * FROM customers WHERE id = ?',
                [id]
            );
            return rows[0] || null;
        } catch (error) {
            throw new Error('Lỗi khi lấy thông tin khách hàng: ' + error.message);
        }
    }
    
    // Lấy thông tin khách hàng theo SĐT
    static async getByPhone(phone) {
        try {
            const [rows] = await pool.execute(
                'SELECT * FROM customers WHERE phone = ?',
                [phone]
            );
            return rows[0] || null;
        } catch (error) {
            throw new Error('Lỗi khi lấy thông tin khách hàng: ' + error.message);
        }
    }
}

module.exports = Customer;