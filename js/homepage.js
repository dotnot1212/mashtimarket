// Modern Homepage JavaScript
document.addEventListener('DOMContentLoaded', async function() {
    // Wait a bit for API to be ready
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Load featured products
    await loadFeaturedProducts();
    
    // Add scroll animations
    addScrollAnimations();
});

async function loadFeaturedProducts() {
    const productsContainer = document.getElementById('featured-products');
    
    if (!productsContainer) {
        console.warn('Featured products container not found');
        return;
    }
    
    // Show loading state
    productsContainer.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    
    // Add simple grid class to container
    productsContainer.classList.add('products-grid-simple');
    
    try {
        // Check if API is available
        if (typeof window.api === 'undefined') {
            console.warn('API not available, waiting...');
            // Wait a bit more and try again
            await new Promise(resolve => setTimeout(resolve, 500));
            
            if (typeof window.api === 'undefined') {
                console.warn('API still not available, using fallback data');
                productsContainer.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-exclamation-triangle"></i>
                        <h3>خطا در بارگیری محصولات</h3>
                        <p>متأسفانه مشکلی در بارگیری محصولات پیش آمده است.</p>
                    </div>
                `;
                return;
            }
        }
        
        // Get special products from API
        const response = await apiManager.getProducts({ 
            is_special: true, 
            limit: 8,
            status: 'active'
        });
        
        if (!response.success) {
            throw new Error(response.error || 'Failed to load products');
        }
        
        const products = response.data || [];
        
        // Make products globally available for SPA Manager
        window.products = products;
        
        if (products.length === 0) {
            productsContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-box-open"></i>
                    <h3>محصولی یافت نشد</h3>
                    <p>متأسفانه محصولی در این دسته‌بندی موجود نیست.</p>
                </div>
            `;
            return;
        }
        
        // Display products with simplified design
        productsContainer.innerHTML = products.map(product => `
            <div class="product-card-simple fade-in">
                <div class="product-image-simple">
                    <img src="${product.image || 'images/products/default.jpg'}" alt="${product.name}" onerror="this.src='images/products/default.jpg'">
                    <button class="favorite-btn-simple" onclick="toggleFavorite(${product.id})" data-favorite-btn="${product.id}">
                        <i class="far fa-heart"></i>
                    </button>
                </div>
                <div class="product-info-simple">
                    <h3 class="product-title-simple">${product.name}</h3>
                    <div class="product-price-simple">
                        ${formatPrice(product.price)}
                    </div>
                    <div class="product-actions-simple">
                        <button class="product-btn-simple" onclick="addToCart(${product.id})">
                            <i class="fas fa-cart-plus"></i>
                        </button>
                        <a href="#" class="product-btn-simple" data-product-id="${product.id}">
                            <i class="fas fa-eye"></i>
                        </a>
                    </div>
                </div>
            </div>
        `).join('');
        
        // Initialize favorite buttons after rendering
        products.forEach(product => {
            if (window.updateFavoriteButtonUI) {
                window.updateFavoriteButtonUI(product.id);
            }
        });
        
    } catch (error) {
        console.error('Error loading featured products:', error);
        productsContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>خطا در بارگیری محصولات</h3>
                <p>متأسفانه مشکلی در بارگیری محصولات پیش آمده است.</p>
            </div>
        `;
    }
}

function addScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-fade-in');
            }
        });
    }, observerOptions);
    
    // Observe all elements with fade-in class
    document.querySelectorAll('.fade-in').forEach(el => {
        observer.observe(el);
    });
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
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
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

function addToCart(productId) {
    // Get cart from localStorage
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Check if product already in cart
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        // Find product details
        const product = window.products.find(p => p.id === productId);
        if (product) {
            cart.push({
                id: productId,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: 1
            });
        }
    }
    
    // Save to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Update cart count
    if (window.updateCartCount) {
        window.updateCartCount();
    }
    
    // Show notification
    showNotification('محصول به سبد خرید اضافه شد', 'success');
}

function viewProduct(productId) {
    // Navigate to product detail page
    window.location.href = `pages/product-detail.html?id=${productId}`;
}

function formatPrice(price) {
    return new Intl.NumberFormat('fa-IR').format(price) + ' تومان';
} 