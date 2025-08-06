<?php
/**
 * Cart Management API
 * مدیریت سبد خرید
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Session-ID');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'config/database.php';

try {
    $pdo = getDBConnection();
    
    $method = $_SERVER['REQUEST_METHOD'];
    
    switch ($method) {
        case 'GET':
            handleGetCart($pdo);
            break;
        case 'POST':
            handleAddToCart($pdo);
            break;
        case 'PUT':
            handleUpdateCart($pdo);
            break;
        case 'DELETE':
            handleDeleteFromCart($pdo);
            break;
        default:
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false, 
        'message' => 'خطا در سرور: ' . $e->getMessage()
    ]);
}

/**
 * Get user's cart
 */
function handleGetCart($pdo) {
    $userId = $_GET['user_id'] ?? null;
    
    if (!$userId) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'شناسه کاربر الزامی است']);
        return;
    }
    
    try {
        $stmt = $pdo->prepare("
            SELECT 
                ci.id,
                ci.quantity,
                p.id as product_id,
                p.name,
                p.price,
                p.original_price,
                p.image,
                p.description,
                p.category
            FROM cart_items ci
            JOIN products p ON ci.product_id = p.id
            WHERE ci.user_id = ? AND p.status = 'active'
            ORDER BY ci.created_at DESC
        ");
        
        $stmt->execute([$userId]);
        $cartItems = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Format cart items
        $formattedItems = [];
        foreach ($cartItems as $item) {
            $formattedItems[] = [
                'id' => $item['product_id'],
                'name' => $item['name'],
                'price' => floatval($item['price']),
                'original_price' => floatval($item['original_price']),
                'image' => $item['image'],
                'description' => $item['description'],
                'category' => $item['category'],
                'quantity' => intval($item['quantity'])
            ];
        }
        
        echo json_encode([
            'success' => true,
            'data' => $formattedItems
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode([
            'success' => false, 
            'message' => 'خطا در دریافت سبد خرید: ' . $e->getMessage()
        ]);
    }
}

/**
 * Add item to cart
 */
function handleAddToCart($pdo) {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $userId = $input['user_id'] ?? null;
    $productId = $input['product_id'] ?? null;
    $quantity = $input['quantity'] ?? 1;
    
    if (!$userId || !$productId) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'شناسه کاربر و محصول الزامی است']);
        return;
    }
    
    try {
        // Check if product exists and is active
        $stmt = $pdo->prepare("SELECT id, stock FROM products WHERE id = ? AND status = 'active'");
        $stmt->execute([$productId]);
        $product = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$product) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'محصول یافت نشد']);
            return;
        }
        
        // Check stock
        if ($product['stock'] < $quantity) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'موجودی کافی نیست']);
            return;
        }
        
        // Check if item already exists in cart
        $stmt = $pdo->prepare("SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ?");
        $stmt->execute([$userId, $productId]);
        $existingItem = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($existingItem) {
            // Update quantity
            $newQuantity = $existingItem['quantity'] + $quantity;
            
            if ($newQuantity > $product['stock']) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'موجودی کافی نیست']);
                return;
            }
            
            $stmt = $pdo->prepare("UPDATE cart_items SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?");
            $stmt->execute([$newQuantity, $existingItem['id']]);
            
        } else {
            // Add new item
            $stmt = $pdo->prepare("
                INSERT INTO cart_items (user_id, product_id, quantity, created_at, updated_at) 
                VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
            ");
            $stmt->execute([$userId, $productId, $quantity]);
        }
        
        echo json_encode([
            'success' => true,
            'message' => 'محصول به سبد خرید اضافه شد'
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode([
            'success' => false, 
            'message' => 'خطا در افزودن به سبد خرید: ' . $e->getMessage()
        ]);
    }
}

/**
 * Update cart item quantity
 */
function handleUpdateCart($pdo) {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $userId = $input['user_id'] ?? null;
    $productId = $input['product_id'] ?? null;
    $quantity = $input['quantity'] ?? null;
    
    if (!$userId || !$productId || $quantity === null) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'تمام فیلدها الزامی است']);
        return;
    }
    
    try {
        // Check if item exists in cart
        $stmt = $pdo->prepare("SELECT ci.id, p.stock FROM cart_items ci JOIN products p ON ci.product_id = p.id WHERE ci.user_id = ? AND ci.product_id = ?");
        $stmt->execute([$userId, $productId]);
        $cartItem = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$cartItem) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'آیتم در سبد خرید یافت نشد']);
            return;
        }
        
        // Check stock
        if ($quantity > $cartItem['stock']) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'موجودی کافی نیست']);
            return;
        }
        
        if ($quantity <= 0) {
            // Remove item
            $stmt = $pdo->prepare("DELETE FROM cart_items WHERE user_id = ? AND product_id = ?");
            $stmt->execute([$userId, $productId]);
            
            echo json_encode([
                'success' => true,
                'message' => 'آیتم از سبد خرید حذف شد'
            ]);
        } else {
            // Update quantity
            $stmt = $pdo->prepare("UPDATE cart_items SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND product_id = ?");
            $stmt->execute([$quantity, $userId, $productId]);
            
            echo json_encode([
                'success' => true,
                'message' => 'تعداد به‌روزرسانی شد'
            ]);
        }
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode([
            'success' => false, 
            'message' => 'خطا در به‌روزرسانی سبد خرید: ' . $e->getMessage()
        ]);
    }
}

/**
 * Delete item from cart
 */
function handleDeleteFromCart($pdo) {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $userId = $input['user_id'] ?? null;
    $productId = $input['product_id'] ?? null;
    
    if (!$userId || !$productId) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'شناسه کاربر و محصول الزامی است']);
        return;
    }
    
    try {
        $stmt = $pdo->prepare("DELETE FROM cart_items WHERE user_id = ? AND product_id = ?");
        $result = $stmt->execute([$userId, $productId]);
        
        if ($stmt->rowCount() > 0) {
            echo json_encode([
                'success' => true,
                'message' => 'آیتم از سبد خرید حذف شد'
            ]);
        } else {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'آیتم در سبد خرید یافت نشد']);
        }
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode([
            'success' => false, 
            'message' => 'خطا در حذف از سبد خرید: ' . $e->getMessage()
        ]);
    }
}
?> 