const express = require('express');
const router = express.Router();
const Customer = require('../models/Customer');
const Order = require('../models/Order');

// API tạo đơn hàng
router.post('/orders', async (req, res) => {
    try {
        const { customer, cart, payment_method, notes, banking_info } = req.body;
        
        // Validate dữ liệu
        if (!customer.full_name || !customer.phone || !customer.address) {
            return res.status(400).json({
                success: false,
                message: 'Thiếu thông tin khách hàng'
            });
        }
        
        if (!cart || cart.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Giỏ hàng trống'
            });
        }
        
        // Tạo hoặc cập nhật khách hàng
        const customerId = await Customer.createOrUpdate(customer);
        
        // Tính toán tổng tiền
        let subtotal = 0;
        cart.forEach(item => {
            subtotal += item.price * item.quantity;
        });
        
        const shipping_fee = subtotal > 200000 ? 0 : 30000;
        const discount = subtotal > 150000 ? subtotal * 0.1 : 0;
        const total_amount = subtotal + shipping_fee - discount;
        
        // Tạo mã đơn hàng
        const order_code = 'MD' + Date.now().toString().slice(-6);
        
        // Tạo đơn hàng
        const orderData = {
            order_code,
            customer_id: customerId,
            total_amount,
            shipping_fee,
            discount,
            payment_method,
            notes,
            items: cart,
            banking_info
        };
        
        const orderId = await Order.create(orderData);
        
        // Gửi thông báo real-time cho admin qua WebSocket
        const io = req.app.get('io');
        if (io) {
            io.emit('new-order', {
                order_code,
                customer_name: customer.full_name,
                total_amount,
                created_at: new Date()
            });
            console.log('✅ Đã gửi thông báo đơn hàng mới qua WebSocket:', order_code);
        }
        
        res.json({
            success: true,
            message: 'Đặt hàng thành công',
            data: {
                order_id: orderId,
                order_code,
                total_amount
            }
        });
        
    } catch (error) {
        console.error('Lỗi API tạo đơn hàng:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server: ' + error.message
        });
    }
});

// API lấy thông tin đơn hàng
router.get('/orders/:orderCode', async (req, res) => {
    try {
        const { orderCode } = req.params;
        const order = await Order.getByCode(orderCode);
        
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy đơn hàng'
            });
        }
        
        res.json({
            success: true,
            data: order
        });
        
    } catch (error) {
        console.error('Lỗi API lấy đơn hàng:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server: ' + error.message
        });
    }
});

// API lấy thông tin khách hàng theo SĐT
router.get('/customers/phone/:phone', async (req, res) => {
    try {
        const { phone } = req.params;
        const customer = await Customer.getByPhone(phone);
        
        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy khách hàng'
            });
        }
        
        res.json({
            success: true,
            data: customer
        });
        
    } catch (error) {
        console.error('Lỗi API lấy khách hàng:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server: ' + error.message
        });
    }
});

// API lấy tất cả đơn hàng (cho admin)
router.get('/admin/orders', async (req, res) => {
    try {
        const { pool } = require('../config/database');
        
        const [orders] = await pool.execute(`
            SELECT o.*, c.full_name, c.phone, c.email, c.address 
            FROM orders o 
            JOIN customers c ON o.customer_id = c.id 
            ORDER BY o.created_at DESC
        `);
        
        res.json({
            success: true,
            data: orders
        });
        
    } catch (error) {
        console.error('Lỗi API lấy danh sách đơn hàng:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server: ' + error.message
        });
    }
});

// API lấy tất cả khách hàng (cho admin)
router.get('/admin/customers', async (req, res) => {
    try {
        const { pool } = require('../config/database');
        
        const [customers] = await pool.execute(`
            SELECT * FROM customers 
            ORDER BY created_at DESC
        `);
        
        res.json({
            success: true,
            data: customers
        });
        
    } catch (error) {
        console.error('Lỗi API lấy danh sách khách hàng:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server: ' + error.message
        });
    }
});

// API cập nhật trạng thái đơn hàng
router.put('/admin/orders/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        await Order.updateStatus(id, status);
        
        res.json({
            success: true,
            message: 'Cập nhật trạng thái thành công'
        });
        
    } catch (error) {
        console.error('Lỗi API cập nhật trạng thái:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server: ' + error.message
        });
    }
});

