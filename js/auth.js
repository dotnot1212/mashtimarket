// Authentication System JavaScript - Updated for MySQL API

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

// Initialize authentication system
document.addEventListener('DOMContentLoaded', function() {
    initializeAuth();
});

// Initialize authentication
function initializeAuth() {
    // Add event listeners for form validation
    setupFormValidation();
}

// Setup form validation
function setupFormValidation() {
    // Real-time password validation for registration
    const registerPassword = document.getElementById('register-password');
    const registerConfirmPassword = document.getElementById('register-confirm-password');
    
    if (registerPassword && registerConfirmPassword) {
        registerConfirmPassword.addEventListener('input', function() {
            validatePasswordMatch();
        });
        
        registerPassword.addEventListener('input', function() {
            validatePasswordStrength();
        });
    }
    
    // Email validation
    const emailInputs = document.querySelectorAll('input[type="email"]');
    emailInputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateEmail(this);
        });
    });
}

// Validation functions
function validateLoginInputs(email, password) {
    if (!email || !password) {
        showError('لطفاً تمام فیلدها را پر کنید');
        return false;
    }
    
    if (!isValidEmail(email)) {
        showError('لطفاً یک ایمیل معتبر وارد کنید');
        return false;
    }
    
    if (password.length < 6) {
        showError('رمز عبور باید حداقل 6 کاراکتر باشد');
        return false;
    }
    
    return true;
}

function validateRegistrationInputs(userData) {
    if (!userData.name || !userData.email || !userData.phone || !userData.password || !userData.confirmPassword) {
        showError('لطفاً تمام فیلدها را پر کنید');
        return false;
    }
    
    if (!isValidEmail(userData.email)) {
        showError('لطفاً یک ایمیل معتبر وارد کنید');
        return false;
    }
    
    if (userData.password.length < 6) {
        showError('رمز عبور باید حداقل 6 کاراکتر باشد');
        return false;
    }
    
    if (userData.password !== userData.confirmPassword) {
        showError('رمز عبور و تکرار آن یکسان نیستند');
        return false;
    }
    
    if (userData.phone.length < 10) {
        showError('لطفاً شماره موبایل معتبر وارد کنید');
        return false;
    }
    
    return true;
}

function validateEmail(input) {
    const email = input.value.trim();
    if (email && !isValidEmail(email)) {
        showFieldError(input.id, 'لطفاً یک ایمیل معتبر وارد کنید');
    } else {
        clearFieldError(input.id);
    }
}

function validatePasswordStrength() {
    const password = document.getElementById('register-password');
    if (!password) return;
    
    const passwordValue = password.value;
    const strength = getPasswordStrength(passwordValue);
    
    // Remove existing indicator
    const existingIndicator = document.querySelector('.password-strength');
    if (existingIndicator) {
        existingIndicator.remove();
    }
    
    if (passwordValue.length > 0) {
        const indicator = createPasswordStrengthIndicator();
        password.parentElement.appendChild(indicator);
    updatePasswordStrengthIndicator(strength);
    }
}

