// Main JavaScript for Homepage - Updated for MySQL API
    
// Products will be loaded from MySQL database via API
let products = [];

// Cart functionality
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Favorites functionality
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

// Font and Icon Loading Manager
function initializeFontAndIconManager() {
    // Log loading status for debugging
    setTimeout(() => {
        const fontAwesomeLink = document.querySelector('link[href*="font-awesome"]');
        const googleFontsLink = document.querySelector('link[href*="fonts.googleapis.com"]');
        
        if (fontAwesomeLink && fontAwesomeLink.sheet) {
            console.log('✅ Font Awesome loaded successfully');
        } else {
            console.log('⚠️ Font Awesome failed, using fallback icons');
        }
        
        if (googleFontsLink && googleFontsLink.sheet) {
            console.log('✅ Google Fonts loaded successfully');
        } else {
            console.log('⚠️ Google Fonts failed, using fallback fonts');
        }
    }, 1000);
}

// Activate admin icon in navbar
function activateAdminIcon() {
    const adminLink = document.querySelector('#admin-link');
    const mobileAdminLink = document.querySelector('#mobile-admin-link');
    
    if (adminLink) {
        adminLink.classList.add('active');
    }
    
    if (mobileAdminLink) {
        mobileAdminLink.classList.add('active');
    }
}

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    // Initialize font and icon manager
    initializeFontAndIconManager();
    
    initializeNavigation();
    // loadFeaturedProducts is now handled by homepage.js
    updateCartCount();
    updateFavoritesCount();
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

        // Close mobile menu when clicking on a link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
}

// Load featured products is now handled by homepage.js

// Display products in grid
function displayProducts(productsToShow, container) {
    if (!container) return;
    
    if (productsToShow.length === 0) {
        container.innerHTML = '<div class="no-products">هیچ محصولی یافت نشد</div>';
        return;
    }
    
    container.innerHTML = '';
    
    productsToShow.forEach(product => {
        const productCard = createProductCard(product);
        container.appendChild(productCard);
    });
}

