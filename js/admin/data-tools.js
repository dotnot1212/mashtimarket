// Admin Data Tools - Handles data management operations

class AdminDataTools {
    constructor() {
        this.initializeTools();
    }

    // Initialize data management tools
    initializeTools() {
        this.createDataManagementUI();
        this.setupEventListeners();
    }

    // Create data management UI
    createDataManagementUI() {
        const adminContent = document.querySelector('.admin-content');
        if (!adminContent) return;

        // Add data management section to admin sidebar
        const sidebar = document.querySelector('.admin-sidebar .admin-nav');
        if (sidebar) {
            const dataManagementItem = document.createElement('div');
            dataManagementItem.className = 'admin-nav-item';
            dataManagementItem.innerHTML = `
                <a href="#" class="admin-nav-link" onclick="showSection('data-management')">
                    <i class="fas fa-database"></i>
                    <span>مدیریت داده‌ها</span>
                </a>
            `;
            sidebar.appendChild(dataManagementItem);
        }

        // Add data management section content
        const dataManagementSection = document.createElement('div');
        dataManagementSection.id = 'data-management';
        dataManagementSection.className = 'admin-section';
        dataManagementSection.innerHTML = `
            <div class="section-header">
                <h2>مدیریت داده‌ها</h2>
                <p>مدیریت و پشتیبان‌گیری از داده‌های سیستم</p>
            </div>

            <div class="data-management-grid">
                <!-- Data Export -->
                <div class="data-card">
                    <div class="data-card-header">
                        <i class="fas fa-download"></i>
                        <h3>خروجی داده‌ها</h3>
                    </div>
                    <div class="data-card-content">
                        <p>دانلود داده‌ها به صورت فایل JSON</p>
                        <div class="export-buttons">
                            <button class="btn btn-primary" onclick="exportData('products')">
                                <i class="fas fa-box"></i>
                                محصولات
                            </button>
                            <button class="btn btn-primary" onclick="exportData('users')">
                                <i class="fas fa-users"></i>
                                کاربران
                            </button>
                            <button class="btn btn-primary" onclick="exportData('orders')">
                                <i class="fas fa-shopping-cart"></i>
                                سفارشات
                            </button>
                            <button class="btn btn-success" onclick="exportAllData()">
                                <i class="fas fa-download"></i>
                                همه داده‌ها
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Data Import -->
                <div class="data-card">
                    <div class="data-card-header">
                        <i class="fas fa-upload"></i>
                        <h3>ورودی داده‌ها</h3>
                    </div>
                    <div class="data-card-content">
                        <p>مدیریت داده‌ها از طریق API</p>
                        <div class="api-buttons">
                            <button class="btn btn-info" onclick="refreshDataStatistics()">
                                <i class="fas fa-sync-alt"></i>
                                بروزرسانی آمار
                            </button>
                            <button class="btn btn-warning" onclick="createBackup()">
                                <i class="fas fa-save"></i>
                                ایجاد پشتیبان
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Data Statistics -->
                <div class="data-card">
                    <div class="data-card-header">
                        <i class="fas fa-chart-bar"></i>
                        <h3>آمار داده‌ها</h3>
                    </div>
                    <div class="data-card-content">
                        <div id="data-statistics">
                            <div class="stat-item">
                                <span class="stat-label">کل محصولات:</span>
                                <span class="stat-value" id="stat-products">-</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">کل کاربران:</span>
                                <span class="stat-value" id="stat-users">-</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">کل سفارشات:</span>
                                <span class="stat-value" id="stat-orders">-</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">درآمد کل:</span>
                                <span class="stat-value" id="stat-revenue">-</span>
                            </div>
                        </div>
                        <button class="btn btn-info" onclick="refreshDataStatistics()">
                            <i class="fas fa-sync-alt"></i>
                            بروزرسانی آمار
                        </button>
                    </div>
                </div>

                <!-- Data Backup -->
                <div class="data-card">
                    <div class="data-card-header">
                        <i class="fas fa-shield-alt"></i>
                        <h3>پشتیبان‌گیری</h3>
                    </div>
                    <div class="data-card-content">
                        <p>ایجاد پشتیبان کامل از تمام داده‌ها</p>
                        <div class="backup-buttons">
                            <button class="btn btn-warning" onclick="createBackup()">
                                <i class="fas fa-save"></i>
                                ایجاد پشتیبان
                            </button>
                            <button class="btn btn-secondary" onclick="restoreBackup()">
                                <i class="fas fa-undo"></i>
                                بازیابی پشتیبان
                            </button>
                        </div>
                        <div class="backup-info">
                            <small>آخرین پشتیبان: <span id="last-backup">-</span></small>
                        </div>
                    </div>
                </div>
            </div>
        `;

        adminContent.appendChild(dataManagementSection);
    }

    // Setup event listeners
    setupEventListeners() {
        // Auto-refresh statistics when data management section is shown
        document.addEventListener('click', (e) => {
            if (e.target.textContent.includes('مدیریت داده‌ها')) {
                setTimeout(() => {
                    this.refreshDataStatistics();
                }, 100);
            }
        });
    }

