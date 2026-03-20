// JavaScript chung cho tất cả trang admin

// Tạo header chung
function createAdminHeader() {
    const currentPage = window.location.pathname.split('/').pop().replace('.html', '');
    
    const headerHTML = `
        <header>
            <div class="container">
                <div class="header-content">
                    <div class="logo">
                        <i class="fas fa-coffee"></i>
                        <h1>Coffee Manager</h1>
                    </div>
                    <nav>
                        <ul>
                            <li><a href="dashboard.html" class="${currentPage === 'dashboard' ? 'active' : ''}">Tổng quan</a></li>
                            <li><a href="products.html" class="${currentPage === 'products' ? 'active' : ''}">Sản phẩm</a></li>
                            <li><a href="orders.html" class="${currentPage === 'orders' ? 'active' : ''}">Đơn hàng</a></li>
                            <li><a href="customers.html" class="${currentPage === 'customers' ? 'active' : ''}">Khách hàng</a></li>
                            <li><a href="reports.html" class="${currentPage === 'reports' ? 'active' : ''}">Báo cáo</a></li>
                            <li><a href="../index.html">Về trang chủ</a></li>
                            <li>
                                <div style="display: flex; align-items: center; gap: 10px; padding: 5px 10px; background: rgba(255,255,255,0.1); border-radius: 4px;">
                                    <div id="connectionStatus" style="width: 8px; height: 8px; border-radius: 50%; background: #28a745;"></div>
                                    <span style="font-size: 12px;">Online</span>
                                </div>
                            </li>
                        </ul>
                    </nav>
                </div>
            </div>
        </header>
    `;
    
    document.getElementById('admin-header').innerHTML = headerHTML;
}

// Hiển thị thông báo
function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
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
        'delivered': 'Đã giao',
        'completed': 'Hoàn thành',
        'cancelled': 'Đã hủy'
    };
    return statusMap[status] || status;
}

// Phát âm thanh thông báo
function playNotificationSound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2);
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
    } catch (error) {
        console.log('Không thể phát âm thanh:', error);
    }
}

// Khởi tạo khi trang load
document.addEventListener('DOMContentLoaded', function() {
    createAdminHeader();
    
    // Xử lý đóng modal
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('close')) {
            const modal = e.target.closest('.modal');
            if (modal) {
                modal.style.display = 'none';
            }
        }
        
        // Đóng modal khi click bên ngoài
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
});