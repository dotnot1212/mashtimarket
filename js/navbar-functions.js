// Navbar Functions - Modern navbar interactions

class NavbarManager {
    constructor() {
        this.header = document.querySelector('.modern-header');
        this.searchBar = document.getElementById('search-bar');
        this.mobileMenu = document.getElementById('mobile-menu');
        this.searchInput = document.getElementById('search-input');
        this.init();
    }

    init() {
        // Only initialize features if the required elements exist
        if (this.header) {
            this.setupScrollEffect();
        }
        if (this.searchBar && this.searchInput) {
            this.setupSearchToggle();
        }
        if (this.mobileMenu) {
            this.setupMobileMenu();
        }
        this.setupActiveLinks();
        this.setupCounters();
    }

    // Scroll effect for navbar
    setupScrollEffect() {
        if (!this.header) return;
        
        window.addEventListener('scroll', () => {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            
            // Add scrolled class for styling
            if (scrollTop > 50) {
                this.header.classList.add('scrolled');
            } else {
                this.header.classList.remove('scrolled');
            }
        });
    }

    // Search functionality
    setupSearchToggle() {
        if (!this.searchBar || !this.searchInput) return;
        
        const searchBtn = document.querySelector('.search-btn');
        const searchClose = document.querySelector('.search-close');
        
        if (searchBtn) {
            searchBtn.addEventListener('click', () => {
                this.toggleSearch();
            });
        }
        
        if (searchClose) {
            searchClose.addEventListener('click', () => {
                this.toggleSearch();
            });
        }
        
        // Close search on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.searchBar && this.searchBar.classList.contains('active')) {
                this.toggleSearch();
            }
        });
    }

    toggleSearch() {
        if (!this.searchBar || !this.searchInput) return;
        
        this.searchBar.classList.toggle('active');
        
        if (this.searchBar.classList.contains('active')) {
            this.searchInput.focus();
            // Close mobile menu if open
            if (this.mobileMenu) {
                this.mobileMenu.classList.remove('active');
            }
        }
    }

    // Mobile menu functionality
    setupMobileMenu() {
        if (!this.mobileMenu) return;
        
        const mobileToggle = document.querySelector('.mobile-menu-toggle');
        const mobileClose = document.querySelector('.mobile-menu-close');
        
        if (mobileToggle) {
            mobileToggle.addEventListener('click', () => {
                this.toggleMobileMenu();
            });
        }
        
        if (mobileClose) {
            mobileClose.addEventListener('click', () => {
                this.toggleMobileMenu();
            });
        }
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (this.mobileMenu && this.mobileMenu.classList.contains('active') && 
                !this.mobileMenu.contains(e.target) && 
                mobileToggle && !mobileToggle.contains(e.target)) {
                this.toggleMobileMenu();
            }
        });
    }

    toggleMobileMenu() {
        if (!this.mobileMenu) return;
        
        this.mobileMenu.classList.toggle('active');
        
        // Close search if open
        if (this.searchBar && this.searchBar.classList.contains('active')) {
            this.searchBar.classList.remove('active');
        }
        
        // Prevent body scroll when mobile menu is open
        if (this.mobileMenu.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    }

    // Set active navigation links
    setupActiveLinks() {
        const currentPage = this.getCurrentPage();
        const navLinks = document.querySelectorAll('.nav-link');
        
        navLinks.forEach(link => {
            const page = link.getAttribute('data-page');
            if (page === currentPage) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
        
        // Also set mobile links
        const mobileLinks = document.querySelectorAll('.mobile-nav-menu a');
        mobileLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href.includes(currentPage) || (currentPage === 'home' && href.includes('index.html'))) {
                link.classList.add('active');
            }
        });
        
        // Check if we're on admin page and activate admin icon
        if (currentPage === 'admin') {
            this.activateAdminIcon();
        }
    }
    
    // Activate admin icon in navbar
    activateAdminIcon() {
        const adminLink = document.querySelector('#admin-link');
        const mobileAdminLink = document.querySelector('#mobile-admin-link');
        
        if (adminLink) {
            adminLink.classList.add('active');
        }
        
        if (mobileAdminLink) {
            mobileAdminLink.classList.add('active');
        }
    }

    getCurrentPage() {
        const path = window.location.pathname;
        if (path.includes('index.html') || path === '/' || path === '') {
            return 'home';
        } else if (path.includes('products.html')) {
            return 'products';
        } else if (path.includes('about.html')) {
            return 'about';
        } else if (path.includes('contact.html')) {
            return 'contact';
        } else if (path.includes('cart.html')) {
            return 'cart';
        } else if (path.includes('auth.html')) {
            return 'auth';
        } else if (path.includes('admin/dashboard.html')) {
            return 'admin';
        }
        return 'home';
    }

    // Update cart counter
    setupCounters() {
        this.updateCartCount();
        
        // Listen for storage changes
        window.addEventListener('storage', (e) => {
            if (e.key === 'cart') {
                this.updateCartCount();
            }
        });
    }

    updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const cartCount = document.querySelector('.cart-count');
        const mobileCartCount = document.querySelector('.mobile-cart-count');
        
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        
        if (cartCount) {
            if (totalItems > 0) {
                cartCount.textContent = totalItems;
                cartCount.style.display = 'flex';
            } else {
                cartCount.style.display = 'none';
            }
        }
        
        if (mobileCartCount) {
            if (totalItems > 0) {
                mobileCartCount.textContent = totalItems;
                mobileCartCount.style.display = 'flex';
            } else {
                mobileCartCount.style.display = 'none';
            }
        }
    }


}

// Global functions for onclick handlers
function toggleSearch() {
    if (window.navbarManager) {
        window.navbarManager.toggleSearch();
    }
}

function toggleMobileMenu() {
    if (window.navbarManager) {
        window.navbarManager.toggleMobileMenu();
    } else {
        // Fallback function if navbarManager is not available
        const mobileMenu = document.getElementById('mobile-menu');
        const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
        
        if (mobileMenu && mobileMenuToggle) {
            mobileMenu.classList.toggle('active');
            mobileMenuToggle.classList.toggle('active');
            document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
        }
    }
}

function performSearch() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;
    
    const query = searchInput.value.trim();
    
    if (query) {
        // Redirect to products page with search query
        if (window.pathManager) {
            window.location.href = window.pathManager.getSearchUrl(query);
        } else {
            // Fallback method
            const currentPath = window.location.pathname;
            const projectBase = currentPath.includes('/online%20shop/') ? '/online%20shop/' : '/';
            window.location.href = `${projectBase}pages/products.html?search=${encodeURIComponent(query)}`;
        }
    }
}

// Global notification function
function showSearchNotification() {
    showNotification('قابلیت جستجو در حال توسعه است و به زودی در دسترس خواهد بود', 'info');
}

// Global notification function
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 300);
    }, 3000);
}

// Initialize navbar when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Only initialize if we're on a page with the modern header
    if (document.querySelector('.modern-header')) {
        window.navbarManager = new NavbarManager();
    }
});

// Handle search input enter key
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
});

// Smooth scroll for anchor links
document.addEventListener('DOMContentLoaded', () => {
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    
    anchorLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});

// Add loading animation to buttons
document.addEventListener('DOMContentLoaded', () => {
    const buttons = document.querySelectorAll('.nav-action-btn, .mobile-action-btn');
    
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            // Add loading state
            const originalContent = this.innerHTML;
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
            this.style.pointerEvents = 'none';
            
            // Remove loading state after a short delay
            setTimeout(() => {
                this.innerHTML = originalContent;
                this.style.pointerEvents = '';
            }, 1000);
        });
    });
}); 