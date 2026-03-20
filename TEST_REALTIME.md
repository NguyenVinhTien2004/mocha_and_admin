# 🧪 TEST REAL-TIME UPDATES

## Cách test hệ thống real-time

### Chuẩn bị:
1. ✅ Đã cài đặt `socket.io`: `npm install socket.io`
2. ✅ Server đang chạy: `npm start`
3. ✅ MySQL đang chạy

---

## 🎯 TEST 1: Kiểm tra kết nối WebSocket

### Bước 1: Mở trang Admin
```
http://localhost:3000/admin
```

### Bước 2: Mở Console (F12)
Bạn sẽ thấy:
```
✅ Đã kết nối WebSocket
```

### Bước 3: Kiểm tra status
- Góc trên phải có chấm XANH
- Text hiển thị "Online"

✅ **PASS** nếu thấy chấm xanh và console có log kết nối

---

## 🎯 TEST 2: Đơn hàng real-time (1 máy)

### Bước 1: Mở 2 tab
- **Tab 1**: `http://localhost:3000` (Khách hàng)
- **Tab 2**: `http://localhost:3000/admin` (Admin)

### Bước 2: Đặt hàng ở Tab 1
1. Thêm sản phẩm vào giỏ
2. Click "Đặt hàng"
3. Điền thông tin
4. Xác nhận đặt hàng

### Bước 3: Quan sát Tab 2 (Admin)
**NGAY LẬP TỨC** bạn sẽ thấy:

1. ✅ Thông báo màu xanh xuất hiện
2. ✅ Âm thanh "Bạn có đơn hàng mới"
3. ✅ Đơn hàng mới xuất hiện trong bảng
4. ✅ Số liệu dashboard cập nhật

✅ **PASS** nếu tất cả đều xảy ra trong vòng 1 giây

---

## 🎯 TEST 3: Đơn hàng từ máy khác (LAN)

### Bước 1: Tìm IP máy server
Server sẽ hiển thị khi khởi động:
```
🌐 Máy khác: http://192.168.1.100:3000
```

### Bước 2: Từ máy khác
- Mở: `http://192.168.1.100:3000`
- Đặt hàng

### Bước 3: Máy server (Admin)
- Mở: `http://localhost:3000/admin`
- Quan sát thông báo real-time

✅ **PASS** nếu nhận được thông báo ngay lập tức

---

## 🎯 TEST 4: Thông báo trình duyệt

### Bước 1: Cho phép notification
- Khi trang Admin hỏi → Click "Cho phép"

### Bước 2: Minimize trang Admin
- Thu nhỏ hoặc chuyển sang tab khác

### Bước 3: Đặt hàng mới
- Từ trang khách hàng

### Bước 4: Kiểm tra
- Thông báo Windows/Mac sẽ xuất hiện
- Có âm thanh kèm theo

✅ **PASS** nếu thấy notification popup

---

## 🎯 TEST 5: Reconnect tự động

### Bước 1: Mở Admin
```
http://localhost:3000/admin
```

### Bước 2: Tắt server
```
Ctrl + C trong terminal
```

### Bước 3: Quan sát Admin
- Chấm chuyển sang ĐỎ
- Text: "Offline"
- Thông báo: "Mất kết nối real-time"

### Bước 4: Bật lại server
```
npm start
```

### Bước 5: Quan sát Admin
- Chấm tự động chuyển XANH
- Text: "Online"
- Thông báo: "Kết nối real-time thành công!"

✅ **PASS** nếu tự động reconnect không cần reload

---

## 🎯 TEST 6: Multiple admins

### Bước 1: Mở 3 tab Admin
- Tab 1: Admin 1
- Tab 2: Admin 2
- Tab 3: Admin 3

### Bước 2: Đặt hàng
- Từ trang khách hàng

### Bước 3: Kiểm tra
- **TẤT CẢ 3 tab Admin** đều nhận thông báo cùng lúc

✅ **PASS** nếu cả 3 tab đều cập nhật

---

## 📊 KẾT QUẢ MONG ĐỢI

| Test | Thời gian phản hồi | Kết quả |
|------|-------------------|---------|
| Kết nối WebSocket | < 1s | ✅ |
| Đơn hàng real-time | < 1s | ✅ |
| Âm thanh thông báo | < 1s | ✅ |
| Browser notification | < 1s | ✅ |
| Auto reconnect | < 3s | ✅ |
| Multiple admins | < 1s | ✅ |

---

## 🐛 TROUBLESHOOTING

### Không nhận được thông báo real-time

**Kiểm tra Console:**
```javascript
// Nếu thấy lỗi:
"WebSocket connection failed"
→ Kiểm tra server có chạy không

"socket.io is not defined"
→ Chưa cài socket.io: npm install socket.io

"Cannot find module 'socket.io'"
→ Restart server sau khi cài
```

**Kiểm tra Network (F12 → Network):**
- Phải có request: `socket.io/?EIO=4&transport=polling`
- Status: 200 OK

**Kiểm tra Server Console:**
```
✅ Admin connected: [socket-id]
```

### Âm thanh không phát

1. Click vào trang Admin 1 lần
2. Kiểm tra volume trình duyệt
3. Thử với tiếng Anh: "You have new order"

### Notification không hiện

1. Vào Settings → Notifications
2. Tìm localhost:3000
3. Cho phép notifications

---

## ✅ CHECKLIST

- [ ] Socket.IO đã cài đặt
- [ ] Server khởi động thành công
- [ ] Console hiển thị "WebSocket: Enabled"
- [ ] Admin có chấm xanh "Online"
- [ ] Đặt hàng → Nhận thông báo < 1s
- [ ] Âm thanh phát tự động
- [ ] Browser notification hoạt động
- [ ] Auto reconnect khi server restart
- [ ] Multiple admins đều nhận thông báo

---

## 🎉 HOÀN THÀNH!

Nếu tất cả test đều PASS → Hệ thống real-time hoạt động hoàn hảo! 🚀
