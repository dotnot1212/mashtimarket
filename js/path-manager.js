/**
 * Path Manager - Centralized navigation path management
 * This utility ensures consistent path handling across all pages
 */

class PathManager {
    constructor() {
        this.currentPath = window.location.pathname;
        this.basePath = this.calculateBasePath();
        this.isInPagesFolder = this.currentPath.includes('/pages/');
        this.isInAdminFolder = this.currentPath.includes('/admin/');
    }

    /**
     * Calculate the base path for the current location
     * @returns {string} The base path for navigation
     */
    calculateBasePath() {
        const path = window.location.pathname;
        
        // If we're in the online shop subdirectory
        if (path.includes('/online%20shop/')) {
            return '/online%20shop/';
        }
        
        // If we're in a subdirectory (pages, admin, etc.)
        if (path.includes('/pages/') || path.includes('/admin/') || path.includes('/css/') || path.includes('/js/')) {
            // Count how many levels deep we are
            const pathParts = path.split('/').filter(part => part.length > 0);
            const levelsDeep = pathParts.length - 1;
            return '../'.repeat(levelsDeep);
        }
        
        // Root level
        return './';
    }

    /**
     * Get the correct path for a given page
     * @param {string} pageName - The page name (e.g., 'cart', 'products', 'index')
     * @returns {string} The correct path for the page
     */
    getPagePath(pageName) {
        const pageMap = {
            'index': 'index.html',
            'home': 'index.html',
            'products': 'pages/products.html',
            'about': 'pages/about.html',
            'contact': 'pages/contact.html',
            'cart': 'pages/cart.html',
            'auth': 'pages/auth.html',
            'user-dashboard': 'pages/user-dashboard.html',
            'shopping-guide': 'pages/shopping-guide.html',
            'product-detail': 'pages/product-detail.html',
            'admin': 'admin/dashboard.html',
            'admin-dashboard': 'admin/dashboard.html'
        };

        const pagePath = pageMap[pageName];
        if (!pagePath) {
            console.warn(`Unknown page: ${pageName}`);
            return '#';
        }

        return this.basePath + pagePath;
    }

    /**
     * Get the correct path for a given resource
     * @param {string} resourcePath - The resource path (e.g., 'css/style.css', 'js/script.js')
     * @returns {string} The correct path for the resource
     */
    getResourcePath(resourcePath) {
        return this.basePath + resourcePath;
    }

    /**
     * Fix all navigation links on the current page
     */
    fixAllNavigationLinks() {
        // Fix header navigation links
        this.fixNavigationLinks();
        
        // Fix footer links
        this.fixFooterLinks();
        
        // Fix any other navigation elements
        this.fixOtherLinks();
    }

    /**
     * Fix main navigation links
     */
    fixNavigationLinks() {
        const navLinks = [
            { id: 'home-link', page: 'home' },
            { id: 'products-link', page: 'products' },
            { id: 'about-link', page: 'about' },
            { id: 'contact-link', page: 'contact' },
            { id: 'cart-link', page: 'cart' },
            { id: 'shopping-guide-link', page: 'shopping-guide' },
            { id: 'mobile-home-link', page: 'home' },
            { id: 'mobile-products-link', page: 'products' },
            { id: 'mobile-about-link', page: 'about' },
            { id: 'mobile-contact-link', page: 'contact' },
            { id: 'mobile-cart-link', page: 'cart' },
            { id: 'mobile-shopping-guide-link', page: 'shopping-guide' },
            { id: 'login-link', page: 'auth' },
            { id: 'mobile-login-link', page: 'auth' },
            { id: 'dashboard-link', page: 'user-dashboard' },
            { id: 'mobile-dashboard-link', page: 'user-dashboard' },
            { id: 'admin-link', page: 'admin' },
            { id: 'mobile-admin-link', page: 'admin' }
        ];

        navLinks.forEach(link => {
            const element = document.getElementById(link.id);
            if (element) {
                element.href = this.getPagePath(link.page);
            }
        });

        // Fix logo link
        const logoLink = document.getElementById('logo-link');
        if (logoLink) {
            logoLink.href = this.getPagePath('home');
        }
    }

    /**
     * Fix footer links
     */
    fixFooterLinks() {
        const footerLinks = document.querySelectorAll('.footer-link');
        footerLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href && !href.startsWith('http') && !href.startsWith('#')) {
                if (href === 'index.html') {
                    link.href = this.getPagePath('home');
                } else if (href.startsWith('pages/')) {
                    const pageName = href.replace('pages/', '').replace('.html', '');
                    link.href = this.getPagePath(pageName);
                }
            }
        });
    }

    /**
     * Fix other navigation elements
     */
    fixOtherLinks() {
        // Fix cart icon links
        const cartIcons = document.querySelectorAll('.cart-icon');
        cartIcons.forEach(icon => {
            icon.href = this.getPagePath('cart');
        });

        // Fix any breadcrumb links
        const breadcrumbLinks = document.querySelectorAll('.breadcrumb a');
        breadcrumbLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href === 'index.html') {
                link.href = this.getPagePath('home');
            } else if (href.startsWith('pages/')) {
                const pageName = href.replace('pages/', '').replace('.html', '');
                link.href = this.getPagePath(pageName);
            }
        });
    }

    /**
     * Get search URL with proper path
     * @param {string} query - Search query
     * @returns {string} Search URL
     */
    getSearchUrl(query) {
        return `${this.getPagePath('products')}?search=${encodeURIComponent(query)}`;
    }

    /**
     * Navigate to a page
     * @param {string} pageName - The page to navigate to
     */
    navigateTo(pageName) {
        window.location.href = this.getPagePath(pageName);
    }

    /**
     * Get debug information
     * @returns {object} Debug information
     */
    getDebugInfo() {
        return {
            currentPath: this.currentPath,
            basePath: this.basePath,
            isInPagesFolder: this.isInPagesFolder,
            isInAdminFolder: this.isInAdminFolder,
            hostname: window.location.hostname,
            port: window.location.port
        };
    }
}

// Create global instance
window.pathManager = new PathManager();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PathManager;
} 