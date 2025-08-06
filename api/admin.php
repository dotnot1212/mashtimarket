<?php
/**
 * Admin Management API - MySQL Database
 * API مدیریت ادمین - پایگاه داده MySQL
 */

// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Session-ID');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

try {
    require_once '../config/database.php';
    $pdo = getDBConnection();
    
    $method = $_SERVER['REQUEST_METHOD'];
    
    switch ($method) {
        case 'POST':
            handleAdminRequest($pdo);
            break;
        case 'GET':
            handleAdminGetRequest($pdo);
            break;
        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            break;
    }
} catch (Exception $e) {
    error_log("Admin API Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}

/**
 * Handle admin POST requests
 */
function handleAdminRequest($pdo) {
    $rawInput = file_get_contents('php://input');
    
    if (empty($rawInput)) {
        http_response_code(400);
        echo json_encode(['error' => 'No input data received']);
        return;
    }
    
    $input = json_decode($rawInput, true);
    
    if (json_last_error() !== JSON_ERROR_NONE) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid JSON input']);
        return;
    }
    
    $action = $input['action'] ?? '';
    
    switch ($action) {
        case 'create_admin':
            createAdmin($pdo, $input);
            break;
        case 'update_admin':
            updateAdmin($pdo, $input);
            break;
        case 'delete_admin':
            deleteAdmin($pdo, $input);
            break;
        default:
            http_response_code(400);
            echo json_encode(['error' => 'Invalid action']);
            break;
    }
}

/**
 * Handle admin GET requests
 */
function handleAdminGetRequest($pdo) {
    $action = $_GET['action'] ?? '';
    
    switch ($action) {
        case 'list_admins':
            listAdmins($pdo);
            break;
        case 'get_admin':
            getAdmin($pdo);
            break;
        default:
            http_response_code(400);
            echo json_encode(['error' => 'Invalid action. Use: list_admins or get_admin']);
            break;
    }
}

/**
 * Create new admin
 */
function createAdmin($pdo, $input) {
    // Validate required fields
    if (empty($input['name']) || empty($input['email']) || empty($input['password'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Name, email and password are required']);
        return;
    }
    
    // Validate email format
    if (!filter_var($input['email'], FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid email format']);
        return;
    }
    
    // Check if email already exists
    $stmt = $pdo->prepare("SELECT id FROM admins WHERE email = ?");
    $stmt->execute([$input['email']]);
    if ($stmt->fetch()) {
        http_response_code(409);
        echo json_encode(['error' => 'Admin email already exists']);
        return;
    }
    
    // Generate unique ID
    $adminId = 'admin-' . uniqid();
    
    // Hash password
    $hashedPassword = password_hash($input['password'], PASSWORD_DEFAULT);
    
    // Insert new admin
    $sql = "INSERT INTO admins (id, name, email, password, role, permissions) VALUES (?, ?, ?, ?, ?, ?)";
    
    $role = $input['role'] ?? 'admin';
    $permissions = json_encode($input['permissions'] ?? []);
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$adminId, $input['name'], $input['email'], $hashedPassword, $role, $permissions]);
    
    // Get the created admin (without password)
    $stmt = $pdo->prepare("SELECT id, name, email, role, permissions, is_active, created_at, updated_at, last_login FROM admins WHERE id = ?");
    $stmt->execute([$adminId]);
    $admin = $stmt->fetch();
    
    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Admin created successfully',
        'data' => $admin
    ]);
}

/**
 * Update admin
 */
function updateAdmin($pdo, $input) {
    if (empty($input['id'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Admin ID is required']);
        return;
    }
    
    $adminId = $input['id'];
    $updates = [];
    $params = [];
    
    if (!empty($input['name'])) {
        $updates[] = "name = ?";
        $params[] = $input['name'];
    }
    
    if (!empty($input['email'])) {
        $updates[] = "email = ?";
        $params[] = $input['email'];
    }
    
    if (!empty($input['password'])) {
        $updates[] = "password = ?";
        $params[] = password_hash($input['password'], PASSWORD_DEFAULT);
    }
    
    if (!empty($input['role'])) {
        $updates[] = "role = ?";
        $params[] = $input['role'];
    }
    
    if (isset($input['permissions'])) {
        $updates[] = "permissions = ?";
        $params[] = json_encode($input['permissions']);
    }
    
    if (isset($input['is_active'])) {
        $updates[] = "is_active = ?";
        $params[] = (int)$input['is_active'];
    }
    
    if (empty($updates)) {
        http_response_code(400);
        echo json_encode(['error' => 'No fields to update']);
        return;
    }
    
    $params[] = $adminId;
    $sql = "UPDATE admins SET " . implode(', ', $updates) . " WHERE id = ?";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    
    // Get updated admin
    $stmt = $pdo->prepare("SELECT id, name, email, role, permissions, is_active, created_at, updated_at, last_login FROM admins WHERE id = ?");
    $stmt->execute([$adminId]);
    $admin = $stmt->fetch();
    
    echo json_encode([
        'success' => true,
        'message' => 'Admin updated successfully',
        'data' => $admin
    ]);
}

/**
 * Delete admin
 */
function deleteAdmin($pdo, $input) {
    if (empty($input['id'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Admin ID is required']);
        return;
    }
    
    $adminId = $input['id'];
    
    // Check if admin exists
    $stmt = $pdo->prepare("SELECT id FROM admins WHERE id = ?");
    $stmt->execute([$adminId]);
    if (!$stmt->fetch()) {
        http_response_code(404);
        echo json_encode(['error' => 'Admin not found']);
        return;
    }
    
    // Delete admin
    $stmt = $pdo->prepare("DELETE FROM admins WHERE id = ?");
    $stmt->execute([$adminId]);
    
    echo json_encode([
        'success' => true,
        'message' => 'Admin deleted successfully'
    ]);
}

/**
 * List all admins
 */
function listAdmins($pdo) {
    $stmt = $pdo->prepare("SELECT id, name, email, role, permissions, is_active, created_at, updated_at, last_login FROM admins ORDER BY created_at DESC");
    $stmt->execute();
    $admins = $stmt->fetchAll();
    
    echo json_encode([
        'success' => true,
        'data' => $admins
    ]);
}

/**
 * Get specific admin
 */
function getAdmin($pdo) {
    $adminId = $_GET['id'] ?? '';
    
    if (empty($adminId)) {
        http_response_code(400);
        echo json_encode(['error' => 'Admin ID is required']);
        return;
    }
    
    $stmt = $pdo->prepare("SELECT id, name, email, role, permissions, is_active, created_at, updated_at, last_login FROM admins WHERE id = ?");
    $stmt->execute([$adminId]);
    $admin = $stmt->fetch();
    
    if (!$admin) {
        http_response_code(404);
        echo json_encode(['error' => 'Admin not found']);
        return;
    }
    
    echo json_encode([
        'success' => true,
        'data' => $admin
    ]);
}
?> 