<?php
/**
 * Database Installation Script
 * اسکریپت نصب و راه‌اندازی پایگاه داده
 */

// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Set content type
header('Content-Type: text/html; charset=utf-8');

// Include database configuration
require_once 'config/database.php';

?>
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>نصب و راه‌اندازی | مشتی مارکت</title>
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
        .progress {
            background: #e9ecef;
            border-radius: 10px;
            height: 20px;
            margin: 20px 0;
            overflow: hidden;
        }
        .progress-bar {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            height: 100%;
            width: 0%;
            transition: width 0.3s;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1 class="title">🔧 نصب و راه‌اندازی مشتی مارکت</h1>
        
        <div class="progress">
            <div class="progress-bar" id="progress-bar"></div>
        </div>
        
        <div id="steps">
            <!-- Steps will be populated by JavaScript -->
        </div>
        
        <div class="step info">
            <h3>📋 اطلاعات ورود ادمین</h3>
            <div class="credentials">
                <p><strong>ایمیل:</strong> admin@shop.com</p>
                <p><strong>رمز عبور:</strong> admin123</p>
                <p><strong>نقش:</strong> super_admin</p>
            </div>
            <p>پس از نصب موفق، می‌توانید با این اطلاعات وارد پنل مدیریت شوید.</p>
        </div>
        
        <div style="text-align: center; margin-top: 30px;">
            <button class="btn" onclick="startInstallation()">شروع نصب</button>
            <button class="btn" onclick="testConnection()">تست اتصال</button>
            <button class="btn" onclick="window.location.href='test-admin-login.html'">تست ورود ادمین</button>
        </div>
    </div>

    <script>
        const steps = [
            { id: 'db-connection', title: 'اتصال به پایگاه داده', status: 'pending' },
            { id: 'create-tables', title: 'ایجاد جداول', status: 'pending' },
            { id: 'create-admin', title: 'ایجاد کاربر ادمین', status: 'pending' },
            { id: 'insert-data', title: 'درج داده‌های نمونه', status: 'pending' },
            { id: 'test-auth', title: 'تست سیستم احراز هویت', status: 'pending' }
        ];
        
        function updateProgress() {
            const completed = steps.filter(s => s.status === 'success').length;
            const percentage = (completed / steps.length) * 100;
            document.getElementById('progress-bar').style.width = percentage + '%';
        }
        
        function updateStepStatus(stepId, status, message = '') {
            const step = steps.find(s => s.id === stepId);
            if (step) {
                step.status = status;
                renderSteps();
                updateProgress();
            }
        }
        
        function renderSteps() {
            const stepsContainer = document.getElementById('steps');
            stepsContainer.innerHTML = steps.map(step => {
                let statusClass = '';
                let statusIcon = '';
                
                switch(step.status) {
                    case 'success':
                        statusClass = 'success';
                        statusIcon = '✅';
                        break;
                    case 'error':
                        statusClass = 'error';
                        statusIcon = '❌';
                        break;
                    case 'warning':
                        statusClass = 'warning';
                        statusIcon = '⚠️';
                        break;
                    default:
                        statusClass = 'info';
                        statusIcon = '⏳';
                }
                
                return `
                    <div class="step ${statusClass}">
                        <h3>${statusIcon} ${step.title}</h3>
                        <div id="${step.id}-message"></div>
                    </div>
                `;
            }).join('');
        }
        
        async function startInstallation() {
            // Reset all steps
            steps.forEach(step => step.status = 'pending');
            renderSteps();
            updateProgress();
            
            try {
                // Step 1: Test database connection
                updateStepStatus('db-connection', 'pending');
                const dbResult = await testDatabaseConnection();
                updateStepStatus('db-connection', dbResult.success ? 'success' : 'error');
                document.getElementById('db-connection-message').innerHTML = dbResult.message;
                
                if (!dbResult.success) {
                    return;
                }
                
                // Step 2: Create tables
                updateStepStatus('create-tables', 'pending');
                const tablesResult = await createTables();
                updateStepStatus('create-tables', tablesResult.success ? 'success' : 'error');
                document.getElementById('create-tables-message').innerHTML = tablesResult.message;
                
                if (!tablesResult.success) {
                    return;
                }
                
                // Step 3: Create admin user
                updateStepStatus('create-admin', 'pending');
                const adminResult = await createAdminUser();
                updateStepStatus('create-admin', adminResult.success ? 'success' : 'error');
                document.getElementById('create-admin-message').innerHTML = adminResult.message;
                
                if (!adminResult.success) {
                    return;
                }
                
                // Step 4: Insert sample data
                updateStepStatus('insert-data', 'pending');
                const dataResult = await insertSampleData();
                updateStepStatus('insert-data', dataResult.success ? 'success' : 'error');
                document.getElementById('insert-data-message').innerHTML = dataResult.message;
                
                if (!dataResult.success) {
                    return;
                }
                
                // Step 5: Test authentication
                updateStepStatus('test-auth', 'pending');
                const authResult = await testAuthentication();
                updateStepStatus('test-auth', authResult.success ? 'success' : 'error');
                document.getElementById('test-auth-message').innerHTML = authResult.message;
                
                // Show completion message
                if (authResult.success) {
                    setTimeout(() => {
                        alert('🎉 نصب با موفقیت انجام شد!\n\nمی‌توانید با اطلاعات زیر وارد شوید:\nایمیل: admin@shop.com\nرمز عبور: admin123');
                    }, 1000);
                }
                
            } catch (error) {
                console.error('Installation error:', error);
                alert('خطا در نصب: ' + error.message);
            }
        }
        
        async function testDatabaseConnection() {
            try {
                const response = await fetch('api/auth.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: 'test_connection' })
                });
                
                if (response.ok) {
                    return { success: true, message: 'اتصال به پایگاه داده موفقیت‌آمیز بود' };
                } else {
                    return { success: false, message: 'خطا در اتصال به پایگاه داده' };
                }
            } catch (error) {
                return { success: false, message: 'خطا: ' + error.message };
            }
        }
        
        async function createTables() {
            try {
                const response = await fetch('install_tables.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' }
                });
                
                const data = await response.json();
                return { success: data.success, message: data.message };
            } catch (error) {
                return { success: false, message: 'خطا در ایجاد جداول: ' + error.message };
            }
        }
        
        async function createAdminUser() {
            try {
                const response = await fetch('api/auth.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        action: 'create_admin',
                        email: 'admin@shop.com',
                        password: 'admin123',
                        name: 'مدیر سیستم'
                    })
                });
                
                const data = await response.json();
                return { success: data.success, message: data.message || 'کاربر ادمین ایجاد شد' };
            } catch (error) {
                return { success: false, message: 'خطا در ایجاد کاربر ادمین: ' + error.message };
            }
        }
        
        async function insertSampleData() {
            try {
                const response = await fetch('install_data.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' }
                });
                
                const data = await response.json();
                return { success: data.success, message: data.message };
            } catch (error) {
                return { success: false, message: 'خطا در درج داده‌های نمونه: ' + error.message };
            }
        }
        
        async function testAuthentication() {
            try {
                const response = await fetch('api/auth.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        action: 'login',
                        email: 'admin@shop.com',
                        password: 'admin123'
                    })
                });
                
                const data = await response.json();
                if (data.success && (data.data.role === 'admin' || data.data.role === 'super_admin')) {
                    return { success: true, message: 'تست احراز هویت موفقیت‌آمیز بود' };
                } else {
                    return { success: false, message: 'خطا در تست احراز هویت: ' + (data.error || 'خطای نامشخص') };
                }
            } catch (error) {
                return { success: false, message: 'خطا در تست احراز هویت: ' + error.message };
            }
        }
        
        async function testConnection() {
            const result = await testDatabaseConnection();
            alert(result.message);
        }
        
        // Initialize on page load
        document.addEventListener('DOMContentLoaded', function() {
            renderSteps();
            updateProgress();
        });
    </script>
</body>
</html>