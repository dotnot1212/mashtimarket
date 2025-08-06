// SPA Manager - Central State Management System
class SPAManager {
    constructor() {
        this.state = {
            cart: [],
            notifications: [],
            modals: {
                cart: false
            }
        };
        
        this.subscribers = {
            cart: [],
            notifications: [],
            modals: []
        };
        
        this.init();
    }
    
    init() {
        // Load initial state from localStorage
        this.loadState();
        
        // Set up global event listeners
        this.setupGlobalListeners();
        
        // Make it globally available
        window.spaManager = this;
    }
    
    loadState() {
        // Load cart
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
            this.state.cart = JSON.parse(savedCart);
        }
    }
    
    saveState() {
        localStorage.setItem('cart', JSON.stringify(this.state.cart));
    }
    
    // Subscribe to state changes
    subscribe(event, callback) {
        if (!this.subscribers[event]) {
            this.subscribers[event] = [];
        }
        this.subscribers[event].push(callback);
        
        // Return unsubscribe function
        return () => {
            this.subscribers[event] = this.subscribers[event].filter(cb => cb !== callback);
        };
    }
    
    // Notify all subscribers
    notify(event, data) {
        if (this.subscribers[event]) {
            this.subscribers[event].forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error('Error in subscriber callback:', error);
                }
            });
        }
    }
    
    // Cart Management
    addToCart(productId, quantity = 1) {
        const existingItem = this.state.cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.state.cart.push({
                id: productId,
                quantity: quantity
            });
        }
        
        this.saveState();
        this.notify('cart', this.state.cart);
        this.showNotification('محصول به سبد خرید اضافه شد', 'success');
    }
    
    removeFromCart(productId) {
        const existingIndex = this.state.cart.findIndex(item => item.id === productId);
        
        if (existingIndex !== -1) {
            this.state.cart.splice(existingIndex, 1);
            this.saveState();
            this.notify('cart', this.state.cart);
            this.showNotification('محصول از سبد خرید حذف شد', 'info');
        }
    }
    
    updateCartQuantity(productId, quantity) {
        const item = this.state.cart.find(item => item.id === productId);
        
        if (item) {
            if (quantity <= 0) {
                this.removeFromCart(productId);
            } else {
                item.quantity = quantity;
                this.saveState();
                this.notify('cart', this.state.cart);
            }
        }
    }
    
    getCart() {
        return [...this.state.cart];
    }
    
    getCartCount() {
        return this.state.cart.reduce((total, item) => total + item.quantity, 0);
    }
    
    clearCart() {
        this.state.cart = [];
        this.saveState();
        this.notify('cart', this.state.cart);
        this.showNotification('سبد خرید پاک شد', 'info');
    }
    
    // Modal Management
    openModal(modalName) {
        this.state.modals[modalName] = true;
        this.notify('modals', this.state.modals);
    }
    
    closeModal(modalName) {
        this.state.modals[modalName] = false;
        this.notify('modals', this.state.modals);
    }
    
    toggleModal(modalName) {
        this.state.modals[modalName] = !this.state.modals[modalName];
        this.notify('modals', this.state.modals);
    }
    
    // Notification System
    showNotification(message, type = 'info', duration = 4000) {
        const notification = {
            id: Date.now() + Math.random(),
            message,
            type,
            timestamp: Date.now()
        };
        
        this.state.notifications.push(notification);
        this.notify('notifications', this.state.notifications);
        
        // Auto remove after duration
        setTimeout(() => {
            this.removeNotification(notification.id);
        }, duration);
    }
    
    removeNotification(id) {
        this.state.notifications = this.state.notifications.filter(n => n.id !== id);
        this.notify('notifications', this.state.notifications);
    }
    
    // UI Update Methods
    updateUI() {
        this.updateCartCount();
        this.updateCartButtons();
    }
    
    updateCartCount() {
        const countElements = document.querySelectorAll('.cart-count');
        const totalItems = this.getCartCount();
        countElements.forEach(element => {
            element.textContent = totalItems;
            element.style.display = totalItems > 0 ? 'flex' : 'none';
        });
    }
    
    updateCartButtons() {
        // Update cart buttons if needed
        const cartButtons = document.querySelectorAll('[data-cart-btn]');
        cartButtons.forEach(button => {
            const productId = parseInt(button.getAttribute('data-cart-btn'));
            const cartItem = this.state.cart.find(item => item.id === productId);
            
            if (cartItem) {
                button.classList.add('in-cart');
                button.textContent = `در سبد (${cartItem.quantity})`;
            } else {
                button.classList.remove('in-cart');
                button.textContent = 'افزودن به سبد';
            }
        });
    }
    
    // Setup global event listeners
    setupGlobalListeners() {
        this.subscribe('cart', () => {
            this.updateCartCount();
            this.updateCartButtons();
        });
        
        this.subscribe('notifications', (notifications) => {
            this.updateNotificationsUI(notifications);
        });
        
        // Initial UI update
        this.updateUI();
    }
    
    // Notification UI
    updateNotificationsUI(notifications) {
        // Remove old notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => {
            if (!notifications.find(n => n.id === parseInt(notification.dataset.id))) {
                notification.remove();
            }
        });
        
        // Add new notifications
        notifications.forEach(notification => {
            if (!document.querySelector(`[data-id="${notification.id}"]`)) {
                const element = this.createNotificationElement(notification);
                document.body.appendChild(element);
            }
        });
    }
    
    createNotificationElement(notification) {
        const element = document.createElement('div');
        element.className = `notification notification-${notification.type}`;
        element.dataset.id = notification.id;
        element.style.cssText = `
            position: fixed;
            top: 20px;
            left: 20px;
            background: white;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 3000;
            transform: translateX(-100%);
            transition: transform 0.3s ease;
            max-width: 300px;
            padding: 16px;
            border-right: 4px solid ${this.getNotificationColor(notification.type)};
        `;
        
        element.innerHTML = `
            <div style="display: flex; align-items: center; gap: 12px;">
                <i class="fas fa-${this.getNotificationIcon(notification.type)}" style="color: ${this.getNotificationColor(notification.type)};"></i>
                <span style="flex: 1;">${notification.message}</span>
                <button onclick="this.parentElement.parentElement.remove()" style="
                    background: none;
                    border: none;
                    color: #666;
                    cursor: pointer;
                    font-size: 18px;
                    padding: 0;
                    width: 20px;
                    height: 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                ">×</button>
            </div>
        `;
        
        // Animate in
        setTimeout(() => {
            element.style.transform = 'translateX(0)';
        }, 100);
        
        return element;
    }
    
    getNotificationColor(type) {
        const colors = {
            success: '#22c55e',
            error: '#ef4444',
            info: '#3b82f6',
            warning: '#f59e0b'
        };
        return colors[type] || colors.info;
    }
    
    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            info: 'info-circle',
            warning: 'exclamation-triangle'
        };
        return icons[type] || icons.info;
    }
    
    // Utility Methods
    getImagePath(image) {
        if (!image) return '../images/products/default.jpg';
        if (image.startsWith('http')) return image;
        return `../${image}`;
    }
    
    formatPrice(price) {
        return new Intl.NumberFormat('fa-IR').format(price) + ' تومان';
    }
}

// Initialize SPA Manager
const spaManager = new SPAManager();

// Global functions for backward compatibility
window.addToCart = (productId, quantity = 1) => {
    spaManager.addToCart(productId, quantity);
};

window.removeFromCart = (productId) => {
    spaManager.removeFromCart(productId);
};

window.getCart = () => {
    return spaManager.getCart();
};

window.getCartCount = () => {
    return spaManager.getCartCount();
};

window.clearCart = () => {
    spaManager.clearCart();
};

// Product lookup function
window.getProductById = (productId) => {
    // Try to get from current page data first
    if (window.products && window.products.length > 0) {
        let product = window.products.find(p => p.id === productId);
        if (product) return product;
    }
    
    // If still not found, try to get from localStorage
    try {
        const savedProducts = localStorage.getItem('products');
        if (savedProducts) {
            const products = JSON.parse(savedProducts);
            product = products.find(p => p.id === productId);
            if (product) return product;
        }
    } catch (error) {
        console.warn('Error parsing products from localStorage:', error);
    }
    
    return null;
}; 