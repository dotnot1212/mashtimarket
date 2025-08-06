// Component Loader - Mobile First Approach
class ComponentLoader {
    constructor() {
        this.components = {};
        this.currentPage = this.getCurrentPage();
    }

    // Get current page name for active navigation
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
        } else if (path.includes('product-detail.html')) {
            return 'product-detail';
        }
        return 'home';
    }

    // Load component from file
    async loadComponent(componentName) {
        try {
            // Determine the correct path based on current page
            const currentPath = window.location.pathname;
            let basePath = '';
            
            console.log('Current path:', currentPath);
            
            // Check if we're in admin folder
            if (currentPath.includes('/admin/')) {
                basePath = '../';
            } else if (currentPath.includes('/pages/')) {
                basePath = '../';
            } else if (currentPath.includes('/css/') || currentPath.includes('/js/') || currentPath.includes('/images/')) {
                basePath = '../';
            } else if (currentPath.includes('/online%20shop/') || currentPath.includes('/online shop/')) {
                // We're in the online shop subdirectory
                basePath = './';
            } else if (currentPath !== '/' && currentPath !== '/index.html') {
                // For any other subdirectory
                basePath = '../';
            }
            
            // Try modern component first, then fallback to regular
            const modernComponentPath = `${basePath}components/modern-${componentName}.html`;
            const regularComponentPath = `${basePath}components/${componentName}.html`;
            
            console.log(`Attempting to load modern component from: ${modernComponentPath}`);
            
            let response = await fetch(modernComponentPath);
            if (response.ok) {
                const html = await response.text();
                console.log(`Successfully loaded modern ${componentName} component`);
                return html;
            }
            
            // Fallback to regular component
            console.log(`Modern component not found, trying regular: ${regularComponentPath}`);
            response = await fetch(regularComponentPath);
            if (!response.ok) {
                throw new Error(`Failed to load ${componentName} component from ${regularComponentPath} (Status: ${response.status})`);
            }
            const html = await response.text();
            console.log(`Successfully loaded regular ${componentName} component`);
            return html;
        } catch (error) {
            console.error(`Error loading ${componentName} component:`, error);
            console.log('Using fallback component...');
            return this.getFallbackComponent(componentName);
        }
    }

    // Fallback components in case of network issues
    getFallbackComponent(componentName) {
        const currentPath = window.location.pathname;
        const isAdminPage = currentPath.includes('/admin/');
        const basePath = isAdminPage ? '../' : '';
        
        const fallbacks = {
            header: `
                <header class="modern-header" id="modern-header">
                    <div class="header-container">
                        <!-- Logo -->
                        <a href="${basePath}index.html" class="logo" id="logo-link">
                            <div class="logo-icon">
                                <i class="fas fa-shopping-bag"></i>
                            </div>
                            <span>فروشگاه مدرن</span>
                        </a>

                        <!-- Navigation -->
                        <nav class="modern-nav">
                            <ul class="nav-menu">
                                <li class="nav-item">
                                    <a href="${basePath}index.html" class="nav-link" data-page="home" id="home-link">
                                        <i class="fas fa-home"></i>
                                        صفحه اصلی
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="${basePath}pages/products.html" class="nav-link" data-page="products" id="products-link">
                                        <i class="fas fa-box"></i>
                                        محصولات
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="${basePath}pages/about.html" class="nav-link" data-page="about" id="about-link">
                                        <i class="fas fa-info-circle"></i>
                                        درباره ما
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="${basePath}pages/contact.html" class="nav-link" data-page="contact" id="contact-link">
                                        <i class="fas fa-envelope"></i>
                                        تماس با ما
                                    </a>
                                </li>
                            </ul>

                            <!-- Cart & Actions -->
                            <div class="nav-actions">
                                <a href="${basePath}pages/cart.html" class="nav-action-btn cart-btn" title="سبد خرید" id="cart-link">
                                    <i class="fas fa-shopping-cart"></i>
                                    <span class="cart-count" style="display: none;">0</span>
                                </a>
                                <a href="#" class="nav-action-btn favorites-btn" title="علاقه‌مندی‌ها" onclick="showFavorites()">
                                    <i class="fas fa-heart"></i>
                                    <span class="favorites-count" style="display: none;">0</span>
                                </a>
                                <button class="nav-action-btn search-btn" title="جستجو" onclick="toggleSearch()">
                                    <i class="fas fa-search"></i>
                                </button>
                                <a href="${basePath}pages/auth.html" class="nav-action-btn login-btn" title="ورود / ثبت نام" id="login-link">
                                    <i class="fas fa-user"></i>
                                </a>
                                <a href="${basePath}admin/dashboard.html" class="nav-action-btn admin-btn" title="پنل مدیریت" id="admin-link" style="display: none;">
                                    <i class="fas fa-cog"></i>
                                </a>
                            </div>
                        </nav>

                        <!-- Mobile Menu Toggle -->
                        <button class="mobile-menu-toggle" onclick="toggleMobileMenu()">
                            <span class="hamburger-line"></span>
                            <span class="hamburger-line"></span>
                            <span class="hamburger-line"></span>
                        </button>
                    </div>

                    <!-- Search Bar -->
                    <div class="search-bar" id="search-bar">
                        <div class="search-container">
                            <input type="text" class="search-input" placeholder="جستجو در محصولات..." id="search-input">
                            <button class="search-submit" onclick="performSearch()">
                                <i class="fas fa-search"></i>
                            </button>
                            <button class="search-close" onclick="toggleSearch()">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>

                    <!-- Mobile Menu -->
                    <div class="mobile-menu" id="mobile-menu">
                        <div class="mobile-menu-header">
                            <h3>منو</h3>
                            <button class="mobile-menu-close" onclick="toggleMobileMenu()">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                        <ul class="mobile-nav-menu">
                            <li><a href="${basePath}index.html" onclick="toggleMobileMenu()" id="mobile-home-link">صفحه اصلی</a></li>
                            <li><a href="${basePath}pages/products.html" onclick="toggleMobileMenu()" id="mobile-products-link">محصولات</a></li>
                            <li><a href="${basePath}pages/about.html" onclick="toggleMobileMenu()" id="mobile-about-link">درباره ما</a></li>
                            <li><a href="${basePath}pages/contact.html" onclick="toggleMobileMenu()" id="mobile-contact-link">تماس با ما</a></li>
                        </ul>
                        <div class="mobile-actions">
                            <a href="${basePath}pages/cart.html" class="mobile-action-btn" id="mobile-cart-link">
                                <i class="fas fa-shopping-cart"></i>
                                سبد خرید
                            </a>
                            <a href="#" class="mobile-action-btn" onclick="showFavorites(); toggleMobileMenu()">
                                <i class="fas fa-heart"></i>
                                علاقه‌مندی‌ها
                            </a>
                            <a href="${basePath}pages/auth.html" class="mobile-action-btn" onclick="toggleMobileMenu()" id="mobile-login-link">
                                <i class="fas fa-user"></i>
                                ورود / ثبت نام
                            </a>
                            <a href="${basePath}admin/dashboard.html" class="mobile-action-btn" onclick="toggleMobileMenu()" id="mobile-admin-link" style="display: none;">
                                <i class="fas fa-cog"></i>
                                پنل مدیریت
                            </a>
                        </div>
                    </div>
                </header>
            `,
            footer: `
                <footer class="modern-footer">
                    <div class="footer-background"></div>
                    <div class="footer-container">
                        <!-- Main Footer Content -->
                        <div class="footer-content">
                            <!-- Company Info -->
                            <div class="footer-section">
                                <div class="footer-logo">
                                    <div class="logo-icon">
                                        <i class="fas fa-shopping-bag"></i>
                                    </div>
                                    <span>فروشگاه مدرن</span>
                                </div>
                                <p class="footer-description">
                                    بهترین محصولات را با کیفیت بالا و قیمت مناسب از ما بخواهید. 
                                    تجربه‌ای متفاوت در خرید آنلاین
                                </p>
                                <div class="social-links">
                                    <a href="#" class="social-link" title="اینستاگرام">
                                        <i class="fab fa-instagram"></i>
                                    </a>
                                    <a href="#" class="social-link" title="تلگرام">
                                        <i class="fab fa-telegram"></i>
                                    </a>
                                    <a href="#" class="social-link" title="واتساپ">
                                        <i class="fab fa-whatsapp"></i>
                                    </a>
                                    <a href="#" class="social-link" title="لینکدین">
                                        <i class="fab fa-linkedin"></i>
                                    </a>
                                </div>
                            </div>

                            <!-- Quick Links -->
                            <div class="footer-section">
                                <h3 class="footer-title">دسترسی سریع</h3>
                                <ul class="footer-links">
                                    <li><a href="${basePath}index.html" class="footer-link">صفحه اصلی</a></li>
                                    <li><a href="${basePath}pages/products.html" class="footer-link">محصولات</a></li>
                                    <li><a href="${basePath}pages/about.html" class="footer-link">درباره ما</a></li>
                                    <li><a href="${basePath}pages/contact.html" class="footer-link">تماس با ما</a></li>
                                    <li><a href="${basePath}pages/cart.html" class="footer-link">سبد خرید</a></li>
                                </ul>
                            </div>

                            <!-- Customer Service -->
                            <div class="footer-section">
                                <h3 class="footer-title">خدمات مشتریان</h3>
                                <ul class="footer-links">
                                    <li><a href="#" class="footer-link">راهنمای خرید</a></li>
                                    <li><a href="#" class="footer-link">شرایط بازگشت</a></li>
                                    <li><a href="#" class="footer-link">گارانتی محصولات</a></li>
                                    <li><a href="#" class="footer-link">سوالات متداول</a></li>
                                    <li><a href="#" class="footer-link">پشتیبانی آنلاین</a></li>
                                </ul>
                            </div>

                            <!-- Contact Info -->
                            <div class="footer-section">
                                <h3 class="footer-title">اطلاعات تماس</h3>
                                <div class="contact-info">
                                    <div class="contact-item">
                                        <i class="fas fa-phone"></i>
                                        <span>۰۲۱-۱۲۳۴۵۶۷۸</span>
                                    </div>
                                    <div class="contact-item">
                                        <i class="fas fa-mobile-alt"></i>
                                        <span>۰۹۱۲-۱۲۳۴۵۶۷</span>
                                    </div>
                                    <div class="contact-item">
                                        <i class="fas fa-envelope"></i>
                                        <span>info@shop.com</span>
                                    </div>
                                    <div class="contact-item">
                                        <i class="fas fa-map-marker-alt"></i>
                                        <span>تهران، خیابان ولیعصر، پلاک ۱۲۳</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Footer Bottom -->
                        <div class="footer-bottom">
                            <div class="footer-bottom-content">
                                <p class="copyright">
                                    &copy; ۱۴۰۲ فروشگاه آنلاین مدرن. تمامی حقوق محفوظ است.
                                </p>
                                <div class="footer-bottom-links">
                                    <a href="#" class="footer-bottom-link">حریم خصوصی</a>
                                    <a href="#" class="footer-bottom-link">شرایط استفاده</a>
                                    <a href="#" class="footer-bottom-link">نقشه سایت</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </footer>
            `
        };
        return fallbacks[componentName] || '';
    }

    // Insert component into DOM
    insertComponent(componentName, targetSelector) {
        const target = document.querySelector(targetSelector);
        if (!target) {
            console.error(`Target selector "${targetSelector}" not found`);
            return;
        }

        this.loadComponent(componentName).then(html => {
            target.innerHTML = html;
            this.initializeComponent(componentName);
        });
    }

    // Initialize component after insertion
    initializeComponent(componentName) {
        switch (componentName) {
            case 'header':
                this.initializeHeader();
                break;
            case 'footer':
                this.initializeFooter();
                break;
        }
    }

    // Initialize header functionality
    initializeHeader() {
        // Set active navigation link
        const activeLink = document.querySelector(`[data-page="${this.currentPage}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }

        // Fix relative paths for navigation links
        this.fixNavigationPaths();

        // Mobile menu toggle
        const hamburger = document.querySelector('.hamburger');
        const navMenu = document.querySelector('.nav-menu');
        
        if (hamburger && navMenu) {
            hamburger.addEventListener('click', () => {
                hamburger.classList.toggle('active');
                navMenu.classList.toggle('active');
            });

            // Close menu when clicking on a link (mobile)
            const navLinks = document.querySelectorAll('.nav-link');
            navLinks.forEach(link => {
                link.addEventListener('click', () => {
                    hamburger.classList.remove('active');
                    navMenu.classList.remove('active');
                });
            });
        }

        // Update cart and favorites count
        this.updateCounters();
        
        // Update authentication UI
        this.updateAuthUI();
    }

    // Improved path fixing utility
    fixRelativePaths(selector) {
        // Get the base URL for the project
        const currentPath = window.location.pathname;
        const projectBase = currentPath.includes('/online%20shop/') ? '/online%20shop/' : '/';
        
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => {
            const href = element.getAttribute('href');
            if (href && !href.startsWith('http') && !href.startsWith('#')) {
                if (href === 'index.html') {
                    element.setAttribute('href', projectBase + 'index.html');
                } else if (href.startsWith('pages/')) {
                    element.setAttribute('href', projectBase + href);
                } else if (href.startsWith('admin/')) {
                    element.setAttribute('href', projectBase + href);
                } else if (!href.startsWith('/')) {
                    element.setAttribute('href', projectBase + 'pages/' + href);
                }
            }
        });
    }

    // Fix navigation paths based on current page location
    fixNavigationPaths() {
        if (window.pathManager) {
            window.pathManager.fixAllNavigationLinks();
        } else {
            console.warn('Path Manager not available, using fallback method');
            // Fallback method
            const currentPath = window.location.pathname;
            const projectBase = currentPath.includes('/online%20shop/') ? '/online%20shop/' : '/';
            
            // Fix all navigation links with absolute paths
            const navLinks = document.querySelectorAll('.nav-link, .cart-icon, #login-link, #mobile-login-link, #admin-link, #mobile-admin-link');
            navLinks.forEach(link => {
                const href = link.getAttribute('href');
                if (href && !href.startsWith('http') && !href.startsWith('#')) {
                    if (href === 'index.html') {
                        link.setAttribute('href', projectBase + 'index.html');
                    } else if (href.startsWith('pages/')) {
                        link.setAttribute('href', projectBase + href);
                    } else if (href.startsWith('admin/')) {
                        link.setAttribute('href', projectBase + href);
                    } else if (href === 'cart.html' || href === 'auth.html') {
                        link.setAttribute('href', projectBase + 'pages/' + href);
                    }
                }
            });
        }
    }

    // Initialize footer functionality
    initializeFooter() {
        // Fix footer links paths
        this.fixFooterPaths();
        
        // Add any footer-specific functionality here
        const footerLinks = document.querySelectorAll('.footer-section a');
        footerLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                // Add smooth scrolling for anchor links
                const href = link.getAttribute('href');
                if (href.startsWith('#')) {
                    e.preventDefault();
                    const target = document.querySelector(href);
                    if (target) {
                        target.scrollIntoView({ behavior: 'smooth' });
                    }
                }
            });
        });
    }

    // Fix footer paths based on current page location
    fixFooterPaths() {
        this.fixRelativePaths('.footer-section a');
    }

    // Update cart and favorites counters
    updateCounters() {
        // Get cart count from localStorage
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const cartCount = document.querySelector('.cart-count');
        if (cartCount) {
            if (cart.length > 0) {
                cartCount.textContent = cart.length;
                cartCount.style.display = 'flex';
            } else {
                cartCount.style.display = 'none';
            }
        }

        // Get favorites count from localStorage
        const favorites = JSON.parse(localStorage.getItem('favorites')) || [];
        const favoritesCount = document.querySelector('.favorites-count');
        if (favoritesCount) {
            if (favorites.length > 0) {
                favoritesCount.textContent = favorites.length;
                favoritesCount.style.display = 'flex';
            } else {
                favoritesCount.style.display = 'none';
            }
        }
    }
    
    // Update authentication UI based on user status
    updateAuthUI() {
        // Use the new localStorage-based authentication system
        const userSession = localStorage.getItem('user_session');
        let user = null;
        
        if (userSession) {
            try {
                const session = JSON.parse(userSession);
                user = session.user;
            } catch (error) {
                console.error('Error parsing user session:', error);
                localStorage.removeItem('user_session');
            }
        }
        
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
            
            // Show dashboard links
            if (dashboardLink) dashboardLink.style.display = 'flex';
            if (mobileDashboardLink) mobileDashboardLink.style.display = 'block';
            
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
            
            // Show admin link if user is admin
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
    
    // Show user menu
    showUserMenu() {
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
    
    // User menu functions
    showUserProfile() {
        this.showNotification('بخش پروفایل در حال توسعه است', 'info');
    }
    
    showUserOrders() {
        this.showNotification('بخش سفارشات در حال توسعه است', 'info');
    }
    
    // Make functions globally available
    makeGlobalFunctions() {
        window.showUserProfile = () => this.showUserProfile();
        window.showUserOrders = () => this.showUserOrders();
        window.logoutUser = () => this.logoutUser();
        
        // Make auth functions globally available
        if (typeof window.switchTab === 'undefined') {
            window.switchTab = function(tabName) {
                const tabs = document.querySelectorAll('.auth-tab');
                const forms = document.querySelectorAll('.auth-form');
                
                // Remove active class from all tabs and forms
                tabs.forEach(tab => tab.classList.remove('active'));
                forms.forEach(form => form.classList.remove('active'));
                
                // Add active class to selected tab and form
                document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
                document.getElementById(`${tabName}-form`).classList.add('active');
                
                // Clear any error messages
                if (typeof window.clearErrorMessages === 'function') {
                    window.clearErrorMessages();
                }
            };
        }
        
        if (typeof window.togglePassword === 'undefined') {
            window.togglePassword = function(inputId) {
                const input = document.getElementById(inputId);
                const toggleBtn = input.parentElement.querySelector('.password-toggle i');
                
                if (input.type === 'password') {
                    input.type = 'text';
                    toggleBtn.className = 'fas fa-eye-slash';
                } else {
                    input.type = 'password';
                    toggleBtn.className = 'fas fa-eye';
                }
            };
        }
        
        // Mobile menu functions
        if (typeof window.toggleMobileMenu === 'undefined') {
            window.toggleMobileMenu = function() {
                const mobileMenu = document.querySelector('.mobile-menu');
                if (mobileMenu) {
                    mobileMenu.classList.toggle('active');
                    document.body.classList.toggle('mobile-menu-open');
                }
            };
        }
        
        if (typeof window.closeAdminSidebar === 'undefined') {
            window.closeAdminSidebar = function() {
                const sidebar = document.querySelector('.admin-sidebar');
                if (sidebar) {
                    sidebar.classList.remove('active');
                }
                const overlay = document.querySelector('.sidebar-overlay');
                if (overlay) {
                    overlay.classList.remove('active');
                }
            };
        }
        
        if (typeof window.toggleAdminSidebar === 'undefined') {
            window.toggleAdminSidebar = function() {
                const sidebar = document.querySelector('.admin-sidebar');
                const overlay = document.querySelector('.sidebar-overlay');
                if (sidebar) {
                    sidebar.classList.toggle('active');
                }
                if (overlay) {
                    overlay.classList.toggle('active');
                }
            };
        }
        
        // Auth form handlers
        if (typeof window.handleLogin === 'undefined') {
            window.handleLogin = function(event) {
                event.preventDefault();
                
                const form = event.target;
                const email = form.querySelector('#login-email').value.trim();
                const password = form.querySelector('#login-password').value;
                const remember = form.querySelector('input[name="remember"]').checked;
                
                // Show loading state
                const submitBtn = form.querySelector('.auth-btn');
                if (typeof window.setButtonLoading === 'function') {
                    window.setButtonLoading(submitBtn, true);
                }
                
                // Use API to authenticate user
                if (window.api && window.api.login) {
                    window.api.login(email, password).then(response => {
                        if (response.success) {
                            // Store user session
                            const userSession = {
                                user: response.user,
                                token: response.token,
                                remember: remember
                            };
                            
                            if (window.sessionManager) {
                                window.sessionManager.setSession(userSession);
                            }
                            
                            // Trigger login event for cart sync
                            document.dispatchEvent(new CustomEvent('userLoggedIn', {
                                detail: { user: response.user }
                            }));
                            
                            // Redirect based on role - DISABLED to prevent loops
                            // if (typeof window.redirectBasedOnRole === 'function') {
                            //     window.redirectBasedOnRole();
                            // }
                        } else {
                            if (typeof window.showError === 'function') {
                                window.showError(response.message || 'خطا در ورود');
                            }
                        }
                    }).catch(error => {
                        console.error('Login error:', error);
                        if (typeof window.showError === 'function') {
                            window.showError('خطا در ارتباط با سرور');
                        }
                    }).finally(() => {
                        if (typeof window.setButtonLoading === 'function') {
                            window.setButtonLoading(submitBtn, false);
                        }
                    });
                }
            };
        }
        
        if (typeof window.handleRegister === 'undefined') {
            window.handleRegister = function(event) {
                event.preventDefault();
                
                const form = event.target;
                const userData = {
                    name: form.querySelector('#register-name').value.trim(),
                    email: form.querySelector('#register-email').value.trim(),
                    phone: form.querySelector('#register-phone').value.trim(),
                    password: form.querySelector('#register-password').value
                };
                
                // Remove confirmPassword from the data sent to API
                // It's only used for validation on the client side
                
                // Show loading state
                const submitBtn = form.querySelector('.auth-btn');
                if (typeof window.setButtonLoading === 'function') {
                    window.setButtonLoading(submitBtn, true);
                }
                
                // Use API to register user
                if (window.api && window.api.register) {
                    window.api.register(userData).then(response => {
                        if (response.success) {
                            if (typeof window.showNotification === 'function') {
                                window.showNotification('ثبت نام با موفقیت انجام شد', 'success');
                            }
                            // Switch to login tab
                            if (typeof window.switchTab === 'function') {
                                window.switchTab('login');
                            }
                        } else {
                            if (typeof window.showError === 'function') {
                                window.showError(response.message || 'خطا در ثبت نام');
                            }
                        }
                    }).catch(error => {
                        console.error('Register error:', error);
                        if (typeof window.showError === 'function') {
                            window.showError('خطا در ارتباط با سرور');
                        }
                    }).finally(() => {
                        if (typeof window.setButtonLoading === 'function') {
                            window.setButtonLoading(submitBtn, false);
                        }
                    });
                }
            };
        }
        
        // Utility functions
        if (typeof window.setButtonLoading === 'undefined') {
            window.setButtonLoading = function(button, loading) {
                if (!button) return;
                
                if (loading) {
                    button.disabled = true;
                    button.dataset.originalText = button.innerHTML;
                    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> در حال پردازش...';
                } else {
                    button.disabled = false;
                    button.innerHTML = button.dataset.originalText || 'ورود';
                }
            };
        }
        
        if (typeof window.showError === 'undefined') {
            window.showError = function(message) {
                // Remove existing errors
                const existingErrors = document.querySelectorAll('.auth-error');
                existingErrors.forEach(error => error.remove());
                
                // Create error element
                const errorDiv = document.createElement('div');
                errorDiv.className = 'auth-error';
                errorDiv.innerHTML = `
                    <div class="error-content">
                        <i class="fas fa-exclamation-circle"></i>
                        <span>${message}</span>
                        <button onclick="this.parentElement.parentElement.remove()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                `;
                
                // Add to auth container
                const authContainer = document.querySelector('.auth-container');
                if (authContainer) {
                    authContainer.insertBefore(errorDiv, authContainer.firstChild);
                }
                
                // Auto remove after 5 seconds
                setTimeout(() => {
                    if (errorDiv.parentElement) {
                        errorDiv.remove();
                    }
                }, 5000);
            };
        }
        
        if (typeof window.showNotification === 'undefined') {
            window.showNotification = function(message, type = 'info') {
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
            };
        }
        
        if (typeof window.clearErrorMessages === 'undefined') {
            window.clearErrorMessages = function() {
                // Remove auth errors
                const authErrors = document.querySelectorAll('.auth-error');
                authErrors.forEach(error => error.remove());
                
                // Remove field errors
                const fieldErrors = document.querySelectorAll('.field-error');
                fieldErrors.forEach(error => error.remove());
                
                // Remove error classes
                const errorFields = document.querySelectorAll('.auth-form input.error');
                errorFields.forEach(field => field.classList.remove('error'));
            };
        }
        
        if (typeof window.redirectBasedOnRole === 'undefined') {
            window.redirectBasedOnRole = function() {
                const userSession = window.sessionManager ? window.sessionManager.getSession() : null;
                if (userSession && userSession.user) {
                    if (userSession.user.role === 'admin' || userSession.user.is_admin) {
                        window.location.href = '../admin/dashboard.html';
                    } else {
                        window.location.href = '../index.html';
                    }
                } else {
                    window.location.href = '../index.html';
                }
            };
        }
        
        // Admin functions
        if (typeof window.showSection === 'undefined') {
            window.showSection = function(sectionName) {
                // Hide all sections
                const sections = document.querySelectorAll('.admin-section');
                sections.forEach(section => section.style.display = 'none');
                
                // Show selected section
                const targetSection = document.getElementById(sectionName);
                if (targetSection) {
                    targetSection.style.display = 'block';
                }
                
                // Update active nav link
                const navLinks = document.querySelectorAll('.admin-nav-link');
                navLinks.forEach(link => link.classList.remove('active'));
                
                const activeLink = document.querySelector(`[onclick="showSection('${sectionName}')"]`);
                if (activeLink) {
                    activeLink.classList.add('active');
                }
            };
        }
        
        if (typeof window.closeModal === 'undefined') {
            window.closeModal = function(modalId) {
                const modal = document.getElementById(modalId);
                if (modal) {
                    modal.style.display = 'none';
                }
            };
        }
        
        // User dropdown functions
        if (typeof window.toggleUserDropdown === 'undefined') {
            window.toggleUserDropdown = function() {
                const dropdown = document.getElementById('user-dropdown');
                if (dropdown) {
                    dropdown.classList.toggle('active');
                }
            };
        }
        
        if (typeof window.closeUserDropdown === 'undefined') {
            window.closeUserDropdown = function() {
                const dropdown = document.getElementById('user-dropdown');
                if (dropdown) {
                    dropdown.classList.remove('active');
                }
            };
        }
        
        // Add click outside handler for user dropdown
        document.addEventListener('click', function(event) {
            const userDropdown = document.getElementById('user-dropdown');
            const userBtn = document.getElementById('user-btn');
            
            if (userDropdown && userBtn) {
                if (!userDropdown.contains(event.target) && !userBtn.contains(event.target)) {
                    userDropdown.classList.remove('active');
                }
            }
        });
    }
    
    // Logout function
    logoutUser() {
        // Clear all authentication data
        localStorage.removeItem('user_session');
        localStorage.removeItem('remembered_credentials');
        
        // Update UI
        this.updateAuthUI();
        
        this.showNotification('خروج با موفقیت انجام شد', 'success');
        
        // Redirect to home page after a short delay
        setTimeout(() => {
            if (window.location.pathname.includes('/pages/')) {
                window.location.href = '../index.html';
            } else {
                window.location.href = './index.html';
            }
        }, 1500);
    }
    
    // Show notification function
    showNotification(message, type = 'info') {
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

    // Load all components
    async loadAllComponents() {
        try {
            console.log('Loading components...');
            
            // Load header and footer in parallel for better performance
            const [headerHtml, footerHtml] = await Promise.allSettled([
                this.loadComponent('header'),
                this.loadComponent('footer')
            ]);
            
            // Insert header
            const headerTarget = document.querySelector('#header-placeholder');
            if (headerTarget) {
                headerTarget.innerHTML = headerHtml.status === 'fulfilled' ? headerHtml.value : this.getFallbackComponent('header');
                this.initializeHeader();
                console.log('Header component loaded successfully');
            }
            
            // Insert footer
            const footerTarget = document.querySelector('#footer-placeholder');
            if (footerTarget) {
                footerTarget.innerHTML = footerHtml.status === 'fulfilled' ? footerHtml.value : this.getFallbackComponent('footer');
                this.initializeFooter();
                console.log('Footer component loaded successfully');
            }
            
            // Make global functions available
            this.makeGlobalFunctions();

        } catch (error) {
            console.error('Error loading components:', error);
            // Fallback to static components
            this.loadFallbackComponents();
        }
    }

    // Load fallback components when main loading fails
    loadFallbackComponents() {
        const headerTarget = document.querySelector('#header-placeholder');
        const footerTarget = document.querySelector('#footer-placeholder');
        
        if (headerTarget) {
            headerTarget.innerHTML = this.getFallbackComponent('header');
            this.initializeHeader();
        }
        
        if (footerTarget) {
            footerTarget.innerHTML = this.getFallbackComponent('footer');
            this.initializeFooter();
        }
    }
}

// Initialize component loader when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded - Initializing Component Loader');
    window.componentLoader = new ComponentLoader();
    window.componentLoader.loadAllComponents();
});

// Export for use in other files
window.ComponentLoader = ComponentLoader;

// Export for use in other files
window.ComponentLoader = ComponentLoader; 