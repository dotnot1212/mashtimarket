// Product Detail Page JavaScript - Updated for MySQL API

// Get product ID from URL
const urlParams = new URLSearchParams(window.location.search);
let productId = parseInt(urlParams.get('id'));

// Current product
let currentProduct = null;

// SPA Router for product details
class ProductDetailRouter {
    constructor() {
        this.init();
    }

    init() {
        // Listen for hash changes
        window.addEventListener('hashchange', () => {
            this.handleRouteChange();
        });

        // Listen for popstate (back/forward buttons)
        window.addEventListener('popstate', () => {
            this.handleRouteChange();
        });

        // Initial route handling
        this.handleRouteChange();
    }

    handleRouteChange() {
        const hash = window.location.hash;
        const match = hash.match(/#product\/(\d+)/);
        
        if (match) {
            const newProductId = parseInt(match[1]);
            if (newProductId !== productId) {
                productId = newProductId;
                this.loadProductById(productId);
            }
        } else {
            // If no product hash, try to get from URL params
            const urlParams = new URLSearchParams(window.location.search);
            const urlProductId = parseInt(urlParams.get('id'));
            if (urlProductId && urlProductId !== productId) {
                productId = urlProductId;
                this.loadProductById(productId);
            }
        }
    }

    async loadProductById(id) {
        if (!id) {
            this.showError('محصول یافت نشد');
            return;
        }

        try {
            // Get product from API
            const response = await api.getProduct(id);
            
            if (response.success) {
                currentProduct = response.data;
                // Make currentProduct globally available for SPA Manager
                window.currentProduct = currentProduct;
                
                // Update URL without page refresh
                this.updateURL(id);
                
                // Display product
                this.displayProduct();
                this.loadRelatedProducts();
                
                // Update UI
                this.updateFavoriteButtonState();
                this.updateCartCount();
            } else {
                throw new Error(response.error || 'محصول یافت نشد');
            }
        } catch (error) {
            console.error('Error loading product:', error);
            this.showError('خطا در بارگذاری محصول');
        }
    }

    updateURL(productId) {
        const newURL = `${window.location.pathname}?id=${productId}#product/${productId}`;
        window.history.pushState({ productId }, '', newURL);
    }

    displayProduct() {
        // Update breadcrumb
        const productNameEl = document.getElementById('productName');
        if (productNameEl) {
            productNameEl.textContent = currentProduct.name;
        }
        
        // Update page title
        document.title = `${currentProduct.name} | مشتی مارکت`;
        
        // Update product details
        this.updateProductDetails();
        
        // Load product images
        this.loadProductImages();
        
        // Update favorite button state
        this.updateFavoriteButtonState();
    }

    updateProductDetails() {
        // Parse features from JSON if it's a string
        let features = currentProduct.features;
        if (typeof features === 'string') {
            try {
                features = JSON.parse(features);
            } catch (e) {
                features = [];
            }
        }
        
        // Calculate discount percentage
        const discountPercent = currentProduct.has_discount ? currentProduct.discount_percent : 0;
        const originalPrice = currentProduct.original_price || currentProduct.price;
        const currentPrice = currentProduct.price;
        
        // Update product name
        const productNameEl = document.getElementById('productName');
        if (productNameEl) {
            productNameEl.textContent = currentProduct.name;
        }
        
        // Update product category
        const productCategoryEl = document.getElementById('productCategory');
        if (productCategoryEl) {
            productCategoryEl.textContent = currentProduct.category;
        }
        
        // Update product description
        const productDescriptionEl = document.getElementById('productDescription');
        if (productDescriptionEl) {
            productDescriptionEl.textContent = currentProduct.description || 'توضیحات محصول در دسترس نیست';
        }
        
        // Update product price
        const currentPriceEl = document.getElementById('currentPrice');
        const originalPriceEl = document.getElementById('originalPrice');
        const discountPercentEl = document.getElementById('discountPercent');
        
        if (currentPriceEl) {
            currentPriceEl.textContent = formatPrice(currentPrice);
        }
        
        if (originalPriceEl) {
            if (discountPercent > 0) {
                originalPriceEl.textContent = formatPrice(originalPrice);
                originalPriceEl.style.display = 'block';
            } else {
                originalPriceEl.style.display = 'none';
            }
        }
        
        if (discountPercentEl) {
            if (discountPercent > 0) {
                discountPercentEl.textContent = `${discountPercent}% تخفیف`;
                discountPercentEl.style.display = 'block';
            } else {
                discountPercentEl.style.display = 'none';
            }
        }
        
        // Update product features
        const productFeaturesEl = document.getElementById('productFeatures');
        if (productFeaturesEl && features && features.length > 0) {
            productFeaturesEl.innerHTML = features.map(feature => `
                <li><i class="fas fa-check"></i> ${feature}</li>
            `).join('');
        } else if (productFeaturesEl) {
            productFeaturesEl.innerHTML = '<li>هیچ ویژگی خاصی ثبت نشده است</li>';
        }
        
        // Update product stock
        const productStockEl = document.getElementById('productStock');
        if (productStockEl) {
            if (currentProduct.stock > 0) {
                productStockEl.innerHTML = `
                    <span class="stock-available">
                        <i class="fas fa-check-circle"></i>
                        موجود در انبار (${currentProduct.stock} عدد)
                    </span>
                `;
            } else {
                productStockEl.innerHTML = `
                    <span class="stock-unavailable">
                        <i class="fas fa-times-circle"></i>
                        ناموجود
                    </span>
                `;
            }
        }
        
        // Update badges
        const newBadgeEl = document.getElementById('newBadge');
        const discountBadgeEl = document.getElementById('discountBadge');
        
        if (newBadgeEl) {
            if (currentProduct.is_new) {
                newBadgeEl.style.display = 'block';
            } else {
                newBadgeEl.style.display = 'none';
            }
        }
        
        if (discountBadgeEl) {
            if (discountPercent > 0) {
                discountBadgeEl.textContent = `${discountPercent}% تخفیف`;
                discountBadgeEl.style.display = 'block';
            } else {
                discountBadgeEl.style.display = 'none';
            }
        }
    }

    loadProductImages() {
        // Update main image
        const mainImage = document.getElementById('mainImage');
        if (mainImage && currentProduct.image) {
            mainImage.src = getImagePath(currentProduct.image);
            mainImage.alt = currentProduct.name;
        }
        
        // Update product title
        const productTitle = document.getElementById('productTitle');
        if (productTitle) {
            productTitle.textContent = currentProduct.name;
        }
    }

    changeMainImage(imageSrc, index) {
        const mainImage = document.getElementById('mainImage');
        if (mainImage) {
            mainImage.src = imageSrc;
        }
        
        // Update active thumbnail
        const thumbnails = document.querySelectorAll('.product-thumbnail');
        thumbnails.forEach((thumb, i) => {
            thumb.classList.toggle('active', i === index);
        });
    }

    async loadRelatedProducts() {
        const relatedContainer = document.getElementById('relatedProducts');
        if (!relatedContainer) return;
        
        try {
            // Get related products from API (same category, excluding current product)
            const response = await api.getProducts({ 
                category: currentProduct.category,
                limit: 4,
                status: 'active'
            });
            
            if (response.success) {
                const relatedProducts = response.data.filter(p => p.id !== currentProduct.id);
                
                if (relatedProducts.length > 0) {
                    relatedContainer.innerHTML = relatedProducts.map(product => createRelatedProductCard(product)).join('');
                } else {
                    relatedContainer.innerHTML = '<div class="no-related">محصول مشابهی یافت نشد</div>';
                }
            } else {
                relatedContainer.innerHTML = '<div class="error">خطا در بارگذاری محصولات مشابه</div>';
            }
        } catch (error) {
            console.error('Error loading related products:', error);
            relatedContainer.innerHTML = '<div class="error">خطا در بارگذاری محصولات مشابه</div>';
        }
    }

    updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        
        const cartCountElements = document.querySelectorAll('.cart-count');
        cartCountElements.forEach(element => {
            element.textContent = totalItems;
            element.style.display = totalItems > 0 ? 'block' : 'none';
        });
    }

