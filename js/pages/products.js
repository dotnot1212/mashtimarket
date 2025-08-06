// Products Page JavaScript - Updated for MySQL API

// Current state
let currentProducts = [];
let currentPage = 1;
let itemsPerPage = 12;
let currentFilters = {
    category: '',
    search: '',
    sort: 'default',
    view: 'grid'
};

// Initialize page
document.addEventListener('DOMContentLoaded', async function() {
    initializeNavigation();
    await loadProducts();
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

// Load products from MySQL API
async function loadProducts() {
    showLoading();
    
    try {
        // Get products from API
        const response = await api.getProducts({ 
            limit: 100,
            status: 'active'
        });
        
        if (response.success) {
            currentProducts = response.data;
            // Make products globally available for SPA Manager
            window.products = currentProducts;
            applyFilters();
            displayProducts();
        } else {
            throw new Error(response.error || 'Failed to load products');
        }
    } catch (error) {
        console.error('Error loading products:', error);
        showEmptyState('خطا در بارگذاری محصولات');
    } finally {
        hideLoading();
    }
}

// Show loading state
function showLoading() {
    const loadingState = document.getElementById('loadingState');
    const productsGrid = document.getElementById('productsGrid');
    const emptyState = document.getElementById('emptyState');
    
    if (loadingState) loadingState.style.display = 'flex';
    if (productsGrid) productsGrid.style.display = 'none';
    if (emptyState) emptyState.style.display = 'none';
}

// Hide loading state
function hideLoading() {
    const loadingState = document.getElementById('loadingState');
    const productsGrid = document.getElementById('productsGrid');
    
    if (loadingState) loadingState.style.display = 'none';
    if (productsGrid) productsGrid.style.display = 'grid';
}

// Setup event listeners
function setupEventListeners() {
    // Search - real-time search on every keystroke
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', performSearch);
    }

    // Filters
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', function() {
            currentFilters.category = this.value;
            applyFilters();
        });
    }
    
    const sortFilter = document.getElementById('sortFilter');
    if (sortFilter) {
        sortFilter.addEventListener('change', function() {
            currentFilters.sort = this.value;
            applyFilters();
        });
    }
    
    const viewFilter = document.getElementById('viewFilter');
    if (viewFilter) {
        viewFilter.addEventListener('change', changeView);
    }
}

// Perform search
function performSearch() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        const searchTerm = searchInput.value.trim();
        currentFilters.search = searchTerm;
        applyFilters();
    }
}

// Apply filters
function applyFilters() {
    let filtered = [...currentProducts];

    // Category filter
    if (currentFilters.category) {
        filtered = filtered.filter(product => 
            product.category === currentFilters.category
        );
    }

    // Search filter
    if (currentFilters.search) {
        const searchTerm = currentFilters.search.toLowerCase();
        filtered = filtered.filter(product => 
            product.name.toLowerCase().includes(searchTerm) ||
            product.category.toLowerCase().includes(searchTerm) ||
            (product.description && product.description.toLowerCase().includes(searchTerm))
        );
    }

    // Sort products
    switch (currentFilters.sort) {
        case 'price-low':
            filtered.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filtered.sort((a, b) => b.price - a.price);
            break;
        case 'name':
            filtered.sort((a, b) => a.name.localeCompare(b.name, 'fa'));
            break;
        case 'newest':
            filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
            break;
        case 'oldest':
            filtered.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
            break;
        default:
            // Default sorting (by ID or as they come from API)
            break;
    }

    // Update pagination
    currentPage = 1;
    updatePagination(filtered);
    
    // Display filtered products
    displayProducts(filtered);
}

// Display products
function displayProducts(productsToShow = null) {
    const products = productsToShow || currentProducts;
    const productsGrid = document.getElementById('productsGrid');
    
    if (!productsGrid) return;
    
    if (products.length === 0) {
        showEmptyState();
        return;
    }
    
    hideEmptyState();
    
    // Calculate pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedProducts = products.slice(startIndex, endIndex);
    
    // Generate products HTML
    productsGrid.innerHTML = paginatedProducts.map(product => createProductCard(product)).join('');
    
    // Update pagination
    updatePagination(products);
}

// Create product card
function createProductCard(product) {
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
    // Responsive button text
    const buyText = window.innerWidth <= 600 ? 'خرید' : 'خرید محصول';
    const viewText = window.innerWidth <= 600 ? 'مشاهده' : 'مشاهده جزئیات';
    return `
        <div class="product-card" data-product-id="${product.id}">
            <div class="product-image">
                <img src="${getImagePath(product.image)}" alt="${product.name}" loading="lazy">
                ${product.is_new ? '<span class="badge new">جدید</span>' : ''}
                ${product.is_special ? '<span class="badge special">ویژه</span>' : ''}
                ${discountPercent > 0 ? `<span class="badge discount">${discountPercent}% تخفیف</span>` : ''}
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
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
                <div class="product-actions">
                    <button class="product-btn product-btn-primary" onclick="addToCart(${product.id})">
                        <i class="fas fa-shopping-cart"></i> <span class="btn-text">${buyText}</span>
                    </button>
                    <a class="product-btn product-btn-secondary" href="product-detail.html?id=${product.id}">
                        <i class="fas fa-eye"></i> <span class="btn-text">${viewText}</span>
                    </a>
                </div>
            </div>
        </div>
    `;
}

