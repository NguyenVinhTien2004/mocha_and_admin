// JavaScript chính cho admin - quản lý tabs và chức năng chung

// Dữ liệu toàn cục
let orders = [];
let customers = [];
let stats = {
    todayRevenue: 0,
    productCount: 20,
    customerCount: 0,
    orderCount: 0
};
let lastOrderCount = 0;

// DOM Elements
const ordersTableBody = document.getElementById('ordersTableBody');
const orderDetailModal = document.getElementById('orderDetailModal');
const notification = document.getElementById('notification');

// WebSocket connection
let socket = null;

// Khởi tạo ứng dụng
document.addEventListener('DOMContentLoaded', function() {
    setupTabs();
    loadData();
    setupEventListeners();
    setupWebSocket();
    
    // Tự động làm mới dữ liệu mỗi 30 giây (backup)
    setInterval(() => {
        loadData('auto');
    }, 30000);
    
    showNotification('Trang admin đã sẵn sàng! Cập nhật real-time đã được bật.', 'info');
    
    // Tự động kích hoạt audio
    setTimeout(() => {
        try {
            if ('speechSynthesis' in window) {
                const testUtterance = new SpeechSynthesisUtterance('');
                testUtterance.volume = 0;
                speechSynthesis.speak(testUtterance);
                console.log('Audio đã được kích hoạt tự động');
            }
        } catch (error) {
            console.log('Không thể tự động kích hoạt audio:', error);
        }
    }, 1000);
    
    // Yêu cầu quyền thông báo
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                showNotification('Đã bật thông báo cho đơn hàng mới!', 'success');
            }
        });
    }
});

// Thiết lập WebSocket
function setupWebSocket() {
    try {
        socket = io();
        
        socket.on('connect', () => {
            console.log('✅ Đã kết nối WebSocket');
            updateConnectionStatus('online');
            showNotification('Kết nối real-time thành công!', 'success');
        });
        
        socket.on('disconnect', () => {
            console.log('❌ Mất kết nối WebSocket');
            updateConnectionStatus('offline');
            showNotification('Mất kết nối real-time', 'error');
        });
        
        // Lắng nghe sự kiện đơn hàng mới
        socket.on('new-order', (data) => {
            console.log('🔔 Nhận được đơn hàng mới:', data);
            
            // Hiển thị thông báo
            showNotification(`Đơn hàng mới: ${data.order_code} - ${formatCurrency(data.total_amount)}`, 'success');
            
            // Phát âm thanh
            speakNotification('Bạn có đơn hàng mới');
            
            // Thông báo trình duyệt
            if ('Notification' in window && Notification.permission === 'granted') {
                new Notification('Mocha Delight - Đơn hàng mới!', {
                    body: `${data.customer_name} - ${formatCurrency(data.total_amount)}`,
                    icon: '/images/Gemini_Generated_Image_tvhakbtvhakbtvha.png',
                    tag: data.order_code
                });
            }
            
            // Tải lại dữ liệu ngay lập tức
            loadData('realtime');
        });
        
    } catch (error) {
        console.error('Lỗi khi thiết lập WebSocket:', error);
        showNotification('Không thể kết nối real-time', 'error');
    }
}

// Thiết lập hệ thống tabs
function setupTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetTab = this.getAttribute('data-tab');
            
            // Xóa active class khỏi tất cả tabs
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Thêm active class cho tab được chọn
            this.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
            
            // Load nội dung cho tab
            loadTabContent(targetTab);
        });
    });
}

// Load nội dung cho từng tab
function loadTabContent(tabName) {
    switch(tabName) {
        case 'dashboard':
            // Dashboard đã được load sẵn
            break;
        case 'products':
            loadProductsContent();
            break;
        case 'orders':
            loadOrdersContent();
            break;
        case 'customers':
            loadCustomersContent();
            break;
        case 'reports':
            loadReportsContent();
            break;
    }
}

// Load nội dung tab Sản phẩm
function loadProductsContent() {
    const content = document.getElementById('products-content');
    
    // Lấy dữ liệu sản phẩm từ data.js
    fetch('/js/data.js')
        .then(response => response.text())
        .then(data => {
            // Parse PRODUCTS_DATA từ file
            const match = data.match(/const PRODUCTS_DATA = (\[[\s\S]*?\]);/);
            if (match) {
                const productsData = eval(match[1]);
                renderProductsTable(productsData);
            }
        })
        .catch(error => {
            console.error('Lỗi khi tải dữ liệu sản phẩm:', error);
            content.innerHTML = `
                <div class="products-management">
                    <p><i class="fas fa-exclamation-triangle"></i> Không thể tải dữ liệu sản phẩm</p>
                </div>
            `;
        });
}

