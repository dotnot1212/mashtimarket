<?php
/**
 * Settings API - MySQL Database
 * API تنظیمات - پایگاه داده MySQL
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
            handleGetSettings($pdo);
            break;
        case 'POST':
            handleCreateSetting($pdo);
            break;
        case 'PUT':
            handleUpdateSetting($pdo);
            break;
        case 'DELETE':
            handleDeleteSetting($pdo);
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
 * Handle GET requests - دریافت تنظیمات
 */
function handleGetSettings($pdo) {
    $key = $_GET['key'] ?? null;
    
    if ($key) {
        // Get specific setting
        $stmt = $pdo->prepare("SELECT * FROM settings WHERE setting_key = ?");
        $stmt->execute([$key]);
        $setting = $stmt->fetch();
        
        if (!$setting) {
            http_response_code(404);
            echo json_encode(['error' => 'Setting not found']);
            return;
        }
        
        echo json_encode([
            'success' => true,
            'data' => $setting
        ]);
    } else {
        // Get all settings
        $stmt = $pdo->prepare("SELECT * FROM settings ORDER BY setting_key");
        $stmt->execute();
        $settings = $stmt->fetchAll();
        
        // Convert to key-value pairs
        $settingsArray = [];
        foreach ($settings as $setting) {
            $settingsArray[$setting['setting_key']] = $setting['setting_value'];
        }
        
        echo json_encode([
            'success' => true,
            'data' => $settingsArray
        ]);
    }
}

/**
 * Handle POST requests - ایجاد تنظیم جدید
 */
function handleCreateSetting($pdo) {
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validate required fields
    if (empty($input['key']) || !isset($input['value'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Key and value are required']);
        return;
    }
    
    // Check if setting already exists
    $stmt = $pdo->prepare("SELECT id FROM settings WHERE setting_key = ?");
    $stmt->execute([$input['key']]);
    if ($stmt->fetch()) {
        http_response_code(409);
        echo json_encode(['error' => 'Setting already exists']);
        return;
    }
    
    $sql = "INSERT INTO settings (setting_key, setting_value) VALUES (?, ?)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$input['key'], $input['value']]);
    
    $settingId = $pdo->lastInsertId();
    
    // Get the created setting
    $stmt = $pdo->prepare("SELECT * FROM settings WHERE id = ?");
    $stmt->execute([$settingId]);
    $setting = $stmt->fetch();
    
    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Setting created successfully',
        'data' => $setting
    ]);
}

/**
 * Handle PUT requests - به‌روزرسانی تنظیم
 */
function handleUpdateSetting($pdo) {
    $input = json_decode(file_get_contents('php://input'), true);
    $key = $_GET['key'] ?? null;
    
    if (!$key) {
        http_response_code(400);
        echo json_encode(['error' => 'Setting key is required']);
        return;
    }
    
    if (!isset($input['value'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Value is required']);
        return;
    }
    
    // Check if setting exists
    $stmt = $pdo->prepare("SELECT id FROM settings WHERE setting_key = ?");
    $stmt->execute([$key]);
    if (!$stmt->fetch()) {
        http_response_code(404);
        echo json_encode(['error' => 'Setting not found']);
        return;
    }
    
    // Update setting
    $stmt = $pdo->prepare("UPDATE settings SET setting_value = ? WHERE setting_key = ?");
    $stmt->execute([$input['value'], $key]);
    
    // Get the updated setting
    $stmt = $pdo->prepare("SELECT * FROM settings WHERE setting_key = ?");
    $stmt->execute([$key]);
    $setting = $stmt->fetch();
    
    echo json_encode([
        'success' => true,
        'message' => 'Setting updated successfully',
        'data' => $setting
    ]);
}

/**
 * Handle DELETE requests - حذف تنظیم
 */
function handleDeleteSetting($pdo) {
    $key = $_GET['key'] ?? null;
    
    if (!$key) {
        http_response_code(400);
        echo json_encode(['error' => 'Setting key is required']);
        return;
    }
    
    // Check if setting exists
    $stmt = $pdo->prepare("SELECT id FROM settings WHERE setting_key = ?");
    $stmt->execute([$key]);
    if (!$stmt->fetch()) {
        http_response_code(404);
        echo json_encode(['error' => 'Setting not found']);
        return;
    }
    
    // Delete setting
    $stmt = $pdo->prepare("DELETE FROM settings WHERE setting_key = ?");
    $stmt->execute([$key]);
    
    echo json_encode([
        'success' => true,
        'message' => 'Setting deleted successfully'
    ]);
}

/**
 * Get setting value by key - دریافت مقدار تنظیم بر اساس کلید
 */
function getSetting($pdo, $key, $default = null) {
    $stmt = $pdo->prepare("SELECT setting_value FROM settings WHERE setting_key = ?");
    $stmt->execute([$key]);
    $result = $stmt->fetch();
    
    return $result ? $result['setting_value'] : $default;
}

/**
 * Set setting value - تنظیم مقدار
 */
function setSetting($pdo, $key, $value) {
    $stmt = $pdo->prepare("INSERT INTO settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = ?");
    $stmt->execute([$key, $value, $value]);
    return true;
}
?> 