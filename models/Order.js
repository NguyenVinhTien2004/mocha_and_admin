const { pool } = require('../config/database');

class Order {
    // Tạo đơn hàng mới
    static async create(orderData) {
        const connection = await pool.getConnection();
        
        try {
            await connection.beginTransaction();
            
            const { 
                order_code, 
                customer_id, 
                total_amount, 
                shipping_fee, 
                discount, 
                payment_method, 
                notes, 
                items,
                banking_info 
            } = orderData;
            
            // Tạo đơn hàng
            const [orderResult] = await connection.execute(
                `INSERT INTO orders (order_code, customer_id, total_amount, shipping_fee, discount, payment_method, notes) 
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [order_code, customer_id, total_amount, shipping_fee, discount, payment_method, notes]
            );
            
            const orderId = orderResult.insertId;
            
            // Thêm chi tiết đơn hàng
            for (const item of items) {
                await connection.execute(
                    `INSERT INTO order_items (order_id, product_id, product_name, product_price, quantity, subtotal) 
                     VALUES (?, ?, ?, ?, ?, ?)`,
                    [orderId, item.id, item.name, item.price, item.quantity, item.price * item.quantity]
                );
            }
            
            // Nếu thanh toán bằng chuyển khoản, lưu thông tin banking
            if (payment_method === 'banking' && banking_info) {
                await connection.execute(
                    `INSERT INTO banking_info (order_id, bank_code, bank_name, account_holder, account_number, branch, transfer_note) 
                     VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [
                        orderId, 
                        banking_info.bank_code, 
                        banking_info.bank_name, 
                        banking_info.account_holder, 
                        banking_info.account_number, 
                        banking_info.branch, 
                        banking_info.transfer_note
                    ]
                );
            }
            
            await connection.commit();
            return orderId;
            
        } catch (error) {
            await connection.rollback();
            throw new Error('Lỗi khi tạo đơn hàng: ' + error.message);
        } finally {
            connection.release();
        }
    }
    
    // Lấy đơn hàng theo mã
    static async getByCode(orderCode) {
        try {
            const [orders] = await pool.execute(
                `SELECT o.*, c.full_name, c.phone, c.email, c.address 
                 FROM orders o 
                 JOIN customers c ON o.customer_id = c.id 
                 WHERE o.order_code = ?`,
                [orderCode]
            );
            
            if (orders.length === 0) return null;
            
            const order = orders[0];
            
            // Lấy chi tiết đơn hàng
            const [items] = await pool.execute(
                'SELECT * FROM order_items WHERE order_id = ?',
                [order.id]
            );
            
            order.items = items;
            
            // Lấy thông tin banking nếu có
            if (order.payment_method === 'banking') {
                const [banking] = await pool.execute(
                    'SELECT * FROM banking_info WHERE order_id = ?',
                    [order.id]
                );
                order.banking_info = banking[0] || null;
            }
            
            return order;
            
        } catch (error) {
            throw new Error('Lỗi khi lấy đơn hàng: ' + error.message);
        }
    }
    
    // Cập nhật trạng thái đơn hàng
    static async updateStatus(orderId, status) {
        try {
            await pool.execute(
                'UPDATE orders SET order_status = ?, updated_at = NOW() WHERE id = ?',
                [status, orderId]
            );
        } catch (error) {
            throw new Error('Lỗi khi cập nhật trạng thái: ' + error.message);
        }
    }
}

module.exports = Order;