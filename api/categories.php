<?php
/**
 * Categories API - MySQL Database
 * API دسته‌بندی‌ها - پایگاه داده MySQL
 */

error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Session-ID');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

try {
    require_once '../config/database.php';
    $pdo = getDBConnection();
    
    $method = $_SERVER['REQUEST_METHOD'];
    
    switch ($method) {
        case 'GET':
            handleGetCategories($pdo);
            break;
        case 'POST':
            handleCreateCategory($pdo);
            break;
        case 'PUT':
            handleUpdateCategory($pdo);
            break;
        case 'DELETE':
            handleDeleteCategory($pdo);
            break;
        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            break;
    }
} catch (Exception $e) {
    error_log("Categories API Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}

function handleGetCategories($pdo) {
    $stmt = $pdo->prepare("SELECT * FROM categories WHERE status = 'active' ORDER BY name ASC");
    $stmt->execute();
    $categories = $stmt->fetchAll();
    
    echo json_encode([
        'success' => true,
        'data' => $categories
    ]);
}

function handleCreateCategory($pdo) {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (empty($input['name'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Category name is required']);
        return;
    }
    
    $sql = "INSERT INTO categories (name, description, image) VALUES (?, ?, ?)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        $input['name'],
        $input['description'] ?? null,
        $input['image'] ?? null
    ]);
    
    $categoryId = $pdo->lastInsertId();
    
    $stmt = $pdo->prepare("SELECT * FROM categories WHERE id = ?");
    $stmt->execute([$categoryId]);
    $category = $stmt->fetch();
    
    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Category created successfully',
        'data' => $category
    ]);
}

function handleUpdateCategory($pdo) {
    $input = json_decode(file_get_contents('php://input'), true);
    $categoryId = $_GET['id'] ?? null;
    
    if (!$categoryId) {
        http_response_code(400);
        echo json_encode(['error' => 'Category ID is required']);
        return;
    }
    
    $stmt = $pdo->prepare("SELECT id FROM categories WHERE id = ?");
    $stmt->execute([$categoryId]);
    if (!$stmt->fetch()) {
        http_response_code(404);
        echo json_encode(['error' => 'Category not found']);
        return;
    }
    
    $updateFields = [];
    $params = [];
    
    $allowedFields = ['name', 'description', 'image'];
    
    foreach ($allowedFields as $field) {
        if (isset($input[$field])) {
            $updateFields[] = "$field = ?";
            $params[] = $input[$field];
        }
    }
    
    if (empty($updateFields)) {
        http_response_code(400);
        echo json_encode(['error' => 'No valid fields to update']);
        return;
    }
    
    $params[] = $categoryId;
    $sql = "UPDATE categories SET " . implode(', ', $updateFields) . " WHERE id = ?";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    
    $stmt = $pdo->prepare("SELECT * FROM categories WHERE id = ?");
    $stmt->execute([$categoryId]);
    $category = $stmt->fetch();
    
    echo json_encode([
        'success' => true,
        'message' => 'Category updated successfully',
        'data' => $category
    ]);
}

function handleDeleteCategory($pdo) {
    $categoryId = $_GET['id'] ?? null;
    
    if (!$categoryId) {
        http_response_code(400);
        echo json_encode(['error' => 'Category ID is required']);
        return;
    }
    
    $stmt = $pdo->prepare("SELECT id FROM categories WHERE id = ?");
    $stmt->execute([$categoryId]);
    if (!$stmt->fetch()) {
        http_response_code(404);
        echo json_encode(['error' => 'Category not found']);
        return;
    }
    
    $stmt = $pdo->prepare("UPDATE categories SET status = 'inactive' WHERE id = ?");
    $stmt->execute([$categoryId]);
    
    echo json_encode([
        'success' => true,
        'message' => 'Category deleted successfully'
    ]);
}
?> 