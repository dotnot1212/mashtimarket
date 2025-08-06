<?php
/**
 * Authentication API - MySQL Database
 * API احراز هویت - پایگاه داده MySQL
 */

// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 0); // Don't display errors in JSON response
ini_set('log_errors', 1);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Session-ID');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

try {
    // Check if database config exists
    if (!file_exists('../config/database.php')) {
        throw new Exception('Database configuration file not found');
    }
    
    require_once '../config/database.php';
    
    // Get database connection
    $pdo = getDBConnection();
    
    // Handle different HTTP methods
    $method = $_SERVER['REQUEST_METHOD'];
    
    switch ($method) {
        case 'POST':
            handleAuthRequest($pdo);
            break;
        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            break;
    }
} catch (Exception $e) {
    error_log("Auth API Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}

/**
 * Handle authentication requests - مدیریت درخواست‌های احراز هویت
 */
function handleAuthRequest($pdo) {
    // Get raw input
    $rawInput = file_get_contents('php://input');
    
    if (empty($rawInput)) {
        http_response_code(400);
        echo json_encode(['error' => 'No input data received']);
        return;
    }
    
    // Decode JSON input
    $input = json_decode($rawInput, true);
    
    if (json_last_error() !== JSON_ERROR_NONE) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid JSON input: ' . json_last_error_msg()]);
        return;
    }
    
    $action = $input['action'] ?? '';
    
    if (empty($action)) {
        http_response_code(400);
        echo json_encode(['error' => 'Action is required']);
        return;
    }
    
    switch ($action) {
        case 'login':
            handleLogin($pdo, $input);
            break;
        case 'register':
            handleRegister($pdo, $input);
            break;
        case 'logout':
            handleLogout();
            break;
        case 'test_connection':
            handleTestConnection($pdo);
            break;
        case 'create_admin':
            handleCreateAdmin($pdo, $input);
            break;
        default:
            http_response_code(400);
            echo json_encode(['error' => 'Invalid action. Use: login, register, logout, test_connection, or create_admin']);
            break;
    }
}

/**
 * Handle user login - مدیریت ورود کاربر
 */
function handleLogin($pdo, $input) {
    // Validate required fields
    if (empty($input['email']) || empty($input['password'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Email and password are required']);
        return;
    }
    
    // First check if it's an admin
    $stmt = $pdo->prepare("SELECT * FROM admins WHERE email = ?");
    $stmt->execute([$input['email']]);
    $admin = $stmt->fetch();
    
    if ($admin && $admin['is_active']) {
        // Verify admin password
        if (password_verify($input['password'], $admin['password'])) {
            // Update last login
            $stmt = $pdo->prepare("UPDATE admins SET last_login = CURRENT_TIMESTAMP WHERE id = ?");
            $stmt->execute([$admin['id']]);
            
            // Remove password from response
            unset($admin['password']);
            
            // Start session
            session_start();
            $_SESSION['user_id'] = $admin['id'];
            $_SESSION['user_email'] = $admin['email'];
            $_SESSION['user_role'] = $admin['role'];
            $_SESSION['is_admin'] = true;
            $_SESSION['user_type'] = 'admin';
            
            echo json_encode([
                'success' => true,
                'message' => 'Admin login successful',
                'data' => $admin,
                'session_id' => session_id()
            ]);
            return;
        }
    }
    
    // If not admin, check regular users
    $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
    $stmt->execute([$input['email']]);
    $user = $stmt->fetch();
    
    if (!$user) {
        http_response_code(401);
        echo json_encode(['error' => 'Invalid email or password']);
        return;
    }
    
    if (!$user['is_active']) {
        http_response_code(401);
        echo json_encode(['error' => 'Account is deactivated']);
        return;
    }
    
    // Verify password
    if (!password_verify($input['password'], $user['password'])) {
        http_response_code(401);
        echo json_encode(['error' => 'Invalid email or password']);
        return;
    }
    
    // Update last login
    $stmt = $pdo->prepare("UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?");
    $stmt->execute([$user['id']]);
    
    // Remove password from response
    unset($user['password']);
    
    // Start session
    session_start();
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['user_email'] = $user['email'];
    $_SESSION['user_role'] = $user['role'];
    $_SESSION['is_admin'] = false;
    $_SESSION['user_type'] = 'user';
    
    echo json_encode([
        'success' => true,
        'message' => 'Login successful',
        'data' => $user,
        'session_id' => session_id()
    ]);
}

/**
 * Handle user registration - مدیریت ثبت نام کاربر
 */
function handleRegister($pdo, $input) {
    // Debug: Log the received data
    error_log("Registration data received: " . json_encode($input));
    
    // Validate required fields
    $required = ['name', 'email', 'password'];
    foreach ($required as $field) {
        if (empty($input[$field])) {
            http_response_code(400);
            echo json_encode(['error' => "Field '$field' is required"]);
            return;
        }
    }
    
    // Validate email format
    if (!filter_var($input['email'], FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid email format']);
        return;
    }
    
    // Validate password length
    if (strlen($input['password']) < 6) {
        http_response_code(400);
        echo json_encode(['error' => 'Password must be at least 6 characters long']);
        return;
    }
    
    // Validate phone number if provided
    if (!empty($input['phone']) && strlen($input['phone']) < 10) {
        http_response_code(400);
        echo json_encode(['error' => 'Phone number must be at least 10 digits']);
        return;
    }
    
    // Check if email already exists
    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$input['email']]);
    if ($stmt->fetch()) {
        http_response_code(409);
        echo json_encode(['error' => 'Email already exists']);
        return;
    }
    
    // Generate unique ID
    $userId = 'user-' . uniqid();
    
    // Hash password
    $hashedPassword = password_hash($input['password'], PASSWORD_DEFAULT);
    
    // Insert new user
    $sql = "INSERT INTO users (id, name, email, password, phone, role, is_active) 
            VALUES (?, ?, ?, ?, ?, ?, ?)";
    
    // Ensure proper data types
    $phone = !empty($input['phone']) ? trim($input['phone']) : null;
    $role = 'customer';
    $isActive = (int)1; // Explicitly cast as integer
    
    // Debug: Log the data being inserted
    $insertData = [
        $userId,
        $input['name'],
        $input['email'],
        $hashedPassword,
        $phone,
        $role,
        $isActive
    ];
    error_log("Inserting user data: " . json_encode($insertData));
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($insertData);
    
    // Get the created user (without password)
    $stmt = $pdo->prepare("SELECT id, name, email, phone, role, is_active, created_at, updated_at, last_login FROM users WHERE id = ?");
    $stmt->execute([$userId]);
    $user = $stmt->fetch();
    
    // Start session
    session_start();
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['user_email'] = $user['email'];
    $_SESSION['user_role'] = $user['role'];
    $_SESSION['is_admin'] = false;
    $_SESSION['user_type'] = 'user';
    
    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Registration successful',
        'data' => $user,
        'session_id' => session_id()
    ]);
}

