# Mashiti Market API Documentation
# مستندات API مشتی مارکت

## Overview - نمای کلی

This API provides a complete backend solution for the Mashiti Market online shop using MySQL database.

## Base URL - آدرس پایه
```
http://localhost/online-shop/api/
```

## Authentication - احراز هویت

All API endpoints require proper authentication except for public endpoints.

## API Endpoints - نقاط پایانی API

### 1. Authentication API - `/auth.php`

#### Login - ورود
```http
POST /auth.php
Content-Type: application/json

{
  "action": "login",
  "email": "user@example.com",
  "password": "password123"
}
```

#### Register - ثبت نام
```http
POST /auth.php
Content-Type: application/json

{
  "action": "register",
  "name": "نام کاربر",
  "email": "user@example.com",
  "password": "password123",
  "phone": "09123456789"
}
```

#### Logout - خروج
```http
POST /auth.php
Content-Type: application/json

{
  "action": "logout"
}
```

### 2. Products API - `/products.php`

#### Get All Products - دریافت همه محصولات
```http
GET /products.php
```

#### Get Products with Filters - دریافت محصولات با فیلتر
```http
GET /products.php?category=روغن گیاهی&limit=10&offset=0&search=نارگیل&sort=price&order=ASC
```

#### Get Single Product - دریافت یک محصول
```http
GET /products.php?id=1
```

#### Create Product - ایجاد محصول
```http
POST /products.php
Content-Type: application/json

{
  "name": "روغن نارگیل خالص",
  "category": "روغن گیاهی",
  "price": 280000,
  "original_price": 320000,
  "image": "images/products/oil.jpg",
  "description": "توضیحات محصول",
  "features": ["100% طبیعی", "سرشار از ویتامین‌ها"],
  "is_special": true,
  "is_new": true,
  "has_discount": true,
  "discount_percent": 12,
  "stock": 25
}
```

#### Update Product - به‌روزرسانی محصول
```http
PUT /products.php?id=1
Content-Type: application/json

{
  "name": "روغن نارگیل خالص جدید",
  "price": 300000,
  "stock": 30
}
```

#### Delete Product - حذف محصول
```http
DELETE /products.php?id=1
```

### 3. Users API - `/users.php`

#### Get All Users - دریافت همه کاربران
```http
GET /users.php
```

#### Get Users with Filters - دریافت کاربران با فیلتر
```http
GET /users.php?role=customer&is_active=true&search=علی&limit=10&offset=0
```

#### Create User - ایجاد کاربر
```http
POST /users.php
Content-Type: application/json

{
  "name": "علی احمدی",
  "email": "ali@example.com",
  "password": "password123",
  "phone": "09123456789",
  "role": "customer",
  "is_admin": false,
  "is_active": true
}
```

#### Update User - به‌روزرسانی کاربر
```http
PUT /users.php?id=user-001
Content-Type: application/json

{
  "name": "علی احمدی جدید",
  "phone": "09187654321"
}
```

#### Delete User - حذف کاربر
```http
DELETE /users.php?id=user-001
```

### 4. Orders API - `/orders.php`

#### Get All Orders - دریافت همه سفارشات
```http
GET /orders.php
```

#### Get Orders with Filters - دریافت سفارشات با فیلتر
```http
GET /orders.php?status=pending&customer_email=user@example.com&limit=10&offset=0
```

#### Create Order - ایجاد سفارش
```http
POST /orders.php
Content-Type: application/json

{
  "customer_name": "علی احمدی",
  "customer_email": "ali@example.com",
  "customer_phone": "09123456789",
  "items": [
    {
      "productId": 1,
      "name": "روغن نارگیل خالص",
      "quantity": 2,
      "price": 280000
    }
  ],
  "total": 560000,
  "status": "pending",
  "shipping_address": "تهران، خیابان ولیعصر، پلاک 123"
}
```

#### Update Order - به‌روزرسانی سفارش
```http
PUT /orders.php?id=ORD-001
Content-Type: application/json

{
  "status": "processing",
  "shipping_address": "آدرس جدید"
}
```

#### Cancel Order - لغو سفارش
```http
DELETE /orders.php?id=ORD-001
```

### 5. Settings API - `/settings.php`

#### Get All Settings - دریافت همه تنظیمات
```http
GET /settings.php
```

#### Get Specific Setting - دریافت تنظیم خاص
```http
GET /settings.php?key=site_name
```

#### Create Setting - ایجاد تنظیم
```http
POST /settings.php
Content-Type: application/json

{
  "key": "new_setting",
  "value": "setting_value"
}
```

#### Update Setting - به‌روزرسانی تنظیم
```http
PUT /settings.php?key=site_name
Content-Type: application/json

{
  "value": "مشتی مارکت جدید"
}
```

#### Delete Setting - حذف تنظیم
```http
DELETE /settings.php?key=new_setting
```

## Query Parameters - پارامترهای جستجو

### Pagination - صفحه‌بندی
- `limit`: Number of items per page (default: 50)
- `offset`: Number of items to skip (default: 0)

### Sorting - مرتب‌سازی
- `sort`: Field to sort by
- `order`: ASC or DESC (default: DESC)

### Filtering - فیلتر کردن
- `search`: Search term for text fields
- `category`: Filter by category
- `status`: Filter by status
- `role`: Filter by user role
- `is_active`: Filter by active status
- `customer_email`: Filter orders by customer email

## Response Format - فرمت پاسخ

### Success Response - پاسخ موفق
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    // Response data
  },
  "pagination": {
    "total": 100,
    "limit": 10,
    "offset": 0,
    "hasMore": true
  }
}
```

### Error Response - پاسخ خطا
```json
{
  "error": "Error message description"
}
```

## HTTP Status Codes - کدهای وضعیت HTTP

- `200`: OK - عملیات موفق
- `201`: Created - ایجاد موفق
- `400`: Bad Request - درخواست نامعتبر
- `401`: Unauthorized - عدم احراز هویت
- `404`: Not Found - یافت نشد
- `405`: Method Not Allowed - متد مجاز نیست
- `409`: Conflict - تضاد
- `500`: Internal Server Error - خطای داخلی سرور

## Database Configuration - تنظیمات پایگاه داده

The API uses the following database configuration:
- Database: `h326328_mashti`
- Host: `localhost`
- Username: `h326328_dotnot`
- Password: `Pardakhtkari00`

## Security Features - ویژگی‌های امنیتی

- Password hashing using `password_hash()`
- SQL injection prevention with prepared statements
- Input validation and sanitization
- Session-based authentication
- Role-based access control

## Error Handling - مدیریت خطا

All API endpoints include comprehensive error handling:
- Input validation
- Database error handling
- HTTP status code management
- Descriptive error messages

## Examples - مثال‌ها

### JavaScript Fetch Example
```javascript
// Get products
fetch('/api/products.php')
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      console.log('Products:', data.data);
    } else {
      console.error('Error:', data.error);
    }
  });

// Create order
fetch('/api/orders.php', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    customer_name: 'علی احمدی',
    customer_email: 'ali@example.com',
    items: [
      {
        productId: 1,
        name: 'روغن نارگیل خالص',
        quantity: 2,
        price: 280000
      }
    ],
    total: 560000
  })
})
.then(response => response.json())
.then(data => {
  if (data.success) {
    console.log('Order created:', data.data);
  } else {
    console.error('Error:', data.error);
  }
});
```

## Support - پشتیبانی

For technical support or questions about the API, please contact the development team. 