// Render bảng sản phẩm
function renderProductsTable(products) {
    const content = document.getElementById('products-content');
    
    let productsHtml = products.map(product => `
        <tr>
            <td>
                <div class="product-info">
                    <img src="${product.image}" alt="${product.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;">
                    <div style="margin-left: 10px;">
                        <strong>${product.name}</strong>
                        <br><small>ID: ${product.id}</small>
                    </div>
                </div>
            </td>
            <td>${getCategoryText(product.category)}</td>
            <td>${formatCurrency(product.price)}</td>
            <td>
                <div class="rating">
                    <span style="color: #ffc107;">★</span> ${product.rating}
                    <small>(${product.reviews} đánh giá)</small>
                </div>
            </td>
            <td>
                <div class="product-description" style="max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${product.description}">
                    ${product.description}
                </div>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-info view-product" data-id="${product.id}">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-warning edit-product" data-id="${product.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger delete-product" data-id="${product.id}" data-name="${product.name}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
    
    content.innerHTML = `
        <div class="products-stats" style="display: flex; gap: 20px; margin-bottom: 20px;">
            <div class="stat-card">
                <h4>Tổng sản phẩm</h4>
                <div class="stat-value">${products.length}</div>
            </div>
            <div class="stat-card">
                <h4>Cà phê</h4>
                <div class="stat-value">${products.filter(p => p.category === 'coffee').length}</div>
            </div>
            <div class="stat-card">
                <h4>Đặc biệt</h4>
                <div class="stat-value">${products.filter(p => p.category === 'special').length}</div>
            </div>
            <div class="stat-card">
                <h4>Đá xay</h4>
                <div class="stat-value">${products.filter(p => p.category === 'cold').length}</div>
            </div>
        </div>
        
        <table>
            <thead>
                <tr>
                    <th>Sản phẩm</th>
                    <th>Danh mục</th>
                    <th>Giá</th>
                    <th>Đánh giá</th>
                    <th>Mô tả</th>
                    <th>Thao tác</th>
                </tr>
            </thead>
            <tbody>
                ${productsHtml}
            </tbody>
        </table>
    `;
    
    // Thêm event listeners cho các nút
    setupProductEventListeners(products);
    
    // Thêm event listener cho nút thêm sản phẩm
    const addProductBtn = document.getElementById('addProductBtn');
    if (addProductBtn) {
        addProductBtn.onclick = () => showAddProductModal();
    }
}

// Thiết lập event listeners cho sản phẩm
function setupProductEventListeners(products) {
    // Xem chi tiết sản phẩm
    document.querySelectorAll('.view-product').forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = parseInt(this.dataset.id);
            const product = products.find(p => p.id === productId);
            if (product) {
                showProductDetail(product);
            }
        });
    });
    
    // Chỉnh sửa sản phẩm
    document.querySelectorAll('.edit-product').forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = parseInt(this.dataset.id);
            const product = products.find(p => p.id === productId);
            if (product) {
                showEditProductModal(product);
            }
        });
    });
    
    // Xóa sản phẩm
    document.querySelectorAll('.delete-product').forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = parseInt(this.dataset.id);
            const productName = this.dataset.name;
            showDeleteProductModal(productId, productName);
        });
    });
}

// Hiển thị chi tiết sản phẩm
function showProductDetail(product) {
    const modal = document.getElementById('orderDetailModal');
    const content = document.getElementById('orderDetailContent');
    
    content.innerHTML = `
        <div class="product-detail">
            <div style="display: flex; gap: 20px; margin-bottom: 20px;">
                <img src="${product.image}" alt="${product.name}" style="width: 200px; height: 200px; object-fit: cover; border-radius: 8px;">
                <div>
                    <h3>${product.name}</h3>
                    <p><strong>ID:</strong> ${product.id}</p>
                    <p><strong>Danh mục:</strong> ${getCategoryText(product.category)}</p>
                    <p><strong>Giá:</strong> ${formatCurrency(product.price)}</p>
                    <p><strong>Đánh giá:</strong> <span style="color: #ffc107;">★</span> ${product.rating} (${product.reviews} đánh giá)</p>
                </div>
            </div>
            
            <div>
                <h4>Mô tả sản phẩm</h4>
                <p style="line-height: 1.6; margin-top: 10px;">${product.description}</p>
            </div>
        </div>
    `;
    
    modal.style.display = 'flex';
}

// Lấy text danh mục
function getCategoryText(category) {
    const categoryMap = {
        'coffee': 'Cà phê',
        'special': 'Đặc biệt', 
        'cold': 'Đá xay'
    };
    return categoryMap[category] || category;
}

// Hiển thị modal thêm sản phẩm
function showAddProductModal() {
    const modal = document.getElementById('orderDetailModal');
    const content = document.getElementById('orderDetailContent');
    
    content.innerHTML = `
        <div class="add-product-form">
            <h4>Thêm sản phẩm mới</h4>
            
            <form id="addProductForm">
                <div class="form-group">
                    <label>Tên sản phẩm *</label>
                    <input type="text" id="productName" required>
                </div>
                
                <div class="form-group">
                    <label>Giá (VNĐ) *</label>
                    <input type="number" id="productPrice" min="1000" step="1000" required>
                </div>
                
                <div class="form-group">
                    <label>Danh mục *</label>
                    <select id="productCategory" required>
                        <option value="">Chọn danh mục</option>
                        <option value="coffee">Cà phê</option>
                        <option value="special">Đặc biệt</option>
                        <option value="cold">Đá xay</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label>URL hình ảnh *</label>
                    <input type="url" id="productImage" required>
                </div>
                
                <div class="form-group">
                    <label>Mô tả *</label>
                    <textarea id="productDescription" rows="4" required></textarea>
                </div>
                
                <div style="text-align: right; margin-top: 20px;">
                    <button type="button" class="btn btn-secondary" onclick="document.getElementById('orderDetailModal').style.display='none'">
                        Hủy
                    </button>
                    <button type="submit" class="btn btn-primary" style="margin-left: 10px;">
                        Thêm sản phẩm
                    </button>
                </div>
            </form>
        </div>
    `;
    
    modal.style.display = 'flex';
    
    // Xử lý form submit
    document.getElementById('addProductForm').onsubmit = function(e) {
        e.preventDefault();
        addNewProduct();
    };
}

// Hiển thị modal chỉnh sửa sản phẩm
function showEditProductModal(product) {
    const modal = document.getElementById('orderDetailModal');
    const content = document.getElementById('orderDetailContent');
    
    content.innerHTML = `
        <div class="add-product-form">
            <h4>Chỉnh sửa sản phẩm</h4>
            
            <form id="editProductForm">
                <input type="hidden" id="editProductId" value="${product.id}">
                
                <div class="form-group">
                    <label>Tên sản phẩm *</label>
                    <input type="text" id="editProductName" value="${product.name}" required>
                </div>
                
                <div class="form-group">
                    <label>Giá (VNĐ) *</label>
                    <input type="number" id="editProductPrice" value="${product.price}" min="1000" step="1000" required>
                </div>
                
                <div class="form-group">
                    <label>Danh mục *</label>
                    <select id="editProductCategory" required>
                        <option value="coffee" ${product.category === 'coffee' ? 'selected' : ''}>Cà phê</option>
                        <option value="special" ${product.category === 'special' ? 'selected' : ''}>Đặc biệt</option>
                        <option value="cold" ${product.category === 'cold' ? 'selected' : ''}>Đá xay</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label>URL hình ảnh *</label>
                    <input type="url" id="editProductImage" value="${product.image}" required>
                </div>
                
                <div class="form-group">
                    <label>Mô tả *</label>
                    <textarea id="editProductDescription" rows="4" required>${product.description}</textarea>
                </div>
                
                <div class="form-group">
                    <label>Đánh giá</label>
                    <input type="number" id="editProductRating" value="${product.rating}" min="0" max="5" step="0.1">
                </div>
                
                <div class="form-group">
                    <label>Số đánh giá</label>
                    <input type="number" id="editProductReviews" value="${product.reviews}" min="0">
                </div>
                
                <div style="text-align: right; margin-top: 20px;">
                    <button type="button" class="btn btn-secondary" onclick="document.getElementById('orderDetailModal').style.display='none'">
                        Hủy
                    </button>
                    <button type="submit" class="btn btn-primary" style="margin-left: 10px;">
                        Cập nhật
                    </button>
                </div>
            </form>
        </div>
    `;
    
    modal.style.display = 'flex';
    
    // Xử lý form submit
    document.getElementById('editProductForm').onsubmit = function(e) {
        e.preventDefault();
        updateProduct();
    };
}

// Cập nhật sản phẩm
async function updateProduct() {
    const productId = parseInt(document.getElementById('editProductId').value);
    const formData = {
        id: productId,
        name: document.getElementById('editProductName').value.trim(),
        price: parseInt(document.getElementById('editProductPrice').value),
        category: document.getElementById('editProductCategory').value,
        image: document.getElementById('editProductImage').value.trim(),
        description: document.getElementById('editProductDescription').value.trim(),
        rating: parseFloat(document.getElementById('editProductRating').value),
        reviews: parseInt(document.getElementById('editProductReviews').value)
    };
    
    // Validate
    if (!formData.name || !formData.price || !formData.category || !formData.image || !formData.description) {
        showNotification('Vui lòng điền đầy đủ thông tin bắt buộc', 'error');
        return;
    }
    
    try {
        showNotification('Đang cập nhật sản phẩm...', 'info');
        
        // Gửi API cập nhật sản phẩm
        const response = await fetch(`/api/admin/products/${productId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            document.getElementById('orderDetailModal').style.display = 'none';
            showNotification('Cập nhật sản phẩm thành công!', 'success');
            
            // Tải lại danh sách sản phẩm
            loadProductsContent();
        } else {
            throw new Error(result.message);
        }
        
    } catch (error) {
        console.error('Lỗi khi cập nhật sản phẩm:', error);
        showNotification('Lỗi khi cập nhật sản phẩm: ' + error.message, 'error');
    }
}

