// Cart Manager - مدیریت سبد خرید
class CartManager {
    constructor() {
        this.localStorageKey = 'cart';
        this.userSessionKey = 'user_session';
        this.init();
    }

    init() {
        // Listen for login events
        this.listenForLogin();
        // Check if user is logged in and sync cart
        this.syncCartIfLoggedIn();
    }

    // گوش دادن به رویداد ورود کاربر
    listenForLogin() {
        // Listen for custom login event
        document.addEventListener('userLoggedIn', () => {
            this.syncLocalCartToDatabase();
        });

        // Also check periodically
        setInterval(() => {
            this.syncCartIfLoggedIn();
        }, 5000); // Check every 5 seconds
    }

    // بررسی ورود کاربر و همگام‌سازی سبد خرید
    syncCartIfLoggedIn() {
        const userSession = this.getUserSession();
        if (userSession && userSession.user) {
            this.syncLocalCartToDatabase();
        }
    }

    // دریافت اطلاعات کاربر
    getUserSession() {
        try {
            return JSON.parse(localStorage.getItem(this.userSessionKey) || sessionStorage.getItem(this.userSessionKey) || 'null');
        } catch (error) {
            console.error('Error parsing user session:', error);
            return null;
        }
    }

    // دریافت سبد خرید از localStorage
    getLocalCart() {
        try {
            return JSON.parse(localStorage.getItem(this.localStorageKey) || '[]');
        } catch (error) {
            console.error('Error parsing local cart:', error);
            return [];
        }
    }

    // ذخیره سبد خرید در localStorage
    saveLocalCart(cart) {
        localStorage.setItem(this.localStorageKey, JSON.stringify(cart));
    }

    // افزودن محصول به سبد خرید
    addToCart(product) {
        const userSession = this.getUserSession();
        
        if (userSession && userSession.user) {
            // کاربر وارد شده - ذخیره در دیتابیس
            this.addToDatabaseCart(product);
        } else {
            // کاربر وارد نشده - ذخیره در localStorage
            this.addToLocalCart(product);
        }
    }

