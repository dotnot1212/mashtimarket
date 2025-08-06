// Cart Page JavaScript

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    loadCart();
    setupEventListeners();
    updateCartCount();
});

// Navigation functionality
function initializeNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }
}

// Load cart items
function loadCart() {
    const cart = getCart();
    const cartList = document.getElementById('cartList');
    const emptyCart = document.getElementById('emptyCart');
    
    if (cart.length === 0) {
        cartList.style.display = 'none';
        emptyCart.style.display = 'block';
        updateSummary(0, 0, 0);
        return;
    }
    
    cartList.style.display = 'block';
    emptyCart.style.display = 'none';
    
    cartList.innerHTML = '';
    let subtotal = 0;
    
    cart.forEach(item => {
        const cartItem = createCartItem(item);
        cartList.appendChild(cartItem);
        subtotal += item.price * item.quantity;
    });
    
    updateSummary(subtotal, 0, subtotal);
}

// Create cart item element
function createCartItem(item) {
    const div = document.createElement('div');
    div.className = 'cart-item fade-in';
    div.innerHTML = `
        <div class="cart-item-image" onclick="goToProduct(${item.id})" style="cursor: pointer;">
            <img src="${item.image}" alt="${item.name}">
        </div>
        <div class="cart-item-info" onclick="goToProduct(${item.id})" style="cursor: pointer;">
            <h3>${item.name}</h3>
            <p>${item.category}</p>
        </div>
        <div class="cart-item-price">
            ${formatPrice(item.price * item.quantity)}
            ${item.quantity > 1 ? `<br><small>هر عدد: ${formatPrice(item.price)}</small>` : ''}
        </div>
        <div class="cart-item-actions">
            <div class="quantity-controls">
                <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)" ${item.quantity <= 1 ? 'disabled' : ''}>
                    <i class="fas fa-minus"></i>
                </button>
                <input type="number" class="quantity-input" value="${item.quantity}" 
                       onchange="updateQuantityInput(${item.id}, this.value)" min="1" max="${item.stock}">
                <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)" ${item.quantity >= item.stock ? 'disabled' : ''}>
                    <i class="fas fa-plus"></i>
                </button>
            </div>
            <button class="remove-item" onclick="removeFromCart(${item.id})">
                <i class="fas fa-trash"></i> حذف
            </button>
        </div>
    `;
    return div;
}

// Update quantity
function updateQuantity(productId, change) {
    const cart = getCart();
    const item = cart.find(item => item.id === productId);
    
    if (item) {
        item.quantity = Math.max(1, item.quantity + change);
        saveCart(cart);
        loadCart();
    }
}

// Update quantity input
function updateQuantityInput(productId, value) {
    const quantity = parseInt(value) || 1;
    const cart = getCart();
    const item = cart.find(item => item.id === productId);
    
    if (item) {
        item.quantity = Math.max(1, quantity);
        saveCart(cart);
        loadCart();
    }
}

// Remove from cart
function removeFromCart(productId) {
    const cart = getCart();
    const filteredCart = cart.filter(item => item.id !== productId);
    saveCart(filteredCart);
    loadCart();
}

// Get product description
function getProductDescription(productId) {
    const products = window.dataLoader ? window.dataLoader.getAllProducts() : [];
    const product = products.find(p => p.id === productId);
    return product ? product.description.substring(0, 100) + '...' : 'توضیحات محصول در دسترس نیست';
}

// Update summary
function updateSummary(subtotal, discount, total) {
    document.getElementById('subtotal').textContent = formatPrice(subtotal);
    document.getElementById('total').textContent = formatPrice(total);
    
    const itemCount = getCart().length;
    const totalItems = getCart().reduce((sum, item) => sum + item.quantity, 0);
    document.querySelector('.item-count').textContent = `${itemCount} محصول (${totalItems} عدد)`;
    
    // Update shipping cost based on total
    const shipping = subtotal > 5000000 ? 0 : 200000; // Free shipping over 5M
    document.getElementById('shipping').textContent = formatPrice(shipping);
    
    // Update final total
    const finalTotal = total + shipping - discount;
    document.getElementById('total').textContent = formatPrice(finalTotal);
}

