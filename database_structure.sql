-- =====================================================
-- Mashiti Market Database Structure
-- ساختار پایگاه داده مشتی مارکت
-- =====================================================

-- Create database
CREATE DATABASE IF NOT EXISTS mashtima_market
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE mashtima_market;

-- =====================================================
-- Users Table - جدول کاربران (فقط کاربران معمولی)
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role ENUM('customer') DEFAULT 'customer',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_is_active (is_active),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Admins Table - جدول ادمین‌ها (جداگانه)
-- =====================================================
CREATE TABLE IF NOT EXISTS admins (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'super_admin') DEFAULT 'admin',
    permissions JSON,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_is_active (is_active),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Products Table - جدول محصولات
-- =====================================================
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    original_price DECIMAL(10,2) NOT NULL,
    image VARCHAR(500),
    description TEXT,
    features JSON,
    is_special BOOLEAN DEFAULT FALSE,
    is_new BOOLEAN DEFAULT FALSE,
    has_discount BOOLEAN DEFAULT FALSE,
    discount_percent INT DEFAULT 0,
    stock INT DEFAULT 0,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category (category),
    INDEX idx_is_special (is_special),
    INDEX idx_is_new (is_new),
    INDEX idx_has_discount (has_discount),
    INDEX idx_status (status),
    INDEX idx_price (price),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Orders Table - جدول سفارشات
-- =====================================================
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(50) PRIMARY KEY,
    customer_name VARCHAR(255) NOT NULL,
    customer_email VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(20),
    items JSON NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    status ENUM('pending', 'processing', 'completed', 'cancelled') DEFAULT 'pending',
    shipping_address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_customer_email (customer_email),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at),
    INDEX idx_total (total)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Settings Table - جدول تنظیمات
