// Loading Manager
// Manages loading states across the application
// DISABLED - User requested to remove loading functionality

class LoadingManager {
    constructor() {
        this.loadingStates = new Map();
        this.createLoadingOverlay();
    }

    // Create loading overlay
    createLoadingOverlay() {
        const overlay = document.createElement('div');
        overlay.id = 'loading-overlay';
        overlay.className = 'loading-overlay';
        overlay.innerHTML = `
            <div class="loading-content">
                <div class="loading-spinner"></div>
                <p class="loading-text">در حال بارگذاری...</p>
            </div>
        `;
        document.body.appendChild(overlay);
    }

    // Show loading for specific operation
    showLoading(operation = 'general') {
        this.loadingStates.set(operation, true);
        const overlay = document.getElementById('loading-overlay');
        if (overlay) {
            overlay.style.display = 'flex';
        }
    }

    // Hide loading for specific operation
    hideLoading(operation = 'general') {
        this.loadingStates.set(operation, false);
        
        // Check if any loading operations are still active
        const hasActiveLoading = Array.from(this.loadingStates.values()).some(state => state);
        
        if (!hasActiveLoading) {
            const overlay = document.getElementById('loading-overlay');
            if (overlay) {
                overlay.style.display = 'none';
            }
        }
    }

    // Show loading with custom text
    showLoadingWithText(text, operation = 'general') {
        this.showLoading(operation);
        const loadingText = document.querySelector('.loading-text');
        if (loadingText) {
            loadingText.textContent = text;
        }
    }

    // Hide all loading states
    hideAllLoading() {
        this.loadingStates.clear();
        const overlay = document.getElementById('loading-overlay');
        if (overlay) {
            overlay.style.display = 'none';
        }
    }
}

// Global loading manager instance - DISABLED
// window.loadingManager = new LoadingManager();

// Add loading styles
const loadingStyles = `
<style>
.loading-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.7);
    display: none;
    justify-content: center;
    align-items: center;
    z-index: 9999;
    backdrop-filter: blur(5px);
}

.loading-content {
    background: white;
    padding: 2rem;
    border-radius: 1rem;
    text-align: center;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    max-width: 300px;
    width: 90%;
}

.loading-spinner {
    width: 50px;
    height: 50px;
    border: 4px solid #f3f3f3;
    border-top: 4px solid var(--primary-color, #6366f1);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto 1rem;
}

.loading-text {
    color: var(--gray-700, #374151);
    font-size: 1rem;
    margin: 0;
    font-weight: 500;
}

@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}

/* Disable scrolling when loading */
body.loading {
    overflow: hidden;
}
</style>
`;

// Add styles to head
document.head.insertAdjacentHTML('beforeend', loadingStyles); 