// Hiển thị modal xóa sản phẩm
function showDeleteProductModal(productId, productName) {
    const modal = document.getElementById('orderDetailModal');
    const content = document.getElementById('orderDetailContent');
    
    content.innerHTML = `
        <div class="delete-product-form">
            <h4 style="color: #dc3545;">Xác nhận xóa sản phẩm</h4>
            
            <div style="margin: 20px 0; padding: 15px; background: #f8d7da; border: 1px solid #f5c6cb; border-radius: 4px; color: #721c24;">
                <i class="fas fa-exclamation-triangle" style="margin-right: 8px;"></i>
                Bạn có chắc chắn muốn xóa sản phẩm <strong>"${productName}"</strong>?
                <br><small>Hành động này không thể hoàn tác!</small>
            </div>
            
            <div style="text-align: right; margin-top: 20px;">
                <button type="button" class="btn btn-secondary" onclick="document.getElementById('orderDetailModal').style.display='none'">
                    Hủy
                </button>
                <button type="button" class="btn btn-danger" onclick="deleteProduct(${productId})" style="margin-left: 10px;">
                    <i class="fas fa-trash"></i> Xóa sản phẩm
                </button>
            </div>
        </div>
    `;
    
    modal.style.display = 'flex';
}

// Xóa sản phẩm
async function deleteProduct(productId) {
    try {
        showNotification('Đang xóa sản phẩm...', 'info');
        
        // Gửi API xóa sản phẩm
        const response = await fetch(`/api/admin/products/${productId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        const result = await response.json();
        
        if (result.success) {
            document.getElementById('orderDetailModal').style.display = 'none';
            showNotification('Xóa sản phẩm thành công!', 'success');
            
            // Cập nhật số lượng sản phẩm trong stats
            stats.productCount = result.data.totalProducts;
            
            // Cập nhật dashboard
            updateDashboard();
            
            // Tải lại danh sách sản phẩm
            loadProductsContent();
        } else {
            throw new Error(result.message);
        }
        
    } catch (error) {
        console.error('Lỗi khi xóa sản phẩm:', error);
        showNotification('Lỗi khi xóa sản phẩm: ' + error.message, 'error');
    }
}

// Thêm sản phẩm mới
async function addNewProduct() {
    const formData = {
        name: document.getElementById('productName').value.trim(),
        price: parseInt(document.getElementById('productPrice').value),
        category: document.getElementById('productCategory').value,
        image: document.getElementById('productImage').value.trim(),
        description: document.getElementById('productDescription').value.trim(),
        rating: 4.0,
        reviews: 0
    };
    
    // Validate
    if (!formData.name || !formData.price || !formData.category || !formData.image || !formData.description) {
        showNotification('Vui lòng điền đầy đủ thông tin bắt buộc', 'error');
        return;
    }
    
    try {
        showNotification('Đang thêm sản phẩm...', 'info');
        
        // Gửi API thêm sản phẩm
        const response = await fetch('/api/admin/products', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            document.getElementById('orderDetailModal').style.display = 'none';
            showNotification('Thêm sản phẩm thành công!', 'success');
            
            // Cập nhật số lượng sản phẩm trong stats
            stats.productCount = result.data.totalProducts;
            
            // Cập nhật dashboard
            updateDashboard();
            
            // Tải lại danh sách sản phẩm
            loadProductsContent();
        } else {
            throw new Error(result.message);
        }
        
    } catch (error) {
        console.error('Lỗi khi thêm sản phẩm:', error);
        showNotification('Lỗi khi thêm sản phẩm: ' + error.message, 'error');
    }
}

// Load nội dung tab Đơn hàng
function loadOrdersContent() {
    const content = document.getElementById('orders-content');
    content.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Mã đơn</th>
                    <th>Khách hàng</th>
                    <th>SĐT</th>
                    <th>Tổng tiền</th>
                    <th>Phương thức TT</th>
                    <th>Thời gian</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                </tr>
            </thead>
            <tbody id="allOrdersTableBody">
                <!-- Dữ liệu tất cả đơn hàng -->
            </tbody>
        </table>
    `;
    
    // Render tất cả đơn hàng
    renderAllOrdersTable();
}

// Load nội dung tab Khách hàng
function loadCustomersContent() {
    const content = document.getElementById('customers-content');
    content.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Tên khách hàng</th>
                    <th>Số điện thoại</th>
                    <th>Email</th>
                    <th>Địa chỉ</th>
                    <th>Tổng đơn hàng</th>
                    <th>Ngày đăng ký</th>
                </tr>
            </thead>
            <tbody id="allCustomersTableBody">
                <!-- Dữ liệu tất cả khách hàng -->
            </tbody>
        </table>
    `;
    
    // Render tất cả khách hàng
    renderAllCustomersTable();
}

// Load nội dung tab Báo cáo
function loadReportsContent() {
    const content = document.getElementById('reports-content');
    content.innerHTML = `
        <div class="reports-dashboard">
            <div class="dashboard">
                <div class="card sales">
                    <h3>Tổng doanh thu</h3>
                    <div class="value" id="totalRevenue">${formatCurrency(stats.todayRevenue)}</div>
                    <p>Doanh thu hôm nay</p>
                </div>
                <div class="card orders">
                    <h3>Tổng đơn hàng</h3>
                    <div class="value" id="totalOrders">${stats.orderCount}</div>
                    <p>Đơn hàng đã xử lý</p>
                </div>
                <div class="card customers">
                    <h3>Khách hàng</h3>
                    <div class="value" id="totalCustomers">${stats.customerCount}</div>
                    <p>Tổng khách hàng</p>
                </div>
                <div class="card products">
                    <h3>Sản phẩm</h3>
                    <div class="value" id="totalProducts">${stats.productCount}</div>
                    <p>Sản phẩm có sẵn</p>
                </div>
            </div>
            <p style="margin-top: 20px;"><i class="fas fa-chart-line"></i> Báo cáo chi tiết đang được phát triển...</p>
        </div>
    `;
}

// Render tất cả đơn hàng
function renderAllOrdersTable() {
    const tbody = document.getElementById('allOrdersTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    orders.forEach(order => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${order.order_code}</td>
            <td>${order.full_name}</td>
            <td>${order.phone}</td>
            <td>${formatCurrency(order.total_amount)}</td>
            <td>${order.payment_method === 'cash' ? 'Tiền mặt' : 'Chuyển khoản'}</td>
            <td>${formatDateTime(order.created_at)}</td>
            <td><span class="status ${order.order_status}">${getStatusText(order.order_status)}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-info view-order" data-code="${order.order_code}">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-warning update-status" data-id="${order.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Render tất cả khách hàng
function renderAllCustomersTable() {
    const tbody = document.getElementById('allCustomersTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    customers.forEach(customer => {
        const customerOrders = orders.filter(o => o.phone === customer.phone);
        const totalOrders = customerOrders.length;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${customer.full_name}</td>
            <td>${customer.phone}</td>
            <td>${customer.email || 'Chưa có'}</td>
            <td>${customer.address}</td>
            <td>${totalOrders} đơn</td>
            <td>${formatDateTime(customer.created_at)}</td>
        `;
        tbody.appendChild(row);
    });
}

