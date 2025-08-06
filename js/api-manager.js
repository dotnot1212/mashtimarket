/**
 * API Manager for MySQL Database
 * مدیریت API برای پایگاه داده MySQL
 */

class APIManager {
    constructor(baseURL = 'api/') {
        this.baseURL = baseURL;
        this.sessionId = null;
    }

    /**
     * Set session ID for authentication
     */
    setSessionId(sessionId) {
        this.sessionId = sessionId;
    }

    /**
     * Get the correct base URL for API requests
     */
    getBaseURL() {
        // Get the current path
        const currentPath = window.location.pathname;
        
        // If we're on the root domain, use relative path
        if (currentPath === '/' || currentPath.endsWith('/')) {
            return 'api/';
        }
        
        // Count the number of directory levels
        const pathParts = currentPath.split('/').filter(part => part.length > 0);
        
        // If we're in pages directory, go up one level
        if (pathParts.includes('pages')) {
            return '../api/';
        }
        
        // If we're in admin directory, go up one level
        if (pathParts.includes('admin')) {
            return '../api/';
        }
        
        // Default to relative path
        return 'api/';
    }

    /**
     * Make API request
     */
    async makeRequest(endpoint, options = {}) {
        const url = this.getBaseURL() + endpoint;
        
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        };

        if (this.sessionId) {
            defaultOptions.headers['X-Session-ID'] = this.sessionId;
        }

        const finalOptions = {
            ...defaultOptions,
            ...options,
            headers: {
                ...defaultOptions.headers,
                ...options.headers
            }
        };