    showError(message) {
        const container = document.querySelector('.product-detail-container');
        if (container) {
            container.innerHTML = `
                <div class="error-state">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>خطا</h3>
                    <p>${message}</p>
                    <a href="../pages/products.html" class="btn btn-primary">
                        <i class="fas fa-arrow-right"></i>
                        بازگشت به محصولات
                    </a>
                </div>
            `;
        }
    }

    updateFavoriteButtonState() {
        const favorites = JSON.parse(localStorage.getItem('favorites')) || [];
        const isFavorite = favorites.includes(currentProduct.id);
        
        const favoriteBtn = document.getElementById('favoriteBtn');
        if (favoriteBtn) {
            if (isFavorite) {
                favoriteBtn.classList.add('active');
                favoriteBtn.innerHTML = '<i class="fas fa-heart"></i> حذف از علاقه‌مندی‌ها';
            } else {
                favoriteBtn.classList.remove('active');
                favoriteBtn.innerHTML = '<i class="far fa-heart"></i> افزودن به علاقه‌مندی‌ها';
            }
        }
    }
}

// Initialize router
const productRouter = new ProductDetailRouter();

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

// Quantity controls
function increaseQuantity() {
    const quantityInput = document.getElementById('quantity');
    if (quantityInput) {
        const currentValue = parseInt(quantityInput.value) || 1;
        const maxStock = currentProduct ? currentProduct.stock : 99;
        quantityInput.value = Math.min(currentValue + 1, maxStock);
    }
}