// Tải dữ liệu từ API
async function loadData() {
    try {
        updateConnectionStatus('connecting');
        
        if (arguments[0] !== 'auto') {
            showNotification('Đang tải dữ liệu...', 'info');
        }
        
        await Promise.all([
            loadOrders(),
            loadCustomers(),
            loadStats()
        ]);
        
        updateDashboard();
        renderOrdersTable();
        
        // Cập nhật các tab khác nếu đang active
        const activeTab = document.querySelector('.tab-content.active');
        if (activeTab) {
            const tabId = activeTab.id;
            if (tabId === 'orders') renderAllOrdersTable();
            if (tabId === 'customers') renderAllCustomersTable();
            if (tabId === 'reports') loadReportsContent();
        }
        
        updateConnectionStatus('online');
        
        if (arguments[0] !== 'auto') {
            showNotification('Tải dữ liệu thành công!', 'success');
        }
        
    } catch (error) {
        console.error('Lỗi khi tải dữ liệu:', error);
        updateConnectionStatus('offline');
        showNotification('Lỗi khi tải dữ liệu: ' + error.message, 'error');
    }
}

// Tải đơn hàng từ API
async function loadOrders() {
    try {
        const response = await fetch('/api/admin/orders');
        const result = await response.json();
        
        if (result.success) {
            const newOrders = result.data;
            
            if (lastOrderCount > 0 && newOrders.length > lastOrderCount) {
                console.log('Có đơn hàng mới! Gọi hàm nói...');
                showNotification('Bạn có đơn hàng mới', 'success');
                speakNotification('Bạn có đơn hàng mới');
                
                if ('Notification' in window && Notification.permission === 'granted') {
                    new Notification('Mocha Delight Admin', {
                        body: 'Bạn có đơn hàng mới',
                        icon: '/images/Gemini_Generated_Image_tvhakbtvhakbtvha.png'
                    });
                }
            }
            
            orders = newOrders;
            lastOrderCount = orders.length;
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Lỗi khi tải đơn hàng:', error);
        orders = [];
    }
}

// Tải khách hàng từ API
async function loadCustomers() {
    try {
        const response = await fetch('/api/admin/customers');
        const result = await response.json();
        
        if (result.success) {
            customers = result.data;
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Lỗi khi tải khách hàng:', error);
        customers = [];
    }
}

// Tải thống kê từ API
async function loadStats() {
    try {
        const response = await fetch('/api/admin/stats');
        const result = await response.json();
        
        if (result.success) {
            stats = {
                todayRevenue: result.data.todayRevenue,
                productCount: result.data.productCount,
                customerCount: result.data.customerCount,
                orderCount: result.data.orderCount,
                pendingOrders: result.data.pendingOrders
            };
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Lỗi khi tải thống kê:', error);
    }
}

// Cập nhật dashboard
function updateDashboard() {
    document.getElementById('todayRevenue').textContent = formatCurrency(stats.todayRevenue);
    document.getElementById('productCount').textContent = stats.productCount;
    document.getElementById('customerCount').textContent = stats.customerCount;
    document.getElementById('orderCount').textContent = stats.orderCount;
    document.getElementById('pendingOrders').textContent = `${stats.pendingOrders} đơn chờ xử lý`;
    
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const newCustomersCount = customers.filter(c => new Date(c.created_at) > weekAgo).length;
    document.getElementById('newCustomers').textContent = `${newCustomersCount} khách mới`;
}

// Hiển thị danh sách đơn hàng (dashboard)
function renderOrdersTable() {
    ordersTableBody.innerHTML = '';
    
    const recentOrders = [...orders].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 10);
    
    recentOrders.forEach(order => {
        const orderTime = new Date(order.created_at);
        const now = new Date();
        const isNew = (now - orderTime) < 5 * 60 * 1000;
        
        const row = document.createElement('tr');
        if (isNew) {
            row.style.backgroundColor = '#fff3cd';
            row.style.border = '1px solid #ffeaa7';
        }
        
        row.innerHTML = `
            <td>
                ${order.order_code}
                ${isNew ? '<span style="color: #e74c3c; font-size: 12px; margin-left: 5px;">Mới!</span>' : ''}
            </td>
            <td>${order.full_name}</td>
            <td>${order.phone}</td>
            <td>${formatCurrency(order.total_amount)}</td>
            <td>${formatDateTime(order.created_at)}</td>
            <td><span class="status ${order.order_status}">${getStatusText(order.order_status)}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-info view-order" data-code="${order.order_code}">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-warning update-status" data-id="${order.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                </div>
            </td>
        `;
        ordersTableBody.appendChild(row);
    });
}

// Thiết lập các sự kiện
function setupEventListeners() {
    // Làm mới dữ liệu
    document.getElementById('refreshOrdersBtn').addEventListener('click', () => {
        showNotification('Đang làm mới dữ liệu...', 'info');
        loadData('manual');
    });
    
    // Đóng modal
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            orderDetailModal.style.display = 'none';
        });
    });
    
    window.addEventListener('click', function(e) {
        if (e.target === orderDetailModal) {
            orderDetailModal.style.display = 'none';
        }
    });
    
    // Xem chi tiết đơn hàng
    document.addEventListener('click', function(e) {
        if (e.target.closest('.view-order')) {
            const orderCode = e.target.closest('.view-order').dataset.code;
            viewOrderDetail(orderCode);
        }
    });
    
    // Cập nhật trạng thái đơn hàng
    document.addEventListener('click', function(e) {
        if (e.target.closest('.update-status')) {
            const orderId = e.target.closest('.update-status').dataset.id;
            updateOrderStatus(orderId);
        }
    });
}

