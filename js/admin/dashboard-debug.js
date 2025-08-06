// Admin Dashboard Debug Utility

class DashboardDebugger {
    constructor() {
        this.logs = [];
        this.errors = [];
        this.isEnabled = true;
        this.init();
    }

    init() {
        if (!this.isEnabled) return;
        
        console.log('🔧 Dashboard Debugger initialized');
        
        // Override console methods to capture logs
        this.overrideConsole();
        
        // Listen for DataManager events
        this.setupEventListeners();
        
        // Add debug panel to page
        this.createDebugPanel();
    }

    overrideConsole() {
        const originalLog = console.log;
        const originalError = console.error;
        const originalWarn = console.warn;

        console.log = (...args) => {
            this.logs.push({ type: 'log', message: args.join(' '), timestamp: new Date() });
            originalLog.apply(console, args);
        };

        console.error = (...args) => {
            this.errors.push({ type: 'error', message: args.join(' '), timestamp: new Date() });
            originalError.apply(console, args);
        };

        console.warn = (...args) => {
            this.logs.push({ type: 'warn', message: args.join(' '), timestamp: new Date() });
            originalWarn.apply(console, args);
        };
    }

    setupEventListeners() {
        // Listen for DataManager events
        window.addEventListener('dataManagerLoaded', (event) => {
            this.log('DataManager loaded successfully', 'success');
        });

        window.addEventListener('dataUpdated', (event) => {
            this.log(`Data updated: ${event.detail.type}`, 'info');
        });

        // Listen for errors
        window.addEventListener('error', (event) => {
            this.logError(`Global error: ${event.error?.message || event.message}`, event.error);
        });

        window.addEventListener('unhandledrejection', (event) => {
            this.logError(`Unhandled promise rejection: ${event.reason}`, event.reason);
        });
    }

    createDebugPanel() {
        // Only create debug panel in development
        if (window.location.hostname !== 'localhost' && !window.location.hostname.includes('127.0.0.1')) {
            return;
        }

        const debugPanel = document.createElement('div');
        debugPanel.id = 'debug-panel';
        debugPanel.innerHTML = `
            <div class="debug-header">
                <h3>🔧 Debug Panel</h3>
                <button onclick="window.dashboardDebugger.togglePanel()">Toggle</button>
                <button onclick="window.dashboardDebugger.clearLogs()">Clear</button>
            </div>
            <div class="debug-content">
                <div class="debug-section">
                    <h4>System Status</h4>
                    <div id="system-status"></div>
                </div>
                <div class="debug-section">
                    <h4>Recent Logs</h4>
                    <div id="recent-logs"></div>
                </div>
                <div class="debug-section">
                    <h4>Errors</h4>
                    <div id="error-logs"></div>
                </div>
            </div>
        `;

        // Add styles
        const styles = `
            <style>
                #debug-panel {
                    position: fixed;
                    bottom: 20px;
                    right: 20px;
                    width: 400px;
                    max-height: 500px;
                    background: #1a1a1a;
                    color: #fff;
                    border-radius: 10px;
                    box-shadow: 0 4px 20px rgba(0,0,0,0.3);
                    z-index: 10000;
                    font-family: monospace;
                    font-size: 12px;
                    overflow: hidden;
                }
                
                .debug-header {
                    background: #333;
                    padding: 10px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-bottom: 1px solid #555;
                }
                
                .debug-header h3 {
                    margin: 0;
                    font-size: 14px;
                }
                
                .debug-header button {
                    background: #555;
                    color: #fff;
                    border: none;
                    padding: 5px 10px;
                    border-radius: 3px;
                    cursor: pointer;
                    font-size: 11px;
                }
                
                .debug-content {
                    max-height: 400px;
                    overflow-y: auto;
                }
                
                .debug-section {
                    padding: 10px;
                    border-bottom: 1px solid #333;
                }
                
                .debug-section h4 {
                    margin: 0 0 10px 0;
                    font-size: 12px;
                    color: #ccc;
                }
                
                .debug-section div {
                    max-height: 100px;
                    overflow-y: auto;
                    background: #222;
                    padding: 5px;
                    border-radius: 3px;
                    font-size: 11px;
                    line-height: 1.4;
                }
                
                .log-entry {
                    margin-bottom: 5px;
                    padding: 2px 5px;
                    border-radius: 2px;
                }
                
                .log-entry.log { background: #1a3a1a; }
                .log-entry.warn { background: #3a3a1a; }
                .log-entry.error { background: #3a1a1a; color: #ff6b6b; }
                .log-entry.success { background: #1a3a1a; color: #6bff6b; }
                .log-entry.info { background: #1a1a3a; color: #6b6bff; }
            </style>
        `;

        document.head.insertAdjacentHTML('beforeend', styles);
        document.body.appendChild(debugPanel);

        // Update debug panel periodically
        setInterval(() => {
            this.updateDebugPanel();
        }, 2000);
    }

