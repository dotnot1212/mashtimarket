// Cart Page JavaScript - Updated for MySQL API

// Initialize page when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeCartPage();
    loadRecommendedProducts();
});

// Initialize cart page
function initializeCartPage() {
    loadCartItems();
    updateCartSummary();
    updateCartCount();
}

// Load cart items from localStorage or database
async function loadCartItems() {
    let cart = [];
    
    // Use CartManager if available
    if (window.cartManager) {
        cart = await window.cartManager.getCart();
    } else {
        // Fallback to localStorage
        cart = JSON.parse(localStorage.getItem('cart')) || [];
    }
    
    const cartContainer = document.getElementById('cartItemsContainer');
    const emptyCartState = document.getElementById('emptyCartState');
    
    if (cart.length === 0) {
        // Show empty cart state
        cartContainer.style.display = 'none';
        emptyCartState.style.display = 'block';
        return;
    }
    
    // Show cart items
    cartContainer.style.display = 'block';
    emptyCartState.style.display = 'none';
    
    // Clear existing items
    cartContainer.innerHTML = '';
    
    // Generate cart items
    cart.forEach(item => {
        const cartItem = createCartItem(item);
        cartContainer.appendChild(cartItem);
    });
}

// تابع ساخت مسیر صحیح عکس
function getImagePath(image) {
    // Remove existing 'images/' prefix if it exists to prevent duplication
    if (image && image.startsWith('images/')) {
        image = image.substring('images/'.length);
    }

    // Construct the correct path based on the current page location
    if (window.location.pathname.includes('/pages/')) {
        return '../images/' + image;
    }
    return 'images/' + image;
}