// API thống kê (cho admin)
router.get('/admin/stats', async (req, res) => {
    try {
        const { pool } = require('../config/database');
        
        // Doanh thu hôm nay
        const [todayRevenue] = await pool.execute(`
            SELECT COALESCE(SUM(total_amount), 0) as revenue 
            FROM orders 
            WHERE DATE(created_at) = CURDATE()
        `);
        
        // Tổng số đơn hàng
        const [orderCount] = await pool.execute('SELECT COUNT(*) as count FROM orders');
        
        // Tổng số khách hàng
        const [customerCount] = await pool.execute('SELECT COUNT(*) as count FROM customers');
        
        // Đơn hàng chờ xử lý
        const [pendingOrders] = await pool.execute(`
            SELECT COUNT(*) as count FROM orders WHERE order_status = 'pending'
        `);
        
        // Đếm sản phẩm từ file data.js
        let productCount = 20; // Mặc định
        try {
            const fs = require('fs').promises;
            const path = require('path');
            const dataPath = path.join(__dirname, '../js/data.js');
            const fileContent = await fs.readFile(dataPath, 'utf8');
            const match = fileContent.match(/const PRODUCTS_DATA = (\[[\s\S]*?\]);/);
            if (match) {
                const products = eval(match[1]);
                productCount = products.length;
            }
        } catch (error) {
            console.log('Không thể đọc file data.js, dùng giá trị mặc định');
        }
        
        res.json({
            success: true,
            data: {
                todayRevenue: todayRevenue[0].revenue,
                orderCount: orderCount[0].count,
                customerCount: customerCount[0].count,
                pendingOrders: pendingOrders[0].count,
                productCount: productCount
            }
        });
        
    } catch (error) {
        console.error('Lỗi API thống kê:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server: ' + error.message
        });
    }
});

// API cập nhật sản phẩm
router.put('/admin/products/:id', async (req, res) => {
    try {
        const productId = parseInt(req.params.id);
        const { name, price, category, image, description, rating, reviews } = req.body;
        
        // Validate dữ liệu
        if (!name || !price || !category || !image || !description) {
            return res.status(400).json({
                success: false,
                message: 'Thiếu thông tin bắt buộc'
            });
        }
        
        // Đọc file data.js hiện tại
        const fs = require('fs').promises;
        const path = require('path');
        const dataPath = path.join(__dirname, '../js/data.js');
        
        let fileContent = await fs.readFile(dataPath, 'utf8');
        
        // Tìm PRODUCTS_DATA array
        const match = fileContent.match(/const PRODUCTS_DATA = (\[[\s\S]*?\]);/);
        if (!match) {
            throw new Error('Không tìm thấy PRODUCTS_DATA trong file');
        }
        
        // Parse dữ liệu hiện tại
        const currentProducts = eval(match[1]);
        
        // Tìm và cập nhật sản phẩm
        const productIndex = currentProducts.findIndex(p => p.id === productId);
        if (productIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy sản phẩm'
            });
        }
        
        // Cập nhật thông tin
        currentProducts[productIndex] = {
            id: productId,
            name,
            price,
            image,
            description,
            category,
            rating: rating || 4.0,
            reviews: reviews || 0
        };
        
        // Tạo nội dung mới
        const newProductsArray = JSON.stringify(currentProducts, null, 4);
        const newFileContent = fileContent.replace(
            /const PRODUCTS_DATA = \[[\s\S]*?\];/,
            `const PRODUCTS_DATA = ${newProductsArray};`
        );
        
        // Ghi lại file
        await fs.writeFile(dataPath, newFileContent, 'utf8');
        
        // Gửi thông báo real-time cho khách hàng qua WebSocket
        const io = req.app.get('io');
        if (io) {
            io.emit('product-updated', {
                product: currentProducts[productIndex]
            });
            console.log('✅ Đã gửi thông báo cập nhật sản phẩm qua WebSocket:', currentProducts[productIndex].name);
        }
        
        res.json({
            success: true,
            message: 'Cập nhật sản phẩm thành công',
            data: {
                product: currentProducts[productIndex]
            }
        });
        
    } catch (error) {
        console.error('Lỗi API cập nhật sản phẩm:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server: ' + error.message
        });
    }
});

