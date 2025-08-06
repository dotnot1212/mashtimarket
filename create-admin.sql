-- =====================================================
-- Create Admin User for Mashiti Market
-- ایجاد کاربر ادمین برای مشتی مارکت
-- =====================================================

-- Step 1: Create admins table if it doesn't exist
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
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Step 2: Create default admin user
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

-- Step 3: Verify admin user was created
SELECT 
    id,
    name,
    email,
    role,
    is_active,
    created_at
FROM admins 
WHERE email = 'admin@shop.com';

-- =====================================================
-- Admin Login Information
-- اطلاعات ورود ادمین
-- =====================================================
/*
ایمیل: admin@shop.com
رمز عبور: admin123
نقش: super_admin
*/ 