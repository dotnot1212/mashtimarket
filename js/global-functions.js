// Global Functions - Available across all pages

// User menu functions
function showUserProfile() {
    if (window.spaManager) {
        window.spaManager.showNotification('بخش پروفایل در حال توسعه است', 'info');
    } else {
        showNotification('بخش پروفایل در حال توسعه است', 'info');
    }
}

function showUserOrders() {
    if (window.spaManager) {
        window.spaManager.showNotification('بخش سفارشات در حال توسعه است', 'info');
    } else {
        showNotification('بخش سفارشات در حال توسعه است', 'info');
    }
}

function logoutUser() {
    try {
        // Clear localStorage data
        localStorage.removeItem('user_session');
        localStorage.removeItem('remembered_credentials');
        
        // Update UI if function exists
        if (typeof window.updateAuthUI === 'function') {
            window.updateAuthUI();
        } else if (typeof updateAuthUI === 'function') {
            updateAuthUI();
        }
        
        // Show notification
        if (window.spaManager && typeof window.spaManager.showNotification === 'function') {
            window.spaManager.showNotification('خروج با موفقیت انجام شد', 'success');
        } else {
            showNotification('خروج با موفقیت انجام شد', 'success');
        }
        
        // Redirect to home page
        setTimeout(() => {
            const currentPath = window.location.pathname;
            if (currentPath.includes('/pages/')) {
                window.location.href = '../index.html';
            } else if (currentPath.includes('/admin/')) {
                window.location.href = '../index.html';
            } else {
                window.location.href = './index.html';
            }
        }, 1500);
        
    } catch (error) {
        console.error('Error during logout:', error);
        // Fallback: still redirect even if error occurs
        setTimeout(() => {
            window.location.href = './index.html';
        }, 1000);
    }
}

// Prevent browser caching
function preventCaching() {
    // Add cache-busting parameters to all resource URLs
    const links = document.querySelectorAll('link[rel="stylesheet"]');
    const scripts = document.querySelectorAll('script[src]');
    
    // Use a combination of version and timestamp for better cache control
    const version = '1.0.2';
    const timestamp = Date.now();
    const cacheParam = `v=${version}&t=${timestamp}`;
    
    links.forEach(link => {
        if (link.href && !link.href.includes('?v=') && !link.href.includes('http')) {
            const separator = link.href.includes('?') ? '&' : '?';
            link.href = link.href + separator + cacheParam;
        }
    });
    
    scripts.forEach(script => {
        if (script.src && !script.src.includes('?v=') && !script.src.includes('http')) {
            const separator = script.src.includes('?') ? '&' : '?';
            script.src = script.src + separator + cacheParam;
        }
    });
}

// Force reload without cache
function forceReload() {
    window.location.reload(true);
}

// Clear browser cache for this site
function clearSiteCache() {
    if ('caches' in window) {
        caches.keys().then(function(names) {
            for (let name of names) {
                caches.delete(name);
            }
        });
    }
}

// Fallback notification function
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        left: 20px;
        max-width: 400px;
        min-width: 300px;
        background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0,0,0,0.12);
        padding: 16px;
        z-index: 3000;
        transform: translateX(100%);
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        font-family: 'Vazir', 'Tahoma', sans-serif;
        border: 1px solid rgba(255,255,255,0.2);
        backdrop-filter: blur(10px);
        overflow: hidden;
    `;
    
    const borderColor = type === 'success' ? '#10b981' : 
                       type === 'error' ? '#ef4444' : 
                       type === 'warning' ? '#f59e0b' : '#3b82f6';
    
    notification.style.borderLeft = `4px solid ${borderColor}`;
    
    const icon = type === 'success' ? '✓' : 
                type === 'error' ? '✕' : 
                type === 'warning' ? '⚠' : 'ℹ';
    
    const iconBg = type === 'success' ? '#10b981' : 
                  type === 'error' ? '#ef4444' : 
                  type === 'warning' ? '#f59e0b' : '#3b82f6';
    
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 12px;">
            <div style="width: 24px; height: 24px; border-radius: 50%; background: ${iconBg}; color: white; display: flex; align-items: center; justify-content: center; font-size: 12px; flex-shrink: 0;">
                ${icon}
            </div>
            <div style="flex: 1; color: #2c3e50; line-height: 1.4;">
                ${message}
            </div>
            <button onclick="this.parentElement.parentElement.remove()" style="color: #6b7280; font-size: 16px; padding: 4px; border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; border: none; background: none; cursor: pointer;">
                ×
            </button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// Make functions globally available
window.showUserProfile = showUserProfile;
window.showUserOrders = showUserOrders;
window.logoutUser = logoutUser;
window.showNotification = showNotification; 