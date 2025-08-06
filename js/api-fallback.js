/**
 * API Fallback Manager - مدیریت API با fallback
 * This file provides fallback functionality when main API manager is not available
 */

// Create global API manager with fallback
(function() {
    'use strict';
    
    // If API manager already exists, don't override it
    if (window.api && typeof window.api === 'object') {
        return;
    }
    
    // Helper function to get correct API path
    function getApiPath(endpoint) {
        const currentPath = window.location.pathname;
        let basePath = './';
        
        if (currentPath.includes('/pages/')) {
            basePath = '../';
        } else if (currentPath.includes('/admin/')) {
            basePath = '../';
        }
        
        return basePath + 'api/' + endpoint;
    }
    
    // Helper function to handle API responses
    async function handleResponse(response) {
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    }
    
    // Fallback API Manager
    const fallbackAPI = {
        // Get products
        async getProducts(params = {}) {
            try {
                const queryParams = new URLSearchParams(params);
                const response = await fetch(getApiPath('products.php') + '?' + queryParams);
                return await handleResponse(response);
            } catch (error) {
                console.error('Error fetching products:', error);
                return {
                    success: false,
                    error: 'خطا در دریافت محصولات',
                    data: []
                };
            }
        },
        
        // Get single product
        async getProduct(id) {
            try {
                const response = await fetch(getApiPath('products.php') + '?id=' + id);
                const result = await handleResponse(response);
                
                if (result.success && result.data && result.data.length > 0) {
                    return {
                        success: true,
                        data: result.data[0]
                    };
                } else {
                    return {
                        success: false,
                        error: 'محصول یافت نشد'
                    };
                }
            } catch (error) {
                console.error('Error fetching product:', error);
                return {
                    success: false,
                    error: 'خطا در دریافت محصول'
                };
            }
        },
        
        // Authentication
        async login(credentials) {
            try {
                const response = await fetch(getApiPath('auth.php'), {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        action: 'login',
                        ...credentials
                    })
                });
                return await handleResponse(response);
            } catch (error) {
                console.error('Error during login:', error);
                return {
                    success: false,
                    error: 'خطا در ورود به سیستم'
                };
            }
        },
        
        // Register
        async register(userData) {
            try {
                const response = await fetch(getApiPath('auth.php'), {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        action: 'register',
                        ...userData
                    })
                });
                return await handleResponse(response);
            } catch (error) {
                console.error('Error during registration:', error);
                return {
                    success: false,
                    error: 'خطا در ثبت نام'
                };
            }
        },
        
        // Logout
        async logout() {
            try {
                const response = await fetch(getApiPath('auth.php'), {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        action: 'logout'
                    })
                });
                return await handleResponse(response);
            } catch (error) {
                console.error('Error during logout:', error);
                return {
                    success: false,
                    error: 'خطا در خروج از سیستم'
                };
            }
        },
        
        // Get orders
        async getOrders(params = {}) {
            try {
                const queryParams = new URLSearchParams(params);
                const response = await fetch(getApiPath('orders.php') + '?' + queryParams);
                return await handleResponse(response);
            } catch (error) {
                console.error('Error fetching orders:', error);
                return {
                    success: false,
                    error: 'خطا در دریافت سفارشات',
                    data: []
                };
            }
        },
        
        // Create order
        async createOrder(orderData) {
            try {
                const response = await fetch(getApiPath('orders.php'), {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(orderData)
                });
                return await handleResponse(response);
            } catch (error) {
                console.error('Error creating order:', error);
                return {
                    success: false,
                    error: 'خطا در ثبت سفارش'
                };
            }
        }
    };
    
    // Make API available globally
    window.api = fallbackAPI;
    
    // Also create getApiManager function for compatibility
    window.getApiManager = function() {
        return window.api;
    };
    
    console.log('✅ Fallback API Manager loaded successfully');
    
})();