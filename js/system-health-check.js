/**
 * System Health Check - بررسی سلامت سیستم
 * This file checks if all required components are loaded properly
 */

(function() {
    'use strict';
    
    let healthChecks = [];
    
    function addHealthCheck(name, testFunction) {
        healthChecks.push({ name, test: testFunction });
    }
    
    function runHealthChecks() {
        console.log('🏥 Running System Health Checks...');
        
        let passedChecks = 0;
        let totalChecks = healthChecks.length;
        
        healthChecks.forEach(check => {
            try {
                const result = check.test();
                if (result) {
                    console.log(`✅ ${check.name}: PASSED`);
                    passedChecks++;
                } else {
                    console.warn(`⚠️ ${check.name}: FAILED`);
                }
            } catch (error) {
                console.error(`❌ ${check.name}: ERROR -`, error.message);
            }
        });
        
        const healthScore = Math.round((passedChecks / totalChecks) * 100);
        console.log(`🎯 System Health Score: ${healthScore}% (${passedChecks}/${totalChecks})`);
        
        if (healthScore >= 80) {
            console.log('🎉 System is healthy and ready!');
        } else if (healthScore >= 60) {
            console.warn('⚠️ System has some issues but should work');
        } else {
            console.error('🚨 System has critical issues!');
        }
        
        return { score: healthScore, passed: passedChecks, total: totalChecks };
    }
    
    // Define health checks
    addHealthCheck('Path Manager', () => {
        return typeof window.pathManager === 'object' && 
               typeof window.pathManager.getPagePath === 'function';
    });
    
    addHealthCheck('API Manager', () => {
        return typeof window.api === 'object' && 
               typeof window.api.getProducts === 'function';
    });
    
    addHealthCheck('Global Functions', () => {
        return typeof window.showNotification === 'function' &&
               typeof window.logoutUser === 'function';
    });
    
    addHealthCheck('Local Storage', () => {
        try {
            localStorage.setItem('__test__', 'test');
            localStorage.removeItem('__test__');
            return true;
        } catch (e) {
            return false;
        }
    });
    
    addHealthCheck('DOM Ready', () => {
        return document.readyState === 'complete' || document.readyState === 'interactive';
    });
    
    addHealthCheck('Required Elements', () => {
        const requiredElements = [
            'header-placeholder',
            'footer-placeholder'
        ];
        
        return requiredElements.every(id => document.getElementById(id) !== null);
    });
    
    addHealthCheck('Font Loading', () => {
        // Check if fonts are loading or loaded
        if ('fonts' in document) {
            return document.fonts.status === 'loaded' || document.fonts.status === 'loading';
        }
        return true; // Fallback for browsers without Font Loading API
    });
    
    addHealthCheck('Navigation Links', () => {
        const pathManager = window.pathManager;
        if (!pathManager) return false;
        
        const testPages = ['home', 'products', 'about', 'contact', 'user-dashboard'];
        return testPages.every(page => {
            const path = pathManager.getPagePath(page);
            return path && path !== '#';
        });
    });
    
    // Auto-run checks when DOM is ready
    function autoRunChecks() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                setTimeout(runHealthChecks, 1000); // Wait a bit for all scripts to load
            });
        } else {
            setTimeout(runHealthChecks, 1000);
        }
    }
    
    // Make functions globally available for manual testing
    window.systemHealthCheck = {
        run: runHealthChecks,
        add: addHealthCheck
    };
    
    // Auto-run in development (can be disabled in production)
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        autoRunChecks();
    }
    
})();