function validatePasswordMatch() {
    const password = document.getElementById('register-password');
    const confirmPassword = document.getElementById('register-confirm-password');
    
    if (!password || !confirmPassword) return;
    
    if (confirmPassword.value && password.value !== confirmPassword.value) {
        showFieldError('register-confirm-password', 'رمز عبور و تکرار آن یکسان نیستند');
    } else {
        clearFieldError('register-confirm-password');
    }
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function getPasswordStrength(password) {
    let strength = 0;
    
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    if (strength < 2) return 'weak';
    if (strength < 4) return 'medium';
    return 'strong';
}

function createPasswordStrengthIndicator() {
    const indicator = document.createElement('div');
    indicator.className = 'password-strength';
    indicator.innerHTML = `
        <div class="strength-bar">
            <div class="strength-fill"></div>
        </div>
        <span class="strength-text"></span>
    `;
    return indicator;
}

function updatePasswordStrengthIndicator(strength) {
    const fill = document.querySelector('.strength-fill');
    const text = document.querySelector('.strength-text');
    
    if (!fill || !text) return;
    
    const strengthMap = {
        weak: { width: '33%', color: '#ff4444', text: 'ضعیف' },
        medium: { width: '66%', color: '#ffaa00', text: 'متوسط' },
        strong: { width: '100%', color: '#00aa00', text: 'قوی' }
    };
    
    const config = strengthMap[strength] || strengthMap.weak;
    fill.style.width = config.width;
    fill.style.backgroundColor = config.color;
    text.textContent = config.text;
    text.style.color = config.color;
}

// Check authentication status
function checkAuthStatus() {
    const userSession = localStorage.getItem('user_session');
    if (userSession) {
        try {
            const session = JSON.parse(userSession);
            if (session.user && session.token) {
        updateAuthUI();
                return true;
            }
        } catch (error) {
            console.error('Error parsing user session:', error);
            localStorage.removeItem('user_session');
        }
    }
    return false;
}

// Note: updateAuthUI function is now in global-auth.js

// Handle login form submission
async function handleLogin(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const email = formData.get('email');
    const password = formData.get('password');
    const remember = formData.get('remember');
    
    if (!validateLoginInputs(email, password)) {
        return;
    }
    
                        // Show loading - DISABLED
                    // if (window.loadingManager) {
                    //     window.loadingManager.showLoadingWithText('در حال ورود به حساب کاربری...', 'login');
                    // }
    
    try {
        const response = await fetch(getApiPath(), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'login',
                email: email,
                password: password
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Store credentials if remember is checked
            if (remember) {
                localStorage.setItem('remembered_credentials', JSON.stringify({
                    email: email,
                    password: password
                }));
            } else {
                localStorage.removeItem('remembered_credentials');
            }
            
            // Use the new function to handle successful login
            handleSuccessfulLogin(data.data, data.session_id);
            
        } else {
            showError(data.error || 'خطا در ورود');
        }
        
    } catch (error) {
        console.error('Login error:', error);
        showError('خطا در ارتباط با سرور');
                        } finally {
                        // Hide loading - DISABLED
                        // if (window.loadingManager) {
                        //     window.loadingManager.hideLoading('login');
                        // }
                    }
}

// Handle registration form submission
async function handleRegister(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const userData = {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        password: formData.get('password'),
        confirmPassword: formData.get('confirmPassword')
    };
    
    if (!validateRegistrationInputs(userData)) {
        return;
    }
    
                        // Show loading - DISABLED
                    // if (window.loadingManager) {
                    //     window.loadingManager.showLoadingWithText('در حال ثبت نام...', 'register');
                    // }
    
    try {
        const response = await fetch(getApiPath(), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'register',
                name: userData.name,
                email: userData.email,
                phone: userData.phone,
                password: userData.password
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Store user session in localStorage
            const userSession = {
                user: data.data,
                token: data.session_id,
                timestamp: Date.now()
            };
            
            localStorage.setItem('user_session', JSON.stringify(userSession));
            
            // Store credentials for automatic login
            localStorage.setItem('remembered_credentials', JSON.stringify({
                email: userData.email,
                password: userData.password
            }));
            
            // Update UI immediately
            updateAuthUI();
            
            showSuccess('ثبت نام با موفقیت انجام شد');
            
            // Redirect disabled to prevent loops
            // setTimeout(() => {
            //     if (window.location.pathname.includes('/pages/')) {
            //         window.location.href = '../index.html';
            //     } else {
            //         window.location.href = './index.html';
            //     }
            // }, 2000);
            
        } else {
            showError(data.error || 'خطا در ثبت نام');
        }
        
    } catch (error) {
        console.error('Registration error:', error);
        showError('خطا در ارتباط با سرور');
                        } finally {
                        // Hide loading - DISABLED
                        // if (window.loadingManager) {
                        //     window.loadingManager.hideLoading('register');
                        // }
                    }
}

// Logout user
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
        
        // Clear all authentication data
        localStorage.removeItem('user_session');
        localStorage.removeItem('remembered_credentials');
        
        // Update UI
        updateAuthUI();
        
        showSuccess('خروج با موفقیت انجام شد');
        
        // Redirect to home page after a short delay
        setTimeout(() => {
            if (window.location.pathname.includes('/pages/')) {
                window.location.href = '../index.html';
            } else {
                window.location.href = './index.html';
            }
        }, 1500);
        
    } catch (error) {
        console.error('Logout error:', error);
        
        // Even if API call fails, clear local data
        localStorage.removeItem('user_session');
        localStorage.removeItem('remembered_credentials');
        updateAuthUI();
        
        showSuccess('خروج با موفقیت انجام شد');
        
        // Redirect to home page
        setTimeout(() => {
            if (window.location.pathname.includes('/pages/')) {
                window.location.href = '../index.html';
            } else {
                window.location.href = './index.html';
            }
        }, 1500);
    }
}

// Redirect based on user role - ONLY CALL EXPLICITLY, NOT AUTOMATICALLY
// This function should only be called when user explicitly logs in or clicks dashboard link
// DO NOT call this function automatically on page load to prevent redirect loops
function redirectBasedOnRole() {
    const userSession = localStorage.getItem('user_session');
    if (!userSession) return;
    
    try {
        const session = JSON.parse(userSession);
        const user = session.user;
        
        // Check if we're already on the correct page to prevent loops
        const currentPath = window.location.pathname;
        
        // Add a flag to prevent multiple redirects
        if (session.redirecting) {
            return;
        }
        
        // Check if user is admin (from admins table)
        if (user.role === 'admin' || user.role === 'super_admin' || user.user_type === 'admin') {
            // If already on admin dashboard, don't redirect
            if (currentPath.includes('/admin/dashboard.html')) {
                return;
            }
            
            // Use safe redirect only when explicitly called
            if (currentPath.includes('/pages/')) {
                safeRedirect('../admin/dashboard.html');
            } else {
                safeRedirect('./admin/dashboard.html');
            }
        } else {
            // If already on user dashboard, don't redirect
            if (currentPath.includes('/pages/user-dashboard.html')) {
                return;
            }
            
            // Use safe redirect only when explicitly called
            if (currentPath.includes('/pages/')) {
                safeRedirect('user-dashboard.html');
            } else {
                safeRedirect('./pages/user-dashboard.html');
            }
        }
    } catch (error) {
        console.error('Error redirecting user:', error);
    }
}