-- =====================================================
CREATE TABLE IF NOT EXISTS settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_setting_key (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Categories Table - جدول دسته‌بندی‌ها
-- =====================================================
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    image VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name),
    INDEX idx_is_active (is_active),
    INDEX idx_sort_order (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Cart Items Table - جدول آیتم‌های سبد خرید
-- =====================================================
CREATE TABLE IF NOT EXISTS cart_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(50),
    product_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_product (user_id, product_id),
    INDEX idx_user_id (user_id),
    INDEX idx_product_id (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Insert Default Admin User - درج کاربر ادمین پیش‌فرض
-- =====================================================

-- Create default admin user in admins table
INSERT INTO admins (id, name, email, password, role, permissions, is_active) 
VALUES (
    'admin-001',
    'مدیر سیستم',
    'admin@shop.com',
    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password: admin123
    'super_admin',
    JSON_OBJECT(
        'manage_products', true,
        'manage_orders', true,
        'manage_users', true,
        'manage_admins', true,
        'view_reports', true
    ),
    1
) ON DUPLICATE KEY UPDATE 
    password = VALUES(password),
    role = VALUES(role),
    permissions = VALUES(permissions),
    is_active = VALUES(is_active);

-- =====================================================
-- Insert Sample Data - درج داده‌های نمونه
-- =====================================================

-- Insert sample users (regular customers only)
INSERT INTO users (id, name, email, password, phone, role, is_active, created_at, last_login) 
VALUES 
('user-001', 'علی احمدی', 'ali.ahmadi@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '09123456789', 'customer', true, '2024-01-10 08:30:00', '2024-01-15 10:30:00'),
('user-002', 'فاطمه محمدی', 'fateme.mohammadi@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '09187654321', 'customer', true, '2024-01-12 14:20:00', '2024-01-16 14:20:00'),
('user-003', 'محمد رضایی', 'mohammad.rezaei@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '09351234567', 'customer', true, '2024-01-14 09:15:00', '2024-01-17 09:15:00'),
('user-004', 'زهرا کریمی', 'zahra.karimi@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '09111222333', 'customer', true, '2024-01-16 16:45:00', '2024-01-18 16:45:00')
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

-- Insert categories
INSERT INTO categories (name, description, sort_order) 
VALUES 
('روغن گیاهی', 'روغن‌های طبیعی و ارگانیک برای آشپزی و مراقبت از پوست', 1),
('روغن پوست', 'روغن‌های مخصوص مراقبت از پوست و جوان‌سازی', 2),
('روغن مو', 'روغن‌های تقویت کننده و درمانی برای مو', 3)
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

-- Insert sample products
INSERT INTO products (name, category, price, original_price, image, description, features, is_special, is_new, has_discount, discount_percent, stock) 
VALUES 
('روغن نارگیل خالص', 'روغن گیاهی', 280000, 320000, 'images/products/oil zarde egg.jpg', 'روغن نارگیل خالص با کیفیت فوق‌العاده برای استفاده در آشپزی و مراقبت از پوست و مو. این روغن سرشار از اسیدهای چرب مفید است.', '["100% طبیعی", "سرشار از ویتامین‌ها", "تقویت کننده پوست و مو", "ضد التهاب", "مرطوب کننده قوی", "جوان‌سازی پوست", "درمان شوره سر", "ضد ریزش مو"]', true, true, true, 12, 25),

('روغن زیتون ارگانیک', 'روغن گیاهی', 350000, 400000, 'images/products/oil zarde egg.jpg', 'روغن زیتون ارگانیک با کیفیت فوق‌العاده و بدون هیچ ماده شیمیایی. این محصول از زیتون‌های ارگانیک تهیه شده است.', '["100% ارگانیک", "بدون مواد شیمیایی", "تقویت کننده قوی", "ضد پیری", "مرطوب کننده عمیق", "درمان آکنه", "تقویت ناخن", "ضد لک"]', true, false, true, 12, 15),

('روغن کنجد طبیعی', 'روغن گیاهی', 420000, 480000, 'images/products/oil zarde egg.jpg', 'روغن کنجد طبیعی با فرمولاسیون خاص برای درمان مشکلات پوستی و مو. این محصول با افزودن مواد طبیعی دیگر تقویت شده است.', '["فرمولاسیون درمانی", "ترمیم کننده قوی", "ضد اگزما", "درمان پسوریازیس", "تقویت ریشه مو", "ضد شوره", "نرم کننده عمیق", "ضد چروک"]', true, true, true, 12, 20),

('روغن بادام شیرین', 'روغن گیاهی', 380000, 450000, 'images/products/oil zarde egg.jpg', 'روغن بادام شیرین با ترکیبات ضد پیری و جوان‌سازی پوست. این محصول به کاهش چروک‌ها و خطوط ریز کمک می‌کند.', '["جوان‌سازی پوست", "کاهش چروک", "ضد پیری", "کلاژن ساز", "الاستین ساز", "درخشان کننده", "مرطوب کننده 24 ساعته", "ضد لک"]', true, true, true, 15, 18),

('روغن آرگان مرطوب‌کننده', 'روغن پوست', 320000, 380000, 'images/products/oil zarde egg.jpg', 'روغن آرگان مرطوب‌کننده با قدرت آب‌رسانی بالا برای پوست‌های خشک و حساس. این محصول به مدت 24 ساعت پوست را مرطوب نگه می‌دارد.', '["مرطوب کننده قوی", "آب‌رسانی 24 ساعته", "مناسب پوست خشک", "ضد خارش", "آرامش بخش", "جذب سریع", "بدون چربی اضافی", "ضد حساسیت"]', true, false, true, 15, 30),

('روغن جوجوبا تقویت‌کننده', 'روغن پوست', 290000, 350000, 'images/products/oil zarde egg.jpg', 'روغن جوجوبا تقویت‌کننده برای پوست‌های ضعیف و آسیب دیده. این محصول به تقویت پوست و جلوگیری از پیری کمک می‌کند.', '["تقویت پوست", "ضد پیری", "ضخیم کننده پوست", "درمان پوست نازک", "تقویت کلاژن", "ضد شکنندگی", "درخشندگی طبیعی", "جذب عمیق"]', true, false, true, 17, 22),

('روغن آووکادو جوانساز', 'روغن پوست', 450000, 520000, 'images/products/oil zarde egg.jpg', 'روغن آووکادو جوانساز با ترکیبات ضد پیری و جوان‌سازی پوست. این محصول به کاهش چروک‌ها و خطوط ریز کمک می‌کند.', '["جوان‌سازی پوست", "کاهش چروک", "ضد پیری", "کلاژن ساز", "الاستین ساز", "درخشان کننده", "مرطوب کننده 24 ساعته", "ضد لک"]', true, true, true, 13, 25),

('روغن کرچک مو', 'روغن مو', 250000, 300000, 'images/products/oil zarde egg.jpg', 'روغن کرچک مو با فرمولاسیون خاص برای تقویت و رشد مو. این محصول به درمان ریزش مو و تقویت ریشه مو کمک می‌کند.', '["تقویت ریشه مو", "درمان ریزش مو", "رشد سریع مو", "ضد شوره", "نرم کننده عمیق", "درخشندگی طبیعی", "جذب عمیق", "ضد التهاب"]', true, false, true, 16, 35),

('روغن آرگان مو', 'روغن مو', 480000, 550000, 'images/products/oil zarde egg.jpg', 'روغن آرگان مو با ترکیبات مغذی برای تقویت و ترمیم موهای آسیب دیده. این محصول به بازسازی مو و جلوگیری از شکستگی کمک می‌کند.', '["ترمیم موهای آسیب دیده", "ضد شکستگی", "نرم کننده قوی", "درخشندگی طبیعی", "جذب عمیق", "ضد خشکی", "تقویت ریشه", "ضد موخوره"]', true, true, true, 12, 20),

('روغن نارگیل مو', 'روغن مو', 320000, 380000, 'images/products/oil zarde egg.jpg', 'روغن نارگیل مو با قدرت مرطوب‌کنندگی بالا برای موهای خشک و آسیب دیده. این محصول به ترمیم و تقویت مو کمک می‌کند.', '["مرطوب کننده قوی", "ترمیم موهای خشک", "ضد موخوره", "نرم کننده عمیق", "درخشندگی طبیعی", "جذب عمیق", "ضد شوره", "تقویت ریشه"]', true, false, true, 15, 28)
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

-- Insert sample orders
INSERT INTO orders (id, customer_name, customer_email, customer_phone, items, total, status, shipping_address, created_at) 
VALUES 
('ORD-001', 'علی احمدی', 'ali.ahmadi@example.com', '09123456789', '[{"productId": 1, "name": "روغن نارگیل خالص", "quantity": 2, "price": 280000}]', 560000, 'completed', 'تهران، خیابان ولیعصر، پلاک 123', '2024-01-15 10:30:00'),

('ORD-002', 'فاطمه محمدی', 'fateme.mohammadi@example.com', '09187654321', '[{"productId": 2, "name": "روغن زیتون ارگانیک", "quantity": 1, "price": 350000}, {"productId": 5, "name": "روغن آرگان مرطوب‌کننده", "quantity": 1, "price": 320000}]', 670000, 'pending', 'اصفهان، خیابان چهارباغ، پلاک 456', '2024-01-16 14:20:00'),

('ORD-003', 'محمد رضایی', 'mohammad.rezaei@example.com', '09351234567', '[{"productId": 8, "name": "روغن کرچک مو", "quantity": 3, "price": 250000}]', 750000, 'processing', 'مشهد، خیابان امام رضا، پلاک 789', '2024-01-17 09:15:00'),

('ORD-004', 'زهرا کریمی', 'zahra.karimi@example.com', '09111222333', '[{"productId": 7, "name": "روغن آووکادو جوانساز", "quantity": 1, "price": 450000}, {"productId": 9, "name": "روغن آرگان مو", "quantity": 1, "price": 480000}]', 930000, 'completed', 'شیراز، خیابان زند، پلاک 321', '2024-01-18 16:45:00')
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

-- Insert default settings
INSERT INTO settings (setting_key, setting_value) 
VALUES 
('max_login_attempts', '5'),
('session_timeout', '3600000'),
('password_min_length', '6'),
('require_email_verification', 'false'),
('site_name', 'مشتی مارکت'),
('site_description', 'فروشگاه آنلاین روغن‌های طبیعی و ارگانیک'),
('contact_email', 'info@mashiti-market.com'),
('contact_phone', '09123456789'),
('shipping_cost', '50000'),
('free_shipping_threshold', '500000')
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);

-- =====================================================
-- Create Views - ایجاد نماها
-- =====================================================

-- View for product statistics
CREATE OR REPLACE VIEW product_stats AS
SELECT 
    p.id,
    p.name,
    p.category,
    p.price,
    p.stock,
    p.status,
    COUNT(o.id) as total_orders,
    SUM(JSON_EXTRACT(o.items, '$[*].quantity')) as total_quantity_sold
FROM products p
LEFT JOIN orders o ON JSON_CONTAINS(o.items, JSON_OBJECT('productId', p.id))
WHERE p.status = 'active'
GROUP BY p.id;

-- View for order statistics
CREATE OR REPLACE VIEW order_stats AS
SELECT 
    status,
    COUNT(*) as count,
    SUM(total) as total_revenue,
    AVG(total) as avg_order_value
FROM orders
GROUP BY status;

-- =====================================================
-- Create Stored Procedures - ایجاد رویه‌های ذخیره شده
-- =====================================================

DELIMITER //

-- Procedure to get products by category
DROP PROCEDURE IF EXISTS GetProductsByCategory //
CREATE PROCEDURE GetProductsByCategory(IN category_name VARCHAR(100))
BEGIN
    SELECT * FROM products 
    WHERE category = category_name AND status = 'active'
    ORDER BY created_at DESC;
END //

-- Procedure to get user orders
DROP PROCEDURE IF EXISTS GetUserOrders //
CREATE PROCEDURE GetUserOrders(IN user_email VARCHAR(255))
BEGIN
    SELECT * FROM orders 
    WHERE customer_email = user_email
    ORDER BY created_at DESC;
END //

-- Procedure to update product stock
DROP PROCEDURE IF EXISTS UpdateProductStock //
CREATE PROCEDURE UpdateProductStock(IN product_id INT, IN quantity INT)
BEGIN
    UPDATE products 
    SET stock = stock - quantity 
    WHERE id = product_id AND stock >= quantity;
END //

DELIMITER ;

-- =====================================================
-- Create Triggers - ایجاد محرک‌ها
-- =====================================================

-- Trigger to update product updated_at when stock changes
DELIMITER //
DROP TRIGGER IF EXISTS update_product_timestamp //
CREATE TRIGGER update_product_timestamp
BEFORE UPDATE ON products
FOR EACH ROW
BEGIN
    SET NEW.updated_at = CURRENT_TIMESTAMP;
END //
DELIMITER ;

-- Trigger to update order updated_at when status changes
DELIMITER //
DROP TRIGGER IF EXISTS update_order_timestamp //
CREATE TRIGGER update_order_timestamp
BEFORE UPDATE ON orders
FOR EACH ROW
BEGIN
    SET NEW.updated_at = CURRENT_TIMESTAMP;
END //
DELIMITER ;

-- =====================================================
-- Database Configuration Summary
-- خلاصه تنظیمات پایگاه داده
-- =====================================================
/*
Database Name: mashtima_market
Host: localhost
Username: mashtima_dotnot
Password: Pardakhtkari00

Admin Login:
- Email: admin@shop.com
- Password: admin123

Tables Created:
1. users - کاربران معمولی
2. admins - ادمین‌ها (جدید)
3. products - محصولات
4. orders - سفارشات
5. settings - تنظیمات
6. categories - دسته‌بندی‌ها
7. cart_items - آیتم‌های سبد خرید

Views Created:
1. product_stats - آمار محصولات
2. order_stats - آمار سفارشات

Stored Procedures:
1. GetProductsByCategory - دریافت محصولات بر اساس دسته‌بندی
2. GetUserOrders - دریافت سفارشات کاربر
3. UpdateProductStock - به‌روزرسانی موجودی محصول

Features:
- UTF-8 support for Persian text
- JSON fields for flexible data storage
- Proper indexing for performance
- Foreign key constraints for data integrity
- Automatic timestamp updates
- Sample data included
- Separate admin and user tables for better security
- Role-based permissions system
*/ 