// Xem chi tiết đơn hàng
async function viewOrderDetail(orderCode) {
    try {
        const response = await fetch(`/api/orders/${orderCode}`);
        const result = await response.json();
        
        if (result.success) {
            const order = result.data;
            const content = document.getElementById('orderDetailContent');
            
            let itemsHtml = '';
            if (order.items && order.items.length > 0) {
                itemsHtml = order.items.map(item => `
                    <tr>
                        <td>${item.product_name}</td>
                        <td>${item.quantity}</td>
                        <td>${formatCurrency(item.product_price)}</td>
                        <td>${formatCurrency(item.subtotal)}</td>
                    </tr>
                `).join('');
            }
            
            content.innerHTML = `
                <div class="order-info">
                    <h4>Thông tin đơn hàng</h4>
                    <p><strong>Mã đơn:</strong> ${order.order_code}</p>
                    <p><strong>Khách hàng:</strong> ${order.full_name}</p>
                    <p><strong>SĐT:</strong> ${order.phone}</p>
                    <p><strong>Email:</strong> ${order.email || 'Chưa có'}</p>
                    <p><strong>Địa chỉ:</strong> ${order.address}</p>
                    <p><strong>Trạng thái:</strong> <span class="status ${order.order_status}">${getStatusText(order.order_status)}</span></p>
                    <p><strong>Thời gian:</strong> ${formatDateTime(order.created_at)}</p>
                    
                    <h4 style="margin-top: 20px;">Chi tiết sản phẩm</h4>
                    <table style="margin-top: 10px;">
                        <thead>
                            <tr>
                                <th>Sản phẩm</th>
                                <th>Số lượng</th>
                                <th>Đơn giá</th>
                                <th>Thành tiền</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${itemsHtml}
                        </tbody>
                    </table>
                    
                    <div style="margin-top: 20px; text-align: right;">
                        <p><strong>Phí vận chuyển:</strong> ${formatCurrency(order.shipping_fee || 0)}</p>
                        <p><strong>Giảm giá:</strong> ${formatCurrency(order.discount || 0)}</p>
                        <p style="font-size: 18px; color: var(--primary-color);"><strong>Tổng cộng:</strong> ${formatCurrency(order.total_amount)}</p>
                    </div>
                </div>
            `;
            
            orderDetailModal.style.display = 'flex';
        } else {
            showNotification('Không tìm thấy đơn hàng', 'error');
        }
    } catch (error) {
        console.error('Lỗi khi xem chi tiết đơn hàng:', error);
        showNotification('Lỗi khi tải chi tiết đơn hàng', 'error');
    }
}