// Create cart item element
function createCartItem(item) {
    const cartItem = document.createElement('div');
    cartItem.className = 'cart-page-item';
    cartItem.dataset.productId = item.id;
    
    cartItem.innerHTML = `
        <div class="cart-item-image">
            <img src="${getImagePath(item.image)}" alt="${item.name}">
        </div>
        <div class="cart-item-info">
            <h4>${item.name}</h4>
            <div class="cart-item-price">${formatPrice(item.price)}</div>
        </div>
        <div class="cart-item-quantity">
            <div class="quantity-controls">
                <button class="btn-quantity" onclick="updateCartItemQuantity('${item.id}', -1)">-</button>
                <span class="quantity-display">${item.quantity}</span>
                <button class="btn-quantity" onclick="updateCartItemQuantity('${item.id}', 1)">+</button>
            </div>
        </div>
        <div class="cart-item-total">
            ${formatPrice(item.price * item.quantity)}
        </div>
        <div class="cart-item-actions">
            <button class="btn-remove-item" onclick="removeFromCart('${item.id}')">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    
    return cartItem;
}

// Update cart item quantity
function updateCartItemQuantity(productId, change) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const item = cart.find(item => item.id === productId);
    
    if (item) {
        const newQuantity = item.quantity + change;
        
        if (newQuantity <= 0) {
            // Remove item if quantity becomes 0
            removeFromCart(productId);
            return;
        }
        
        if (newQuantity > 99) {
            showNotification('حداکثر تعداد مجاز ۹۹ عدد است', 'warning');
            return;
        }
        
        item.quantity = newQuantity;
        localStorage.setItem('cart', JSON.stringify(cart));
        
        // Update UI
        loadCartItems();
        updateCartSummary();
        updateCartCount();
        
        showNotification('تعداد محصول به‌روزرسانی شد', 'success');
    }
}

// Remove item from cart
function removeFromCart(productId) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Update UI
    loadCartItems();
    updateCartSummary();
    updateCartCount();
    
    showNotification('محصول از سبد خرید حذف شد', 'success');
}

// Clear all cart items
function clearCart() {
    if (confirm('آیا مطمئن هستید که می‌خواهید همه محصولات را از سبد خرید حذف کنید؟')) {
        localStorage.removeItem('cart');
        loadCartItems();
        updateCartSummary();
        updateCartCount();
        showNotification('سبد خرید پاک شد', 'success');
    }
}

// Update cart summary
function updateCartSummary() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 0 ? 50000 : 0; // 50,000 تومان هزینه ارسال
    const total = subtotal + shipping;
    
    const summaryContainer = document.getElementById('cartSummary');
    if (summaryContainer) {
        summaryContainer.innerHTML = `
            <div class="summary-item">
                <span>جمع کل:</span>
                <span>${formatPrice(subtotal)}</span>
            </div>
            <div class="summary-item">
                <span>هزینه ارسال:</span>
                <span>${formatPrice(shipping)}</span>
            </div>
            <div class="summary-item total">
                <span>مبلغ قابل پرداخت:</span>
                <span>${formatPrice(total)}</span>
            </div>
        `;
    }
    
    // Update checkout button
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.disabled = cart.length === 0;
        checkoutBtn.textContent = cart.length === 0 ? 'سبد خرید خالی است' : 'ادامه خرید';
    }
}

// Format price with Persian numbers
function formatPrice(price) {
    return new Intl.NumberFormat('fa-IR').format(price) + ' تومان';
}

// Apply coupon code
function applyCoupon() {
    const couponInput = document.getElementById('couponCode');
    const couponCode = couponInput.value.trim();
    
    if (!couponCode) {
        showNotification('لطفاً کد تخفیف را وارد کنید', 'warning');
        return;
    }
    
    // Simple coupon validation (you can extend this)
    const validCoupons = {
        'WELCOME10': 10,
        'SAVE20': 20,
        'SPECIAL15': 15
    };
    
    if (validCoupons[couponCode]) {
        const discount = validCoupons[couponCode];
        showNotification(`کد تخفیف ${discount}% اعمال شد`, 'success');
        
        // Update summary with discount
        updateCartSummaryWithDiscount(discount);
        
        // Disable coupon input
        couponInput.disabled = true;
        document.getElementById('applyCouponBtn').disabled = true;
    } else {
        showNotification('کد تخفیف نامعتبر است', 'error');
    }
}

// Update cart summary with discount
function updateCartSummaryWithDiscount(discountPercent) {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discount = (subtotal * discountPercent) / 100;
    const shipping = subtotal > 0 ? 50000 : 0;
    const total = subtotal - discount + shipping;
    
    const summaryContainer = document.getElementById('cartSummary');
    if (summaryContainer) {
        summaryContainer.innerHTML = `
            <div class="summary-item">
                <span>جمع کل:</span>
                <span>${formatPrice(subtotal)}</span>
            </div>
            <div class="summary-item discount">
                <span>تخفیف (${discountPercent}%):</span>
                <span>-${formatPrice(discount)}</span>
            </div>
            <div class="summary-item">
                <span>هزینه ارسال:</span>
                <span>${formatPrice(shipping)}</span>
            </div>
            <div class="summary-item total">
                <span>مبلغ قابل پرداخت:</span>
                <span>${formatPrice(total)}</span>
            </div>
        `;
    }
}

// Proceed to checkout
async function proceedToCheckout() {
    let cart = [];
    
    // Use CartManager if available
    if (window.cartManager) {
        cart = await window.cartManager.getCart();
        
        if (cart.length === 0) {
            showNotification('سبد خرید شما خالی است', 'warning');
            return;
        }
        
        // Check if login is required
        if (window.cartManager.checkLoginRequired()) {
            return;
        }
    } else {
        // Fallback to old method
        cart = JSON.parse(localStorage.getItem('cart')) || [];
        
        if (cart.length === 0) {
            showNotification('سبد خرید شما خالی است', 'warning');
            return;
        }
        
        // Check if user is logged in
        const userSession = JSON.parse(localStorage.getItem('user_session') || sessionStorage.getItem('user_session') || 'null');
        
        if (!userSession || !userSession.user) {
            showNotification('لطفاً ابتدا وارد حساب کاربری خود شوید', 'warning');
            // Redirect to login page
            setTimeout(() => {
                window.location.href = '/pages/auth.html';
            }, 2000);
            return;
        }
    }
    
    // Navigate to checkout page
    window.location.href = '/pages/checkout.html';
}

// Load recommended products from API
async function loadRecommendedProducts() {
    const recommendedContainer = document.getElementById('recommendedProducts');
    if (!recommendedContainer) return;
    
    try {
        // Get recommended products from API
        const response = await api.getProducts({ 
            limit: 4,
            status: 'active',
            sort: 'created_at',
            order: 'DESC'
        });
        
        if (response.success && response.data.length > 0) {
            recommendedContainer.innerHTML = '';
            response.data.forEach(product => {
                const productCard = createRecommendedProductCard(product);
                recommendedContainer.appendChild(productCard);
            });
        } else {
            recommendedContainer.innerHTML = '<div class="no-products">محصولی برای نمایش وجود ندارد</div>';
        }
    } catch (error) {
        console.error('Error loading recommended products:', error);
        recommendedContainer.innerHTML = '<div class="error">خطا در بارگذاری محصولات</div>';
    }
}

// Create recommended product card
function createRecommendedProductCard(product) {
    const card = document.createElement('div');
    card.className = 'recommended-product-card';
    card.dataset.productId = product.id;
    
    // Parse features from JSON if it's a string
    let features = product.features;
    if (typeof features === 'string') {
        try {
            features = JSON.parse(features);
        } catch (e) {
            features = [];
        }
    }
    
    // Calculate discount percentage
    const discountPercent = product.has_discount ? product.discount_percent : 0;
    const originalPrice = product.original_price || product.price;
    const currentPrice = product.price;
    
    card.innerHTML = `
        <div class="product-image">
            <img src="${getImagePath(product.image)}" alt="${product.name}">
            ${product.is_new ? '<span class="badge new">جدید</span>' : ''}
            ${discountPercent > 0 ? `<span class="badge discount">${discountPercent}% تخفیف</span>` : ''}
        </div>
        <div class="product-info">
            <h4>${product.name}</h4>
            <div class="product-category">${product.category}</div>
            <div class="product-price">
                ${discountPercent > 0 ? `<span class="original-price">${formatPrice(originalPrice)}</span>` : ''}
                <span class="current-price">${formatPrice(currentPrice)}</span>
            </div>
            ${features && features.length > 0 ? `
                <div class="product-features">
                    ${features.slice(0, 2).map(feature => `<span class="feature-tag">${feature}</span>`).join('')}
                </div>
            ` : ''}
        </div>
        <div class="product-actions">
            <button class="btn-add-to-cart" onclick="addToCartFromRecommended(${product.id})">
                <i class="fas fa-shopping-cart"></i>
                افزودن
            </button>
        </div>
    `;
    
    return card;
}

// Add to cart from recommended products
async function addToCartFromRecommended(productId) {
    try {
        // Get product details from API
        const response = await api.getProduct(productId);
        
        if (response.success) {
            const product = response.data;
            
            let cart = JSON.parse(localStorage.getItem('cart')) || [];
            const existingItem = cart.find(item => item.id == productId);
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.image,
                    quantity: 1
                });
            }
            
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartCount();
            updateCartSummary();
            
            showNotification('محصول به سبد خرید اضافه شد', 'success');
        } else {
            showNotification('خطا در افزودن محصول', 'error');
        }
    } catch (error) {
        console.error('Error adding product to cart:', error);
        showNotification('خطا در ارتباط با سرور', 'error');
    }
}

// Get product data by ID (fallback function)
async function getProductDataById(id) {
    try {
        const response = await api.getProduct(id);
        if (response.success) {
            return response.data;
        }
        return null;
    } catch (error) {
        console.error('Error getting product data:', error);
        return null;
    }
}

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 3000);
}

// Update cart count in navbar
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    const cartCountElements = document.querySelectorAll('.cart-count');
    cartCountElements.forEach(element => {
        element.textContent = totalItems;
        element.style.display = totalItems > 0 ? 'block' : 'none';
    });
}

// Add CSS for cart page items
const cartPageStyles = `
<style>
.cart-page-item {
    display: grid;
    grid-template-columns: auto 1fr auto auto auto;
    gap: 20px;
    align-items: center;
    padding: 20px;
    background: var(--bg-primary);
    border-radius: 15px;
    margin-bottom: 15px;
    box-shadow: 0 2px 10px var(--shadow-light);
    transition: all 0.3s ease;
}

.cart-page-item:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 20px var(--shadow-medium);
}