function decreaseQuantity() {
    const quantityInput = document.getElementById('quantity');
    if (quantityInput) {
        const currentValue = parseInt(quantityInput.value) || 1;
        quantityInput.value = Math.max(currentValue - 1, 1);
    }
}

// Add to cart
function addToCart() {
    if (!currentProduct) {
        showNotification('محصول یافت نشد', 'error');
        return;
    }
    
    if (currentProduct.stock <= 0) {
        showNotification('این محصول موجود نیست', 'error');
        return;
    }
    
    const quantityInput = document.getElementById('quantity');
    const quantity = quantityInput ? parseInt(quantityInput.value) || 1 : 1;
    
    if (quantity > currentProduct.stock) {
        showNotification(`فقط ${currentProduct.stock} عدد موجود است`, 'warning');
        return;
    }
    
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const existingItem = cart.find(item => item.id == currentProduct.id);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: currentProduct.id,
            name: currentProduct.name,
            price: currentProduct.price,
            image: currentProduct.image,
            quantity: quantity
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    productRouter.updateCartCount();
    showNotification('محصول به سبد خرید اضافه شد', 'success');
}

// Format price with Persian numbers
function formatPrice(price) {
    return new Intl.NumberFormat('fa-IR').format(price) + ' تومان';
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

// Toggle favorite
function toggleFavorite() {
    if (!currentProduct) return;
    
    let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    const index = favorites.indexOf(currentProduct.id);
    
    if (index > -1) {
        favorites.splice(index, 1);
        showNotification('از علاقه‌مندی‌ها حذف شد', 'info');
    } else {
        favorites.push(currentProduct.id);
        showNotification('به علاقه‌مندی‌ها اضافه شد', 'success');
    }
    
    localStorage.setItem('favorites', JSON.stringify(favorites));
    productRouter.updateFavoriteButtonState();
}

// Create related product card
function createRelatedProductCard(product) {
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
    
    return `
        <div class="related-product-card" data-product-id="${product.id}">
            <div class="product-image">
                <img src="${getImagePath(product.image)}" alt="${product.name}">
                ${product.is_new ? '<span class="badge new">جدید</span>' : ''}
                ${discountPercent > 0 ? `<span class="badge discount">${discountPercent}% تخفیف</span>` : ''}
            </div>
            <div class="product-info">
                <h4>${product.name}</h4>
                <div class="product-price">
                    ${discountPercent > 0 ? `<span class="original-price">${formatPrice(originalPrice)}</span>` : ''}
                    <span class="current-price">${formatPrice(currentPrice)}</span>
                </div>
            </div>
            <div class="product-actions">
                <button class="btn-add-to-cart" onclick="addRelatedToCart(${product.id})">
                    <i class="fas fa-shopping-cart"></i>
                </button>
                <button class="btn-view" onclick="navigateToProduct(${product.id})">
                    <i class="fas fa-eye"></i>
                </button>
            </div>
        </div>
    `;
}

// Add related product to cart
function addRelatedToCart(productId) {
    // Find the product in related products
    const relatedContainer = document.getElementById('relatedProducts');
    const productCard = relatedContainer.querySelector(`[data-product-id="${productId}"]`);
    
    if (productCard) {
        const productName = productCard.querySelector('h4').textContent;
        const productPrice = productCard.querySelector('.current-price').textContent;
        
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        const existingItem = cart.find(item => item.id == productId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: productId,
                name: productName,
                price: parseInt(productPrice.replace(/[^\d]/g, '')),
                image: currentProduct.image, // Use current product image as fallback
                quantity: 1
            });
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
        productRouter.updateCartCount();
        showNotification('محصول به سبد خرید اضافه شد', 'success');
    }
}

// Navigate to product
function navigateToProduct(productId) {
    window.location.href = `product-detail.html?id=${productId}`;
}

// Get correct image path
function getImagePath(image) {
    if (window.location.pathname.includes('/pages/')) {
        return '../images/' + image;
    }
    return 'images/' + image;
}

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
}); 