        try {
            console.log('Making API request to:', url);
            const response = await fetch(url, finalOptions);
            
            // Check if response is empty
            const responseText = await response.text();
            console.log('Raw response:', responseText);
            
            if (!responseText || responseText.trim() === '') {
                throw new Error('Empty response from server');
            }
            
            let data;
            try {
                data = JSON.parse(responseText);
            } catch (parseError) {
                console.error('JSON Parse Error:', parseError);
                console.error('Response text:', responseText);
                throw new Error(`Invalid JSON response: ${parseError.message}`);
            }

            if (!response.ok) {
                throw new Error(data.error || `HTTP ${response.status}: ${response.statusText}`);
            }

            return data;
        } catch (error) {
            console.error('API Request Error:', error);
            console.error('Current URL:', window.location.href);
            console.error('API Base URL:', this.getBaseURL());
            throw error;
        }
    }

    /**
     * Authentication Methods
     */
    async login(email, password) {
        const response = await this.makeRequest('auth.php', {
            method: 'POST',
            body: JSON.stringify({
                action: 'login',
                email: email,
                password: password
            })
        });

        if (response.success && response.session_id) {
            this.setSessionId(response.session_id);
        }

        return response;
    }

    async register(userData) {
        const response = await this.makeRequest('auth.php', {
            method: 'POST',
            body: JSON.stringify({
                action: 'register',
                ...userData
            })
        });

        if (response.success && response.session_id) {
            this.setSessionId(response.session_id);
        }

        return response;
    }

    async logout() {
        const response = await this.makeRequest('auth.php', {
            method: 'POST',
            body: JSON.stringify({
                action: 'logout'
            })
        });

        this.sessionId = null;
        return response;
    }

    /**
     * Products Methods
     */
    async getProducts(filters = {}) {
        const params = new URLSearchParams(filters);
        return await this.makeRequest(`products.php?${params}`);
    }

    async getProduct(id) {
        return await this.makeRequest(`products.php?id=${id}`);
    }

    async createProduct(productData) {
        return await this.makeRequest('products.php', {
            method: 'POST',
            body: JSON.stringify(productData)
        });
    }

    async updateProduct(id, productData) {
        return await this.makeRequest(`products.php?id=${id}`, {
            method: 'PUT',
            body: JSON.stringify(productData)
        });
    }

    async deleteProduct(id) {
        return await this.makeRequest(`products.php?id=${id}`, {
            method: 'DELETE'
        });
    }

    /**
     * Users Methods
     */
    async getUsers(filters = {}) {
        const params = new URLSearchParams(filters);
        return await this.makeRequest(`users.php?${params}`);
    }

    async createUser(userData) {
        return await this.makeRequest('users.php', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    }

    async updateUser(id, userData) {
        return await this.makeRequest(`users.php?id=${id}`, {
            method: 'PUT',
            body: JSON.stringify(userData)
        });
    }

    async deleteUser(id) {
        return await this.makeRequest(`users.php?id=${id}`, {
            method: 'DELETE'
        });
    }

    /**
     * Orders Methods
     */
    async getOrders(filters = {}) {
        const params = new URLSearchParams(filters);
        return await this.makeRequest(`orders.php?${params}`);
    }

    async createOrder(orderData) {
        return await this.makeRequest('orders.php', {
            method: 'POST',
            body: JSON.stringify(orderData)
        });
    }

    async updateOrder(id, orderData) {
        return await this.makeRequest(`orders.php?id=${id}`, {
            method: 'PUT',
            body: JSON.stringify(orderData)
        });
    }

    async cancelOrder(id) {
        return await this.makeRequest(`orders.php?id=${id}`, {
            method: 'DELETE'
        });
    }

    /**
     * Settings Methods
     */
    async getSettings(key = null) {
        const endpoint = key ? `settings.php?key=${key}` : 'settings.php';
        return await this.makeRequest(endpoint);
    }

    async createSetting(key, value) {
        return await this.makeRequest('settings.php', {
            method: 'POST',
            body: JSON.stringify({ key, value })
        });
    }

    async updateSetting(key, value) {
        return await this.makeRequest(`settings.php?key=${key}`, {
            method: 'PUT',
            body: JSON.stringify({ value })
        });
    }

    async deleteSetting(key) {
        return await this.makeRequest(`settings.php?key=${key}`, {
            method: 'DELETE'
        });
    }

    /**
     * Cart Management APIs
     */
    
    /**
     * Add item to cart
     */
    async addToCart(cartData) {
        return await this.makeRequest('cart.php', {
            method: 'POST',
            body: JSON.stringify(cartData)
        });
    }

    /**
     * Get user's cart
     */
    async getCart(userId) {
        return await this.makeRequest(`cart.php?user_id=${userId}`);
    }

    /**
     * Remove item from cart
     */
    async removeFromCart(cartData) {
        return await this.makeRequest('cart.php', {
            method: 'DELETE',
            body: JSON.stringify(cartData)
        });
    }

    /**
     * Update cart item quantity
     */
    async updateCartQuantity(cartData) {
        return await this.makeRequest('cart.php', {
            method: 'PUT',
            body: JSON.stringify(cartData)
        });
    }

    /**
     * Clear user's cart
     */
    async clearCart(userId) {
        return await this.makeRequest(`cart.php?user_id=${userId}`, {
            method: 'DELETE'
        });
    }

    /**
     * Utility Methods
     */
    formatPrice(price) {
        return new Intl.NumberFormat('fa-IR').format(price) + ' تومان';
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('fa-IR');
    }

    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    validatePhone(phone) {
        const phoneRegex = /^09\d{9}$/;
        return phoneRegex.test(phone);
    }

    /**
     * Error Handler
     */
    handleError(error) {
        console.error('API Error:', error);
        
        // Show user-friendly error message
        const errorMessage = error.message || 'خطا در ارتباط با سرور';
        
        // You can customize this to show errors in your UI
        if (typeof showNotification === 'function') {
            showNotification(errorMessage, 'error');
        } else {
            alert(errorMessage);
        }
    }
}

// Create global API instance
const api = new APIManager();
window.api = api; // Make it globally available

// Test API connection on load
document.addEventListener('DOMContentLoaded', async function() {
    try {
        // Test API connection
        const testResponse = await api.makeRequest('products.php?test=1');
        console.log('✅ API connection successful:', testResponse);
    } catch (error) {
        console.warn('⚠️ API connection failed:', error.message);
        console.log('Current URL:', window.location.href);
        console.log('API Base URL:', api.getBaseURL());
    }
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = APIManager;
} 