// Show empty state
function showEmptyState(message = 'هیچ محصولی یافت نشد') {
    const emptyState = document.getElementById('emptyState');
    const productsGrid = document.getElementById('productsGrid');
    
    if (emptyState) {
        emptyState.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-box-open"></i>
                <h3>${message}</h3>
                <p>متأسفانه محصولی در این دسته‌بندی موجود نیست.</p>
            </div>
        `;
        emptyState.style.display = 'flex';
    }
    
    if (productsGrid) {
        productsGrid.style.display = 'none';
    }
}

// Hide empty state
function hideEmptyState() {
    const emptyState = document.getElementById('emptyState');
    const productsGrid = document.getElementById('productsGrid');
    
    if (emptyState) emptyState.style.display = 'none';
    if (productsGrid) productsGrid.style.display = 'grid';
}

// Update pagination
function updatePagination(products) {
    const totalPages = Math.ceil(products.length / itemsPerPage);
    const paginationContainer = document.getElementById('pagination');
    
    if (!paginationContainer) return;
    
    if (totalPages <= 1) {
        paginationContainer.style.display = 'none';
        return;
    }
    
    paginationContainer.style.display = 'flex';
    
    let paginationHTML = '';
    
    // Previous button
    paginationHTML += `
        <button class="pagination-btn ${currentPage === 1 ? 'disabled' : ''}" 
                onclick="changePage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>
            <i class="fas fa-chevron-right"></i>
        </button>
    `;
    
    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
            paginationHTML += `
                <button class="pagination-btn ${i === currentPage ? 'active' : ''}" 
                        onclick="changePage(${i})">
                    ${i}
                </button>
            `;
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            paginationHTML += '<span class="pagination-ellipsis">...</span>';
        }
    }
    
    // Next button
    paginationHTML += `
        <button class="pagination-btn ${currentPage === totalPages ? 'disabled' : ''}" 
                onclick="changePage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>
            <i class="fas fa-chevron-left"></i>
        </button>
    `;
    
    paginationContainer.innerHTML = paginationHTML;
}

// Change page
function changePage(page) {
    if (page < 1) return;
    
    currentPage = page;
    displayProducts();
    
    // Scroll to top of products section
    const productsSection = document.querySelector('.products-section');
    if (productsSection) {
        productsSection.scrollIntoView({ behavior: 'smooth' });
    }
}

// Change view (grid/list)
function changeView() {
    const viewFilter = document.getElementById('viewFilter');
    if (!viewFilter) return;
    
    currentFilters.view = viewFilter.value;
    const productsGrid = document.getElementById('productsGrid');
    
    if (productsGrid) {
        productsGrid.className = `products-grid ${currentFilters.view}-view`;
    }
}

// Add to cart
function addToCart(productId) {
    const product = currentProducts.find(p => p.id == productId);
    if (!product) {
        showNotification('محصول یافت نشد', 'error');
        return;
    }
    
    // Use CartManager if available
    if (window.cartManager) {
        window.cartManager.addToCart({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    } else {
        // Fallback to old method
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
}

// Update cart count
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    const cartCountElements = document.querySelectorAll('.cart-count');
    cartCountElements.forEach(element => {
        element.textContent = totalItems;
        element.style.display = totalItems > 0 ? 'block' : 'none';
    });
}

// Format price with Persian numbers
function formatPrice(price) {
    return new Intl.NumberFormat('fa-IR').format(price) + ' تومان';
}

// Reset filters
function resetFilters() {
    currentFilters = {
        category: '',
        search: '',
        sort: 'default',
        view: 'grid'
    };
    
    // Reset form elements
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const sortFilter = document.getElementById('sortFilter');
    const viewFilter = document.getElementById('viewFilter');
    
    if (searchInput) searchInput.value = '';
    if (categoryFilter) categoryFilter.value = '';
    if (sortFilter) sortFilter.value = 'default';
    if (viewFilter) viewFilter.value = 'grid';
    
    // Reapply filters
    applyFilters();
    
    showNotification('فیلترها پاک شدند', 'success');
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

// Get correct image path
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

// Toggle favorite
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
}

// Show product detail
function showProductDetail(productId) {
    window.location.href = `product-detail.html?id=${productId}`;
} 