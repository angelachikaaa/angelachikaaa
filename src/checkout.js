class CheckoutManager {
    constructor() {
        this.checkoutItems = this.getCheckoutItems();
        this.selectedDelivery = { type: 'same-day', cost: 5 };
        this.selectedPayment = 'bca';
        this.appliedVoucher = null;
        this.discountAmount = 0;
    }

    getCheckoutItems() {
        try {
            const sessionItems = sessionStorage.getItem('checkoutItems');
            if (sessionItems) return JSON.parse(sessionItems);
            
            const cartData = localStorage.getItem('cart');
            return cartData ? JSON.parse(cartData) : [];
        } catch {
            return [];
        }
    }

    init() {
        this.renderCheckoutItems();
        this.updateOrderSummary();
        if (this.checkoutItems.length === 0) {
            alert('No items to checkout. Redirecting to cart...');
            window.location.href = 'cart.html';
        }
    }

    renderCheckoutItems() {
        const container = document.getElementById('checkoutItems');
        if (!container) return;

        container.innerHTML = this.checkoutItems.map(item => `
            <div class="flex items-center space-x-3 pb-3 border-b border-gray-100 last:border-b-0">
                <img src="${item.image}" alt="${item.name}" 
                     class="w-12 h-12 object-cover rounded-lg bg-gray-100">
                <div class="flex-1 min-w-0">
                    <h4 class="font-medium text-gray-800 text-sm truncate">${item.name}</h4>
                </div>
                <div class="text-sm font-semibold text-gray-800">${item.price}</div>
            </div>
        `).join('');
    }

    updateOrderSummary() {
        const subtotal = this.calculateSubtotal();
        const { cost: deliveryCost } = this.selectedDelivery;
        const discount = this.discountAmount;
        const total = subtotal + deliveryCost - discount;

        this.updateElement('itemCount', this.checkoutItems.reduce((sum, item) => sum + item.quantity, 0));
        this.updateElement('subtotalAmount', `$${subtotal.toFixed(2)}`);
        this.updateElement('deliveryFee', `$${deliveryCost.toFixed(2)}`);
        this.updateElement('totalAmount', `$${total.toFixed(2)}`);

        const discountRow = document.getElementById('discountRow');
        if (discount > 0) {
            discountRow.style.display = 'flex';
            this.updateElement('discountAmount', `-$${discount.toFixed(2)}`);
        } else {
            discountRow.style.display = 'none';
        }
    }

    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    }

    calculateSubtotal() {
        return this.checkoutItems.reduce((sum, item) => {
            const price = parseFloat(item.price.replace(/[^\d.-]/g, ''));
            return sum + (price * item.quantity);
        }, 0);
    }

    selectDelivery(type, cost) {
        this.selectedDelivery = { type, cost };
        this.updateOrderSummary();
    }

    selectPayment(method) {
        this.selectedPayment = method;
    }

    applyVoucher(code) {
        const voucher = this.vouchers[code.toUpperCase()];
        const subtotal = this.calculateSubtotal();

        if (!voucher) {
            this.showVoucherMessage('Invalid promo code', 'error');
            return;
        }

        if (subtotal < voucher.minOrder) {
            this.showVoucherMessage(`Minimum order $${voucher.minOrder.toFixed(2)} required`, 'error');
            return;
        }

        this.discountAmount = voucher.type === 'percentage' 
            ? subtotal * voucher.value / 100 
            : voucher.value;

        this.appliedVoucher = code.toUpperCase();
        this.updateOrderSummary();
        this.showVoucherMessage(`Promo code applied! You saved $${this.discountAmount.toFixed(2)}`, 'success');
    }

    showVoucherMessage(message, type) {
        const messageEl = document.getElementById('voucherMessage');
        if (!messageEl) return;

        messageEl.textContent = message;
        messageEl.className = `mt-2 text-sm ${type === 'success' ? 'text-green-600' : 'text-red-600'}`;
        messageEl.classList.remove('hidden');

        if (type === 'error') {
            setTimeout(() => messageEl.classList.add('hidden'), 3000);
        }
    }

    calculateEstimatedDelivery(deliveryType) {
        const now = new Date();
        const days = { 'same-day': 0, 'regular': 2, 'standard': 5 }[deliveryType] || 2;
        now.setDate(now.getDate() + days);
        return now.toISOString();
    }

    getCustomerData() {
        const getValue = (id, fallback) => document.getElementById(id)?.textContent || fallback;
        
        return {
            name: getValue('customerName', 'Chika'),
            address: getValue('customerAddress', '123 Main Street, Apartment 4B\nNew York, NY 10001\nUnited States'),
            phone: getValue('customerPhone', '+1 (555) 123-4567')
        };
    }

    processCheckout() {
        const button = document.querySelector('button[onclick="goToOrderHistory()"]');
        const originalText = button.innerHTML;
        
        this.setButtonLoading(button, true);

        const orderData = this.createOrderData();

        setTimeout(() => {
            this.saveOrderToHistory(orderData);
            this.clearCheckoutData();
            this.showSuccessModal();
            this.setButtonLoading(button, false, originalText);
        }, 2000);
    }

    setButtonLoading(button, isLoading, originalText = '') {
        if (isLoading) {
            button.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Processing...';
            button.disabled = true;
        } else {
            button.innerHTML = originalText;
            button.disabled = false;
        }
    }

    createOrderData() {
        const subtotal = this.calculateSubtotal();
        const deliveryCost = this.selectedDelivery.cost;
        const discount = this.discountAmount;
        const total = subtotal + deliveryCost - discount;

        return {
            items: this.checkoutItems,
            subtotal, 
            delivery: { type: this.selectedDelivery.type, cost: deliveryCost },
            discount, 
            total, 
            payment: { method: this.selectedPayment },
            customer: this.getCustomerData(), 
            voucher: this.appliedVoucher
        };
    }

    clearCheckoutData() {
        localStorage.removeItem('cart');
        sessionStorage.removeItem('checkoutItems');
    }

    showSuccessModal() {
        const modal = document.getElementById('successModal');
        if (modal) {
            modal.classList.remove('hidden');
            modal.classList.add('flex');
        }
    }

    saveOrderToHistory(orderData) {
        try {
            const orderHistory = JSON.parse(localStorage.getItem('orderHistory')) || [];
            const newOrder = {
                id: 'ORD-' + Date.now(),
                orderDate: new Date().toISOString(),
                status: 'processing',
                estimatedDelivery: this.calculateEstimatedDelivery(orderData.delivery.type),
                ...orderData
            };
            
            orderHistory.unshift(newOrder);
            localStorage.setItem('orderHistory', JSON.stringify(orderHistory));
            console.log('Order saved to history:', newOrder.id);
            return newOrder;
        } catch (error) {
            console.error('Error saving order to history:', error);
            return null;
        }
    }
}