// Cập nhật trạng thái đơn hàng
async function updateOrderStatus(orderId) {
    const order = orders.find(o => o.id == orderId);
    if (!order) {
        showNotification('Không tìm thấy đơn hàng', 'error');
        return;
    }
    
    // Tạo dropdown để chọn trạng thái
    const statusOptions = [
        { value: 'pending', text: 'Chờ xử lý' },
        { value: 'confirmed', text: 'Đã xác nhận' },
        { value: 'preparing', text: 'Đang chuẩn bị' },
        { value: 'shipping', text: 'Đang giao' },
        { value: 'delivered', text: 'Hoàn thành' },
        { value: 'cancelled', text: 'Đã hủy' }
    ];
    
    const optionsHtml = statusOptions.map(option => 
        `<option value="${option.value}" ${option.value === order.order_status ? 'selected' : ''}>
            ${option.text}
        </option>`
    ).join('');
    
    const modal = document.getElementById('orderDetailModal');
    const content = document.getElementById('orderDetailContent');
    
    content.innerHTML = `
        <div class="status-update">
            <h4>Cập nhật trạng thái đơn hàng ${order.order_code}</h4>
            <p><strong>Khách hàng:</strong> ${order.full_name}</p>
            <p><strong>Tổng tiền:</strong> ${formatCurrency(order.total_amount)}</p>
            
            <div style="margin: 20px 0;">
                <label for="statusSelect"><strong>Trạng thái mới:</strong></label>
                <select id="statusSelect" style="width: 100%; padding: 8px; margin-top: 5px; border: 1px solid #ddd; border-radius: 4px;">
                    ${optionsHtml}
                </select>
            </div>
            
            <div style="text-align: right; margin-top: 20px;">
                <button class="btn btn-secondary" onclick="document.getElementById('orderDetailModal').style.display='none'">
                    Hủy
                </button>
                <button class="btn btn-primary" onclick="confirmStatusUpdate(${orderId})" style="margin-left: 10px;">
                    Cập nhật
                </button>
            </div>
        </div>
    `;
    
    modal.style.display = 'flex';
}

