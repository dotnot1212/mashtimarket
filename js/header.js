// Modern Header JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const header = document.getElementById('modern-header');
    const searchBar = document.getElementById('search-bar');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    
    // Fix navigation paths based on current page
    fixNavigationPaths();
    
    // Set active navigation link
    setActiveNavigationLink();
    
    // Update authentication UI
    updateAuthUI();
    
    // Header scroll effect
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
    
    // Search functionality
    window.toggleSearch = function() {
        searchBar.classList.toggle('active');
        if (searchBar.classList.contains('active')) {
            document.getElementById('search-input').focus();
        }
    };
    
    // Mobile menu functionality
    window.toggleMobileMenu = function() {
        mobileMenu.classList.toggle('active');
        mobileMenuToggle.classList.toggle('active');
        document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
    };
    
    // Search functionality
    window.performSearch = function() {
        const query = document.getElementById('search-input').value.trim();
        if (query) {
            // Redirect to products page with search query
            const isInPagesFolder = window.location.pathname.includes('/pages/');
            const basePath = isInPagesFolder ? '../' : './';
            window.location.href = `${basePath}pages/products.html?search=${encodeURIComponent(query)}`;
        }
    };
    
    // Close search on escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            searchBar.classList.remove('active');
            mobileMenu.classList.remove('active');
            mobileMenuToggle.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', function(e) {
        if (!mobileMenu.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
            mobileMenu.classList.remove('active');
            mobileMenuToggle.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
    
    // Fix navigation paths function using Path Manager
    function fixNavigationPaths() {
        if (window.pathManager) {
            window.pathManager.fixNavigationLinks();
        } else {
            console.warn('Path Manager not available, using fallback method');
            // Fallback method
            const currentPath = window.location.pathname;
            const projectBase = currentPath.includes('/online%20shop/') ? '/online%20shop/' : '/';
            
            // Fix logo link
            const logoLink = document.getElementById('logo-link');
            if (logoLink) {
                logoLink.href = projectBase + 'index.html';
            }
            
            // Fix navigation links with absolute paths
            const navLinks = [
                { id: 'home-link', path: 'index.html' },
                { id: 'products-link', path: 'pages/products.html' },
                { id: 'about-link', path: 'pages/about.html' },
                { id: 'contact-link', path: 'pages/contact.html' },
                { id: 'cart-link', path: 'pages/cart.html' },
                { id: 'mobile-home-link', path: 'index.html' },
                { id: 'mobile-products-link', path: 'pages/products.html' },
                { id: 'mobile-about-link', path: 'pages/about.html' },
                { id: 'mobile-contact-link', path: 'pages/contact.html' },
                { id: 'mobile-cart-link', path: 'pages/cart.html' }
            ];
            
            navLinks.forEach(link => {
                const element = document.getElementById(link.id);
                if (element) {
                    element.href = projectBase + link.path;
                }
            });
        }
    }
    
    // Set active navigation link
    function setActiveNavigationLink() {
        const currentPath = window.location.pathname;
        const navLinks = document.querySelectorAll('.nav-menu a, .mobile-nav a');
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            const linkPath = link.getAttribute('href');
            
            if (linkPath) {
                if (currentPath.endsWith(linkPath) || 
                    (currentPath.endsWith('/') && linkPath === 'index.html') ||
                    (currentPath.includes('/pages/') && linkPath.includes('/pages/')) ||
                    (currentPath.includes('products') && linkPath.includes('products'))) {
                    link.classList.add('active');
                }
            }
        });
    }
    
    // Update authentication UI
    function updateAuthUI() {
        const isLoggedIn = window.sessionManager && window.sessionManager.isLoggedIn();
        const loginLink = document.getElementById('login-link');
        const mobileLoginLink = document.getElementById('mobile-login-link');
        
        if (isLoggedIn) {
            const currentUser = window.sessionManager.getCurrentUser();
            if (loginLink) {
                loginLink.innerHTML = `<i class="fas fa-user-check"></i> ${currentUser.name}`;
                loginLink.title = `خوش آمدید ${currentUser.name}`;
                loginLink.href = '#';
                loginLink.onclick = function(e) {
                    e.preventDefault();
                    showUserMenu();
                };
            }
            
            if (mobileLoginLink) {
                mobileLoginLink.innerHTML = `<i class="fas fa-user-check"></i> ${currentUser.name}`;
                mobileLoginLink.textContent = `خروج (${currentUser.name})`;
                mobileLoginLink.href = '#';
                mobileLoginLink.onclick = function(e) {
                    e.preventDefault();
                    logoutUser();
                };
            }
        } else {
            // User is not logged in
            const isInPages = window.location.pathname.includes('/pages/');
            const loginHref = isInPages ? 'auth.html' : 'pages/auth.html';
            if (loginLink) {
                loginLink.innerHTML = '<i class="fas fa-user"></i> ورود / ثبت نام';
                loginLink.title = 'ورود / ثبت نام';
                loginLink.href = loginHref;
                loginLink.onclick = null;
            }
            if (mobileLoginLink) {
                mobileLoginLink.innerHTML = '<i class="fas fa-user"></i> ورود / ثبت نام';
                mobileLoginLink.textContent = 'ورود / ثبت نام';
                mobileLoginLink.href = loginHref;
                mobileLoginLink.onclick = null;
            }
        }
    }
    
    // Show user menu
    function showUserMenu() {
        const currentUser = window.sessionManager.getCurrentUser();
        const menu = document.createElement('div');
        menu.className = 'user-menu';
        menu.style.cssText = `
            position: absolute;
            top: 100%;
            right: 0;
            background: white;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.15);
            padding: 8px 0;
            min-width: 200px;
            z-index: 1000;
        `;
        
        menu.innerHTML = `
            <div style="padding: 12px 16px; border-bottom: 1px solid #e5e7eb;">
                <div style="font-weight: 600; color: #374151;">${currentUser.name}</div>
                <div style="font-size: 12px; color: #6b7280;">${currentUser.email}</div>
            </div>
            <div style="padding: 8px 0;">
                <button onclick="showUserProfile()" style="width: 100%; padding: 8px 16px; text-align: right; background: none; border: none; cursor: pointer; color: #374151;">پروفایل</button>
                <button onclick="showUserOrders()" style="width: 100%; padding: 8px 16px; text-align: right; background: none; border: none; cursor: pointer; color: #374151;">سفارشات</button>
                <button onclick="logoutUser()" style="width: 100%; padding: 8px 16px; text-align: right; background: none; border: none; cursor: pointer; color: #ef4444;">خروج</button>
            </div>
        `;
        
        const loginLink = document.getElementById('login-link');
        if (loginLink) {
            loginLink.parentElement.style.position = 'relative';
            loginLink.parentElement.appendChild(menu);
            
            // Close menu when clicking outside
            document.addEventListener('click', function closeMenu(e) {
                if (!menu.contains(e.target) && !loginLink.contains(e.target)) {
                    menu.remove();
                    document.removeEventListener('click', closeMenu);
                }
            });
        }
    }
    
    // Logout user
    function logoutUser() {
        if (window.sessionManager) {
            window.sessionManager.clearSession();
        }
        
        showNotification('خروج با موفقیت انجام شد', 'success');
        
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    }
    
    // User menu functions
    function showUserProfile() {
        showNotification('بخش پروفایل در حال توسعه است', 'info');
    }
    
    function showUserOrders() {
        showNotification('بخش سفارشات در حال توسعه است', 'info');
    }
    
    // Make functions globally available
    window.showUserProfile = showUserProfile;
    window.showUserOrders = showUserOrders;
    window.logoutUser = logoutUser;
}); 