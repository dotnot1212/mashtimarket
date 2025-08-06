// Product Navigation Manager - Handles SPA navigation to product details

class ProductNavigationManager {
    constructor() {
        this.init();
    }

    init() {
        // Set up global click handlers for product links
        this.setupProductLinks();
        
        // Listen for dynamic content changes
        this.observeDOMChanges();
        
        // Make it globally available
        window.productNavigation = this;
    }

    setupProductLinks() {
        // Handle existing product links
        this.addClickHandlersToProductLinks();
        
        // Handle product cards and buttons
        this.addClickHandlersToProductCards();
    }

    addClickHandlersToProductLinks() {
        // Find all product detail links
        const productLinks = document.querySelectorAll('a[href*="product-detail.html"], a[href*="product-detail"], .product-link, [data-product-id]');
        
        productLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                let productId = null;
                
                // Try to get product ID from different sources
                if (link.hasAttribute('data-product-id')) {
                    productId = parseInt(link.getAttribute('data-product-id'));
                } else if (link.href) {
                    const url = new URL(link.href);
                    productId = parseInt(url.searchParams.get('id'));
                }
                
                if (productId) {
                    this.navigateToProduct(productId);
                }
            });
        });
    }

    addClickHandlersToProductCards() {
        // Handle product cards (common pattern in e-commerce sites)
        const productCards = document.querySelectorAll('.product-card, .product-item, [class*="product"]');
        
        productCards.forEach(card => {
            // Find the clickable area (usually the image or title)
            const clickableArea = card.querySelector('.product-image, .product-title, .product-name, img, h3, h4');
            
            if (clickableArea) {
                clickableArea.addEventListener('click', (e) => {
                    e.preventDefault();
                    
                    // Try to find product ID
                    let productId = null;
                    
                    // Check if the card itself has product ID
                    if (card.hasAttribute('data-product-id')) {
                        productId = parseInt(card.getAttribute('data-product-id'));
                    } else if (clickableArea.hasAttribute('data-product-id')) {
                        productId = parseInt(clickableArea.getAttribute('data-product-id'));
                    } else {
                        // Try to extract from onclick or href attributes
                        const onclick = card.getAttribute('onclick') || clickableArea.getAttribute('onclick');
                        if (onclick) {
                            const match = onclick.match(/product[_-]?detail\.html\?id=(\d+)/);
                            if (match) {
                                productId = parseInt(match[1]);
                            }
                        }
                    }
                    
                    if (productId) {
                        this.navigateToProduct(productId);
                    }
                });
            }
        });
    }

    observeDOMChanges() {
        // Use MutationObserver to handle dynamically added content
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList') {
                    mutation.addedNodes.forEach((node) => {
                        if (node.nodeType === Node.ELEMENT_NODE) {
                            // Check if new product links were added
                            const newProductLinks = node.querySelectorAll ? 
                                node.querySelectorAll('a[href*="product-detail"], .product-link, [data-product-id]') : [];
                            
                            newProductLinks.forEach(link => {
                                link.addEventListener('click', (e) => {
                                    e.preventDefault();
                                    const productId = this.extractProductId(link);
                                    if (productId) {
                                        this.navigateToProduct(productId);
                                    }
                                });
                            });
                            
                            // Check if new product cards were added
                            const newProductCards = node.querySelectorAll ? 
                                node.querySelectorAll('.product-card, .product-item, [class*="product"]') : [];
                            
                            newProductCards.forEach(card => {
                                this.addClickHandlersToProductCard(card);
                            });
                        }
                    });
                }
            });
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    addClickHandlersToProductCard(card) {
        const clickableArea = card.querySelector('.product-image, .product-title, .product-name, img, h3, h4');
        
        if (clickableArea) {
            clickableArea.addEventListener('click', (e) => {
                e.preventDefault();
                const productId = this.extractProductId(card);
                if (productId) {
                    this.navigateToProduct(productId);
                }
            });
        }
    }

    extractProductId(element) {
        // Try multiple ways to extract product ID
        if (element.hasAttribute('data-product-id')) {
            return parseInt(element.getAttribute('data-product-id'));
        }
        
        if (element.href) {
            const url = new URL(element.href);
            const id = url.searchParams.get('id');
            if (id) return parseInt(id);
        }
        
        const onclick = element.getAttribute('onclick');
        if (onclick) {
            const match = onclick.match(/product[_-]?detail\.html\?id=(\d+)/);
            if (match) return parseInt(match[1]);
        }
        
        return null;
    }

    navigateToProduct(productId) {
        if (!productId) return;
        
        // Check if we're already on a product detail page
        if (window.location.pathname.includes('product-detail.html') || 
            window.location.pathname.includes('product-detail')) {
            
            // Use the SPA router if available
            if (window.productDetailRouter) {
                window.productDetailRouter.loadProductById(productId);
            } else {
                // Fallback to regular navigation
                window.location.href = `product-detail.html?id=${productId}#product/${productId}`;
            }
        } else {
            // Navigate to product detail page
            const currentPath = window.location.pathname;
            const isInPagesFolder = currentPath.includes('/pages/');
            const basePath = isInPagesFolder ? '../' : './';
            
            window.location.href = `${basePath}pages/product-detail.html?id=${productId}#product/${productId}`;
        }
    }

    // Function to create product links programmatically
    createProductLink(productId, text = 'مشاهده جزئیات', className = 'product-link') {
        const link = document.createElement('a');
        link.href = '#';
        link.textContent = text;
        link.className = className;
        link.setAttribute('data-product-id', productId);
        
        link.addEventListener('click', (e) => {
            e.preventDefault();
            this.navigateToProduct(productId);
        });
        
        return link;
    }

    // Function to make any element clickable for product navigation
    makeElementProductClickable(element, productId) {
        if (!element || !productId) return;
        
        element.style.cursor = 'pointer';
        element.setAttribute('data-product-id', productId);
        
        element.addEventListener('click', (e) => {
            e.preventDefault();
            this.navigateToProduct(productId);
        });
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new ProductNavigationManager();
});

// Global function for easy access
function navigateToProduct(productId) {
    if (window.productNavigation) {
        window.productNavigation.navigateToProduct(productId);
    } else {
        // Fallback
        const currentPath = window.location.pathname;
        const isInPagesFolder = currentPath.includes('/pages/');
        const basePath = isInPagesFolder ? '../' : './';
        window.location.href = `${basePath}pages/product-detail.html?id=${productId}#product/${productId}`;
    }
}

// Make it globally available
window.navigateToProduct = navigateToProduct; 