// Setup event listeners
function setupEventListeners() {
    // Checkout button
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', openCheckoutModal);
    }
    
    // Close modal
    const closeModal = document.getElementById('closeModal');
    if (closeModal) {
        closeModal.addEventListener('click', closeCheckoutModal);
    }
    
    // Cancel checkout
    const cancelCheckout = document.getElementById('cancelCheckout');
    if (cancelCheckout) {
        cancelCheckout.addEventListener('click', closeCheckoutModal);
    }
    
    // Checkout form
    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', handleCheckout);
    }
    
    // Apply coupon
    const applyCoupon = document.getElementById('applyCoupon');
    if (applyCoupon) {
        applyCoupon.addEventListener('click', applyCouponCode);
    }
}

// Open checkout modal
function openCheckoutModal() {
    const modal = document.getElementById('checkoutModal');
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close checkout modal
function closeCheckoutModal() {
    const modal = document.getElementById('checkoutModal');
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Handle checkout
function handleCheckout(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const orderData = Object.fromEntries(formData);
    
    // Validate required fields
    if (!orderData.firstName || !orderData.lastName || !orderData.email || !orderData.phone || !orderData.address || !orderData.city) {
        showNotification('لطفاً تمام فیلدهای الزامی را پر کنید', 'error');
        return;
    }
    
    // Validate payment receipt
    const receiptFile = document.getElementById('paymentReceipt').files[0];
    if (!receiptFile) {
        showNotification('لطفاً رسید پرداخت را آپلود کنید', 'error');
        return;
    }
    
    // Validate transfer amount
    const transferAmount = parseInt(orderData.transferAmount);
    const cart = getCart();
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 5000000 ? 0 : 200000;
    const expectedTotal = subtotal + shipping;
    
    if (transferAmount !== expectedTotal) {
        showNotification(`مبلغ واریز شده باید ${formatPrice(expectedTotal)} باشد`, 'error');
        return;
    }
    
    // Show processing message
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> در حال ثبت سفارش...';
    submitBtn.disabled = true;
    
    // Simulate order processing
    setTimeout(() => {
        showNotification('سفارش شما با موفقیت ثبت شد! پس از تایید پرداخت، سفارش شما ارسال خواهد شد.', 'success');
        closeCheckoutModal();
        
        // Clear cart
        saveCart([]);
        loadCart();
        
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 2000);
}

// Apply coupon code
function applyCouponCode() {
    const couponInput = document.getElementById('couponCode');
    const code = couponInput.value.trim();
    
    if (!code) {
        showNotification('لطفاً کد تخفیف را وارد کنید', 'error');
        return;
    }
    
    const applyBtn = document.getElementById('applyCoupon');
    const originalText = applyBtn.textContent;
    applyBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> در حال بررسی...';
    applyBtn.disabled = true;
    
    setTimeout(() => {
        if (code === 'DISCOUNT10') {
            showNotification('کد تخفیف ۱۰٪ اعمال شد!', 'success');
            // Apply 10% discount
            const cart = getCart();
            const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const discount = subtotal * 0.1;
            const shipping = subtotal > 5000000 ? 0 : 200000;
            const total = subtotal + shipping - discount;
            
            document.getElementById('discountItem').style.display = 'flex';
            document.getElementById('discount').textContent = formatPrice(discount);
            document.getElementById('total').textContent = formatPrice(total);
            
            // Add success animation
            couponInput.style.borderColor = '#28a745';
            couponInput.style.boxShadow = '0 0 0 3px rgba(40, 167, 69, 0.1)';
        } else if (code === 'FREESHIP') {
            showNotification('ارسال رایگان اعمال شد!', 'success');
            document.getElementById('shipping').textContent = formatPrice(0);
            const cart = getCart();
            const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            document.getElementById('total').textContent = formatPrice(subtotal);
        } else {
            showNotification('کد تخفیف نامعتبر است!', 'error');
            couponInput.style.borderColor = '#dc3545';
            couponInput.style.boxShadow = '0 0 0 3px rgba(220, 53, 69, 0.1)';
        }
        
        applyBtn.textContent = originalText;
        applyBtn.disabled = false;
    }, 1000);
}

// Utility functions
function getCart() {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function formatPrice(price) {
    if (window.shopFunctions && window.shopFunctions.formatPrice) {
        return window.shopFunctions.formatPrice(price);
    }
    return price.toLocaleString() + ' تومان';
}

function updateCartCount() {
    if (window.shopFunctions && window.shopFunctions.updateCartCount) {
        window.shopFunctions.updateCartCount();
    }
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#667eea'};
        color: white;
        padding: 1rem 2rem;
        border-radius: 8px;
        z-index: 1000;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Go to product detail page
function goToProduct(productId) {
    window.location.href = `product-detail.html?id=${productId}`;
} 