/**
 * Handle user logout - مدیریت خروج کاربر
 */
function handleLogout() {
    session_start();
    
    // Clear session data
    session_unset();
    session_destroy();
    
    echo json_encode([
        'success' => true,
        'message' => 'Logout successful'
    ]);
}

/**
 * Check if user is authenticated - بررسی احراز هویت کاربر
 */
function isAuthenticated() {
    session_start();
    return isset($_SESSION['user_id']);
}

/**
 * Get current user data - دریافت اطلاعات کاربر فعلی
 */
function getCurrentUser($pdo) {
    if (!isAuthenticated()) {
        return null;
    }
    
    $userType = $_SESSION['user_type'] ?? 'user';
    
    if ($userType === 'admin') {
        $stmt = $pdo->prepare("SELECT id, name, email, role, permissions, is_active, created_at, updated_at, last_login FROM admins WHERE id = ?");
        $stmt->execute([$_SESSION['user_id']]);
        return $stmt->fetch();
    } else {
        $stmt = $pdo->prepare("SELECT id, name, email, phone, role, is_active, created_at, updated_at, last_login FROM users WHERE id = ?");
        $stmt->execute([$_SESSION['user_id']]);
        return $stmt->fetch();
    }
}

/**
 * Check if user is admin - بررسی مدیر بودن کاربر
 */
function isAdmin() {
    session_start();
    return isset($_SESSION['is_admin']) && $_SESSION['is_admin'];
}

/**
 * Handle test connection - مدیریت تست اتصال
 */
function handleTestConnection($pdo) {
    try {
        $stmt = $pdo->query("SELECT 1");
        $result = $stmt->fetchColumn();
        
        if ($result == 1) {
            echo json_encode([
                'success' => true,
                'message' => 'اتصال به پایگاه داده موفقیت‌آمیز است'
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'error' => 'خطا در تست اتصال به پایگاه داده'
            ]);
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'error' => 'خطا در اتصال به پایگاه داده: ' . $e->getMessage()
        ]);
    }
}

/**
 * Handle create admin - مدیریت ایجاد ادمین
 */
function handleCreateAdmin($pdo, $input) {
    // Validate required fields
    if (empty($input['email']) || empty($input['password']) || empty($input['name'])) {
        http_response_code(400);
        echo json_encode(['error' => 'ایمیل، رمز عبور و نام الزامی است']);
        return;
    }
    
    try {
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
        }
        
        // Check if admin already exists
        $stmt = $pdo->prepare("SELECT id FROM admins WHERE email = ?");
        $stmt->execute([$input['email']]);
        
        if ($stmt->fetch()) {
            // Update existing admin
            $hashedPassword = password_hash($input['password'], PASSWORD_DEFAULT);
            $stmt = $pdo->prepare("
                UPDATE admins 
                SET password = ?, name = ?, role = 'super_admin', is_active = 1 
                WHERE email = ?
            ");
            $stmt->execute([$hashedPassword, $input['name'], $input['email']]);
            
            echo json_encode([
                'success' => true,
                'message' => 'کاربر ادمین موجود به‌روزرسانی شد'
            ]);
        } else {
            // Create new admin
            $adminId = 'admin-' . uniqid();
            $hashedPassword = password_hash($input['password'], PASSWORD_DEFAULT);
            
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
                $input['name'],
                $input['email'],
                $hashedPassword,
                'super_admin',
                $permissions,
                1
            ]);
            
            echo json_encode([
                'success' => true,
                'message' => 'کاربر ادمین با موفقیت ایجاد شد'
            ]);
        }
        
    } catch (Exception $e) {
        error_log("Admin creation error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'error' => 'خطا در ایجاد کاربر ادمین: ' . $e->getMessage()
        ]);
    }
}
?> 