<?php
/**
 * Products API - MySQL Database
 * API محصولات - پایگاه داده MySQL
 */

// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 0); // Don't display errors in JSON response
ini_set('log_errors', 1);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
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
        case 'GET':
            handleGetProducts($pdo);
            break;
        case 'POST':
            handleCreateProduct($pdo);
            break;
        case 'PUT':
            handleUpdateProduct($pdo);
            break;
        case 'DELETE':
            handleDeleteProduct($pdo);
            break;
        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            break;
    }
} catch (Exception $e) {
    error_log("Products API Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}

/**
 * Handle GET requests - دریافت محصولات
 */
function handleGetProducts($pdo) {
    $category = $_GET['category'] ?? null;
    $limit = $_GET['limit'] ?? 50;
    $offset = $_GET['offset'] ?? 0;
    $search = $_GET['search'] ?? null;
    $sort = $_GET['sort'] ?? 'created_at';
    $order = $_GET['order'] ?? 'DESC';
    
    $sql = "SELECT * FROM products WHERE status = 'active'";
    $params = [];
    
    // Add category filter
    if ($category) {
        $sql .= " AND category = ?";
        $params[] = $category;
    }
    
    // Add search filter
    if ($search) {
        $sql .= " AND (name LIKE ? OR description LIKE ?)";
        $params[] = "%$search%";
        $params[] = "%$search%";
    }
    
    // Add sorting
    $allowedSorts = ['name', 'price', 'created_at', 'category'];
    $sort = in_array($sort, $allowedSorts) ? $sort : 'created_at';
    $order = strtoupper($order) === 'ASC' ? 'ASC' : 'DESC';
    $sql .= " ORDER BY $sort $order";
    
    // Add pagination
    $sql .= " LIMIT ? OFFSET ?";
    $params[] = (int)$limit;
    $params[] = (int)$offset;
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $products = $stmt->fetchAll();
    
    // Get total count for pagination
    $countSql = "SELECT COUNT(*) FROM products WHERE status = 'active'";
    if ($category) {
        $countSql .= " AND category = ?";
    }
    if ($search) {
        $countSql .= " AND (name LIKE ? OR description LIKE ?)";
    }
    
    $countStmt = $pdo->prepare($countSql);
    $countParams = [];
    if ($category) $countParams[] = $category;
    if ($search) {
        $countParams[] = "%$search%";
        $countParams[] = "%$search%";
    }
    $countStmt->execute($countParams);
    $total = $countStmt->fetchColumn();
    
    echo json_encode([
        'success' => true,
        'data' => $products,
        'pagination' => [
            'total' => $total,
            'limit' => (int)$limit,
            'offset' => (int)$offset,
            'hasMore' => ($offset + $limit) < $total
        ]
    ]);
}

/**
 * Handle POST requests - ایجاد محصول جدید
 */
function handleCreateProduct($pdo) {
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validate required fields
    $required = ['name', 'category', 'price', 'original_price'];
    foreach ($required as $field) {
        if (empty($input[$field])) {
            http_response_code(400);
            echo json_encode(['error' => "Field '$field' is required"]);
            return;
        }
    }
    
    $sql = "INSERT INTO products (name, category, price, original_price, image, description, features, is_special, is_new, has_discount, discount_percent, stock) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        $input['name'],
        $input['category'],
        $input['price'],
        $input['original_price'],
        $input['image'] ?? null,
        $input['description'] ?? null,
        json_encode($input['features'] ?? []),
        $input['is_special'] ?? false,
        $input['is_new'] ?? false,
        $input['has_discount'] ?? false,
        $input['discount_percent'] ?? 0,
        $input['stock'] ?? 0
    ]);
    
    $productId = $pdo->lastInsertId();
    
    // Get the created product
    $stmt = $pdo->prepare("SELECT * FROM products WHERE id = ?");
    $stmt->execute([$productId]);
    $product = $stmt->fetch();
    
    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Product created successfully',
        'data' => $product
    ]);
}

/**
 * Handle PUT requests - به‌روزرسانی محصول
 */
function handleUpdateProduct($pdo) {
    $input = json_decode(file_get_contents('php://input'), true);
    $productId = $_GET['id'] ?? null;
    
    if (!$productId) {
        http_response_code(400);
        echo json_encode(['error' => 'Product ID is required']);
        return;
    }
    
    // Check if product exists
    $stmt = $pdo->prepare("SELECT id FROM products WHERE id = ?");
    $stmt->execute([$productId]);
    if (!$stmt->fetch()) {
        http_response_code(404);
        echo json_encode(['error' => 'Product not found']);
        return;
    }
    
    // Build update query dynamically
    $updateFields = [];
    $params = [];
    
    $allowedFields = ['name', 'category', 'price', 'original_price', 'image', 'description', 'features', 'is_special', 'is_new', 'has_discount', 'discount_percent', 'stock', 'status'];
    
    foreach ($allowedFields as $field) {
        if (isset($input[$field])) {
            $updateFields[] = "$field = ?";
            if ($field === 'features') {
                $params[] = json_encode($input[$field]);
            } else {
                $params[] = $input[$field];
            }
        }
    }
    
    if (empty($updateFields)) {
        http_response_code(400);
        echo json_encode(['error' => 'No valid fields to update']);
        return;
    }
    
    $params[] = $productId;
    $sql = "UPDATE products SET " . implode(', ', $updateFields) . " WHERE id = ?";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    
    // Get the updated product
    $stmt = $pdo->prepare("SELECT * FROM products WHERE id = ?");
    $stmt->execute([$productId]);
    $product = $stmt->fetch();
    
    echo json_encode([
        'success' => true,
        'message' => 'Product updated successfully',
        'data' => $product
    ]);
}

/**
 * Handle DELETE requests - حذف محصول
 */
function handleDeleteProduct($pdo) {
    $productId = $_GET['id'] ?? null;
    
    if (!$productId) {
        http_response_code(400);
        echo json_encode(['error' => 'Product ID is required']);
        return;
    }
    
    // Check if product exists
    $stmt = $pdo->prepare("SELECT id FROM products WHERE id = ?");
    $stmt->execute([$productId]);
    if (!$stmt->fetch()) {
        http_response_code(404);
        echo json_encode(['error' => 'Product not found']);
        return;
    }
    
    // Soft delete - set status to inactive
    $stmt = $pdo->prepare("UPDATE products SET status = 'inactive' WHERE id = ?");
    $stmt->execute([$productId]);
    
    echo json_encode([
        'success' => true,
        'message' => 'Product deleted successfully'
    ]);
}
?> 