    updateDebugPanel() {
        if (!this.isEnabled) return;

        // Update system status
        const systemStatus = document.getElementById('system-status');
        if (systemStatus) {
            const status = this.getSystemStatus();
            systemStatus.innerHTML = Object.entries(status)
                .map(([key, value]) => `<div><strong>${key}:</strong> ${value}</div>`)
                .join('');
        }

        // Update recent logs
        const recentLogs = document.getElementById('recent-logs');
        if (recentLogs) {
            const recent = this.logs.slice(-10);
            recentLogs.innerHTML = recent
                .map(log => `<div class="log-entry ${log.type}">${log.timestamp.toLocaleTimeString()}: ${log.message}</div>`)
                .join('');
        }

        // Update error logs
        const errorLogs = document.getElementById('error-logs');
        if (errorLogs) {
            const errors = this.errors.slice(-5);
            errorLogs.innerHTML = errors
                .map(error => `<div class="log-entry error">${error.timestamp.toLocaleTimeString()}: ${error.message}</div>`)
                .join('');
        }
    }

    getSystemStatus() {
        return {
            'DataManager': window.dataManager ? (window.dataManager.isLoaded ? '✅ Loaded' : '⏳ Loading') : '❌ Not Found',
            'UserDatabase': window.userDatabase ? (window.userDatabase.isLoaded ? '✅ Loaded' : '⏳ Loading') : '❌ Not Found',
            'SessionManager': window.sessionManager ? '✅ Available' : '❌ Not Found',
            'Products': window.dataManager ? window.dataManager.cache.products.length : 'N/A',
            'Users': window.dataManager ? window.dataManager.cache.users.length : 'N/A',
            'Orders': window.dataManager ? window.dataManager.cache.orders.length : 'N/A',
            'Page': window.location.pathname,
            'Timestamp': new Date().toLocaleTimeString()
        };
    }

    log(message, type = 'log') {
        if (!this.isEnabled) return;
        
        this.logs.push({
            type,
            message,
            timestamp: new Date()
        });

        // Keep only last 100 logs
        if (this.logs.length > 100) {
            this.logs = this.logs.slice(-100);
        }
    }

    logError(message, error = null) {
        if (!this.isEnabled) return;
        
        this.errors.push({
            type: 'error',
            message: error ? `${message}: ${error.stack || error.message}` : message,
            timestamp: new Date(),
            error
        });

        // Keep only last 50 errors
        if (this.errors.length > 50) {
            this.errors = this.errors.slice(-50);
        }
    }

    togglePanel() {
        const panel = document.getElementById('debug-panel');
        if (panel) {
            panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
        }
    }

    clearLogs() {
        this.logs = [];
        this.errors = [];
        this.updateDebugPanel();
    }

    // Get debug information for troubleshooting
    getDebugInfo() {
        return {
            logs: this.logs,
            errors: this.errors,
            systemStatus: this.getSystemStatus(),
            localStorage: {
                products: localStorage.getItem('products'),
                users: localStorage.getItem('users'),
                orders: localStorage.getItem('orders'),
                userDatabase: localStorage.getItem('userDatabase')
            },
            sessionStorage: {
                currentUser: sessionStorage.getItem('currentUser')
            }
        };
    }

    // Export debug information
    exportDebugInfo() {
        const debugInfo = this.getDebugInfo();
        const jsonString = JSON.stringify(debugInfo, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `dashboard-debug-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

// Create global debugger instance
window.dashboardDebugger = new DashboardDebugger();

// Add debug functions to window
window.debugDashboard = () => {
    console.log('🔧 Dashboard Debug Info:', window.dashboardDebugger.getDebugInfo());
};

window.exportDebugInfo = () => {
    window.dashboardDebugger.exportDebugInfo();
};

// Auto-export debug info on errors (in development)
if (window.location.hostname === 'localhost' || window.location.hostname.includes('127.0.0.1')) {
    window.addEventListener('error', () => {
        setTimeout(() => {
            console.log('🔧 Auto-exporting debug info due to error...');
            window.dashboardDebugger.exportDebugInfo();
        }, 1000);
    });
} 