// Helper function for updating UI selections
function updateOptionSelection(selector, element, activeClasses, inactiveClasses) {
    // Reset all options
    document.querySelectorAll(selector).forEach(option => {
        option.classList.remove(...activeClasses);
        option.classList.add(...inactiveClasses);
        
        const indicator = option.querySelector('.w-4.h-4.border-2');
        if (indicator) {
            indicator.classList.remove('border-blue-500', 'bg-blue-500');
            indicator.classList.add('border-gray-300');
        }
    });

    // Set selected option
    element.classList.add(...activeClasses);
    element.classList.remove(...inactiveClasses);
    
    const indicator = element.querySelector('.w-4.h-4.border-2');
    if (indicator) {
        indicator.classList.add('border-blue-500', 'bg-blue-500');
        indicator.classList.remove('border-gray-300');
    }
}

// Event handlers
function selectDelivery(element, type, cost) {
    updateOptionSelection('.delivery-option', element, 
        ['selected', 'border-blue-500', 'bg-blue-50'], 
        ['border-gray-200']);
    checkoutManager.selectDelivery(type, cost);
}

function selectPayment(element, method) {
    updateOptionSelection('.payment-method', element, 
        ['selected', 'border-blue-500', 'bg-blue-50'], 
        ['border-gray-200']);
    checkoutManager.selectPayment(method);
}

function applyVoucher() {
    const codeInput = document.getElementById('voucherCode');
    const code = codeInput.value.trim();
    
    if (code) {
        checkoutManager.applyVoucher(code);
        codeInput.value = '';
    }
}

function goToOrderHistory() {
    checkoutManager.processCheckout();
}

function goBack() {
    const referrer = document.referrer;
    
    if (referrer.includes('cart.html')) {
        window.location.href = 'cart.html';
    } else if (referrer.includes('product-detail.html') || referrer.includes('detail.html')) {
        window.history.back();
    } else {
        window.location.href = 'cart.html';
    }
}


// Modal functions
function toggleModal(modalId, show) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    
    if (show) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    } else {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

function continueShopping() {
    toggleModal('successModal', false);
    window.location.href = 'home.html';
}

function viewOrderHistory() {
    toggleModal('successModal', false);
    window.location.href = 'order.html';
}

function closeSuccessModal() {
    toggleModal('successModal', false);
}

// Initialize
const checkoutManager = new CheckoutManager();

document.addEventListener('DOMContentLoaded', () => {
    checkoutManager.init();
    
    const voucherInput = document.getElementById('voucherCode');
    if (voucherInput) {
        voucherInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') applyVoucher();
        });
    }
});