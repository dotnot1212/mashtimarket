// Global Authentication Handler
// This file handles authentication UI updates across all pages

// Initialize global authentication
document.addEventListener('DOMContentLoaded', function() {
    // Simple delay to ensure page is loaded
    setTimeout(() => {
        updateAuthUI();
    }, 1000);
});

// Update authentication UI globally (without automatic redirects)
function updateAuthUI() {
    const userSession = localStorage.getItem('user_session');
    let user = null;
    
    if (userSession) {
        try {
            const session = JSON.parse(userSession);
            user = session.user;
            
            // Clear redirecting flag if we're updating UI
            if (session.redirecting) {
                delete session.redirecting;
                localStorage.setItem('user_session', JSON.stringify(session));
            }
        } catch (error) {
            console.error('Error parsing user session:', error);
            localStorage.removeItem('user_session');
        }
    }
    
    // Update modern header auth UI
    const loginLink = document.getElementById('login-link');
    const mobileLoginLink = document.getElementById('mobile-login-link');
    const dashboardLink = document.getElementById('dashboard-link');
    const mobileDashboardLink = document.getElementById('mobile-dashboard-link');
    const userDropdownContainer = document.getElementById('user-dropdown-container');
    const mobileUserMenu = document.getElementById('mobile-user-menu');
    const adminLink = document.getElementById('admin-link');
    const mobileAdminLink = document.getElementById('mobile-admin-link');
    
    if (user) {
        // User is logged in - hide login links
        if (loginLink) loginLink.style.display = 'none';
        if (mobileLoginLink) mobileLoginLink.style.display = 'none';
        
        // Show dashboard links only for regular users (not admins)
        if (user.role === 'admin' || user.role === 'super_admin' || user.user_type === 'admin') {
            // Hide user dashboard for admins - they should use admin dashboard
            if (dashboardLink) dashboardLink.style.display = 'none';
            if (mobileDashboardLink) mobileDashboardLink.style.display = 'none';
        } else {
            // Show user dashboard for regular users
            if (dashboardLink) dashboardLink.style.display = 'flex';
            if (mobileDashboardLink) mobileDashboardLink.style.display = 'block';
        }
        
        // Show user dropdown
        if (userDropdownContainer) {
            userDropdownContainer.style.display = 'block';
            const userName = document.getElementById('user-name');
            if (userName) userName.textContent = user.name;
        }
        
        // Show mobile user menu
        if (mobileUserMenu) {
            mobileUserMenu.style.display = 'block';
            const mobileUserName = document.getElementById('mobile-user-name');
            if (mobileUserName) mobileUserName.textContent = user.name;
        }
        
        // Show admin links if user is admin
        if (user.role === 'admin' || user.role === 'super_admin' || user.user_type === 'admin') {
            if (adminLink) adminLink.style.display = 'flex';
            if (mobileAdminLink) mobileAdminLink.style.display = 'block';
        } else {
            if (adminLink) adminLink.style.display = 'none';
            if (mobileAdminLink) mobileAdminLink.style.display = 'none';
        }
    } else {
        // User is not logged in - show login links
        if (loginLink) loginLink.style.display = 'flex';
        if (mobileLoginLink) mobileLoginLink.style.display = 'block';
        
        // Hide dashboard links
        if (dashboardLink) dashboardLink.style.display = 'none';
        if (mobileDashboardLink) mobileDashboardLink.style.display = 'none';
        
        // Hide user dropdown and mobile user menu
        if (userDropdownContainer) userDropdownContainer.style.display = 'none';
        if (mobileUserMenu) mobileUserMenu.style.display = 'none';
        
        // Hide admin links
        if (adminLink) adminLink.style.display = 'none';
        if (mobileAdminLink) mobileAdminLink.style.display = 'none';
    }
}

// Handle dashboard link clicks
function handleDashboardClick(event) {
    event.preventDefault();
    
    const userSession = localStorage.getItem('user_session');
    if (!userSession) {
        window.location.href = './pages/auth.html';
        return;
    }
    
    try {
        const session = JSON.parse(userSession);
        const user = session.user;
        
        if (user.role === 'admin' || user.role === 'super_admin' || user.user_type === 'admin') {
            window.location.href = './admin/dashboard.html';
        } else {
            window.location.href = './pages/user-dashboard.html';
        }
    } catch (error) {
        console.error('Error handling dashboard click:', error);
        window.location.href = './pages/auth.html';
    }
}

// Global logout function
async function logoutUser() {
    try {
        // Call logout API
        const apiPath = getApiPath();
        await fetch(apiPath, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'logout'
            })
        });
    } catch (error) {
        console.error('Logout API error:', error);
    }
    
    // Clear localStorage
    localStorage.removeItem('user_session');
    localStorage.removeItem('remembered_credentials');
    
    // Show success message
    showNotification('خروج با موفقیت انجام شد', 'success');
    
    // Redirect to home page
    setTimeout(() => {
        if (window.location.pathname.includes('/pages/')) {
            window.location.href = '../index.html';
        } else {
            window.location.href = './index.html';
        }
    }, 1000);
}

// Helper function to get correct API path
function getApiPath() {
    if (window.location.pathname.includes('/pages/')) {
        return '../api/auth.php';
    } else if (window.location.pathname.includes('/admin/')) {
        return '../../api/auth.php';
    } else {
        return './api/auth.php';
    }
}

// Show notification function
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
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

// Toggle user dropdown
function toggleUserDropdown() {
    const dropdown = document.getElementById('user-dropdown');
    if (dropdown) {
        dropdown.classList.toggle('active');
    }
}

// Close user dropdown
function closeUserDropdown() {
    const dropdown = document.getElementById('user-dropdown');
    if (dropdown) {
        dropdown.classList.remove('active');
    }
} 