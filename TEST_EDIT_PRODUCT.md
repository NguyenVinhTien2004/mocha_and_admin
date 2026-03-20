# 🧪 TEST CHỈNH SỬA SẢN PHẨM

## ✅ Đã hoàn thành!

Chức năng chỉnh sửa sản phẩm đã được thêm vào hệ thống.

---

## 🚀 CÁCH SỬ DỤNG

### Bước 1: Khởi động server
```bash
npm start
```

### Bước 2: Mở trang Admin
```
http://localhost:3000/admin
```

### Bước 3: Vào tab "Sản phẩm"
- Click vào tab "Sản phẩm" ở menu trên

### Bước 4: Chỉnh sửa sản phẩm
1. Tìm sản phẩm muốn chỉnh sửa
2. Click nút **✏️ (màu vàng)** ở cột "Thao tác"
3. Form chỉnh sửa sẽ hiện ra với thông tin hiện tại
4. Sửa các thông tin:
   - Tên sản phẩm
   - Giá
   - Danh mục
   - URL hình ảnh
   - Mô tả
   - Đánh giá
   - Số đánh giá
5. Click "Cập nhật"

---

## 📋 TÍNH NĂNG

✅ **Form tự động điền** - Thông tin hiện tại được load sẵn
✅ **Validate dữ liệu** - Kiểm tra đầy đủ thông tin
✅ **Cập nhật real-time** - Danh sách tự động refresh
✅ **Thông báo** - Hiển thị kết quả thành công/lỗi
✅ **Lưu vào file** - Dữ liệu được lưu vào `js/data.js`

---

## 🎯 TEST CASE

### Test 1: Chỉnh sửa tên sản phẩm
1. Click nút ✏️ ở sản phẩm bất kỳ
2. Đổi tên: "Cà phê Đen Đá" → "Cà phê Đen Đá Premium"
3. Click "Cập nhật"
4. ✅ Thông báo "Cập nhật sản phẩm thành công!"
5. ✅ Tên mới hiển thị trong bảng

### Test 2: Thay đổi giá
1. Click nút ✏️
2. Đổi giá: 25000 → 30000
3. Click "Cập nhật"
4. ✅ Giá mới hiển thị đúng

### Test 3: Đổi danh mục
1. Click nút ✏️
2. Đổi danh mục: "Cà phê" → "Đặc biệt"
3. Click "Cập nhật"
4. ✅ Danh mục mới hiển thị

### Test 4: Cập nhật hình ảnh
1. Click nút ✏️
2. Thay URL hình ảnh mới
3. Click "Cập nhật"
4. ✅ Hình ảnh mới hiển thị

### Test 5: Validate - Bỏ trống trường bắt buộc
1. Click nút ✏️
2. Xóa tên sản phẩm
3. Click "Cập nhật"
4. ✅ Hiển thị lỗi: "Vui lòng điền đầy đủ thông tin bắt buộc"

---

## 🔧 API ENDPOINT

```
PUT /api/admin/products/:id
```

**Request Body:**
```json
{
  "name": "Tên sản phẩm",
  "price": 30000,
  "category": "coffee",
  "image": "https://...",
  "description": "Mô tả sản phẩm",
  "rating": 4.5,
  "reviews": 100
}
```

**Response:**
```json
{
  "success": true,
  "message": "Cập nhật sản phẩm thành công",
  "data": {
    "product": { ... }
  }
}
```

---

## 📝 FILES ĐÃ THAY ĐỔI

✅ `js/admin-main.js` - Thêm hàm showEditProductModal() và updateProduct()
✅ `routes/api.js` - Thêm API endpoint PUT /admin/products/:id
✅ `css/admin-common.css` - CSS đã có sẵn cho form

---

## 🐛 TROUBLESHOOTING

### Lỗi: "Không tìm thấy sản phẩm"
- Kiểm tra ID sản phẩm có đúng không
- Reload lại trang và thử lại

### Lỗi: "Lỗi server"
- Kiểm tra server có chạy không
- Xem console log để biết chi tiết lỗi

### Form không hiện
- Kiểm tra Console (F12) có lỗi JavaScript không
- Reload lại trang

### Cập nhật không lưu
- Kiểm tra file `js/data.js` có quyền ghi không
- Xem server console có lỗi không

---

## ✅ CHECKLIST

- [ ] Server đang chạy
- [ ] Mở trang Admin thành công
- [ ] Vào tab "Sản phẩm"
- [ ] Click nút ✏️ (màu vàng)
- [ ] Form hiện ra với dữ liệu đúng
- [ ] Sửa thông tin
- [ ] Click "Cập nhật"
- [ ] Thông báo thành công
- [ ] Danh sách tự động refresh
- [ ] Dữ liệu mới hiển thị đúng

---

## 🎉 HOÀN THÀNH!

Giờ bạn có thể chỉnh sửa sản phẩm dễ dàng! 🚀

**Các nút trong bảng sản phẩm:**
- 👁️ (Xanh dương) - Xem chi tiết
- ✏️ (Vàng) - Chỉnh sửa
