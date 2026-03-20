// Modal thanh toán
class CheckoutModal {
    constructor() {
        this.modal = null;
        this.selectedPaymentMethod = '';
        this.selectedBank = null;
        this.cart = [];
        this.banks = [
            { code: 'VCB', name: 'Vietcombank', shortName: 'VCB' },
            { code: 'BIDV', name: 'BIDV', shortName: 'BIDV' },
            { code: 'AGB', name: 'Agribank', shortName: 'AGB' },
            { code: 'TCB', name: 'Techcombank', shortName: 'TCB' },
            { code: 'MB', name: 'MB Bank', shortName: 'MB' },
            { code: 'VPB', name: 'VPBank', shortName: 'VPB' },
            { code: 'STB', name: 'Sacombank', shortName: 'STB' },
            { code: 'ACB', name: 'ACB', shortName: 'ACB' }
        ];
    }

    createModal() {
        const modal = document.createElement('div');
        modal.id = 'checkout-modal';
        modal.className = 'modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            display: none;
            justify-content: center;
            align-items: flex-start;
            z-index: 1000;
            padding: 0;
            overflow-y: auto;
        `;

        modal.innerHTML = `
            <div class="checkout-modal-content" style="
                background: #f5f5f5;
                width: 100%;
                min-height: 100vh;
                position: relative;
            ">
                <div class="modal-header" style="
                    background: white;
                    padding: 15px 20px;
                    border-bottom: 1px solid #eee;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    position: sticky;
                    top: 0;
                    z-index: 10;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                ">
                    <h2 style="color: var(--primary); margin: 0; font-size: 18px;">
                        <i class="fas fa-arrow-left close-checkout" style="margin-right: 10px; cursor: pointer;"></i>
                        Thanh toán
                    </h2>
                    <span class="close-checkout" style="
                        font-size: 20px;
                        cursor: pointer;
                        color: #999;
                        padding: 5px;
                    ">&times;</span>
                </div>

                <div class="modal-body" style="
                    display: block;
                    padding: 0;
                ">
                    <!-- Địa chỉ giao hàng -->
                    <div class="address-section" style="
                        background: white;
                        margin-bottom: 10px;
                        padding: 15px 20px;
                    ">
                        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 15px;">
                            <div style="display: flex; align-items: center;">
                                <i class="fas fa-map-marker-alt" style="color: var(--primary); margin-right: 10px;"></i>
                                <span style="font-weight: 600; color: var(--dark);">Địa chỉ nhận hàng</span>
                            </div>
                            <button type="button" id="editAddressBtn" style="
                                background: none;
                                border: 1px solid var(--primary);
                                color: var(--primary);
                                padding: 5px 10px;
                                border-radius: 4px;
                                font-size: 12px;
                                cursor: pointer;
                                display: none;
                            ">
                                <i class="fas fa-edit"></i> Sửa
                            </button>
                        </div>
                        
                        <!-- Form nhập thông tin -->
                        <div id="addressForm" style="margin-bottom: 10px;">
                            <input type="text" id="modalFullName" placeholder="Họ và tên" style="
                                width: 100%;
                                padding: 12px 15px;
                                border: 1px solid #ddd;
                                border-radius: 4px;
                                margin-bottom: 10px;
                                font-size: 14px;
                            ">
                            <input type="tel" id="modalPhone" placeholder="Số điện thoại" style="
                                width: 100%;
                                padding: 12px 15px;
                                border: 1px solid #ddd;
                                border-radius: 4px;
                                margin-bottom: 10px;
                                font-size: 14px;
                            ">
                            <textarea id="modalAddress" placeholder="Địa chỉ cụ thể" rows="2" style="
                                width: 100%;
                                padding: 12px 15px;
                                border: 1px solid #ddd;
                                border-radius: 4px;
                                font-size: 14px;
                                resize: vertical;
                                margin-bottom: 10px;
                            "></textarea>
                            <button type="button" id="saveAddressBtn" style="
                                background: var(--primary);
                                color: white;
                                border: none;
                                padding: 8px 15px;
                                border-radius: 4px;
                                font-size: 12px;
                                cursor: pointer;
                                display: none;
                            ">
                                <i class="fas fa-save"></i> Lưu thông tin
                            </button>
                        </div>
                        
                        <!-- Hiển thị thông tin đã lưu -->
                        <div id="savedAddressInfo" style="display: none; padding: 15px; background: #f8f9fa; border-radius: 6px; border-left: 4px solid var(--primary);">
                            <div style="margin-bottom: 8px;">
                                <strong>Họ tên:</strong> <span id="displayFullName"></span>
                            </div>
                            <div style="margin-bottom: 8px;">
                                <strong>SĐT:</strong> <span id="displayPhone"></span>
                            </div>
                            <div>
                                <strong>Địa chỉ:</strong> <span id="displayAddress"></span>
                            </div>
                        </div>
                    </div>

                    <!-- Sản phẩm -->
                    <div class="products-section" style="
                        background: white;
                        margin-bottom: 10px;
                        padding: 15px 20px;
                    ">
                        <div style="display: flex; align-items: center; margin-bottom: 15px;">
                            <i class="fas fa-shopping-bag" style="color: var(--primary); margin-right: 10px;"></i>
                            <span style="font-weight: 600; color: var(--dark);">Sản phẩm đã chọn</span>
                        </div>
                        <div id="modalOrderItems"></div>
                    </div>

                    <!-- Form thanh toán -->
                    <div class="checkout-form" style="background: white; padding: 15px 20px; margin-bottom: 10px;">
                        <form id="checkoutModalForm" novalidate>
                            <div style="display: flex; align-items: center; margin-bottom: 15px;">
                                <i class="fas fa-credit-card" style="color: var(--primary); margin-right: 10px;"></i>
                                <span style="font-weight: 600; color: var(--dark);">Phương thức thanh toán</span>
                            </div>
                            
                            <input type="email" id="modalEmail" placeholder="Email (tùy chọn)" style="
                                width: 100%;
                                padding: 12px 15px;
                                border: 1px solid #ddd;
                                border-radius: 4px;
                                margin-bottom: 15px;
                                font-size: 14px;
                            ">
                            <div class="payment-methods" style="margin-bottom: 20px;">
                                <div class="payment-method" data-method="cash" style="
                                    border: 1px solid #ddd;
                                    border-radius: 4px;
                                    padding: 15px;
                                    margin-bottom: 10px;
                                    cursor: pointer;
                                    transition: all 0.3s;
                                    display: flex;
                                    align-items: center;
                                ">
                                    <i class="fas fa-money-bill-wave" style="color: var(--primary); margin-right: 15px; font-size: 20px;"></i>
                                    <div>
                                        <div style="font-weight: 600; margin-bottom: 2px;">Thanh toán khi nhận hàng</div>
                                        <small style="color: #666;">Tiền mặt/Thẻ</small>
                                    </div>
                                </div>
                                <div class="payment-method" data-method="banking" style="
                                    border: 1px solid #ddd;
                                    border-radius: 4px;
                                    padding: 15px;
                                    margin-bottom: 10px;
                                    cursor: pointer;
                                    transition: all 0.3s;
                                    display: flex;
                                    align-items: center;
                                ">
                                    <i class="fas fa-university" style="color: var(--primary); margin-right: 15px; font-size: 20px;"></i>
                                    <div>
                                        <div style="font-weight: 600; margin-bottom: 2px;">Chuyển khoản ngân hàng</div>
                                        <small style="color: #666;">Chuyển khoản trực tiếp</small>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- Cash Info -->
                            <div class="cash-info" id="modalCashInfo" style="
                                display: none;
                                background: #e8f5e8;
                                padding: 20px;
                                border-radius: 8px;
                                margin-bottom: 20px;
                                border-left: 4px solid #28a745;
                            ">
                                <h4 style="color: #28a745; margin-bottom: 15px;">
                                    <i class="fas fa-money-bill-wave"></i> Thanh toán tiền mặt
                                </h4>
                                <div style="background: #fff; padding: 15px; border-radius: 6px; border: 1px solid #d4edda;">
                                    <div style="display: flex; align-items: center; margin-bottom: 10px;">
                                        <i class="fas fa-truck" style="color: #28a745; margin-right: 10px;"></i>
                                        <span style="font-weight: 500;">Thanh toán khi nhận hàng (COD)</span>
                                    </div>
                                    <div style="font-size: 14px; color: #666; line-height: 1.6;">
                                        <p style="margin-bottom: 8px; font-weight: 500;">Ưu điểm:</p>
                                        <p style="margin-bottom: 12px; padding-left: 10px;">An tâm tuyệt đối, bạn chỉ thanh toán sau khi nhận được sản phẩm như mong đợi.</p>
                                        <p style="margin-bottom: 8px; font-weight: 500;">Quy trình:</p>
                                        <p style="margin-bottom: 6px; padding-left: 10px;">• Đặt hàng thành công mà không cần trả trước.</p>
                                        <p style="margin-bottom: 6px; padding-left: 10px;">• Nhân viên của chúng tôi sẽ giao hàng tận nơi.</p>
                                        <p style="margin-bottom: 6px; padding-left: 10px;">• Bạn vui lòng chuẩn bị số tiền mặt <strong id="cashAmount" style="color: var(--primary);">0 ₫</strong> để thanh toán khi nhận hàng.</p>
                                        <p style="margin-bottom: 0; padding-left: 10px;">• Phí giao hàng: Đã bao gồm (hoặc ghi rõ nếu có phí riêng).</p>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- Banking Info -->
                            <div class="banking-info" id="modalBankingInfo" style="
                                display: none;
                                background: #f8f9fa;
                                padding: 20px;
                                border-radius: 8px;
                                margin-bottom: 20px;
                                border-left: 4px solid var(--primary);
                            ">
                                <h4 style="color: var(--primary); margin-bottom: 15px;">
                                    <i class="fas fa-university"></i> Thông tin chuyển khoản
                                </h4>
                                
                                <div class="form-group" style="margin-bottom: 15px;">
                                    <label>Chọn ngân hàng *</label>
                                    <div class="bank-list" id="modalBankList" style="
                                        display: grid;
                                        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
                                        gap: 10px;
                                        margin-top: 10px;
                                    "></div>
                                </div>
                                
                                <div class="customer-bank-info" style="background: #fff; padding: 15px; border-radius: 6px; margin: 15px 0;">
                                    <h5 style="margin-bottom: 10px;">Thông tin tài khoản của bạn</h5>
                                    <div class="form-row" style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px;">
                                        <input type="text" id="modalCustomerAccountHolder" class="form-control" placeholder="Chủ tài khoản *" style="
                                            width: 100%;
                                            padding: 12px 15px;
                                            border: 2px solid #e1e5e9;
                                            border-radius: 10px;
                                            font-size: 14px;
                                            background: linear-gradient(145deg, #ffffff, #f8f9fa);
                                            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                                            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
                                        ">
                                        <input type="text" id="modalCustomerAccountNumber" class="form-control" placeholder="Số tài khoản *" style="
                                            width: 100%;
                                            padding: 12px 15px;
                                            border: 2px solid #e1e5e9;
                                            border-radius: 10px;
                                            font-size: 14px;
                                            background: linear-gradient(145deg, #ffffff, #f8f9fa);
                                            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                                            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
                                        ">
                                    </div>
                                    <input type="text" id="modalCustomerBranch" class="form-control" placeholder="Chi nhánh *" style="
                                        width: 100%;
                                        padding: 12px 15px;
                                        border: 2px solid #e1e5e9;
                                        border-radius: 10px;
                                        font-size: 14px;
                                        background: linear-gradient(145deg, #ffffff, #f8f9fa);
                                        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                                        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
                                        margin-bottom: 10px;
                                    ">
                                </div>
                                
                                <div class="shop-account-info" style="background: var(--light); padding: 15px; border-radius: 6px;">
                                    <h5 style="margin-bottom: 10px;">Chuyển khoản đến tài khoản shop</h5>
                                    <div style="font-size: 14px; line-height: 1.6;">
                                        <div><strong>Chủ TK:</strong> CÔNG TY TNHH MOCHA DELIGHT</div>
                                        <div><strong>Số TK:</strong> 1903 5678 9012 3456</div>
                                        <div><strong>Chi nhánh:</strong> Hồ Chí Minh</div>
                                        <div><strong>Số tiền:</strong> <span id="modalTransferAmount">0 ₫</span></div>
                                        <div><strong>Nội dung:</strong> <span id="modalTransferNote">MochaDelight [SĐT] [Số tiền]</span></div>
                                    </div>
                                </div>
                            </div>
                            
                            <textarea id="modalNotes" placeholder="Lời nhắn cho người bán (tùy chọn)" rows="2" style="
                                width: 100%;
                                padding: 12px 15px;
                                border: 1px solid #ddd;
                                border-radius: 4px;
                                font-size: 14px;
                                resize: vertical;
                                margin-bottom: 15px;
                            "></textarea>
                        </form>
                        </form>
                    </div>
                    
                    <!-- Tóm tắt thanh toán -->
                    <div class="payment-summary" style="
                        background: white;
                        padding: 15px 20px;
                        margin-bottom: 80px;
                    ">
                        <div class="order-totals">
                            <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px;">
                                <span>Tổng tiền hàng:</span>
                                <span id="modalSubtotal">0 ₫</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px;">
                                <span>Phí vận chuyển:</span>
                                <span id="modalShippingFee">0 ₫</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px;">
                                <span>Giảm giá:</span>
                                <span id="modalDiscount">0 ₫</span>
                            </div>
                            <hr style="margin: 10px 0; border: none; border-top: 1px solid #eee;">
                            <div style="display: flex; justify-content: space-between; font-size: 16px; font-weight: 600; color: var(--primary);">
                                <span>Tổng thanh toán:</span>
                                <span id="modalTotalAmount">0 ₫</span>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Nút đặt hàng cố định -->
                    <div class="checkout-footer" style="
                        position: fixed;
                        bottom: 0;
                        left: 0;
                        right: 0;
                        background: white;
                        padding: 15px 20px;
                        border-top: 1px solid #eee;
                        box-shadow: 0 -2px 10px rgba(0,0,0,0.1);
                        z-index: 10;
                    ">
                        <button type="submit" form="checkoutModalForm" style="
                            width: 100%;
                            padding: 15px;
                            background: var(--primary);
                            color: white;
                            border: none;
                            border-radius: 4px;
                            font-size: 16px;
                            font-weight: 600;
                            cursor: pointer;
                        ">
                            Đặt hàng
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // Thêm CSS cho mobile
        const style = document.createElement('style');
        style.textContent = `
            @media (max-width: 768px) {
                .checkout-modal-content {
                    border-radius: 0 !important;
                }
                .modal-header h2 {
                    font-size: 16px !important;
                }
                .payment-method:hover {
                    background-color: #f8f9fa;
                }
                .payment-method.selected {
                    border-color: var(--primary) !important;
                    background-color: rgba(139, 69, 19, 0.05) !important;
                }
            }
        `;
        document.head.appendChild(style);

        document.body.appendChild(modal);
        this.modal = modal;
        this.setupEvents();
        return modal;
    }

    setupEvents() {
        // Đóng modal
        this.modal.querySelectorAll('.close-checkout').forEach(btn => {
            btn.addEventListener('click', () => this.close());
        });
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) this.close();
        });

        // Phương thức thanh toán
        this.modal.querySelectorAll('.payment-method').forEach(method => {
            method.addEventListener('click', (e) => {
                // Reset tất cả phương thức
                this.modal.querySelectorAll('.payment-method').forEach(m => {
                    m.classList.remove('selected');
                    m.style.borderColor = '#ddd';
                    m.style.backgroundColor = 'white';
                });
                
                // Chọn phương thức hiện tại
                method.classList.add('selected');
                method.style.borderColor = 'var(--primary)';
                method.style.backgroundColor = 'rgba(139, 69, 19, 0.05)';
                
                this.selectedPaymentMethod = method.getAttribute('data-method');
                console.log('Selected payment method:', this.selectedPaymentMethod); // Debug
                
                const bankingInfo = this.modal.querySelector('#modalBankingInfo');
                const cashInfo = this.modal.querySelector('#modalCashInfo');
                
                if (this.selectedPaymentMethod === 'banking') {
                    bankingInfo.style.display = 'block';
                    cashInfo.style.display = 'none';
                    this.populateBankList();
                    // Enable required cho banking inputs
                    this.setBankingInputsRequired(true);
                    console.log('Banking info displayed'); // Debug
                } else if (this.selectedPaymentMethod === 'cash') {
                    bankingInfo.style.display = 'none';
                    cashInfo.style.display = 'block';
                    this.selectedBank = null;
                    // Disable required cho banking inputs
                    this.setBankingInputsRequired(false);
                    this.updateCashAmount();
                    console.log('Cash info displayed'); // Debug
                } else {
                    bankingInfo.style.display = 'none';
                    cashInfo.style.display = 'none';
                    this.selectedBank = null;
                    this.setBankingInputsRequired(false);
                }
            });
        });

        // Form submit
        this.modal.querySelector('#checkoutModalForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.processOrder();
        });