.cart-item-image {
    width: 80px;
    height: 80px;
    border-radius: 10px;
    overflow: hidden;
}

.cart-item-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.cart-item-info h4 {
    color: var(--text-primary);
    margin-bottom: 5px;
    font-size: 1.1rem;
}

.cart-item-price {
    color: var(--text-secondary);
    font-size: 0.9rem;
}

.cart-item-quantity .quantity-controls {
    display: flex;
    align-items: center;
    gap: 10px;
    background: var(--bg-light);
    padding: 8px;
    border-radius: 8px;
    border: 1px solid var(--border-light);
}

.quantity-display {
    min-width: 30px;
    text-align: center;
    font-weight: 500;
    color: var(--text-primary);
}

.cart-item-total {
    font-weight: bold;
    color: var(--text-primary);
    font-size: 1.1rem;
}

.btn-remove-item {
    background: var(--error);
    color: var(--text-white);
    border: none;
    width: 35px;
    height: 35px;
    border-radius: 50%;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
}

.btn-remove-item:hover {
    background: #c82333;
    transform: scale(1.1);
}

@media (max-width: 768px) {
    .cart-page-item {
        grid-template-columns: 1fr;
        gap: 15px;
        text-align: center;
    }
    
    .cart-item-image {
        width: 100px;
        height: 100px;
        margin: 0 auto;
    }
    
    .cart-item-quantity .quantity-controls {
        justify-content: center;
    }
}
</style>
`;

// Add styles to page
document.head.insertAdjacentHTML('beforeend', cartPageStyles); 