 // Admin Dashboard JavaScript - Simplified

// Load header and footer components
function loadComponent(id, url) {
    fetch(url)
        .then(res => res.text())
        .then(html => {
            document.getElementById(id).innerHTML = html;
        });
}

document.addEventListener('DOMContentLoaded', function() {
    // Load header and footer
    if (document.getElementById('header-placeholder')) {
        loadComponent('header-placeholder', '../components/header.html');
    }
    if (document.getElementById('footer-placeholder')) {
        loadComponent('footer-placeholder', '../components/footer.html');
    }

    if (window.location.pathname.includes('/admin/dashboard.html')) {
            console.log('🚀 Initializing admin dashboard...');
            checkAdminAuth();
            console.log('✅ Admin dashboard initialized successfully');
    }
});

// Check if user is admin
function checkAdminAuth() {
    console.log('Checking admin authentication...');
    
    const userSession = localStorage.getItem('user_session');
    if (!userSession) {
        console.log('No user session found, redirecting to login...');
        window.location.href = '../pages/auth.html';
        return;
    }
    
    try {
        const session = JSON.parse(userSession);
        const user = session.user;
        
        if (!user) {
            console.log('No user data found, redirecting to login...');
            localStorage.removeItem('user_session');
            window.location.href = '../pages/auth.html';
            return;
        }
        
        // Check if user is admin
        if (!user.role || (user.role !== 'admin' && user.role !== 'super_admin' && user.user_type !== 'admin')) {
            console.log('User is not admin, redirecting to auth...');
            window.location.href = '../pages/auth.html';
            return;
        }
        
        console.log('Admin authentication successful:', user.name);
        
        // Update admin info in UI
        const adminNameElement = document.getElementById('admin-name');
        const adminRoleElement = document.getElementById('admin-role');
        
        if (adminNameElement) {
            adminNameElement.textContent = user.name || 'مدیر سیستم';
        }
        
        if (adminRoleElement) {
            adminRoleElement.textContent = user.role || 'super_admin';
        }
        
    } catch (error) {
        console.error('Error parsing user session:', error);
        localStorage.removeItem('user_session');
        window.location.href = '../pages/auth.html';
    }
}

// Toggle admin sidebar on mobile
function toggleAdminSidebar() {
    const sidebar = document.getElementById('admin-sidebar');
    const overlay = document.querySelector('.sidebar-overlay');
    const main = document.getElementById('admin-main');
    
    if (sidebar && overlay && main) {
        sidebar.classList.toggle('active');
        overlay.classList.toggle('active');
        
        if (window.innerWidth <= 768) {
            main.style.marginRight = '0';
        } else {
            main.classList.toggle('with-sidebar');
        }
    }
}

// Close admin sidebar
function closeAdminSidebar() {
    const sidebar = document.getElementById('admin-sidebar');
    const overlay = document.querySelector('.sidebar-overlay');
    const main = document.getElementById('admin-main');
    
    if (sidebar && overlay && main) {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
        
        if (window.innerWidth <= 768) {
            main.style.marginRight = '0';
            } else {
            main.classList.remove('with-sidebar');
        }
    }
}

