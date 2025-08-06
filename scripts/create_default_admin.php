<?php
/**
 * Create Default Admin User
 * ایجاد کاربر ادمین پیش‌فرض
 */

// Enable error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Include database configuration
require_once '../config/database.php';

header('Content-Type: application/json; charset=utf-8');

try {
    // Get database connection
    $pdo = getDBConnection();
    
    // Check if admins table exists
    $stmt = $pdo->query("SHOW TABLES LIKE 'admins'");
    if (!$stmt->fetch()) {
        // Create admins table
        $pdo->exec("
            CREATE TABLE admins (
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
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        ");
        echo json_encode(['success' => true, 'message' => 'جدول admins ایجاد شد']);
    }
    
    // Check if admin user exists
    $stmt = $pdo->prepare("SELECT id FROM admins WHERE email = ?");
    $stmt->execute(['admin@shop.com']);
    
    if (!$stmt->fetch()) {
        // Create default admin user
        $adminId = 'admin-001';
        $hashedPassword = password_hash('admin123', PASSWORD_DEFAULT);
        
        $permissions = json_encode([
            'manage_products' => true,
            'manage_orders' => true,
            'manage_users' => true,
            'manage_admins' => true,
            'view_reports' => true
        ]);
        
        $stmt = $pdo->prepare("
            INSERT INTO admins (id, name, email, password, role, permissions, is_active) 
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");
        
        $stmt->execute([
            $adminId,
            'مدیر سیستم',
            'admin@shop.com',
            $hashedPassword,
            'super_admin',
            $permissions,
            1
        ]);
        
        echo json_encode([
            'success' => true, 
            'message' => 'کاربر ادمین با موفقیت ایجاد شد',
            'credentials' => [
                'email' => 'admin@shop.com',
                'password' => 'admin123',
                'role' => 'super_admin'
            ]
        ]);
    } else {
        // Update existing admin password to ensure it's correct
        $hashedPassword = password_hash('admin123', PASSWORD_DEFAULT);
        
        $stmt = $pdo->prepare("
            UPDATE admins 
            SET password = ?, role = 'super_admin', is_active = 1 
            WHERE email = ?
        ");
        $stmt->execute([$hashedPassword, 'admin@shop.com']);
        
        echo json_encode([
            'success' => true, 
            'message' => 'کاربر ادمین موجود به‌روزرسانی شد',
            'credentials' => [
                'email' => 'admin@shop.com',
                'password' => 'admin123',
                'role' => 'super_admin'
            ]
        ]);
    }
    
} catch (Exception $e) {
    error_log("Admin creation error: " . $e->getMessage());
    echo json_encode([
        'success' => false, 
        'error' => 'خطا در ایجاد کاربر ادمین: ' . $e->getMessage()
    ]);
}
?> 