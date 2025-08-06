// Simple Auto-Login
// Only runs when user has remembered credentials
// DISABLED - User requested to remove auto-login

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
            
            // Update UI after a delay
            setTimeout(() => {
                if (typeof updateAuthUI === 'function') {
                    updateAuthUI();
                }
            }, 500);
        } else {
            // Remove invalid credentials
            localStorage.removeItem('remembered_credentials');
        }
        
    } catch (error) {
        console.error('Auto-login error:', error);
        localStorage.removeItem('remembered_credentials');
    }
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

// Initialize auto-login with delay - DISABLED
/*
document.addEventListener('DOMContentLoaded', function() {
    // Wait for page to fully load before auto-login
    setTimeout(() => {
        autoLogin();
    }, 2000);
});
*/ 