// Create product card element
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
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
            <img src="${getImagePath(product.image)}" alt="${product.name}" loading="lazy">
            ${product.is_new ? '<span class="badge new">جدید</span>' : ''}
            ${product.is_special ? '<span class="badge special">ویژه</span>' : ''}
            ${discountPercent > 0 ? `<span class="badge discount">${discountPercent}% تخفیف</span>` : ''}
            <div class="product-actions">
                <button class="btn-add-to-cart" onclick="addToCart(${product.id})">
                    <i class="fas fa-shopping-cart"></i>
                </button>
                <button class="btn-favorite ${isFavorite(product.id) ? 'active' : ''}" onclick="toggleFavorite(${product.id})">
                    <i class="fas fa-heart"></i>
                </button>
                <button class="btn-quick-view" onclick="showProductDetail(${product.id})">
                    <i class="fas fa-eye"></i>
                </button>
            </div>
        </div>
        <div class="product-info">
            <h3 class="product-name">${product.name}</h3>
            <div class="product-category">${product.category}</div>
            <div class="product-price">
                ${discountPercent > 0 ? `<span class="original-price">${formatPrice(originalPrice)}</span>` : ''}
                <span class="current-price">${formatPrice(currentPrice)}</span>
            </div>
            ${features && features.length > 0 ? `
                <div class="product-features">
                    ${features.slice(0, 3).map(feature => `<span class="feature-tag">${feature}</span>`).join('')}
                </div>
            ` : ''}
        </div>
    `;
    
    return card;
}

// Add product to cart
function addToCart(productId) {
    const product = products.find(p => p.id == productId);
    if (!product) {
        showNotification('محصول یافت نشد', 'error');
        return;
    }
    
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
    showNotification('محصول به سبد خرید اضافه شد', 'success');
}

// Toggle favorite status
function toggleFavorite(productId) {
    let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    const index = favorites.indexOf(productId);
    
    if (index > -1) {
        favorites.splice(index, 1);
        showNotification('از علاقه‌مندی‌ها حذف شد', 'info');
    } else {
        favorites.push(productId);
        showNotification('به علاقه‌مندی‌ها اضافه شد', 'success');
    }
    
    localStorage.setItem('favorites', JSON.stringify(favorites));
    updateFavoritesCount();
    updateFavoriteButtonUI(productId);
}

// Check if product is in favorites
function isFavorite(productId) {
    const favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    return favorites.includes(productId);
}

// Update favorite button UI
function updateFavoriteButtonUI(productId) {
    const buttons = document.querySelectorAll(`[data-product-id="${productId}"] .btn-favorite`);
    buttons.forEach(button => {
        if (isFavorite(productId)) {
            button.classList.add('active');
        } else {
            button.classList.remove('active');
        }
    });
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

// Update favorites count in navbar
function updateFavoritesCount() {
    const favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    
    const favoritesCountElements = document.querySelectorAll('.favorites-count');
    favoritesCountElements.forEach(element => {
        element.textContent = favorites.length;
        element.style.display = favorites.length > 0 ? 'block' : 'none';
    });
}

// Format price with Persian numbers
function formatPrice(price) {
    return new Intl.NumberFormat('fa-IR').format(price) + ' تومان';
}

// Show notification
function showNotification(message, type = 'success') {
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

// Filter products by category
async function filterProducts(category) {
    const featuredContainer = document.getElementById('featured-products');
    if (!featuredContainer) return;
    
    // Show loading
    featuredContainer.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    
    try {
        // Use fallback API if main API is not available
        const apiManager = window.api || window.getApiManager?.() || null;
        
        if (!apiManager) {
            throw new Error('API manager not available');
        }
        
        const response = await apiManager.getProducts({ 
            category: category,
            limit: 12,
            status: 'active'
        });
        
        if (response.success) {
            displayProducts(response.data, featuredContainer);
        } else {
            throw new Error(response.error || 'Failed to filter products');
        }
    } catch (error) {
        console.error('Error filtering products:', error);
        featuredContainer.innerHTML = '<div class="error">خطا در فیلتر کردن محصولات</div>';
    }
}

// Search products
async function searchProducts(query) {
    if (!query.trim()) {
        await loadFeaturedProducts();
        return;
    }
    
    const featuredContainer = document.getElementById('featured-products');
    if (!featuredContainer) return;
    
    // Show loading
    featuredContainer.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    
    try {
        // Use fallback API if main API is not available
        const apiManager = window.api || window.getApiManager?.() || null;
        
        if (!apiManager) {
            throw new Error('API manager not available');
        }
        
        const response = await apiManager.getProducts({ 
            search: query,
            limit: 12,
            status: 'active'
        });
        
        if (response.success) {
            displayProducts(response.data, featuredContainer);
        } else {
            throw new Error(response.error || 'Failed to search products');
        }
    } catch (error) {
        console.error('Error searching products:', error);
        featuredContainer.innerHTML = '<div class="error">خطا در جستجوی محصولات</div>';
    }
}

// Show favorites modal
function showFavorites() {
    const favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    
    if (favorites.length === 0) {
        showNotification('هیچ محصولی در علاقه‌مندی‌ها ندارید', 'info');
        return;
    }
    
    // Create modal
    const modal = document.createElement('div');
    modal.className = 'modal favorites-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>علاقه‌مندی‌ها</h3>
                <button class="modal-close" onclick="closeFavoritesModal()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="favorites-grid" id="favoritesGrid">
                    <div class="loading"><div class="spinner"></div></div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-secondary" onclick="clearAllFavorites()">پاک کردن همه</button>
                <button class="btn-primary" onclick="addAllToCart()">افزودن همه به سبد خرید</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Load favorite products
    loadFavoriteProducts();
}

// Load favorite products
async function loadFavoriteProducts() {
    const favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    const favoritesGrid = document.getElementById('favoritesGrid');
    
    if (favorites.length === 0) {
        favoritesGrid.innerHTML = '<div class="no-favorites">هیچ محصولی در علاقه‌مندی‌ها ندارید</div>';
        return;
    }
    
    try {
        // Get all products and filter favorites
        const response = await api.getProducts({ 
            limit: 100,
            status: 'active'
        });
        
        if (response.success) {
            const favoriteProducts = response.data.filter(product => 
                favorites.includes(product.id)
            );
            
            if (favoriteProducts.length === 0) {
                favoritesGrid.innerHTML = '<div class="no-favorites">محصولات علاقه‌مندی یافت نشد</div>';
                return;
            }
            
            favoritesGrid.innerHTML = '';
            favoriteProducts.forEach(product => {
                const productCard = createFavoriteProductCard(product);
                favoritesGrid.appendChild(productCard);
            });
        } else {
            throw new Error(response.error || 'Failed to load favorite products');
        }
    } catch (error) {
        console.error('Error loading favorite products:', error);
        favoritesGrid.innerHTML = '<div class="error">خطا در بارگذاری علاقه‌مندی‌ها</div>';
    }
}

// Create favorite product card
function createFavoriteProductCard(product) {
    const card = document.createElement('div');
    card.className = 'favorite-product-card';
    card.dataset.productId = product.id;
    
    card.innerHTML = `
        <div class="product-image">
            <img src="${getImagePath(product.image)}" alt="${product.name}">
        </div>
        <div class="product-info">
            <h4>${product.name}</h4>
            <div class="product-price">${formatPrice(product.price)}</div>
        </div>
        <div class="product-actions">
            <button class="btn-add-to-cart" onclick="addToCartFromFavorites(${product.id})">
                <i class="fas fa-shopping-cart"></i>
            </button>
            <button class="btn-remove-favorite" onclick="removeFromFavorites(${product.id})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    
    return card;
}