// Clear redirect flags when user reaches correct page
function clearRedirectFlags() {
    const userSession = localStorage.getItem('user_session');
    if (userSession) {
        try {
            const session = JSON.parse(userSession);
            if (session.redirecting) {
                delete session.redirecting;
                localStorage.setItem('user_session', JSON.stringify(session));
            }
        } catch (error) {
            console.error('Error clearing redirect flags:', error);
        }
    }
}

// Safe redirect function to prevent loops
function safeRedirect(destination) {
    const currentPath = window.location.pathname;
    
    // Don't redirect if already on the destination
    if (currentPath.includes(destination)) {
        return;
    }
    
    // Set a flag to prevent multiple redirects
    const userSession = localStorage.getItem('user_session');
    if (userSession) {
        try {
            const session = JSON.parse(userSession);
            session.redirecting = true;
            localStorage.setItem('user_session', JSON.stringify(session));
        } catch (error) {
            console.error('Error setting redirect flag:', error);
        }
    }
    
    // Perform redirect
    window.location.href = destination;
}

// Toggle password visibility
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const toggleBtn = input.parentElement.querySelector('.password-toggle i');
    
    if (input.type === 'password') {
        input.type = 'text';
        toggleBtn.className = 'fas fa-eye-slash';
    } else {
        input.type = 'password';
        toggleBtn.className = 'fas fa-eye';
    }
}

// Switch between login and register tabs
function switchTab(tabName) {
    const tabs = document.querySelectorAll('.auth-tab');
    const forms = document.querySelectorAll('.auth-form');
    
    tabs.forEach(tab => {
        tab.classList.remove('active');
        if (tab.dataset.tab === tabName) {
            tab.classList.add('active');
        }
    });
    
    forms.forEach(form => {
        form.classList.remove('active');
        if (form.id === `${tabName}-form`) {
            form.classList.add('active');
        }
    });
}

// Show success message
function showSuccess(message) {
    const notification = document.createElement('div');
    notification.className = 'notification notification-success';
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-check-circle"></i>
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

// Show error message
function showError(message) {
    const notification = document.createElement('div');
    notification.className = 'notification notification-error';
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-exclamation-circle"></i>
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
    }, 5000);
}

// Show field error
function showFieldError(fieldId, message) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    
    // Remove existing error
    clearFieldError(fieldId);
    
    // Add error class
    field.classList.add('error');
    
    // Create error message
    const errorMessage = document.createElement('div');
    errorMessage.className = 'field-error';
    errorMessage.textContent = message;
    
    field.parentElement.appendChild(errorMessage);
}

// Clear field error
function clearFieldError(fieldId) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    
    // Remove error class
    field.classList.remove('error');
    
    // Remove error message
    const errorMessage = field.parentElement.querySelector('.field-error');
    if (errorMessage) {
        errorMessage.remove();
    }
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

// Auto-login on page load if credentials are stored
function autoLogin() {
    const rememberedCredentials = localStorage.getItem('remembered_credentials');
    if (rememberedCredentials && !localStorage.getItem('user_session')) {
        try {
            const credentials = JSON.parse(rememberedCredentials);
            if (credentials.email && credentials.password) {
                // Auto-login with stored credentials
                handleAutoLogin(credentials.email, credentials.password);
            }
        } catch (error) {
            console.error('Error parsing remembered credentials:', error);
            localStorage.removeItem('remembered_credentials');
        }
    }
}

// Handle auto-login
async function handleAutoLogin(email, password) {
    try {
        const response = await fetch(getApiPath(), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'login',
                email: email,
                password: password
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Store user session
            const userSession = {
                user: data.data,
                token: data.session_id,
                timestamp: Date.now()
            };
            
            localStorage.setItem('user_session', JSON.stringify(userSession));
            updateAuthUI();
        } else {
            // Remove invalid credentials
            localStorage.removeItem('remembered_credentials');
        }
        
    } catch (error) {
        console.error('Auto-login error:', error);
        localStorage.removeItem('remembered_credentials');
    }
}

// Handle successful login and redirect
function handleSuccessfulLogin(userData, sessionId) {
    // Store user session in localStorage
    const userSession = {
        user: userData,
        token: sessionId,
        timestamp: Date.now()
    };
    
    localStorage.setItem('user_session', JSON.stringify(userSession));
    
    // Update UI immediately
    updateAuthUI();
    
    showSuccess('ورود با موفقیت انجام شد');
    
    // Redirect based on user role after a short delay
    setTimeout(() => {
        redirectBasedOnRole();
    }, 1500);
}

// Prevent automatic redirects - only update UI
function updateAuthUIOnly() {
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
        
        // Show admin links if user is admin
        if (user.role === 'admin' || user.is_admin) {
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

// Initialize auto-login
document.addEventListener('DOMContentLoaded', function() {
    autoLogin();
}); 