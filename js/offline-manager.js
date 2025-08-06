// Offline Manager - Handles offline scenarios and resource loading errors

class OfflineManager {
    constructor() {
        this.isOnline = navigator.onLine;
        this.failedResources = new Set();
        this.init();
    }

    init() {
        // Listen for online/offline events
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.handleOnline();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.handleOffline();
        });

        // Handle resource loading errors
        this.handleResourceErrors();
        
        // Check initial online status
        if (!this.isOnline) {
            this.handleOffline();
        }
    }

    handleResourceErrors() {
        // Handle image loading errors
        document.addEventListener('error', (e) => {
            if (e.target.tagName === 'IMG') {
                this.handleImageError(e.target);
            }
        }, true);

        // Handle CSS loading errors
        document.addEventListener('error', (e) => {
            if (e.target.tagName === 'LINK' && e.target.rel === 'stylesheet') {
                this.handleCSSError(e.target);
            }
        }, true);
    }

    handleImageError(img) {
        const originalSrc = img.src;
        this.failedResources.add(originalSrc);
        
        // Replace with zar-1.jpg as fallback
        img.src = '../images/zar-1.jpg';
        img.alt = 'تصویر محصول';
        console.log(`Image failed to load: ${originalSrc}, using zar-1.jpg as fallback`);
    }

    handleCSSError(link) {
        const originalHref = link.href;
        this.failedResources.add(originalHref);
        
        // Try fallback CSS
        if (originalHref.includes('font-awesome')) {
            link.href = 'css/fallback-icons.css';
        } else if (originalHref.includes('googleapis')) {
    
        }
        
        console.log(`CSS failed to load: ${originalHref}, using fallback`);
    }



    handleOffline() {
        console.log('Application is offline');
        this.showOfflineNotification();
        this.enableOfflineMode();
    }

    handleOnline() {
        console.log('Application is back online');
        this.hideOfflineNotification();
        this.disableOfflineMode();
        this.retryFailedResources();
    }

    showOfflineNotification() {
        // Remove existing notification
        const existing = document.getElementById('offline-notification');
        if (existing) existing.remove();

        const notification = document.createElement('div');
        notification.id = 'offline-notification';
        notification.className = 'offline-notification';
        notification.innerHTML = `
            <div class="offline-content">
                <span>🔌 شما در حالت آفلاین هستید</span>
                <button onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
        `;
        
        document.body.appendChild(notification);
    }

    hideOfflineNotification() {
        const notification = document.getElementById('offline-notification');
        if (notification) {
            notification.remove();
        }
    }

    enableOfflineMode() {
        document.body.classList.add('offline-mode');
    }

    disableOfflineMode() {
        document.body.classList.remove('offline-mode');
    }

    retryFailedResources() {
        // Retry loading failed images
        const images = document.querySelectorAll('img[data-original-src]');
        images.forEach(img => {
            const originalSrc = img.getAttribute('data-original-src');
            if (originalSrc && !this.failedResources.has(originalSrc)) {
                img.src = originalSrc;
                img.removeAttribute('data-original-src');
            }
        });
    }

    // Utility method to check if a resource is available
    async checkResource(url) {
        try {
            const response = await fetch(url, { method: 'HEAD' });
            return response.ok;
        } catch {
            return false;
        }
    }

    // Preload critical resources
    async preloadCriticalResources() {
        const criticalResources = [
            'css/modern-design.css',
            'css/fallback-icons.css',
    
            'js/components.js',
            'js/main.js'
        ];

        for (const resource of criticalResources) {
            try {
                await this.checkResource(resource);
            } catch (error) {
                console.warn(`Failed to preload: ${resource}`, error);
            }
        }
    }
}

// Initialize offline manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.offlineManager = new OfflineManager();
});

// Add CSS for offline notification
const offlineStyles = `
    .offline-notification {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        background: #ff6b6b;
        color: white;
        padding: 10px;
        text-align: center;
        z-index: 9999;
        font-family: 'Tahoma', 'Arial', sans-serif;
    }
    
    .offline-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
        max-width: 1200px;
        margin: 0 auto;
        padding: 0 20px;
    }
    
    .offline-content button {
        background: none;
        border: none;
        color: white;
        font-size: 18px;
        cursor: pointer;
        padding: 0 10px;
    }
    
    .offline-mode {
        opacity: 0.9;
    }
    
    .offline-mode .online-only {
        display: none !important;
    }
`;

// Inject styles
const styleSheet = document.createElement('style');
styleSheet.textContent = offlineStyles;
document.head.appendChild(styleSheet); 