// Add to cart from favorites
function addToCartFromFavorites(productId) {
    addToCart(productId);
}

// Close favorites modal
function closeFavoritesModal() {
    const modal = document.querySelector('.favorites-modal');
    if (modal) {
        modal.remove();
    }
}

// Clear all favorites
function clearAllFavorites() {
    if (confirm('آیا مطمئن هستید که می‌خواهید همه علاقه‌مندی‌ها را پاک کنید؟')) {
        localStorage.removeItem('favorites');
        updateFavoritesCount();
        closeFavoritesModal();
        showNotification('همه علاقه‌مندی‌ها پاک شدند', 'success');
    }
}

// Add all favorites to cart
function addAllToCart() {
    const favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    
    if (favorites.length === 0) {
        showNotification('هیچ محصولی در علاقه‌مندی‌ها ندارید', 'info');
        return;
    }
    
    // Get favorite products and add to cart
    api.getProducts({ limit: 100, status: 'active' })
        .then(response => {
            if (response.success) {
                const favoriteProducts = response.data.filter(product => 
                    favorites.includes(product.id)
                );
                
                let cart = JSON.parse(localStorage.getItem('cart')) || [];
                
                favoriteProducts.forEach(product => {
                    const existingItem = cart.find(item => item.id == product.id);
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
                });
                
                localStorage.setItem('cart', JSON.stringify(cart));
                updateCartCount();
                closeFavoritesModal();
                showNotification(`${favoriteProducts.length} محصول به سبد خرید اضافه شد`, 'success');
            }
        })
        .catch(error => {
            console.error('Error adding favorites to cart:', error);
            showNotification('خطا در افزودن به سبد خرید', 'error');
        });
}

// Remove from favorites
function removeFromFavorites(productId) {
    let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    const index = favorites.indexOf(productId);
    
    if (index > -1) {
        favorites.splice(index, 1);
        localStorage.setItem('favorites', JSON.stringify(favorites));
        updateFavoritesCount();
        
        // Remove from UI
        const card = document.querySelector(`[data-product-id="${productId}"]`);
        if (card) {
            card.remove();
        }
        
        showNotification('از علاقه‌مندی‌ها حذف شد', 'success');
    }
}

// Test navbar functionality
function testNavbar() {
    console.log('Testing navbar functionality...');
    
    // Test hamburger menu
    const hamburger = document.querySelector('.hamburger');
    if (hamburger) {
        hamburger.click();
        setTimeout(() => hamburger.click(), 1000);
    }
    
    // Test search functionality
    const searchInput = document.querySelector('.search-input');
    if (searchInput) {
        searchInput.value = 'روغن';
        searchInput.dispatchEvent(new Event('input'));
    }
}

// Get correct image path
function getImagePath(image) {
    if (window.location.pathname.includes('/pages/')) {
        return '../images/' + image;
    }
    return 'images/' + image;
}

// Show product detail
function showProductDetail(productId) {
    // Navigate to product detail page
    window.location.href = `pages/product-detail.html?id=${productId}`;
} 