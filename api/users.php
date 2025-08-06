<?php
/**
 * Users API - MySQL Database
 * API کاربران - پایگاه داده MySQL
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

require_once '../config/database.php';

// Get database connection
$pdo = getDBConnection();

// Handle different HTTP methods
$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        case 'GET':
            handleGetUsers($pdo);
            break;
        case 'POST':
            handleCreateUser($pdo);
            break;
        case 'PUT':
            handleUpdateUser($pdo);
            break;
        case 'DELETE':
            handleDeleteUser($pdo);
            break;
        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            break;
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}

/**
 * Handle GET requests - دریافت کاربران
 */
function handleGetUsers($pdo) {
    $limit = $_GET['limit'] ?? 50;
    $offset = $_GET['offset'] ?? 0;
    $search = $_GET['search'] ?? null;
    $role = $_GET['role'] ?? null;
    $is_active = $_GET['is_active'] ?? null;
    $sort = $_GET['sort'] ?? 'created_at';
    $order = $_GET['order'] ?? 'DESC';
    
    $sql = "SELECT * FROM users WHERE 1=1";
    $params = [];
    
    // Add search filter
    if ($search) {
        $sql .= " AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)";
        $params[] = "%$search%";
        $params[] = "%$search%";
        $params[] = "%$search%";
    }
    
    // Add role filter
    if ($role) {
        $sql .= " AND role = ?";
        $params[] = $role;
    }
    
    // Add active status filter
    if ($is_active !== null) {
        $sql .= " AND is_active = ?";
        $params[] = $is_active === 'true' ? 1 : 0;
    }
    
    // Add sorting
    $allowedSorts = ['name', 'email', 'role', 'created_at', 'last_login'];
    $sort = in_array($sort, $allowedSorts) ? $sort : 'created_at';
    $order = strtoupper($order) === 'ASC' ? 'ASC' : 'DESC';
    $sql .= " ORDER BY $sort $order";
    
    // Add pagination
    $sql .= " LIMIT ? OFFSET ?";
    $params[] = (int)$limit;
    $params[] = (int)$offset;
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $users = $stmt->fetchAll();
    
    // Remove sensitive information
    foreach ($users as &$user) {
        unset($user['password']);
    }
    
    // Get total count for pagination
    $countSql = "SELECT COUNT(*) FROM users WHERE 1=1";
    $countParams = [];
    
    if ($search) {
        $countSql .= " AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)";
        $countParams[] = "%$search%";
        $countParams[] = "%$search%";
        $countParams[] = "%$search%";
    }
    if ($role) {
        $countSql .= " AND role = ?";
        $countParams[] = $role;
    }
    if ($is_active !== null) {
        $countSql .= " AND is_active = ?";
        $countParams[] = $is_active === 'true' ? 1 : 0;
    }
    
    $countStmt = $pdo->prepare($countSql);
    $countStmt->execute($countParams);
    $total = $countStmt->fetchColumn();
    
    echo json_encode([
        'success' => true,
        'data' => $users,
        'pagination' => [
            'total' => $total,
            'limit' => (int)$limit,
            'offset' => (int)$offset,
            'hasMore' => ($offset + $limit) < $total
        ]
    ]);
}

/**
 * Handle POST requests - ایجاد کاربر جدید
 */
function handleCreateUser($pdo) {
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validate required fields
    $required = ['name', 'email', 'password'];
    foreach ($required as $field) {
        if (empty($input[$field])) {
            http_response_code(400);
            echo json_encode(['error' => "Field '$field' is required"]);
            return;
        }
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
    
    $sql = "INSERT INTO users (id, name, email, password, phone, role, is_admin, is_active) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        $userId,
        $input['name'],
        $input['email'],
        $hashedPassword,
        $input['phone'] ?? null,
        $input['role'] ?? 'customer',
        $input['is_admin'] ?? false,
        $input['is_active'] ?? true
    ]);
    
    // Get the created user (without password)
    $stmt = $pdo->prepare("SELECT id, name, email, phone, role, is_admin, is_active, created_at, updated_at, last_login FROM users WHERE id = ?");
    $stmt->execute([$userId]);
    $user = $stmt->fetch();
    
    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'User created successfully',
        'data' => $user
    ]);
}

/**
 * Handle PUT requests - به‌روزرسانی کاربر
 */
function handleUpdateUser($pdo) {
    $input = json_decode(file_get_contents('php://input'), true);
    $userId = $_GET['id'] ?? null;
    
    if (!$userId) {
        http_response_code(400);
        echo json_encode(['error' => 'User ID is required']);
        return;
    }
    
    // Check if user exists
    $stmt = $pdo->prepare("SELECT id FROM users WHERE id = ?");
    $stmt->execute([$userId]);
    if (!$stmt->fetch()) {
        http_response_code(404);
        echo json_encode(['error' => 'User not found']);
        return;
    }
    
    // Check if email is being changed and if it already exists
    if (isset($input['email'])) {
        $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ? AND id != ?");
        $stmt->execute([$input['email'], $userId]);
        if ($stmt->fetch()) {
            http_response_code(409);
            echo json_encode(['error' => 'Email already exists']);
            return;
        }
    }
    
    // Build update query dynamically
    $updateFields = [];
    $params = [];
    
    $allowedFields = ['name', 'email', 'phone', 'role', 'is_admin', 'is_active'];
    
    foreach ($allowedFields as $field) {
        if (isset($input[$field])) {
            $updateFields[] = "$field = ?";
            $params[] = $input[$field];
        }
    }
    
    // Handle password update separately
    if (isset($input['password']) && !empty($input['password'])) {
        $updateFields[] = "password = ?";
        $params[] = password_hash($input['password'], PASSWORD_DEFAULT);
    }
    
    if (empty($updateFields)) {
        http_response_code(400);
        echo json_encode(['error' => 'No valid fields to update']);
        return;
    }
    
    $params[] = $userId;
    $sql = "UPDATE users SET " . implode(', ', $updateFields) . " WHERE id = ?";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    
    // Get the updated user (without password)
    $stmt = $pdo->prepare("SELECT id, name, email, phone, role, is_admin, is_active, created_at, updated_at, last_login FROM users WHERE id = ?");
    $stmt->execute([$userId]);
    $user = $stmt->fetch();
    
    echo json_encode([
        'success' => true,
        'message' => 'User updated successfully',
        'data' => $user
    ]);
}

/**
 * Handle DELETE requests - حذف کاربر
 */
function handleDeleteUser($pdo) {
    $userId = $_GET['id'] ?? null;
    
    if (!$userId) {
        http_response_code(400);
        echo json_encode(['error' => 'User ID is required']);
        return;
    }
    
    // Check if user exists
    $stmt = $pdo->prepare("SELECT id FROM users WHERE id = ?");
    $stmt->execute([$userId]);
    if (!$stmt->fetch()) {
        http_response_code(404);
        echo json_encode(['error' => 'User not found']);
        return;
    }
    
    // Soft delete - set is_active to false
    $stmt = $pdo->prepare("UPDATE users SET is_active = false WHERE id = ?");
    $stmt->execute([$userId]);
    
    echo json_encode([
        'success' => true,
        'message' => 'User deleted successfully'
    ]);
}
?> 