// Xác nhận cập nhật trạng thái
async function confirmStatusUpdate(orderId) {
    const statusSelect = document.getElementById('statusSelect');
    const newStatus = statusSelect.value;
    const order = orders.find(o => o.id == orderId);
    
    if (newStatus === order.order_status) {
        showNotification('Trạng thái không thay đổi', 'info');
        document.getElementById('orderDetailModal').style.display = 'none';
        return;
    }
    
    try {
        showNotification('Đang cập nhật trạng thái...', 'info');
        
        const response = await fetch(`/api/admin/orders/${orderId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: newStatus })
        });
        
        const result = await response.json();
        
        if (result.success) {
            order.order_status = newStatus;
            renderOrdersTable();
            renderAllOrdersTable();
            await loadStats();
            updateDashboard();
            
            document.getElementById('orderDetailModal').style.display = 'none';
            showNotification(`Đã cập nhật trạng thái đơn hàng ${order.order_code} thành "${getStatusText(newStatus)}"`, 'success');
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Lỗi khi cập nhật trạng thái:', error);
        showNotification('Lỗi khi cập nhật trạng thái: ' + error.message, 'error');
    }
}

// Cập nhật trạng thái kết nối
function updateConnectionStatus(status) {
    const statusElement = document.getElementById('connectionStatus');
    const statusText = statusElement?.nextElementSibling;
    
    if (!statusElement) return;
    
    switch(status) {
        case 'online':
            statusElement.style.background = '#28a745';
            statusText.textContent = 'Online';
            break;
        case 'offline':
            statusElement.style.background = '#dc3545';
            statusText.textContent = 'Offline';
            break;
        case 'connecting':
            statusElement.style.background = '#ffc107';
            statusText.textContent = 'Kết nối...';
            break;
    }
}

// Hiển thị thông báo
function showNotification(message, type) {
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Định dạng tiền tệ
function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN').format(amount) + ' ₫';
}

// Định dạng ngày giờ
function formatDateTime(dateString) {
    return new Date(dateString).toLocaleString('vi-VN');
}

// Lấy text trạng thái
function getStatusText(status) {
    const statusMap = {
        'pending': 'Chờ xử lý',
        'confirmed': 'Đã xác nhận',
        'preparing': 'Đang chuẩn bị',
        'shipping': 'Đang giao',
        'delivered': 'Hoàn thành',
        'cancelled': 'Đã hủy'
    };
    return statusMap[status] || status;
}



// Nói thông báo bằng giọng
function speakNotification(text) {
    try {
        if ('speechSynthesis' in window) {
            console.log('Bắt đầu nói:', text);
            
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'vi-VN';
            utterance.rate = 0.8;
            utterance.pitch = 1.0;
            utterance.volume = 1.0;
            
            utterance.onstart = () => console.log('Bắt đầu nói');
            utterance.onend = () => console.log('Kết thúc nói');
            utterance.onerror = (e) => {
                console.log('Lỗi nói:', e);
                // Nếu lỗi, thử lại với tiếng Anh
                if (e.error === 'not-allowed') {
                    console.log('Thử lại với tiếng Anh');
                    const englishUtterance = new SpeechSynthesisUtterance('You have new order');
                    englishUtterance.lang = 'en-US';
                    speechSynthesis.speak(englishUtterance);
                }
            };
            
            speechSynthesis.speak(utterance);
        } else {
            console.log('Trình duyệt không hỗ trợ speechSynthesis');
        }
    } catch (error) {
        console.log('Lỗi khi nói thông báo:', error);
    }
}