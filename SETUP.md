iêt# Hướng dẫn cài đặt Backend + MySQL

## 1. Cài đặt Dependencies

```bash
npm install
```

## 2. Cài đặt MySQL

### Tải và cài đặt MySQL:
- Tải MySQL từ: https://dev.mysql.com/downloads/mysql/
- Hoặc sử dụng XAMPP: https://www.apachefriends.org/

### Tạo Database:
1. Mở MySQL Workbench hoặc phpMyAdmin
2. Chạy file `database.sql` để tạo database và tables

```sql
-- Hoặc chạy từng lệnh:
CREATE DATABASE mocha_delight;
USE mocha_delight;
-- (copy nội dung từ database.sql)
```

## 3. Cấu hình Database

Sửa file `.env` theo thông tin MySQL của bạn:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=mocha_delight
DB_PORT=3306
```

## 4. Chạy Server

```bash
npm start
```

Hoặc chạy với nodemon (auto-reload):

```bash
npm run dev
```

## 5. Kiểm tra

- Website: http://localhost:3000
- Trang Admin: http://localhost:3000/admin
- API: http://localhost:3000/api
- Test API: http://localhost:3000/test-api.html

## 6. API Endpoints

### Tạo đơn hàng
```
POST /api/orders
Content-Type: application/json

{
  "customer": {
    "full_name": "Nguyễn Văn A",
    "phone": "0123456789",
    "email": "test@email.com",
    "address": "123 ABC Street"
  },
  "cart": [...],
  "payment_method": "cash",
  "notes": "Ghi chú"
}
```

### Lấy đơn hàng
```
GET /api/orders/:orderCode
```

### Lấy khách hàng theo SĐT
```
GET /api/customers/phone/:phone
```

## 7. Troubleshooting

### Lỗi kết nối MySQL:
- Kiểm tra MySQL đã chạy chưa
- Kiểm tra thông tin trong file `.env`
- Kiểm tra firewall/port 3306

### Lỗi CORS:
- Đã được xử lý trong server.js
- Nếu vẫn lỗi, kiểm tra domain/port

### Lỗi 404 API:
- Kiểm tra server đã chạy chưa
- Kiểm tra URL API đúng chưa