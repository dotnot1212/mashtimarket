<?php
/**
 * Fix Admin Login Issue
 * رفع مشکل ورود ادمین
 */

// Enable error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Include database configuration
require_once 'config/database.php';

?>
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>رفع مشکل ورود ادمین | مشتی مارکت</title>
    <style>
        body {
            font-family: 'Vazirmatn', sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            margin: 0;
            padding: 20px;
            min-height: 100vh;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 40px;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        }
        .title {
            text-align: center;
            color: #333;
            margin-bottom: 30px;
        }
        .step {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 10px;
            margin-bottom: 20px;
            border-left: 4px solid #667eea;
        }
        .step h3 {
            margin: 0 0 15px 0;
            color: #333;
        }
        .success {
            color: #155724;
            background: #d4edda;
            border-color: #c3e6cb;
        }
        .error {
            color: #721c24;
            background: #f8d7da;
            border-color: #f5c6cb;
        }
        .warning {
            color: #856404;
            background: #fff3cd;
            border-color: #ffeaa7;
        }
        .info {
            color: #0c5460;
            background: #d1ecf1;
            border-color: #bee5eb;
        }
        .credentials {
            background: #e9ecef;
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0;
            font-family: monospace;
        }
        .btn {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            margin: 10px 5px;
            transition: transform 0.3s;
        }
        .btn:hover {
            transform: translateY(-2px);
        }
        .btn:disabled {
            opacity: 0.6;
            cursor: not-allowed;
            transform: none;
        }
        .code-block {
            background: #f8f9fa;
            border: 1px solid #e9ecef;
            border-radius: 5px;
            padding: 15px;
            margin: 10px 0;
            font-family: monospace;
            overflow-x: auto;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1 class="title">🔧 رفع مشکل ورود ادمین</h1>
        
        <?php
        try {
            echo '<div class="step info">';
            echo '<h3>📋 اطلاعات ورود ادمین</h3>';
            echo '<div class="credentials">';
            echo '<p><strong>ایمیل:</strong> admin@shop.com</p>';
            echo '<p><strong>رمز عبور:</strong> admin123</p>';
            echo '<p><strong>نقش:</strong> super_admin</p>';
            echo '</div>';
            echo '</div>';
            
            // Step 1: Test database connection
            echo '<div class="step">';
            echo '<h3>1. تست اتصال به دیتابیس</h3>';
            
            $pdo = getDBConnection();
            $stmt = $pdo->query("SELECT 1");
            $result = $stmt->fetchColumn();
            
            if ($result == 1) {
                echo '<p class="success">✅ اتصال به دیتابیس موفقیت‌آمیز است</p>';
            } else {
                echo '<p class="error">❌ خطا در اتصال به دیتابیس</p>';
                return;
            }
            echo '</div>';
            
            // Step 2: Check if admins table exists
            echo '<div class="step">';
            echo '<h3>2. بررسی وجود جدول admins</h3>';
            
            $stmt = $pdo->query("SHOW TABLES LIKE 'admins'");
            if ($stmt->fetch()) {
                echo '<p class="success">✅ جدول admins وجود دارد</p>';
            } else {
                echo '<p class="warning">⚠️ جدول admins وجود ندارد. در حال ایجاد...</p>';
                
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
                
                echo '<p class="success">✅ جدول admins ایجاد شد</p>';
            }
            echo '</div>';
            
            // Step 3: Check if admin user exists
            echo '<div class="step">';
            echo '<h3>3. بررسی وجود کاربر ادمین</h3>';
            
            $stmt = $pdo->prepare("SELECT id FROM admins WHERE email = ?");
            $stmt->execute(['admin@shop.com']);
            
            if ($stmt->fetch()) {
                echo '<p class="success">✅ کاربر ادمین وجود دارد</p>';
                
                // Update admin password to ensure it's correct
                $hashedPassword = password_hash('admin123', PASSWORD_DEFAULT);
                $stmt = $pdo->prepare("
                    UPDATE admins 
                    SET password = ?, role = 'super_admin', is_active = 1 
                    WHERE email = ?
                ");
                $stmt->execute([$hashedPassword, 'admin@shop.com']);
                
                echo '<p class="success">✅ رمز عبور ادمین به‌روزرسانی شد</p>';
            } else {
                echo '<p class="warning">⚠️ کاربر ادمین وجود ندارد. در حال ایجاد...</p>';
                
                // Create admin user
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
                
                echo '<p class="success">✅ کاربر ادمین ایجاد شد</p>';
            }
            echo '</div>';
            
            // Step 4: Test admin login
            echo '<div class="step">';
            echo '<h3>4. تست ورود ادمین</h3>';
            
            $stmt = $pdo->prepare("SELECT * FROM admins WHERE email = ? AND is_active = 1");
            $stmt->execute(['admin@shop.com']);
            $admin = $stmt->fetch();
            
            if ($admin && password_verify('admin123', $admin['password'])) {
                echo '<p class="success">✅ ورود ادمین موفقیت‌آمیز است!</p>';
                echo '<p><strong>نام:</strong> ' . $admin['name'] . '</p>';
                echo '<p><strong>ایمیل:</strong> ' . $admin['email'] . '</p>';
                echo '<p><strong>نقش:</strong> ' . $admin['role'] . '</p>';
            } else {
                echo '<p class="error">❌ خطا در ورود ادمین</p>';
            }
            echo '</div>';
            
            // Step 5: Show next steps
            echo '<div class="step success">';
            echo '<h3>🎉 مشکل حل شد!</h3>';
            echo '<p>حالا می‌توانید با اطلاعات زیر وارد پنل مدیریت شوید:</p>';
            echo '<div class="credentials">';
            echo '<p><strong>ایمیل:</strong> admin@shop.com</p>';
            echo '<p><strong>رمز عبور:</strong> admin123</p>';
            echo '</div>';
            echo '<p><strong>لینک ورود:</strong> <a href="pages/auth.html" target="_blank">صفحه ورود</a></p>';
            echo '</div>';
            
        } catch (Exception $e) {
            echo '<div class="step error">';
            echo '<h3>❌ خطا</h3>';
            echo '<p>خطا: ' . $e->getMessage() . '</p>';
            echo '</div>';
        }
        ?>
        
        <div style="text-align: center; margin-top: 30px;">
            <button class="btn" onclick="window.location.href='pages/auth.html'">برو به صفحه ورود</button>
            <button class="btn" onclick="window.location.href='admin/dashboard.html'">برو به پنل مدیریت</button>
        </div>
        
        <div class="step info">
            <h3>📝 نکات مهم</h3>
            <ul>
                <li>این فایل را بعد از حل مشکل حذف کنید</li>
                <li>رمز عبور ادمین را در محیط تولید تغییر دهید</li>
                <li>از دیتابیس پشتیبان‌گیری کنید</li>
                <li>خطاها در فایل error log ثبت می‌شوند</li>
            </ul>
        </div>
    </div>
</body>
</html> 