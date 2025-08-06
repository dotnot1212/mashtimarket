// User Dashboard JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Prevent caching
    if (typeof preventCaching === 'function') {
        preventCaching();
    }

    // Force reload if needed
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('reload') === 'true') {
        forceReload();
    }

    initializeUserDashboard();
});

async function initializeUserDashboard() {
    try {
        // Clear redirect flags when reaching dashboard
        if (typeof clearRedirectFlags === 'function') {
            clearRedirectFlags();
        }

        // Check if user is logged in using localStorage
        const userSession = localStorage.getItem('user_session');
        if (!userSession) {
            // Clear any redirecting flags
            localStorage.removeItem('user_session');
            window.location.href = 'auth.html';
            return;
        }

        // Parse user session
        let user;
        try {
            const session = JSON.parse(userSession);
            user = session.user;

            // Clear redirecting flag since we're on the correct page
            if (session.redirecting) {
                delete session.redirecting;
                localStorage.setItem('user_session', JSON.stringify(session));
            }
        } catch (error) {
            console.error('Error parsing user session:', error);
            localStorage.removeItem('user_session');
            window.location.href = 'auth.html';
            return;
        }

        // Load user data and dashboard content
        await loadUserProfile(user);

        // Fetch orders and then update the dashboard
        const orders = await fetchUserOrders(user.email);
        await loadDashboardStats(orders);
        await loadRecentOrders(orders);

    } catch (error) {
        console.error('Error initializing user dashboard:', error);
        showNotification('خطا در بارگذاری داشبورد', 'error');
        // Display error state in dashboard sections
        document.getElementById('recent-orders').innerHTML = createErrorMessage('خطا در بارگذاری سفارشات');
    }
}

async function fetchUserOrders(userEmail) {
    try {
        // Adjust the path to the API for pages inside the 'pages' directory
        const apiPath = window.pathManager ? window.pathManager.getApiUrl('orders') : '../api/orders.php';
        const response = await fetch(`${apiPath}?customer_email=${encodeURIComponent(userEmail)}&limit=1000`); // Fetch all orders for stats

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const result = await response.json();

        if (result.success) {
            return result.data;
        } else {
            throw new Error(result.error || 'Failed to fetch orders.');
        }
    } catch (error) {
        console.error('Error fetching user orders:', error);
        throw error; // Re-throw to be caught by the caller
    }
}


async function loadUserProfile(user) {
    try {
        // Update profile information
        document.getElementById('user-name').textContent = user.name || '-';
        document.getElementById('user-email').textContent = user.email || '-';
        document.getElementById('user-phone').textContent = user.phone || '-';

        // Format join date
        const joinDate = user.created_at ? new Date(user.created_at) : new Date();
        const formattedDate = joinDate.toLocaleDateString('fa-IR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        document.getElementById('user-joined').textContent = formattedDate;

    } catch (error) {
        console.error('Error loading user profile:', error);
    }
}

async function loadDashboardStats(orders) {
    try {
        if (!orders) {
            // This can happen if fetching orders fails. The error is handled in initializeUserDashboard.
            return;
        }

        const totalOrders = orders.length;
        const pendingOrders = orders.filter(o => o.status === 'pending').length;
        const completedOrders = orders.filter(o => o.status === 'completed' || o.status === 'delivered').length;
        const totalSpent = orders
            .filter(o => o.status === 'completed' || o.status === 'delivered')
            .reduce((sum, o) => sum + parseFloat(o.total), 0);

        document.getElementById('total-orders').textContent = totalOrders;
        document.getElementById('pending-orders').textContent = pendingOrders;
        document.getElementById('completed-orders').textContent = completedOrders;
        document.getElementById('total-spent').textContent = formatPrice(totalSpent);

    } catch (error) {
        console.error('Error loading dashboard stats:', error);
        // Set default values on error
        document.getElementById('total-orders').textContent = '0';
        document.getElementById('pending-orders').textContent = '0';
        document.getElementById('completed-orders').textContent = '0';
        document.getElementById('total-spent').textContent = '0 تومان';
    }
}

async function loadRecentOrders(orders) {
    const ordersContainer = document.getElementById('recent-orders');
    try {
        if (!orders) {
             // This can happen if fetching orders fails. The error is handled in initializeUserDashboard.
            ordersContainer.innerHTML = createErrorMessage('خطا در بارگذاری سفارشات اخیر');
            return;
        }

        if (orders.length === 0) {
            ordersContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-shopping-bag"></i>
                    <h3>هنوز سفارشی ثبت نکرده‌اید</h3>
                    <p>برای شروع، از محصولات ما دیدن کنید.</p>
                    <a href="products.html" class="btn btn-primary" style="margin-top: 1rem;">مشاهده محصولات</a>
                </div>
            `;
            return;
        }

        ordersContainer.innerHTML = ''; // Clear loading spinner
        const recentOrders = orders.slice(0, 5); // Display latest 5 orders
        recentOrders.forEach(order => {
            const orderElement = createOrderElement(order);
            ordersContainer.appendChild(orderElement);
        });

    } catch (error) {
        console.error('Error loading recent orders:', error);
        ordersContainer.innerHTML = createErrorMessage('خطا در بارگذاری سفارشات اخیر');
    }
}

function createOrderElement(order) {
    const orderElement = document.createElement('div');
    orderElement.className = 'order-item';

    const statusInfo = getOrderStatusInfo(order.status);

    orderElement.innerHTML = `
        <div class="order-info">
            <h4>سفارش #${order.id.substring(0, 8)}...</h4>
            <p>تاریخ: ${new Date(order.created_at).toLocaleDateString('fa-IR')}</p>
        </div>
        <div class="order-total">
            ${formatPrice(order.total)}
        </div>
        <div class="order-status ${statusInfo.class}">
            ${statusInfo.text}
        </div>
        <button class="view-details-btn" onclick="viewOrderDetails('${order.id}')">
            <i class="fas fa-eye"></i>
        </button>
    `;

    return orderElement;
}


function getOrderStatusInfo(status) {
    const statusMap = {
        'pending': { text: 'در انتظار', class: 'pending', icon: 'fa-clock' },
        'processing': { text: 'در حال پردازش', class: 'processing', icon: 'fa-cog' },
        'completed': { text: 'تکمیل شده', class: 'completed', icon: 'fa-check-circle' },
        'delivered': { text: 'تحویل شده', class: 'completed', icon: 'fa-check-circle' },
        'cancelled': { text: 'لغو شده', class: 'cancelled', icon: 'fa-times-circle' }
    };

    return statusMap[status] || { text: 'نامشخص', class: 'unknown', icon: 'fa-question' };
}

function formatPrice(price) {
    return new Intl.NumberFormat('fa-IR', { style: 'currency', currency: 'IRR' }).format(price * 10).replace('ریال', 'تومان');
}

function viewOrderDetails(orderId) {
    // For now, just show a message
    alert(`جزئیات سفارش ${orderId} به زودی نمایش داده خواهد شد.`);
}


function editProfile() {
    // For now, just show a message
    alert('قابلیت ویرایش پروفایل به زودی اضافه خواهد شد');
}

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

function createErrorMessage(message) {
    return `
        <div class="error-message">
            <i class="fas fa-exclamation-triangle"></i>
            <p>${message}</p>
        </div>
    `;
}