        // Cập nhật nội dung chuyển khoản khi nhập SĐT
        this.modal.querySelector('#modalPhone').addEventListener('input', () => {
            this.updateTransferNote();
        });
        
        // Xử lý sửa thông tin địa chỉ
        this.modal.querySelector('#editAddressBtn').addEventListener('click', () => {
            this.editAddress();
        });
        
        this.modal.querySelector('#saveAddressBtn').addEventListener('click', () => {
            this.saveAddress();
        });
        
        // Thêm hiệu ứng cho các input
        this.setupInputEffects();
    }
    
    setupInputEffects() {
        const inputs = this.modal.querySelectorAll('input, textarea');
        
        inputs.forEach(input => {
            // Focus effect
            input.addEventListener('focus', () => {
                input.style.borderColor = 'var(--primary)';
                input.style.background = '#ffffff';
                input.style.boxShadow = '0 0 0 4px rgba(139, 69, 19, 0.1), 0 4px 20px rgba(139, 69, 19, 0.15)';
                input.style.transform = 'translateY(-2px)';
            });
            
            // Blur effect
            input.addEventListener('blur', () => {
                input.style.borderColor = '#e1e5e9';
                input.style.background = 'linear-gradient(145deg, #ffffff, #f8f9fa)';
                input.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
                input.style.transform = 'translateY(0)';
            });
            
            // Hover effect
            input.addEventListener('mouseenter', () => {
                if (document.activeElement !== input) {
                    input.style.borderColor = 'var(--accent)';
                    input.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.08)';
                }
            });
            
            input.addEventListener('mouseleave', () => {
                if (document.activeElement !== input) {
                    input.style.borderColor = '#e1e5e9';
                    input.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
                }
            });
        });
    }

    populateBankList() {
        const bankList = this.modal.querySelector('#modalBankList');
        bankList.innerHTML = '';
        
        this.banks.forEach(bank => {
            const bankOption = document.createElement('div');
            bankOption.className = 'bank-option';
            bankOption.style.cssText = `
                display: flex;
                align-items: center;
                padding: 8px;
                border: 1px solid #ddd;
                border-radius: 6px;
                cursor: pointer;
                transition: all 0.3s;
                font-size: 12px;
            `;
            bankOption.innerHTML = `
                <div style="
                    width: 25px;
                    height: 25px;
                    margin-right: 8px;
                    background: #e9ecef;
                    border-radius: 4px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                    font-size: 10px;
                    color: var(--primary);
                ">${bank.shortName}</div>
                <div style="font-weight: 500;">${bank.name}</div>
            `;
            
            bankOption.addEventListener('click', () => {
                this.modal.querySelectorAll('.bank-option').forEach(opt => {
                    opt.style.borderColor = '#ddd';
                    opt.style.backgroundColor = 'white';
                });
                bankOption.style.borderColor = 'var(--primary)';
                bankOption.style.backgroundColor = 'rgba(139, 69, 19, 0.05)';
                this.selectedBank = bank;
                console.log('Selected bank:', bank.name); // Debug
            });
            
            bankList.appendChild(bankOption);
        });
    }

    updateTransferNote() {
        const phone = this.modal.querySelector('#modalPhone').value || 'SĐT';
        const totalAmount = this.modal.querySelector('#modalTotalAmount').textContent;
        const transferNote = this.modal.querySelector('#modalTransferNote');
        
        if (totalAmount !== '0 ₫') {
            const note = `MochaDelight ${phone} ${totalAmount.replace(/\s/g, '')}`;
            transferNote.textContent = note;
        }
    }
    
    updateCashAmount() {
        const totalAmount = this.modal.querySelector('#modalTotalAmount').textContent;
        const cashAmount = this.modal.querySelector('#cashAmount');
        
        if (cashAmount && totalAmount !== '0 ₫') {
            cashAmount.textContent = totalAmount;
        }
    }
    
    setBankingInputsRequired(required) {
        const bankingInputs = [
            '#modalCustomerAccountHolder',
            '#modalCustomerAccountNumber', 
            '#modalCustomerBranch'
        ];
        
        bankingInputs.forEach(selector => {
            const input = this.modal.querySelector(selector);
            if (input) {
                if (required) {
                    input.setAttribute('required', '');
                } else {
                    input.removeAttribute('required');
                }
            }
        });
    }
    
    showSuccessModal(orderCode) {
        const successModal = document.createElement('div');
        successModal.className = 'success-modal';
        successModal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.7);
            display: flex;
            justify-content: center;
            align-items: flex-start;
            z-index: 2000;
            animation: fadeIn 0.3s ease;
            overflow-y: auto;
            padding: 20px;
            box-sizing: border-box;
        `;
        
        const totalAmount = this.modal.querySelector('#modalTotalAmount').textContent;
        
        let contentHTML = '';
        
        if (this.selectedPaymentMethod === 'banking') {
            const transferNote = this.modal.querySelector('#modalTransferNote').textContent;
            contentHTML = `
                <div class="success-content" style="
                    background: white;
                    border-radius: 16px;
                    padding: 40px;
                    max-width: 500px;
                    width: 90%;
                    text-align: center;
                    box-shadow: 0 20px 60px rgba(0,0,0,0.3);
                    position: relative;
                    animation: slideUp 0.4s ease;
                ">
                    <div style="
                        width: 80px;
                        height: 80px;
                        background: linear-gradient(135deg, #28a745, #20c997);
                        border-radius: 50%;
                        margin: 0 auto 20px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        animation: checkmark 0.6s ease 0.2s both;
                    ">
                        <i class="fas fa-check" style="color: white; font-size: 32px;"></i>
                    </div>
                    
                    <h2 style="color: #28a745; margin-bottom: 15px; font-size: 24px;">
                        Đặt hàng thành công!
                    </h2>
                    
                    <div style="
                        background: #f8f9fa;
                        padding: 20px;
                        border-radius: 12px;
                        margin: 20px 0;
                        border-left: 4px solid var(--primary);
                    ">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                            <span style="font-weight: 500;">Mã đơn hàng:</span>
                            <span style="font-weight: 600; color: var(--primary);">${orderCode}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                            <span style="font-weight: 500;">Tổng tiền:</span>
                            <span style="font-weight: 600; color: var(--primary);">${totalAmount}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span style="font-weight: 500;">Phương thức:</span>
                            <span style="font-weight: 600; color: #007bff;">Chuyển khoản</span>
                        </div>
                    </div>
                    
                    <div style="
                        background: linear-gradient(135deg, #e3f2fd, #f3e5f5);
                        padding: 20px;
                        border-radius: 12px;
                        margin: 20px 0;
                        border: 1px solid #e1e5e9;
                    ">
                        <h4 style="color: #1976d2; margin-bottom: 15px; display: flex; align-items: center; justify-content: center;">
                            <i class="fas fa-university" style="margin-right: 8px;"></i>
                            Thông tin chuyển khoản
                        </h4>
                        <div style="text-align: left; font-size: 14px; line-height: 1.8;">
                            <div style="margin-bottom: 8px;">
                                <strong>Ngân hàng:</strong> ${this.selectedBank.name}
                            </div>
                            <div style="margin-bottom: 8px;">
                                <strong>Số tài khoản:</strong> 
                                <span style="background: #fff; padding: 4px 8px; border-radius: 4px; font-family: monospace;">1903 5678 9012 3456</span>
                            </div>
                            <div style="margin-bottom: 8px;">
                                <strong>Chủ tài khoản:</strong> CÔNG TY TNHH MOCHA DELIGHT
                            </div>
                            <div style="margin-bottom: 8px;">
                                <strong>Số tiền:</strong> 
                                <span style="background: #fff3cd; padding: 4px 8px; border-radius: 4px; color: #856404; font-weight: 600;">${totalAmount}</span>
                            </div>
                            <div>
                                <strong>Nội dung CK:</strong> 
                                <span style="background: #d1ecf1; padding: 4px 8px; border-radius: 4px; color: #0c5460; font-family: monospace; font-size: 13px;">${transferNote}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div style="
                        background: #fff3cd;
                        border: 1px solid #ffeaa7;
                        border-radius: 8px;
                        padding: 15px;
                        margin: 20px 0;
                        color: #856404;
                    ">
                        <i class="fas fa-info-circle" style="margin-right: 8px;"></i>
                        <strong>Lưu ý:</strong> Sau khi chuyển khoản, vui lòng liên hệ <strong>0123.456.789</strong> để xác nhận đơn hàng.
                    </div>
                    
                    <button onclick="this.parentElement.parentElement.remove(); checkoutModal.clearCartAndClose();" style="
                        background: linear-gradient(135deg, var(--primary), var(--secondary));
                        color: white;
                        border: none;
                        padding: 12px 30px;
                        border-radius: 25px;
                        font-size: 16px;
                        font-weight: 600;
                        cursor: pointer;
                        transition: all 0.3s;
                        box-shadow: 0 4px 15px rgba(139, 69, 19, 0.3);
                    " onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 20px rgba(139, 69, 19, 0.4)';" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 15px rgba(139, 69, 19, 0.3)';">
                        <i class="fas fa-check-circle" style="margin-right: 8px;"></i>
                        Đã hiểu
                    </button>
                </div>
            `;
        } else {
            contentHTML = `
                <div class="success-content" style="
                    background: white;
                    border-radius: 16px;
                    padding: 40px;
                    max-width: 450px;
                    width: 90%;
                    text-align: center;
                    box-shadow: 0 20px 60px rgba(0,0,0,0.3);
                    position: relative;
                    animation: slideUp 0.4s ease;
                ">
                    <div style="
                        width: 80px;
                        height: 80px;
                        background: linear-gradient(135deg, #28a745, #20c997);
                        border-radius: 50%;
                        margin: 0 auto 20px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        animation: checkmark 0.6s ease 0.2s both;
                    ">
                        <i class="fas fa-check" style="color: white; font-size: 32px;"></i>
                    </div>
                    
                    <h2 style="color: #28a745; margin-bottom: 15px; font-size: 24px;">
                        Đặt hàng thành công!
                    </h2>
                    
                    <div style="
                        background: #f8f9fa;
                        padding: 20px;
                        border-radius: 12px;
                        margin: 20px 0;
                        border-left: 4px solid var(--primary);
                    ">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                            <span style="font-weight: 500;">Mã đơn hàng:</span>
                            <span style="font-weight: 600; color: var(--primary);">${orderCode}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                            <span style="font-weight: 500;">Tổng tiền:</span>
                            <span style="font-weight: 600; color: var(--primary);">${totalAmount}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span style="font-weight: 500;">Phương thức:</span>
                            <span style="font-weight: 600; color: #28a745;">Tiền mặt (COD)</span>
                        </div>
                    </div>
                    
                    <div style="
                        background: linear-gradient(135deg, #e8f5e8, #f0f8f0);
                        padding: 20px;
                        border-radius: 12px;
                        margin: 20px 0;
                        border: 1px solid #d4edda;
                    ">
                        <h4 style="color: #28a745; margin-bottom: 15px; display: flex; align-items: center; justify-content: center;">
                            <i class="fas fa-truck" style="margin-right: 8px;"></i>
                            Thông tin giao hàng
                        </h4>
                        <div style="text-align: left; font-size: 14px; line-height: 1.8; color: #155724;">
                            <div style="margin-bottom: 12px;">
                                <strong>Ưu điểm:</strong> An tâm tuyệt đối, bạn chỉ thanh toán sau khi nhận được sản phẩm như mong đợi.
                            </div>
                            <div style="margin-bottom: 8px;">
                                <strong>Quy trình:</strong>
                            </div>
                            <div style="margin-bottom: 8px; padding-left: 15px;">
                                • Đặt hàng thành công mà không cần trả trước.
                            </div>
                            <div style="margin-bottom: 8px; padding-left: 15px;">
                                • Nhân viên của chúng tôi sẽ giao hàng tận nơi.
                            </div>
                            <div style="margin-bottom: 8px; padding-left: 15px;">
                                • Bạn vui lòng chuẩn bị số tiền mặt <strong>${totalAmount}</strong> để thanh toán khi nhận hàng.
                            </div>
                            <div style="padding-left: 15px;">
                                • Phí giao hàng: Đã bao gồm (hoặc ghi rõ nếu có phí riêng).
                            </div>
                        </div>
                    </div>
                    
                    <div style="
                        background: #d1ecf1;
                        border: 1px solid #bee5eb;
                        border-radius: 8px;
                        padding: 15px;
                        margin: 20px 0;
                        color: #0c5460;
                    ">
                        <i class="fas fa-info-circle" style="margin-right: 8px;"></i>
                        Chúng tôi sẽ liên hệ với bạn trong thời gian sớm nhất để xác nhận đơn hàng.
                    </div>
                    
                    <button onclick="this.parentElement.parentElement.remove(); checkoutModal.clearCartAndClose();" style="
                        background: linear-gradient(135deg, #28a745, #20c997);
                        color: white;
                        border: none;
                        padding: 12px 30px;
                        border-radius: 25px;
                        font-size: 16px;
                        font-weight: 600;
                        cursor: pointer;
                        transition: all 0.3s;
                        box-shadow: 0 4px 15px rgba(40, 167, 69, 0.3);
                    " onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 20px rgba(40, 167, 69, 0.4)';" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 15px rgba(40, 167, 69, 0.3)';">
                        <i class="fas fa-check-circle" style="margin-right: 8px;"></i>
                        Đã hiểu
                    </button>
                </div>
            `;
        }
        
        successModal.innerHTML = contentHTML;
        
        // Thêm CSS animations
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideUp {
                from {
                    opacity: 0;
                    transform: translateY(30px) scale(0.9);
                }
                to {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                }
            }
            
            @keyframes checkmark {
                0% {
                    transform: scale(0);
                }
                50% {
                    transform: scale(1.2);
                }
                100% {
                    transform: scale(1);
                }
            }
            
            .success-modal {
                align-items: flex-start !important;
                overflow-y: auto !important;
            }
            
            .success-modal .success-content {
                margin: auto !important;
                max-height: 90vh !important;
                overflow-y: auto !important;
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(successModal);
    }
    
    clearCartAndClose() {
        // Xóa giỏ hàng và đóng modal
        localStorage.removeItem('cart');
        cartManager.cart = [];
        cartManager.updateCart();
        this.close();
    }
    
    loadSavedAddress() {
        const savedAddress = localStorage.getItem('userAddress');
        if (savedAddress) {
            const addressData = JSON.parse(savedAddress);
            
            // Hiển thị thông tin đã lưu
            this.modal.querySelector('#displayFullName').textContent = addressData.fullName;
            this.modal.querySelector('#displayPhone').textContent = addressData.phone;
            this.modal.querySelector('#displayAddress').textContent = addressData.address;
            
            // Ẩn form, hiện thông tin đã lưu
            this.modal.querySelector('#addressForm').style.display = 'none';
            this.modal.querySelector('#savedAddressInfo').style.display = 'block';
            this.modal.querySelector('#editAddressBtn').style.display = 'inline-block';
            
            // Điền vào form ẩn để sử dụng khi submit
            this.modal.querySelector('#modalFullName').value = addressData.fullName;
            this.modal.querySelector('#modalPhone').value = addressData.phone;
            this.modal.querySelector('#modalAddress').value = addressData.address;
        } else {
            // Hiện form nhập
            this.modal.querySelector('#addressForm').style.display = 'block';
            this.modal.querySelector('#savedAddressInfo').style.display = 'none';
            this.modal.querySelector('#editAddressBtn').style.display = 'none';
            this.modal.querySelector('#saveAddressBtn').style.display = 'inline-block';
        }
    }
    
    editAddress() {
        // Hiện form sửa
        this.modal.querySelector('#addressForm').style.display = 'block';
        this.modal.querySelector('#savedAddressInfo').style.display = 'none';
        this.modal.querySelector('#editAddressBtn').style.display = 'none';
        this.modal.querySelector('#saveAddressBtn').style.display = 'inline-block';
        
        // Focus vào ô đầu tiên
        this.modal.querySelector('#modalFullName').focus();
    }
    
    saveAddress() {
        const fullName = this.modal.querySelector('#modalFullName').value.trim();
        const phone = this.modal.querySelector('#modalPhone').value.trim();
        const address = this.modal.querySelector('#modalAddress').value.trim();
        
        if (!fullName || !phone || !address) {
            alert('Vui lòng điền đầy đủ thông tin!');
            return;
        }
        
        // Lưu vào localStorage
        const addressData = { fullName, phone, address };
        localStorage.setItem('userAddress', JSON.stringify(addressData));
        
        // Hiển thị thông tin đã lưu
        this.modal.querySelector('#displayFullName').textContent = fullName;
        this.modal.querySelector('#displayPhone').textContent = phone;
        this.modal.querySelector('#displayAddress').textContent = address;
        
        // Ẩn form, hiện thông tin đã lưu
        this.modal.querySelector('#addressForm').style.display = 'none';
        this.modal.querySelector('#savedAddressInfo').style.display = 'block';
        this.modal.querySelector('#editAddressBtn').style.display = 'inline-block';
        this.modal.querySelector('#saveAddressBtn').style.display = 'none';
        
        // Hiển thị thông báo
        this.showNotification('Đã lưu thông tin giao hàng!');
    }
    
    showNotification(message) {
        // Tạo thông báo toast
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--primary);
            color: white;
            padding: 12px 20px;
            border-radius: 6px;
            z-index: 9999;
            font-size: 14px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            animation: slideInRight 0.3s ease;
        `;
        toast.innerHTML = `<i class="fas fa-check-circle" style="margin-right: 8px;"></i>${message}`;
        
        // Thêm CSS animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(toast);
        
        // Tự động xóa sau 3 giây
        setTimeout(() => {
            toast.remove();
            style.remove();
        }, 3000);
    }
    
    showPaymentMethodAlert() {
        // Tạo modal thông báo đẹp
        const alertModal = document.createElement('div');
        alertModal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.6);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
            animation: fadeIn 0.3s ease;
        `;
        
        alertModal.innerHTML = `
            <div style="
                background: white;
                border-radius: 16px;
                padding: 30px;
                max-width: 400px;
                width: 90%;
                text-align: center;
                box-shadow: 0 20px 60px rgba(0,0,0,0.3);
                animation: slideUp 0.4s ease;
            ">
                <div style="
                    width: 70px;
                    height: 70px;
                    background: linear-gradient(135deg, #ff6b6b, #ff8e8e);
                    border-radius: 50%;
                    margin: 0 auto 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    animation: bounce 0.6s ease;
                ">
                    <i class="fas fa-credit-card" style="color: white; font-size: 28px;"></i>
                </div>
                
                <h3 style="
                    color: #333;
                    margin-bottom: 15px;
                    font-size: 20px;
                    font-weight: 600;
                ">Chọn phương thức thanh toán</h3>
                
                <p style="
                    color: #666;
                    margin-bottom: 25px;
                    line-height: 1.5;
                    font-size: 15px;
                ">Bạn cần chọn một phương thức thanh toán để tiếp tục đặt hàng. Vui lòng chọn <strong>Tiền mặt (COD)</strong> hoặc <strong>Chuyển khoản</strong>.</p>
                
                <div style="
                    display: flex;
                    gap: 10px;
                    justify-content: center;
                ">
                    <button onclick="this.parentElement.parentElement.parentElement.remove(); document.querySelector('.payment-method[data-method=\"cash\"]').click();" style="
                        background: linear-gradient(135deg, #28a745, #20c997);
                        color: white;
                        border: none;
                        padding: 12px 20px;
                        border-radius: 8px;
                        font-size: 14px;
                        font-weight: 600;
                        cursor: pointer;
                        transition: all 0.3s;
                        box-shadow: 0 4px 15px rgba(40, 167, 69, 0.3);
                    " onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 20px rgba(40, 167, 69, 0.4)';" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 15px rgba(40, 167, 69, 0.3)';">
                        <i class="fas fa-money-bill-wave" style="margin-right: 6px;"></i>
                        Tiền mặt
                    </button>
                    
                    <button onclick="this.parentElement.parentElement.parentElement.remove(); document.querySelector('.payment-method[data-method=\"banking\"]').click();" style="
                        background: linear-gradient(135deg, #007bff, #0056b3);
                        color: white;
                        border: none;
                        padding: 12px 20px;
                        border-radius: 8px;
                        font-size: 14px;
                        font-weight: 600;
                        cursor: pointer;
                        transition: all 0.3s;
                        box-shadow: 0 4px 15px rgba(0, 123, 255, 0.3);
                    " onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 20px rgba(0, 123, 255, 0.4)';" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 15px rgba(0, 123, 255, 0.3)';">
                        <i class="fas fa-university" style="margin-right: 6px;"></i>
                        Chuyển khoản
                    </button>
                </div>
                
                <button onclick="this.parentElement.parentElement.remove();" style="
                    background: none;
                    border: 1px solid #ddd;
                    color: #666;
                    padding: 8px 16px;
                    border-radius: 6px;
                    font-size: 13px;
                    cursor: pointer;
                    margin-top: 15px;
                    transition: all 0.3s;
                " onmouseover="this.style.borderColor='#999'; this.style.color='#333';" onmouseout="this.style.borderColor='#ddd'; this.style.color='#666';">
                    Đóng
                </button>
            </div>
        `;
        
        // Thêm CSS animations
        const style = document.createElement('style');
        style.textContent = `
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            
            @keyframes slideUp {
                from {
                    opacity: 0;
                    transform: translateY(30px) scale(0.9);
                }
                to {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                }
            }
            
            @keyframes bounce {
                0%, 20%, 50%, 80%, 100% {
                    transform: translateY(0);
                }
                40% {
                    transform: translateY(-10px);
                }
                60% {
                    transform: translateY(-5px);
                }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(alertModal);
        
        // Tự động xóa style sau khi modal bị xóa
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.removedNodes.forEach((node) => {
                    if (node === alertModal) {
                        style.remove();
                        observer.disconnect();
                    }
                });
            });
        });
        observer.observe(document.body, { childList: true });
        
        // Đóng modal khi click bên ngoài
        alertModal.addEventListener('click', (e) => {
            if (e.target === alertModal) {
                alertModal.remove();
            }
        });
    }

    show(cart) {
        this.cart = cart;
        if (!this.modal) {
            this.createModal();
        }
        
        this.loadSavedAddress();
        this.updateOrderSummary();
        this.modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    close() {
        if (this.modal) {
            this.modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }

    updateOrderSummary() {
        const orderItems = this.modal.querySelector('#modalOrderItems');
        const subtotalElement = this.modal.querySelector('#modalSubtotal');
        const shippingFeeElement = this.modal.querySelector('#modalShippingFee');
        const discountElement = this.modal.querySelector('#modalDiscount');
        const totalAmountElement = this.modal.querySelector('#modalTotalAmount');
        const transferAmountElement = this.modal.querySelector('#modalTransferAmount');
        
        if (this.cart.length === 0) {
            orderItems.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">Giỏ hàng trống</p>';
            return;
        }
        
        // Tính tổng tiền
        let subtotal = 0;
        this.cart.forEach(item => {
            subtotal += item.price * item.quantity;
        });
        
        const shippingFee = subtotal > 200000 ? 0 : 30000;
        const discount = subtotal > 150000 ? subtotal * 0.1 : 0;
        const total = subtotal + shippingFee - discount;
        
        // Hiển thị sản phẩm theo style Shopee
        orderItems.innerHTML = '';
        this.cart.forEach((item, index) => {
            const orderItem = document.createElement('div');
            orderItem.style.cssText = `
                display: flex;
                align-items: center;
                padding: 15px 0;
                ${index < this.cart.length - 1 ? 'border-bottom: 1px solid #f0f0f0;' : ''}
            `;
            orderItem.innerHTML = `
                <div style="
                    width: 60px;
                    height: 60px;
                    border-radius: 4px;
                    overflow: hidden;
                    margin-right: 12px;
                    border: 1px solid #f0f0f0;
                ">
                    <img src="${item.image}" alt="${item.name}" style="width: 100%; height: 100%; object-fit: cover;">
                </div>
                <div style="flex: 1;">
                    <div style="font-size: 14px; margin-bottom: 4px; line-height: 1.3;">${item.name}</div>
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="color: var(--primary); font-weight: 600; font-size: 14px;">${Utils.formatPrice(item.price)}</span>
                        <span style="color: #666; font-size: 14px;">x${item.quantity}</span>
                    </div>
                </div>
            `;
            orderItems.appendChild(orderItem);
        });
        
        // Cập nhật tổng tiền
        subtotalElement.textContent = Utils.formatPrice(subtotal);
        shippingFeeElement.textContent = Utils.formatPrice(shippingFee);
        discountElement.textContent = Utils.formatPrice(discount);
        totalAmountElement.textContent = Utils.formatPrice(total);
        if (transferAmountElement) {
            transferAmountElement.textContent = Utils.formatPrice(total);
        }
        
        this.updateTransferNote();
        this.updateCashAmount();
    }

    async processOrder() {
        // Kiểm tra thông tin cơ bản
        const fullName = this.modal.querySelector('#modalFullName').value.trim();
        const phone = this.modal.querySelector('#modalPhone').value.trim();
        const address = this.modal.querySelector('#modalAddress').value.trim();
        const email = this.modal.querySelector('#modalEmail').value.trim();
        const notes = this.modal.querySelector('#modalNotes').value.trim();
        
        if (!fullName || !phone || !address) {
            alert('Vui lòng điền đầy đủ thông tin giao hàng!');
            return;
        }
        
        if (!this.selectedPaymentMethod) {
            this.showPaymentMethodAlert();
            return;
        }
        
        // Kiểm tra thông tin banking nếu cần
        let bankingInfo = null;
        if (this.selectedPaymentMethod === 'banking') {
            const accountHolder = this.modal.querySelector('#modalCustomerAccountHolder').value.trim();
            const accountNumber = this.modal.querySelector('#modalCustomerAccountNumber').value.trim();
            const branch = this.modal.querySelector('#modalCustomerBranch').value.trim();
            
            if (!this.selectedBank || !accountHolder || !accountNumber || !branch) {
                alert('Vui lòng điền đầy đủ thông tin chuyển khoản!');
                return;
            }
            
            const transferNote = this.modal.querySelector('#modalTransferNote').textContent;
            
            bankingInfo = {
                bank_code: this.selectedBank.code,
                bank_name: this.selectedBank.name,
                account_holder: accountHolder,
                account_number: accountNumber,
                branch: branch,
                transfer_note: transferNote
            };
        }
        
        // Chuẩn bị dữ liệu gửi lên server
        const orderData = {
            customer: {
                full_name: fullName,
                phone: phone,
                email: email,
                address: address
            },
            cart: this.cart,
            payment_method: this.selectedPaymentMethod,
            notes: notes,
            banking_info: bankingInfo
        };
        
        try {
            // Hiển thị loading
            const submitBtn = this.modal.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang xử lý...';
            submitBtn.disabled = true;
            
            // Gửi dữ liệu lên server
            const response = await fetch('/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(orderData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                // Hiển thị modal thành công
                this.showSuccessModal(result.data.order_code);
            } else {
                throw new Error(result.message || 'Lỗi không xác định');
            }
            
        } catch (error) {
            console.error('Lỗi khi đặt hàng:', error);
            alert('Lỗi khi đặt hàng: ' + error.message);
            
            // Khôi phục nút
            const submitBtn = this.modal.querySelector('button[type="submit"]');
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }
}

// Khởi tạo checkout modal
const checkoutModal = new CheckoutModal();