    // افزودن به سبد خرید محلی
    addToLocalCart(product) {
        let cart = this.getLocalCart();
        const existingItem = cart.find(item => item.id == product.id);
        
        if (existingItem) {
            existingItem.quantity += (product.quantity || 1);
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: product.quantity || 1
            });
        }
        
        this.saveLocalCart(cart);
        this.updateCartCount();
        this.showNotification('محصول به سبد خرید اضافه شد', 'success');
    }

    // افزودن به سبد خرید دیتابیس
    async addToDatabaseCart(product) {
        try {
            const userSession = this.getUserSession();
            if (!userSession || !userSession.user) {
                throw new Error('کاربر وارد نشده است');
            }

            const response = await api.addToCart({
                user_id: userSession.user.id,
                product_id: product.id,
                quantity: product.quantity || 1
            });

            if (response.success) {
                this.showNotification('محصول به سبد خرید اضافه شد', 'success');
                this.updateCartCount();
            } else {
                throw new Error(response.message || 'خطا در افزودن به سبد خرید');
            }
        } catch (error) {
            console.error('Error adding to database cart:', error);
            // Fallback to local storage
            this.addToLocalCart(product);
        }
    }

    // همگام‌سازی سبد خرید محلی با دیتابیس
    async syncLocalCartToDatabase() {
        const localCart = this.getLocalCart();
        const userSession = this.getUserSession();
        
        if (localCart.length === 0 || !userSession || !userSession.user) {
            return;
        }

        try {
            console.log('Syncing local cart to database...');
            
            // ارسال تمام آیتم‌های محلی به دیتابیس
            for (const item of localCart) {
                await this.addToDatabaseCart({
                    id: item.id,
                    name: item.name,
                    price: item.price,
                    image: item.image,
                    quantity: item.quantity
                });
            }
            
            // پاک کردن سبد خرید محلی پس از انتقال موفق
            this.saveLocalCart([]);
            console.log('Local cart synced to database successfully');
            
        } catch (error) {
            console.error('Error syncing cart to database:', error);
        }
    }

    // دریافت سبد خرید (از دیتابیس یا localStorage)
    async getCart() {
        const userSession = this.getUserSession();
        
        if (userSession && userSession.user) {
            // دریافت از دیتابیس
            return await this.getDatabaseCart();
        } else {
            // دریافت از localStorage
            return this.getLocalCart();
        }
    }

    // دریافت سبد خرید از دیتابیس
    async getDatabaseCart() {
        try {
            const userSession = this.getUserSession();
            const response = await api.getCart(userSession.user.id);
            
            if (response.success) {
                return response.data || [];
            } else {
                throw new Error(response.message || 'خطا در دریافت سبد خرید');
            }
        } catch (error) {
            console.error('Error getting database cart:', error);
            return [];
        }
    }

    // به‌روزرسانی تعداد سبد خرید
    updateCartCount() {
        this.getCart().then(cart => {
            const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 0), 0);
            
            const cartCountElements = document.querySelectorAll('.cart-count');
            cartCountElements.forEach(element => {
                element.textContent = totalItems;
                element.style.display = totalItems > 0 ? 'block' : 'none';
            });
        });
    }

    // حذف از سبد خرید
    async removeFromCart(productId) {
        const userSession = this.getUserSession();
        
        if (userSession && userSession.user) {
            await this.removeFromDatabaseCart(productId);
        } else {
            this.removeFromLocalCart(productId);
        }
    }

    // حذف از سبد خرید محلی
    removeFromLocalCart(productId) {
        let cart = this.getLocalCart();
        cart = cart.filter(item => item.id != productId);
        this.saveLocalCart(cart);
        this.updateCartCount();
        this.showNotification('محصول از سبد خرید حذف شد', 'info');
    }

    // حذف از سبد خرید دیتابیس
    async removeFromDatabaseCart(productId) {
        try {
            const userSession = this.getUserSession();
            const response = await api.removeFromCart({
                user_id: userSession.user.id,
                product_id: productId
            });

            if (response.success) {
                this.showNotification('محصول از سبد خرید حذف شد', 'info');
                this.updateCartCount();
            } else {
                throw new Error(response.message || 'خطا در حذف از سبد خرید');
            }
        } catch (error) {
            console.error('Error removing from database cart:', error);
            this.showNotification('خطا در حذف محصول', 'error');
        }
    }

    // به‌روزرسانی تعداد محصول
    async updateQuantity(productId, newQuantity) {
        const userSession = this.getUserSession();
        
        if (userSession && userSession.user) {
            await this.updateDatabaseQuantity(productId, newQuantity);
        } else {
            this.updateLocalQuantity(productId, newQuantity);
        }
    }

    // به‌روزرسانی تعداد در localStorage
    updateLocalQuantity(productId, newQuantity) {
        let cart = this.getLocalCart();
        const item = cart.find(item => item.id == productId);
        
        if (item) {
            if (newQuantity <= 0) {
                this.removeFromLocalCart(productId);
            } else {
                item.quantity = newQuantity;
                this.saveLocalCart(cart);
                this.updateCartCount();
            }
        }
    }

    // به‌روزرسانی تعداد در دیتابیس
    async updateDatabaseQuantity(productId, newQuantity) {
        try {
            const userSession = this.getUserSession();
            const response = await api.updateCartQuantity({
                user_id: userSession.user.id,
                product_id: productId,
                quantity: newQuantity
            });

            if (response.success) {
                this.updateCartCount();
            } else {
                throw new Error(response.message || 'خطا در به‌روزرسانی تعداد');
            }
        } catch (error) {
            console.error('Error updating database quantity:', error);
            this.showNotification('خطا در به‌روزرسانی تعداد', 'error');
        }
    }

    // پاک کردن سبد خرید
    async clearCart() {
        const userSession = this.getUserSession();
        
        if (userSession && userSession.user) {
            await this.clearDatabaseCart();
        } else {
            this.clearLocalCart();
        }
    }

    // پاک کردن سبد خرید محلی
    clearLocalCart() {
        this.saveLocalCart([]);
        this.updateCartCount();
        this.showNotification('سبد خرید پاک شد', 'info');
    }

    // پاک کردن سبد خرید دیتابیس
    async clearDatabaseCart() {
        try {
            const userSession = this.getUserSession();
            const response = await api.clearCart(userSession.user.id);

            if (response.success) {
                this.showNotification('سبد خرید پاک شد', 'info');
                this.updateCartCount();
            } else {
                throw new Error(response.message || 'خطا در پاک کردن سبد خرید');
            }
        } catch (error) {
            console.error('Error clearing database cart:', error);
            this.showNotification('خطا در پاک کردن سبد خرید', 'error');
        }
    }

    // بررسی نیاز به ورود برای خرید
    checkLoginRequired() {
        const userSession = this.getUserSession();
        
        if (!userSession || !userSession.user) {
            this.showNotification('برای ادامه خرید، لطفاً وارد حساب کاربری خود شوید', 'warning');
            
            // ذخیره مسیر فعلی برای بازگشت پس از ورود
            localStorage.setItem('redirect_after_login', window.location.href);
            
            // انتقال به صفحه ورود
            setTimeout(() => {
                window.location.href = '../pages/auth.html';
            }, 2000);
            
            return true;
        }
        
        return false;
    }

    // نمایش اعلان
    showNotification(message, type = 'info') {
        if (typeof window.showNotification === 'function') {
            window.showNotification(message, type);
        } else {
            console.log(`${type.toUpperCase()}: ${message}`);
        }
    }
}

// ایجاد نمونه سراسری
window.cartManager = new CartManager(); 