// Show section
function showSection(sectionName) {
    // Hide all sections
    const sections = document.querySelectorAll('.admin-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    const selectedSection = document.getElementById(sectionName);
    if (selectedSection) {
        selectedSection.classList.add('active');
    }
    
    // Update navigation
    const navLinks = document.querySelectorAll('.admin-nav-link');
    navLinks.forEach(link => {
        link.classList.remove('active');
    });
    
    const activeLink = document.querySelector(`[onclick="showSection('${sectionName}')"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
    
    // Update page title
    const pageTitle = document.getElementById('page-title');
    const titles = {
        'dashboard': 'داشبورد',
        'products': 'مدیریت محصولات',
        'categories': 'دسته‌بندی‌ها',
        'orders': 'سفارشات',
        'users': 'کاربران',
        'reports': 'گزارشات',
        'settings': 'تنظیمات'
    };
    
    if (pageTitle && titles[sectionName]) {
        pageTitle.textContent = titles[sectionName];
    }
    
    // Close sidebar on mobile
    if (window.innerWidth <= 768) {
        closeAdminSidebar();
    }
}

// --- CRUD PRODUCTS ---

function loadProductsData() {
    const container = document.getElementById('products-list');
    if (!container) return;
    
    container.innerHTML = '<div class="loading">در حال بارگذاری محصولات...</div>';
    
    fetch('../api/products.php')
        .then(async response => {
            let data;
            try {
                data = await response.json();
            } catch (jsonErr) {
                showMessage('خطا در تبدیل پاسخ به JSON', 'error');
                container.innerHTML = `<pre style='direction:ltr;text-align:left'>${await response.text()}</pre>`;
                console.error('JSON Parse Error:', jsonErr);
                return;
            }
            if (!response.ok) {
                showMessage(`HTTP Error: ${response.status} ${response.statusText}`, 'error');
                container.innerHTML = `<pre style='direction:ltr;text-align:left'>${JSON.stringify(data, null, 2)}</pre>`;
                console.error('HTTP Error:', response.status, response.statusText, data);
                return;
            }
            if (data.success && Array.isArray(data.data)) {
                displayProducts(data.data);
            } else {
                showMessage('API Error: ' + (data.error || 'ساختار داده نامعتبر است'), 'error');
                container.innerHTML = `<pre style='direction:ltr;text-align:left'>${JSON.stringify(data, null, 2)}</pre>`;
                console.error('API Error:', data);
            }
        })
        .catch(error => {
            showMessage('خطای ارتباط با سرور یا CORS', 'error');
            container.innerHTML = `<pre style='direction:ltr;text-align:left'>${error}</pre>`;
            console.error('Fetch Error:', error);
        });
}

function displayProducts(products) {
    const container = document.getElementById('products-list');
    if (!products || products.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-box"></i><h3>هیچ محصولی یافت نشد</h3><p>هنوز محصولی اضافه نشده است</p></div>';
        return;
    }
    
    let html = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <h3>لیست محصولات (${products.length})</h3>
            <button class="btn btn-primary" onclick="showAddProductForm()">
                <i class="fas fa-plus"></i> افزودن محصول
            </button>
        </div>
        <table class="admin-table">
            <thead>
                <tr>
                    <th>نام محصول</th>
                    <th>دسته‌بندی</th>
                    <th>قیمت</th>
                    <th>موجودی</th>
                    <th>وضعیت</th>
                    <th>عملیات</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    products.forEach(product => {
        html += `
            <tr>
                <td>${product.name}</td>
                <td>${product.category}</td>
                <td>${Number(product.price).toLocaleString('fa-IR')} تومان</td>
                <td>${product.stock}</td>
                <td>
                    <span class="btn btn-${product.status === 'active' ? 'success' : 'warning'}">
                        ${product.status === 'active' ? 'فعال' : 'غیرفعال'}
                    </span>
                </td>
                <td>
                    <button class="btn btn-warning" onclick="editProduct(${product.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger" onclick="deleteProduct(${product.id})">
                        <i class="fas fa-trash"></i>
                    </button>
            </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

function showAddProductForm() {
    const container = document.getElementById('products-list');
    container.innerHTML = `
        <form id="add-product-form" class="admin-form">
            <h3>افزودن محصول جدید</h3>
            <div class="form-group">
                <label>نام محصول *</label>
                <input type="text" class="form-control" name="name" required>
            </div>
            <div class="form-group">
                <label>دسته‌بندی *</label>
                <input type="text" class="form-control" name="category" required>
            </div>
            <div class="form-group">
                <label>قیمت (تومان) *</label>
                <input type="number" class="form-control" name="price" required>
            </div>
            <div class="form-group">
                <label>قیمت اصلی (تومان) *</label>
                <input type="number" class="form-control" name="original_price" required>
            </div>
            <div class="form-group">
                <label>موجودی</label>
                <input type="number" class="form-control" name="stock" value="0">
            </div>
            <div class="form-group">
                <label>توضیحات</label>
                <textarea class="form-control" name="description" rows="3"></textarea>
            </div>
            <button type="submit" class="btn btn-success">
                <i class="fas fa-save"></i> ذخیره محصول
            </button>
            <button type="button" class="btn btn-danger" onclick="loadProductsData()">
                <i class="fas fa-times"></i> انصراف
            </button>
        </form>
    `;
    
    document.getElementById('add-product-form').onsubmit = function(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = {
            name: formData.get('name'),
            category: formData.get('category'),
            price: Number(formData.get('price')),
            original_price: Number(formData.get('original_price')),
            stock: Number(formData.get('stock')),
            description: formData.get('description')
        };
        
        fetch('../api/products.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        .then(response => response.json())
        .then(result => {
            if (result.success) {
                showMessage('محصول با موفقیت اضافه شد', 'success');
                loadProductsData();
            } else {
                showMessage(result.error || 'خطا در افزودن محصول', 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showMessage('خطا در افزودن محصول', 'error');
        });
    };
}

function editProduct(productId) {
    const container = document.getElementById('products-list');
    container.innerHTML = '<div class="loading">در حال دریافت اطلاعات محصول...</div>';
    fetch(`../api/products.php?id=${productId}`)
        .then(response => response.json())
        .then(result => {
            if (!result.success || !result.data) {
                showMessage('محصول یافت نشد', 'error');
                loadProductsData();
                return;
            }
            const p = result.data;
    container.innerHTML = `
                <form id="edit-product-form" class="admin-form">
                    <h3>ویرایش محصول</h3>
                    <div class="form-group">
                        <label>نام محصول *</label>
                        <input type="text" class="form-control" name="name" value="${p.name || ''}" required>
                    </div>
            <div class="form-group">
                        <label>دسته‌بندی *</label>
                        <input type="text" class="form-control" name="category" value="${p.category || ''}" required>
            </div>
            <div class="form-group">
                        <label>قیمت (تومان) *</label>
                        <input type="number" class="form-control" name="price" value="${p.price || 0}" required>
            </div>
            <div class="form-group">
                        <label>قیمت اصلی (تومان) *</label>
                        <input type="number" class="form-control" name="original_price" value="${p.original_price || 0}" required>
            </div>
            <div class="form-group">
                <label>موجودی</label>
                        <input type="number" class="form-control" name="stock" value="${p.stock || 0}">
                    </div>
                    <div class="form-group">
                        <label>توضیحات</label>
                        <textarea class="form-control" name="description" rows="3">${p.description || ''}</textarea>
            </div>
                    <button type="submit" class="btn btn-success"><i class="fas fa-save"></i> ذخیره تغییرات</button>
                    <button type="button" class="btn btn-danger" onclick="loadProductsData()"><i class="fas fa-times"></i> انصراف</button>
        </form>
    `;
    document.getElementById('edit-product-form').onsubmit = function(e) {
        e.preventDefault();
                const formData = new FormData(e.target);
                const data = {
                    name: formData.get('name'),
                    category: formData.get('category'),
                    price: Number(formData.get('price')),
                    original_price: Number(formData.get('original_price')),
                    stock: Number(formData.get('stock')),
                    description: formData.get('description')
                };
                fetch(`../api/products.php?id=${productId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                })
                .then(response => response.json())
                .then(result => {
                    if (result.success) {
                        showMessage('محصول با موفقیت ویرایش شد', 'success');
        loadProductsData();
                    } else {
                        showMessage(result.error || 'خطا در ویرایش محصول', 'error');
                    }
                })
                .catch(error => {
                    console.error('Error:', error);
                    showMessage('خطا در ویرایش محصول', 'error');
                });
            };
        })
        .catch(error => {
            showMessage('خطا در دریافت اطلاعات محصول', 'error');
            loadProductsData();
        });
}

function deleteProduct(productId) {
    if (!confirm('آیا از حذف این محصول مطمئن هستید؟')) return;
    
    fetch(`../api/products.php?id=${productId}`, {
        method: 'DELETE'
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            showMessage('محصول با موفقیت حذف شد', 'success');
    loadProductsData();
        } else {
            showMessage(result.error || 'خطا در حذف محصول', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showMessage('خطا در حذف محصول', 'error');
    });
}

// --- CRUD CATEGORIES ---

function loadCategoriesData() {
    const container = document.getElementById('categories-list');
    if (!container) return;
    
    container.innerHTML = '<div class="loading">در حال بارگذاری دسته‌بندی‌ها...</div>';
    
    fetch('../api/categories.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displayCategories(data.data);
            } else {
                showMessage('خطا در بارگذاری دسته‌بندی‌ها', 'error');
                container.innerHTML = '<p>خطا در بارگذاری دسته‌بندی‌ها</p>';
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showMessage('خطا در بارگذاری دسته‌بندی‌ها', 'error');
            container.innerHTML = '<p>خطا در بارگذاری دسته‌بندی‌ها</p>';
        });
}

function displayCategories(categories) {
    const container = document.getElementById('categories-list');
    if (!categories || categories.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-tags"></i><h3>هیچ دسته‌بندی یافت نشد</h3><p>هنوز دسته‌بندی اضافه نشده است</p></div>';
        return;
    }
    
    let html = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <h3>لیست دسته‌بندی‌ها (${categories.length})</h3>
            <button class="btn btn-primary" onclick="showAddCategoryForm()">
                <i class="fas fa-plus"></i> افزودن دسته‌بندی
            </button>
        </div>
        <table class="admin-table">
            <thead>
                <tr>
                    <th>نام دسته‌بندی</th>
                    <th>توضیحات</th>
                    <th>تاریخ ایجاد</th>
                    <th>عملیات</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    categories.forEach(category => {
        html += `
            <tr>
                <td>${category.name}</td>
                <td>${category.description || '-'}</td>
                <td>${new Date(category.created_at).toLocaleDateString('fa-IR')}</td>
                <td>
                    <button class="btn btn-warning" onclick="editCategory(${category.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger" onclick="deleteCategory(${category.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

function showAddCategoryForm() {
    const container = document.getElementById('categories-list');
    container.innerHTML = `
        <form id="add-category-form" class="admin-form">
            <h3>افزودن دسته‌بندی جدید</h3>
            <div class="form-group">
                <label>نام دسته‌بندی *</label>
                <input type="text" class="form-control" name="name" required>
            </div>
            <div class="form-group">
                <label>توضیحات</label>
                <textarea class="form-control" name="description" rows="3"></textarea>
            </div>
            <button type="submit" class="btn btn-success">
                <i class="fas fa-save"></i> ذخیره دسته‌بندی
            </button>
            <button type="button" class="btn btn-danger" onclick="loadCategoriesData()">
                <i class="fas fa-times"></i> انصراف
            </button>
        </form>
    `;
    
    document.getElementById('add-category-form').onsubmit = function(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = {
            name: formData.get('name'),
            description: formData.get('description')
        };
        
        fetch('../api/categories.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        .then(response => response.json())
        .then(result => {
            if (result.success) {
                showMessage('دسته‌بندی با موفقیت اضافه شد', 'success');
                loadCategoriesData();
            } else {
                showMessage(result.error || 'خطا در افزودن دسته‌بندی', 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showMessage('خطا در افزودن دسته‌بندی', 'error');
        });
    };
}

function editCategory(categoryId) {
    const container = document.getElementById('categories-list');
    container.innerHTML = '<div class="loading">در حال دریافت اطلاعات دسته‌بندی...</div>';
    fetch(`../api/categories.php?id=${categoryId}`)
        .then(response => response.json())
        .then(result => {
            if (!result.success || !result.data) {
                showMessage('دسته‌بندی یافت نشد', 'error');
                loadCategoriesData();
                return;
            }
            const c = result.data;
            container.innerHTML = `
                <form id="edit-category-form" class="admin-form">
                    <h3>ویرایش دسته‌بندی</h3>
                    <div class="form-group">
                        <label>نام دسته‌بندی *</label>
                        <input type="text" class="form-control" name="name" value="${c.name || ''}" required>
                    </div>
                    <div class="form-group">
                        <label>توضیحات</label>
                        <textarea class="form-control" name="description" rows="3">${c.description || ''}</textarea>
                    </div>
                    <button type="submit" class="btn btn-success"><i class="fas fa-save"></i> ذخیره تغییرات</button>
                    <button type="button" class="btn btn-danger" onclick="loadCategoriesData()"><i class="fas fa-times"></i> انصراف</button>
                </form>
            `;
            document.getElementById('edit-category-form').onsubmit = function(e) {
                e.preventDefault();
                const formData = new FormData(e.target);
                const data = {
                    name: formData.get('name'),
                    description: formData.get('description')
                };
                fetch(`../api/categories.php?id=${categoryId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                })
                .then(response => response.json())
                .then(result => {
                    if (result.success) {
                        showMessage('دسته‌بندی با موفقیت ویرایش شد', 'success');
                        loadCategoriesData();
                    } else {
                        showMessage(result.error || 'خطا در ویرایش دسته‌بندی', 'error');
                    }
                })
                .catch(error => {
                    console.error('Error:', error);
                    showMessage('خطا در ویرایش دسته‌بندی', 'error');
                });
            };
        })
        .catch(error => {
            showMessage('خطا در دریافت اطلاعات دسته‌بندی', 'error');
            loadCategoriesData();
        });
}

function deleteCategory(categoryId) {
    if (!confirm('آیا از حذف این دسته‌بندی مطمئن هستید؟')) return;
    
    fetch(`../api/categories.php?id=${categoryId}`, {
        method: 'DELETE'
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            showMessage('دسته‌بندی با موفقیت حذف شد', 'success');
            loadCategoriesData();
        } else {
            showMessage(result.error || 'خطا در حذف دسته‌بندی', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showMessage('خطا در حذف دسته‌بندی', 'error');
    });
}

// --- CRUD ORDERS ---

function loadOrdersData() {
    const container = document.getElementById('orders-list');
    if (!container) return;
    
    container.innerHTML = '<div class="loading">در حال بارگذاری سفارشات...</div>';
    
    fetch('../api/orders.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displayOrders(data.data);
            } else {
                showMessage('خطا در بارگذاری سفارشات', 'error');
                container.innerHTML = '<p>خطا در بارگذاری سفارشات</p>';
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showMessage('خطا در بارگذاری سفارشات', 'error');
            container.innerHTML = '<p>خطا در بارگذاری سفارشات</p>';
        });
}

function displayOrders(orders) {
    const container = document.getElementById('orders-list');
    if (!orders || orders.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-shopping-cart"></i><h3>هیچ سفارشی یافت نشد</h3><p>هنوز سفارشی ثبت نشده است</p></div>';
        return;
    }
    
    let html = `
        <h3>لیست سفارشات (${orders.length})</h3>
        <table class="admin-table">
            <thead>
                <tr>
                    <th>شماره سفارش</th>
                    <th>نام مشتری</th>
                    <th>ایمیل</th>
                    <th>مبلغ کل</th>
                    <th>وضعیت</th>
                    <th>تاریخ سفارش</th>
                    <th>عملیات</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    orders.forEach(order => {
        html += `
            <tr>
                <td>${order.id}</td>
                <td>${order.user_name || order.customer_name || '-'}</td>
                <td>${order.user_email || order.customer_email || '-'}</td>
                <td>${Number(order.total).toLocaleString('fa-IR')} تومان</td>
                <td>
                    <span class="btn btn-${getOrderStatusColor(order.status)}">
                        ${getOrderStatusText(order.status)}
                    </span>
                </td>
                <td>${new Date(order.created_at).toLocaleDateString('fa-IR')}</td>
                <td>
                    <button class="btn btn-danger" onclick="deleteOrder('${order.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

function getOrderStatusColor(status) {
    const colors = {
        'pending': 'warning',
        'processing': 'info',
        'shipped': 'primary',
        'delivered': 'success',
        'cancelled': 'danger'
    };
    return colors[status] || 'secondary';
}

function getOrderStatusText(status) {
    const texts = {
        'pending': 'در انتظار',
        'processing': 'در حال پردازش',
        'shipped': 'ارسال شده',
        'delivered': 'تحویل داده شده',
        'cancelled': 'لغو شده'
    };
    return texts[status] || status;
}

function deleteOrder(orderId) {
    if (!confirm('آیا از حذف این سفارش مطمئن هستید؟')) return;
    
    fetch(`../api/orders.php?id=${orderId}`, {
        method: 'DELETE'
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            showMessage('سفارش با موفقیت حذف شد', 'success');
            loadOrdersData();
        } else {
            showMessage(result.error || 'خطا در حذف سفارش', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showMessage('خطا در حذف سفارش', 'error');
    });
}

// --- CRUD USERS ---

function loadUsersData() {
    const container = document.getElementById('users-list');
    if (!container) return;
    
    container.innerHTML = '<div class="loading">در حال بارگذاری کاربران...</div>';
    
    fetch('../api/users.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displayUsers(data.data);
            } else {
                showMessage('خطا در بارگذاری کاربران', 'error');
                container.innerHTML = '<p>خطا در بارگذاری کاربران</p>';
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showMessage('خطا در بارگذاری کاربران', 'error');
            container.innerHTML = '<p>خطا در بارگذاری کاربران</p>';
        });
}

function displayUsers(users) {
    const container = document.getElementById('users-list');
    if (!users || users.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-users"></i><h3>هیچ کاربری یافت نشد</h3><p>هنوز کاربری ثبت نشده است</p></div>';
        return;
    }
    
    let html = `
        <h3>لیست کاربران (${users.length})</h3>
        <table class="admin-table">
            <thead>
                <tr>
                    <th>نام</th>
                    <th>ایمیل</th>
                    <th>تلفن</th>
                    <th>نقش</th>
                    <th>وضعیت</th>
                    <th>تاریخ عضویت</th>
                    <th>عملیات</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    users.forEach(user => {
        html += `
            <tr>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td>${user.phone || '-'}</td>
                <td>${user.role || 'customer'}</td>
                <td>
                    <span class="btn btn-${user.is_active ? 'success' : 'danger'}">
                        ${user.is_active ? 'فعال' : 'غیرفعال'}
                    </span>
                </td>
                <td>${new Date(user.created_at).toLocaleDateString('fa-IR')}</td>
                <td>
                    <button class="btn btn-danger" onclick="deleteUser('${user.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

function deleteUser(userId) {
    if (!confirm('آیا از حذف این کاربر مطمئن هستید؟')) return;
    
    fetch(`../api/users.php?id=${userId}`, {
        method: 'DELETE'
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            showMessage('کاربر با موفقیت حذف شد', 'success');
            loadUsersData();
        } else {
            showMessage(result.error || 'خطا در حذف کاربر', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showMessage('خطا در حذف کاربر', 'error');
    });
}

// --- MESSAGE SYSTEM ---

function showMessage(message, type = 'info') {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.message');
    existingMessages.forEach(msg => msg.remove());
    
    // Create message element
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.innerHTML = `
        <i class="fas fa-${getMessageIcon(type)}"></i>
        ${message}
        <button onclick="this.parentElement.remove()" style="float: left; background: none; border: none; color: inherit; cursor: pointer;">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add to page
    const content = document.querySelector('.admin-content');
    if (content) {
        content.insertBefore(messageDiv, content.firstChild);
    }
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (messageDiv.parentElement) {
            messageDiv.remove();
        }
    }, 5000);
}

function getMessageIcon(type) {
    const icons = {
        'success': 'check-circle',
        'error': 'exclamation-circle',
        'warning': 'exclamation-triangle',
        'info': 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// Logout admin
function logoutAdmin() {
    if (confirm('آیا مطمئن هستید که می‌خواهید خارج شوید؟')) {
        localStorage.removeItem('user_session');
        window.location.href = '../pages/auth.html';
    }
}

// Load section data
function loadSectionData(sectionName) {
    switch(sectionName) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'products':
            loadProductsData();
            break;
        case 'categories':
            loadCategoriesData();
            break;
        case 'orders':
            loadOrdersData();
            break;
        case 'users':
            loadUsersData();
            break;
        case 'reports':
            loadReportsData();
            break;
        case 'settings':
            loadSettingsData();
            break;
    }
}

// Load dashboard data
function loadDashboardData() {
    // Load stats from multiple APIs
    Promise.all([
        fetch('../api/products.php').then(r => r.json()),
        fetch('../api/orders.php').then(r => r.json()),
        fetch('../api/users.php').then(r => r.json())
    ])
    .then(([productsRes, ordersRes, usersRes]) => {
        const totalProducts = productsRes.success ? productsRes.data.length : 0;
        const totalOrders = ordersRes.success ? ordersRes.data.length : 0;
        const totalUsers = usersRes.success ? usersRes.data.length : 0;
        
        // Calculate total revenue
        let totalRevenue = 0;
        if (ordersRes.success && ordersRes.data) {
            totalRevenue = ordersRes.data.reduce((sum, order) => sum + Number(order.total || 0), 0);
        }
        
        // Update stats
        document.getElementById('total-products').textContent = totalProducts.toLocaleString('fa-IR');
        document.getElementById('total-orders').textContent = totalOrders.toLocaleString('fa-IR');
        document.getElementById('total-users').textContent = totalUsers.toLocaleString('fa-IR');
        document.getElementById('total-revenue').textContent = totalRevenue.toLocaleString('fa-IR') + ' تومان';
        
        // Load recent orders
        if (ordersRes.success && ordersRes.data) {
            const recentOrders = ordersRes.data.slice(0, 5);
            displayRecentOrders(recentOrders);
        }
    })
    .catch(error => {
        console.error('Error loading dashboard data:', error);
        showMessage('خطا در بارگذاری اطلاعات داشبورد', 'error');
    });
}

function displayRecentOrders(orders) {
    const container = document.getElementById('recent-orders');
    if (!orders || orders.length === 0) {
        container.innerHTML = '<p>هیچ سفارش اخیری یافت نشد</p>';
        return;
    }
    
    let html = '<table class="admin-table"><thead><tr><th>شماره سفارش</th><th>مشتری</th><th>مبلغ</th><th>وضعیت</th></tr></thead><tbody>';
    
    orders.forEach(order => {
        html += `
            <tr>
                <td>${order.id}</td>
                <td>${order.user_name || order.customer_name || '-'}</td>
                <td>${Number(order.total).toLocaleString('fa-IR')} تومان</td>
                <td>
                    <span class="btn btn-${getOrderStatusColor(order.status)}">
                        ${getOrderStatusText(order.status)}
                    </span>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

// Load reports data
function loadReportsData() {
    const container = document.getElementById('reports-content');
    if (!container) return;
    container.innerHTML = '<div class="empty-state"><i class="fas fa-chart-bar"></i><h3>گزارشات</h3><p>قابلیت گزارشات در حال توسعه است</p></div>';
}

// Load settings data
function loadSettingsData() {
    const container = document.getElementById('settings-content');
    if (!container) return;
    container.innerHTML = '<div class="empty-state"><i class="fas fa-cog"></i><h3>تنظیمات</h3><p>قابلیت تنظیمات در حال توسعه است</p></div>';
}