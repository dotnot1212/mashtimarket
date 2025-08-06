// Debug utilities for component loader
// This file should only be included in development

// Test function for debugging
window.testComponents = () => {
    console.log('Testing components...');
    console.log('Current URL:', window.location.href);
    console.log('Current pathname:', window.location.pathname);
    
    if (window.componentLoader) {
        window.componentLoader.loadComponent('header').then(html => {
            console.log('Header component loaded:', html.substring(0, 100) + '...');
        }).catch(error => {
            console.error('Header component failed:', error);
        });
        
        window.componentLoader.loadComponent('footer').then(html => {
            console.log('Footer component loaded:', html.substring(0, 100) + '...');
        }).catch(error => {
            console.error('Footer component failed:', error);
        });
    } else {
        console.error('Component loader not initialized');
    }
};

// Debug function to check current state
window.debugComponentState = () => {
    console.log('=== Component Debug Info ===');
    console.log('Current URL:', window.location.href);
    console.log('Current pathname:', window.location.pathname);
    console.log('Component loader exists:', !!window.componentLoader);
    console.log('Header placeholder exists:', !!document.querySelector('#header-placeholder'));
    console.log('Footer placeholder exists:', !!document.querySelector('#footer-placeholder'));
    console.log('==========================');
};

// Test component loading with different paths
window.testComponentPaths = () => {
    const paths = [
        'components/header.html',
        '../components/header.html',
        './components/header.html',
        '/components/header.html'
    ];
    
    paths.forEach(path => {
        fetch(path)
            .then(response => {
                console.log(`✅ ${path}: ${response.status} ${response.statusText}`);
            })
            .catch(error => {
                console.log(`❌ ${path}: ${error.message}`);
            });
    });
};

// Quick fix function
window.quickFix = () => {
    console.log('Applying quick fix...');
    if (window.componentLoader) {
        window.componentLoader.loadFallbackComponents();
    }
};

// Auto-fix on error
window.autoFixOnError = () => {
    console.log('Auto-fixing component loading issues...');
    
    const headerPlaceholder = document.querySelector('#header-placeholder');
    const footerPlaceholder = document.querySelector('#footer-placeholder');
    
    if (headerPlaceholder && headerPlaceholder.children.length === 0) {
        console.log('Header not loaded, applying fallback...');
        window.quickFix();
    }
    
    if (footerPlaceholder && footerPlaceholder.children.length === 0) {
        console.log('Footer not loaded, applying fallback...');
        window.quickFix();
    }
}; 