// API xóa sản phẩm
router.delete('/admin/products/:id', async (req, res) => {
    try {
        const productId = parseInt(req.params.id);
        
        // Đọc file data.js hiện tại
        const fs = require('fs').promises;
        const path = require('path');
        const dataPath = path.join(__dirname, '../js/data.js');
        
        let fileContent = await fs.readFile(dataPath, 'utf8');
        
        // Tìm PRODUCTS_DATA array
        const match = fileContent.match(/const PRODUCTS_DATA = (\[[\s\S]*?\]);/);
        if (!match) {
            throw new Error('Không tìm thấy PRODUCTS_DATA trong file');
        }
        
        // Parse dữ liệu hiện tại
        const currentProducts = eval(match[1]);
        
        // Tìm sản phẩm cần xóa
        const productIndex = currentProducts.findIndex(p => p.id === productId);
        if (productIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy sản phẩm'
            });
        }
        
        // Xóa sản phẩm khỏi mảng
        const deletedProduct = currentProducts.splice(productIndex, 1)[0];
        
        // Tạo nội dung mới
        const newProductsArray = JSON.stringify(currentProducts, null, 4);
        const newFileContent = fileContent.replace(
            /const PRODUCTS_DATA = \[[\s\S]*?\];/,
            `const PRODUCTS_DATA = ${newProductsArray};`
        );
        
        // Ghi lại file
        await fs.writeFile(dataPath, newFileContent, 'utf8');
        
        // Gửi thông báo real-time cho khách hàng qua WebSocket
        const io = req.app.get('io');
        if (io) {
            io.emit('product-deleted', {
                productId: productId,
                productName: deletedProduct.name
            });
            console.log('✅ Đã gửi thông báo xóa sản phẩm qua WebSocket:', deletedProduct.name);
        }
        
        res.json({
            success: true,
            message: 'Xóa sản phẩm thành công',
            data: {
                deletedProduct,
                totalProducts: currentProducts.length
            }
        });
        
    } catch (error) {
        console.error('Lỗi API xóa sản phẩm:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server: ' + error.message
        });
    }
});

// API thêm sản phẩm mới
router.post('/admin/products', async (req, res) => {
    try {
        const { name, price, category, image, description, rating, reviews } = req.body;
        
        // Validate dữ liệu
        if (!name || !price || !category || !image || !description) {
            return res.status(400).json({
                success: false,
                message: 'Thiếu thông tin bắt buộc'
            });
        }
        
        // Đọc file data.js hiện tại
        const fs = require('fs').promises;
        const path = require('path');
        const dataPath = path.join(__dirname, '../js/data.js');
        
        let fileContent = await fs.readFile(dataPath, 'utf8');
        
        // Tìm PRODUCTS_DATA array
        const match = fileContent.match(/const PRODUCTS_DATA = (\[[\s\S]*?\]);/);
        if (!match) {
            throw new Error('Không tìm thấy PRODUCTS_DATA trong file');
        }
        
        // Parse dữ liệu hiện tại
        const currentProducts = eval(match[1]);
        
        // Tạo ID mới
        const newId = Math.max(...currentProducts.map(p => p.id)) + 1;
        
        // Tạo sản phẩm mới
        const newProduct = {
            id: newId,
            name,
            price,
            image,
            description,
            category,
            rating: rating || 4.0,
            reviews: reviews || 0
        };
        
        // Thêm vào mảng
        currentProducts.push(newProduct);
        
        // Tạo nội dung mới
        const newProductsArray = JSON.stringify(currentProducts, null, 4);
        const newFileContent = fileContent.replace(
            /const PRODUCTS_DATA = \[[\s\S]*?\];/,
            `const PRODUCTS_DATA = ${newProductsArray};`
        );
        
        // Ghi lại file
        await fs.writeFile(dataPath, newFileContent, 'utf8');
        
        // Gửi thông báo real-time cho khách hàng qua WebSocket
        const io = req.app.get('io');
        if (io) {
            io.emit('product-added', {
                product: newProduct
            });
            console.log('✅ Đã gửi thông báo thêm sản phẩm qua WebSocket:', newProduct.name);
        }
        
        res.json({
            success: true,
            message: 'Thêm sản phẩm thành công',
            data: {
                product: newProduct,
                totalProducts: currentProducts.length
            }
        });
        
    } catch (error) {
        console.error('Lỗi API thêm sản phẩm:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server: ' + error.message
        });
    }
});

module.exports = router;