    // Export specific data type
    async exportData(type) {
        try {
            if (window.dataManager) {
                window.dataManager.exportData(type);
                showNotification(`داده‌های ${type} با موفقیت دانلود شد`, 'success');
            } else {
                showNotification('مدیریت داده در دسترس نیست', 'error');
            }
        } catch (error) {
            console.error('Error exporting data:', error);
            showNotification('خطا در دانلود داده‌ها', 'error');
        }
    }

    // Export all data via API
    async exportAllData() {
        try {
            if (window.api) {
                const [products, users, orders] = await Promise.all([
                    window.api.getProducts(),
                    window.api.getUsers(),
                    window.api.getOrders()
                ]);
                
                const allData = {
                    products,
                    users,
                    orders,
                    exportDate: new Date().toISOString()
                };

                const jsonString = JSON.stringify(allData, null, 2);
                const blob = new Blob([jsonString], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                
                const a = document.createElement('a');
                a.href = url;
                a.download = `shop_data_backup_${new Date().toISOString().split('T')[0]}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                
                showNotification('تمام داده‌ها با موفقیت دانلود شد', 'success');
            } else {
                showNotification('API در دسترس نیست', 'error');
            }
        } catch (error) {
            console.error('Error exporting all data:', error);
            showNotification('خطا در دانلود داده‌ها', 'error');
        }
    }

    // Import data via API (placeholder - would need server-side implementation)
    async importData(type, file) {
        showNotification('وارد کردن داده از طریق API نیاز به پیاده‌سازی سرور دارد', 'info');
    }

    // Refresh data statistics via API
    async refreshDataStatistics() {
        try {
            if (window.api) {
                const [products, users, orders] = await Promise.all([
                    window.api.getProducts(),
                    window.api.getUsers(),
                    window.api.getOrders()
                ]);
                
                const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
                
                document.getElementById('stat-products').textContent = products.length.toLocaleString('fa-IR');
                document.getElementById('stat-users').textContent = users.length.toLocaleString('fa-IR');
                document.getElementById('stat-orders').textContent = orders.length.toLocaleString('fa-IR');
                document.getElementById('stat-revenue').textContent = totalRevenue.toLocaleString('fa-IR') + ' تومان';
            }
        } catch (error) {
            console.error('Error refreshing statistics:', error);
        }
    }

    // Create backup
    async createBackup() {
        try {
            if (window.dataManager) {
                const backup = {
                    products: await window.dataManager.getProducts(),
                    users: await window.dataManager.getUsers(),
                    orders: await window.dataManager.getOrders(),
                    backupDate: new Date().toISOString(),
                    version: '1.0'
                };

                localStorage.setItem('shop_backup', JSON.stringify(backup));
                document.getElementById('last-backup').textContent = new Date().toLocaleString('fa-IR');
                
                showNotification('پشتیبان با موفقیت ایجاد شد', 'success');
            } else {
                showNotification('مدیریت داده در دسترس نیست', 'error');
            }
        } catch (error) {
            console.error('Error creating backup:', error);
            showNotification('خطا در ایجاد پشتیبان', 'error');
        }
    }

    // Restore backup
    async restoreBackup() {
        const backup = localStorage.getItem('shop_backup');
        if (!backup) {
            showNotification('هیچ پشتیبانی یافت نشد', 'warning');
            return;
        }

        if (confirm('آیا مطمئن هستید که می‌خواهید پشتیبان را بازیابی کنید؟ این کار داده‌های فعلی را جایگزین می‌کند.')) {
            try {
                const backupData = JSON.parse(backup);
                
                if (window.dataManager) {
                    // Restore each data type
                    if (backupData.products) {
                        window.dataManager.saveData('products', backupData.products);
                    }
                    if (backupData.users) {
                        window.dataManager.saveData('users', backupData.users);
                    }
                    if (backupData.orders) {
                        window.dataManager.saveData('orders', backupData.orders);
                    }
                    
                    showNotification('پشتیبان با موفقیت بازیابی شد', 'success');
                    
                    // Reload all sections
                    await loadProducts();
                    await loadUsers();
                    await loadOrders();
                    await loadDashboardStats();
                    this.refreshDataStatistics();
                } else {
                    showNotification('مدیریت داده در دسترس نیست', 'error');
                }
            } catch (error) {
                console.error('Error restoring backup:', error);
                showNotification('خطا در بازیابی پشتیبان', 'error');
            }
        }
    }
}

// Global functions for data management
window.exportData = function(type) {
    if (window.adminDataTools) {
        window.adminDataTools.exportData(type);
    }
};

window.exportAllData = function() {
    if (window.adminDataTools) {
        window.adminDataTools.exportAllData();
    }
};

window.importData = function(type, file) {
    if (window.adminDataTools) {
        window.adminDataTools.importData(type, file);
    }
};

window.refreshDataStatistics = function() {
    if (window.adminDataTools) {
        window.adminDataTools.refreshDataStatistics();
    }
};

window.createBackup = function() {
    if (window.adminDataTools) {
        window.adminDataTools.createBackup();
    }
};

window.restoreBackup = function() {
    if (window.adminDataTools) {
        window.adminDataTools.restoreBackup();
    }
};

// Initialize data tools when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Only initialize on admin dashboard
    if (window.location.pathname.includes('/admin/dashboard.html')) {
        window.adminDataTools = new AdminDataTools();
    }
}); 