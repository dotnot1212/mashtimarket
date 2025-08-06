# Online Shop - فروشگاه آنلاین

یک فروشگاه آنلاین کامل با رابط کاربری مدرن و API قدرتمند.

## ویژگی‌ها

### 🛍️ **فروشگاه**
- نمایش محصولات با فیلتر و جستجو
- سبد خرید پیشرفته
- سیستم احراز هویت کاربران
- پنل کاربری شخصی
- تاریخچه سفارشات

### 👨‍💼 **پنل مدیریت**
- مدیریت محصولات
- مدیریت کاربران
- مدیریت سفارشات
- آمار و گزارش‌گیری
- پشتیبان‌گیری از داده‌ها

### 🔧 **فنی**
- API RESTful کامل
- پایگاه داده MySQL
- رابط کاربری مدرن و ریسپانسیو
- سیستم احراز هویت امن
- مدیریت جلسه کاربران

## نصب و راه‌اندازی

### پیش‌نیازها
- PHP 7.4 یا بالاتر
- MySQL 5.7 یا بالاتر
- وب سرور (Apache/Nginx)

### مراحل نصب

1. **دانلود و استقرار**
   ```bash
   # دانلود فایل‌ها
   git clone [repository-url]
   cd online-shop
   ```

2. **تنظیم پایگاه داده**
   - ایجاد پایگاه داده MySQL
   - ویرایش فایل `config/database.php`
   - تنظیم اطلاعات اتصال به دیتابیس

3. **اجرای نصب**
   ```bash
   # از طریق مرورگر
   http://your-domain/install.php
   
   # یا از طریق خط فرمان
   php install.php
   ```

4. **حذف فایل‌های نصب**
   ```bash
   rm install.php
   ```

### تنظیمات پایگاه داده

فایل `config/database.php` را ویرایش کنید:

```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'your_database_name');
define('DB_USER', 'your_username');
define('DB_PASS', 'your_password');
```

## ساختار پروژه

```
online-shop/
├── api/                    # API endpoints
│   ├── auth.php           # احراز هویت
│   ├── products.php       # مدیریت محصولات
│   ├── users.php          # مدیریت کاربران
│   └── orders.php         # مدیریت سفارشات
├── config/
│   └── database.php       # تنظیمات پایگاه داده
├── js/
│   ├── api-manager.js     # مدیریت API
│   ├── components.js      # کامپوننت‌های عمومی
│   └── admin/             # فایل‌های پنل مدیریت
├── css/                   # فایل‌های استایل
├── pages/                 # صفحات HTML
└── admin/                 # پنل مدیریت
```

## API Endpoints

### احراز هویت
- `POST /api/auth.php` - ورود، ثبت‌نام، خروج

### محصولات
- `GET /api/products.php` - دریافت محصولات
- `POST /api/products.php` - افزودن محصول
- `PUT /api/products.php` - ویرایش محصول
- `DELETE /api/products.php` - حذف محصول

### کاربران
- `GET /api/users.php` - دریافت کاربران
- `POST /api/users.php` - افزودن کاربر
- `PUT /api/users.php` - ویرایش کاربر
- `DELETE /api/users.php` - حذف کاربر

### سفارشات
- `GET /api/orders.php` - دریافت سفارشات
- `POST /api/orders.php` - ایجاد سفارش
- `PUT /api/orders.php` - ویرایش سفارش
- `DELETE /api/orders.php` - لغو سفارش

## امنیت

- احراز هویت با JWT
- رمزگذاری پسوردها
- محافظت از API endpoints
- اعتبارسنجی ورودی‌ها
- محافظت از SQL Injection

## پشتیبانی

برای گزارش مشکلات یا درخواست ویژگی‌های جدید، لطفاً issue ایجاد کنید.

## مجوز

این پروژه تحت مجوز MIT منتشر شده است. 