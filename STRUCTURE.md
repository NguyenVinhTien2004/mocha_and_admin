# Tài liệu cấu trúc code - Mocha Delight Website

## 📋 Tổng quan

Tài liệu này mô tả chi tiết về cấu trúc code và chức năng của từng phần trong website Mocha Delight.

---

## 🏠 TRANG CHỦ (Home)

### File liên quan:
- **index.html** (dòng 38-48): Section Hero
- **css/styles.css**: Class `.hero`, `.hero-content`, `.hero-btns`
- **js/main.js**: Smooth scrolling cho các nút CTA

### Chức năng:
- Hiển thị banner chính với tiêu đề và mô tả
- 2 nút CTA: "Khám phá ngay" (link đến #products) và "Tìm cửa hàng" (link đến #stores)
- Background image với overlay
- Responsive cho mobile/tablet/desktop

### Code chính:
```html
<section class="hero" id="home">
    <div class="container hero-content">
        <h1>Trải nghiệm hương vị cà phê đích thực</h1>
        <p>Mocha Delight mang đến những ly cà phê thượng hạng...</p>
        <div class="hero-btns">
            <a href="#products" class="btn">Khám phá ngay</a>
            <a href="#stores" class="btn btn-outline">Tìm cửa hàng</a>
        </div>
    </div>
</section>
```

---

## 🛍️ SẢN PHẨM (Products)

### File liên quan:
- **index.html** (dòng 50-68): Section Products
- **js/data.js**: Mảng `products` chứa dữ liệu sản phẩm
- **js/main.js**: Hàm `renderProducts()`, `filterProducts()`, `searchProducts()`
- **js/cart.js**: Class `CartManager` để quản lý giỏ hàng
- **css/styles.css**: Class `.products`, `.product-grid`, `.product-card`

### Chức năng:
- Hiển thị danh sách sản phẩm dạng grid
- Lọc sản phẩm theo danh mục (Tất cả, Cà phê, Đặc biệt, Đá xay)
- Tìm kiếm sản phẩm theo tên (với debounce)
- Thêm sản phẩm vào giỏ hàng
- Xem chi tiết sản phẩm qua modal popup

### Dữ liệu sản phẩm (js/data.js):
```javascript
const products = [
    {
        id: 1,
        name: "Cà phê Đen Đá",
        price: 29000,
        category: "coffee",
        image: "url...",
        description: "Mô tả sản phẩm"
    },
    // ... các sản phẩm khác
];
```

### Render sản phẩm (js/main.js):
```javascript
function renderProducts(productsToRender) {
    const productGrid = document.querySelector('.product-grid');
    productGrid.innerHTML = productsToRender.map(product => `
        <div class="product-card" data-category="${product.category}">
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p class="price">${formatPrice(product.price)}</p>
            <button onclick="addToCart(${product.id})">Thêm vào giỏ</button>
        </div>
    `).join('');
}
```

---

## 👥 VỀ CHÚNG TÔI (About)

### File liên quan:
- **index.html** (dòng 70-110): Section About
- **css/styles.css**: Class `.about`, `.about-content`, `.features`, `.feature`

### Chức năng:
- Giới thiệu về thương hiệu Mocha Delight
- Hiển thị câu chuyện thành lập (từ năm 2010)
- 4 tính năng nổi bật với icon:
  - Hạt cà phê chất lượng
  - Nguyên liệu tự nhiên
  - Quy trình chuẩn
  - Phục vụ tận tâm
- Layout 2 cột: text bên trái, hình ảnh bên phải

### Code chính:
```html
<section class="about" id="about">
    <div class="container">
        <div class="about-content">
            <div class="about-text">
                <h3>Câu chuyện của Mocha Delight</h3>
                <p>Được thành lập từ năm 2010...</p>
                <div class="features">
                    <div class="feature">
                        <i class="fas fa-coffee"></i>
                        <div>
                            <h4>Hạt cà phê chất lượng</h4>
                            <p>Tuyển chọn từ những vùng trồng...</p>
                        </div>
                    </div>
                    <!-- 3 features khác -->
                </div>
            </div>
            <div class="about-img">
                <img src="..." alt="Về chúng tôi">
            </div>
        </div>
    </div>
</section>
```

---

## 🏪 CỬA HÀNG (Stores)

### File liên quan:
- **index.html** (dòng 112-158): Section Stores
- **js/data.js**: Mảng `stores` (nếu có, hoặc hardcode trong HTML)
- **css/styles.css**: Class `.stores`, `.store-grid`, `.store-card`

### Chức năng:
- Hiển thị danh sách cửa hàng dạng grid (3 cột)
- Mỗi cửa hàng có:
  - Hình ảnh cửa hàng
  - Tên cửa hàng
  - Địa chỉ (icon map-marker)
  - Giờ mở cửa (icon clock)
  - Số điện thoại (icon phone)

### Dữ liệu cửa hàng:
```javascript
// js/data.js
const stores = [
    {
        id: 1,
        name: "Mocha Delight Quận 1",
        address: "123 Nguyễn Huệ, P. Bến Nghé, Quận 1, TP.HCM",
        hours: "7:00 - 22:00 (T2 - CN)",
        phone: "028 3827 3827",
        image: "url..."
    },
    // Quận 3, Quận 7
];
```

### Code HTML:
```html
<section class="stores" id="stores">
    <div class="container">
        <div class="section-title">
            <h2>Hệ thống cửa hàng</h2>
        </div>
        <div class="store-grid">
            <div class="store-card">
                <div class="store-img">
                    <img src="..." alt="Cửa hàng">
                </div>
                <div class="store-info">
                    <h3>Mocha Delight Quận 1</h3>
                    <p><i class="fas fa-map-marker-alt"></i> Địa chỉ</p>
                    <p><i class="fas fa-clock"></i> Giờ mở cửa</p>
                    <p><i class="fas fa-phone"></i> Số điện thoại</p>
                </div>
            </div>
            <!-- 2 cửa hàng khác -->
        </div>
    </div>
</section>
```

---

## 📰 TIN TỨC (News)

### File liên quan:
- **index.html** (dòng 160-200+): Section News
- **js/data.js**: Mảng `news` chứa dữ liệu tin tức
- **css/styles.css**: Class `.news`, `.news-grid`, `.news-card`

### Chức năng:
- Hiển thị danh sách tin tức/sự kiện dạng grid
- Mỗi tin tức có:
  - Hình ảnh thumbnail
  - Ngày đăng
  - Tiêu đề
  - Mô tả ngắn
  - Nút "Đọc thêm"

### Dữ liệu tin tức (js/data.js):
```javascript
const news = [
    {
        id: 1,
        title: "Mùa hè rực rỡ cùng Mocha Delight",
        date: "15/06/2024",
        excerpt: "Khám phá menu mùa hè với nhiều ưu đãi hấp dẫn...",
        image: "url...",
        content: "Nội dung đầy đủ..."
    },
    // ... các tin tức khác
];
```

### Code HTML:
```html
<section class="news" id="news">
    <div class="container">
        <div class="section-title">
            <h2>Tin tức & Sự kiện</h2>
        </div>
        <div class="news-grid">
            <div class="news-card">
                <div class="news-img">
                    <img src="..." alt="Tin tức">
                </div>
                <div class="news-info">
                    <div class="news-date">
                        <i class="fas fa-calendar"></i> 15/06/2024
                    </div>
                    <h3>Tiêu đề tin tức</h3>
                    <p>Mô tả ngắn...</p>
                    <a href="#" class="read-more">Đọc thêm →</a>
                </div>
            </div>
            <!-- Các tin tức khác -->
        </div>
    </div>
</section>
```

---

## 📞 LIÊN HỆ (Contact)

### File liên quan:
- **index.html** (cuối file): Section Contact
- **js/main.js**: Hàm `handleContactForm()`, `validateEmail()`
- **css/styles.css**: Class `.contact`, `.contact-form`, `.contact-info`

### Chức năng:
- Form liên hệ với các trường:
  - Họ tên (required)
  - Email (required, validate format)
  - Số điện thoại
  - Tin nhắn (required)
- Thông tin liên hệ:
  - Địa chỉ trụ sở
  - Email
  - Hotline
  - Giờ làm việc
- Map Google (nếu có)

### Code HTML:
```html
<section class="contact" id="contact">
    <div class="container">
        <div class="section-title">
            <h2>Liên hệ với chúng tôi</h2>
        </div>
        <div class="contact-content">
            <div class="contact-form">
                <form id="contact-form">
                    <input type="text" name="name" placeholder="Họ tên *" required>
                    <input type="email" name="email" placeholder="Email *" required>
                    <input type="tel" name="phone" placeholder="Số điện thoại">
                    <textarea name="message" placeholder="Tin nhắn *" required></textarea>
                    <button type="submit" class="btn">Gửi tin nhắn</button>
                </form>
            </div>
            <div class="contact-info">
                <div class="info-item">
                    <i class="fas fa-map-marker-alt"></i>
                    <div>
                        <h4>Địa chỉ</h4>
                        <p>123 Nguyễn Huệ, Quận 1, TP.HCM</p>
                    </div>
                </div>
                <div class="info-item">
                    <i class="fas fa-envelope"></i>
                    <div>
                        <h4>Email</h4>
                        <p>contact@mochadelight.vn</p>
                    </div>
                </div>
                <div class="info-item">
                    <i class="fas fa-phone"></i>
                    <div>
                        <h4>Hotline</h4>
                        <p>1900 xxxx</p>
                    </div>
                </div>
            </div>
        </div>
    </div>
</section>
```

### JavaScript xử lý form (js/main.js):
```javascript
function handleContactForm(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        message: formData.get('message')
    };
    
    // Validate email
    if (!validateEmail(data.email)) {
        alert('Email không hợp lệ!');
        return;
    }
    
    // Gửi dữ liệu (có thể dùng fetch API)
    console.log('Form data:', data);
    alert('Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi sớm.');
    e.target.reset();
}

// Gắn event listener
document.getElementById('contact-form')?.addEventListener('submit', handleContactForm);
```

---

## 📁 Cấu trúc file JavaScript

### 1. **js/data.js** - Dữ liệu tĩnh
```javascript
// Sản phẩm
const products = [...];

// Cửa hàng
const stores = [...];

// Tin tức
const news = [...];

export { products, stores, news };
```

### 2. **js/utils.js** - Hàm tiện ích
```javascript
// Format giá tiền
function formatPrice(price) {
    return price.toLocaleString('vi-VN') + 'đ';
}

// Validate email
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Debounce cho search
function debounce(func, wait) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}
```

### 3. **js/cart.js** - Quản lý giỏ hàng
```javascript
class CartManager {
    constructor() {
        this.items = [];
    }
    
    addItem(product, quantity = 1) { ... }
    removeItem(productId) { ... }
    updateQuantity(productId, quantity) { ... }
    getTotal() { ... }
    clear() { ... }
}
```

### 4. **js/main.js** - Logic chính
```javascript
// Render sản phẩm
function renderProducts(products) { ... }

// Filter sản phẩm
function filterProducts(category) { ... }

// Search sản phẩm
function searchProducts(keyword) { ... }

// Smooth scrolling
function smoothScroll() { ... }

// Mobile menu toggle
function toggleMobileMenu() { ... }

// Init khi DOM loaded
document.addEventListener('DOMContentLoaded', init);
```

---

## 🎨 Cấu trúc CSS

### css/styles.css
```css
/* 1. CSS Variables */
:root {
    --primary-color: #6f4e37;
    --secondary-color: #d4a574;
    /* ... */
}

/* 2. Reset & Base */
* { margin: 0; padding: 0; box-sizing: border-box; }

/* 3. Header & Navigation */
header { ... }
nav { ... }

/* 4. Hero Section */
.hero { ... }

/* 5. Products Section */
.products { ... }
.product-grid { ... }
.product-card { ... }

/* 6. About Section */
.about { ... }

/* 7. Stores Section */
.stores { ... }

/* 8. News Section */
.news { ... }

/* 9. Contact Section */
.contact { ... }

/* 10. Footer */
footer { ... }

/* 11. Responsive */
@media (max-width: 768px) { ... }
```

---

## 🔄 Luồng hoạt động

1. **Load trang**: `index.html` → Load CSS → Load JS
2. **DOMContentLoaded**: Khởi tạo các event listeners
3. **Render sản phẩm**: Lấy data từ `data.js` → Render vào `.product-grid`
4. **User interaction**:
   - Click filter → `filterProducts()`
   - Nhập search → `debounce` → `searchProducts()`
   - Click "Thêm vào giỏ" → `cart.addItem()`
   - Click menu mobile → `toggleMobileMenu()`
   - Submit form → `handleContactForm()`

---

## 📝 Ghi chú

- Tất cả sections đều có `id` để hỗ trợ smooth scrolling
- Sử dụng Font Awesome cho icons
- Responsive breakpoints: 768px (tablet), 480px (mobile)
- Có thể mở rộng với backend API và database
