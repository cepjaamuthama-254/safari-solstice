# Admin Dashboard Integration Guide

This document explains how to integrate the React admin dashboard with your PHP backend API.

## Overview

The frontend includes a complete admin dashboard UI that connects to a PHP backend via REST API. The admin interface includes:

- ✅ **Login/Logout** with PHP session authentication
- ✅ **Dashboard** with overview statistics
- ✅ **Package Management** (create, edit, delete, publish/draft)
- ✅ **Booking Management** (view, update status, export CSV)
- ✅ **Gallery Manager** (coming soon)
- ✅ **Site Settings** (coming soon)
- ✅ **Audit Logs** (coming soon)
- ✅ **User Account** (coming soon)

## Configuration

### 1. Environment Variables

Create a `.env` file in your project root:

```bash
# Copy the example file
cp .env.example .env
```

Edit `.env` and set your API base URL:

```env
VITE_API_BASE_URL=https://new.bushwineadventures.co.ke/api
```

For local development:
```env
VITE_API_BASE_URL=http://localhost/api
```

### 2. API Service Layer

All API calls are handled through `src/services/api.ts`. This service includes methods for:

**Public Endpoints:**
- `getSiteContent()` - Get published site settings
- `getPublishedPackages(page, limit)` - Get paginated published packages
- `getPackageBySlug(slug)` - Get single package details
- `createBooking(data)` - Submit booking form

**Admin Endpoints (require authentication):**
- `adminLogin(username, password)` - Login
- `adminLogout()` - Logout
- `getAdminMe()` - Get current admin user
- `getAdminPackages()` - Get all packages (including drafts)
- `createPackage(data)` - Create new package
- `updatePackage(id, data)` - Update package
- `deletePackage(id)` - Delete package
- `publishPackage(id)` - Publish a draft package
- `getAdminBookings()` - Get all bookings
- `updateBookingStatus(id, status)` - Update booking status
- `exportBookings(format)` - Export bookings as CSV
- `uploadMedia(file)` - Upload media file
- `deleteMedia(id)` - Delete media
- `getSiteSettings()` - Get site settings
- `updateSiteSettings(data)` - Update site settings
- `changePassword(current, new)` - Change admin password
- `getAuditLogs()` - Get audit logs

## PHP API Requirements

Your PHP backend must implement the following endpoints:

### Authentication

All API requests include credentials (PHP session cookies) automatically.

**POST /api/admin/login**
```json
Request: { "username": "admin", "password": "password" }
Response: { "admin": { "id": 1, "username": "admin" } }
```

**POST /api/admin/logout**
```json
Response: { "success": true }
```

**GET /api/admin/me**
```json
Response: { "admin": { "id": 1, "username": "admin" } }
```

### Packages

**GET /api/packages?published=true&page=1&limit=12**
```json
Response: [
  {
    "id": 1,
    "title": "Masai Mara Safari",
    "slug": "masai-mara-safari",
    "summary": "3-day safari...",
    "content": "Full description...",
    "meta": {
      "price_usd": 495,
      "price_kes": 49500,
      "room_rates": {...}
    },
    "featured_image": "https://...",
    "gallery": ["url1", "url2"],
    "published": 1,
    "published_at": "2025-01-15 10:00:00",
    "created_at": "2025-01-10 10:00:00",
    "updated_at": "2025-01-15 10:00:00"
  }
]
```

**GET /api/packages/:slug**
```json
Response: { ...single package object... }
```

**GET /api/admin/packages** (includes drafts)
```json
Response: [...all packages including unpublished...]
```

**POST /api/admin/packages**
```json
Request: {
  "title": "New Package",
  "slug": "new-package",
  "summary": "Summary...",
  "content": "Full content...",
  "meta": {...},
  "featured_image": "https://...",
  "gallery": [],
  "published": 0
}
Response: { "id": 2, ...created package... }
```

**PUT /api/admin/packages/:id**
```json
Request: { ...updated package data... }
Response: { ...updated package... }
```

**POST /api/admin/packages/:id/publish**
```json
Response: { ...package with published=1... }
```

**DELETE /api/admin/packages/:id**
```json
Response: { "success": true }
```

### Bookings

**POST /api/bookings**
```json
Request: {
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+254712345678",
  "package_id": 1,
  "package_title": "Masai Mara Safari",
  "travel_date": "2025-06-15",
  "adults": 2,
  "children": 1,
  "days": 3,
  "budget": "USD 1000-1500",
  "message": "Special requests..."
}
Response: { "id": 1, "status": "pending", ...booking... }
```

**GET /api/admin/bookings**
```json
Response: [
  {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+254712345678",
    "package_id": 1,
    "package_title": "Masai Mara Safari",
    "travel_date": "2025-06-15",
    "adults": 2,
    "children": 1,
    "days": 3,
    "budget": "USD 1000-1500",
    "message": "...",
    "status": "pending",
    "created_at": "2025-01-15 10:00:00"
  }
]
```

**POST /api/admin/bookings/:id/status**
```json
Request: { "status": "confirmed" }
Response: { ...updated booking... }
```

**GET /api/admin/bookings/export?format=csv**
```
Response: CSV file download
Content-Type: text/csv
Content-Disposition: attachment; filename="bookings.csv"
```

### Media

**POST /api/admin/media**
```
Request: multipart/form-data with 'file' field
Response: {
  "id": 1,
  "filename": "image.jpg",
  "url": "https://new.bushwineadventures.co.ke/uploads/image.jpg",
  "alt_text": "",
  "caption": "",
  "created_at": "2025-01-15 10:00:00"
}
```

**DELETE /api/admin/media/:id**
```json
Response: { "success": true }
```

## Admin Routes

The admin dashboard is accessible at:

- `/admin/login` - Login page
- `/admin` - Dashboard (requires authentication)
- `/admin/packages` - Package management
- `/admin/bookings` - Booking management
- `/admin/gallery` - Gallery manager (coming soon)
- `/admin/settings` - Site settings (coming soon)
- `/admin/audit-logs` - Audit logs (coming soon)
- `/admin/account` - User account settings (coming soon)

## Security Considerations

### Frontend
- All admin routes require authentication
- Session cookies are sent with every request (`credentials: 'include'`)
- Unauthenticated users are redirected to `/admin/login`
- File uploads are validated client-side (type, size)

### Backend (PHP Requirements)
- Use PDO prepared statements for all queries
- Implement CSRF token validation for POST/PUT/DELETE
- Use `password_hash()` and `password_verify()` for passwords
- Set secure session cookies (`HttpOnly`, `Secure`, `SameSite=Strict`)
- Validate and sanitize all inputs
- Implement rate limiting on login attempts
- Validate file uploads (type, size, extension)
- Use proper file naming (timestamp + random string)

## CORS Configuration

Your PHP API must allow requests from your frontend domain:

```php
<?php
header('Access-Control-Allow-Origin: https://yourdomain.com');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}
```

## Default Admin Credentials

**Username:** admin  
**Password:** BushWine2025!! (exactly 12 characters)

⚠️ **IMPORTANT:** Change this password immediately after first login via the Settings page in the admin panel.

## Testing the Integration

1. Start your PHP backend
2. Update `.env` with correct API URL
3. Build and run the frontend: `npm run dev`
4. Navigate to `/admin/login`
5. Use credentials: `admin` / `BushWine2025!!`

## cPanel-Friendly Setup

This system is designed to work seamlessly with cPanel hosting:

1. **PHP Backend**: Upload files from `public_html/new/` to your cPanel account
2. **React Frontend**: Build and upload to your web root or subdomain
3. **No Database Required**: The PHP admin uses flat file storage (`credentials.php`, `form-submissions.txt`)
4. **Easy Deployment**: Just upload via cPanel File Manager or FTP
5. **Password Management**: Change passwords securely via the admin Settings page

The admin panel in `public_html/new/admin/` handles form submissions and basic admin tasks, while the React admin panel provides a modern interface for package and booking management when connected to a PHP API backend.

## Database Schema

Your PHP backend should create these tables:

```sql
-- See migrations.sql in your PHP backend for full schema
CREATE TABLE admins (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE packages (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  summary TEXT,
  content LONGTEXT,
  meta JSON,
  featured_image VARCHAR(500),
  gallery JSON,
  published TINYINT(1) DEFAULT 0,
  published_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE bookings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  package_id INT,
  package_title VARCHAR(255),
  travel_date DATE,
  adults INT,
  children INT,
  days INT,
  budget VARCHAR(100),
  message TEXT,
  status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Troubleshooting

### CORS Errors
- Ensure your PHP backend sends proper CORS headers
- Check that `Access-Control-Allow-Credentials: true` is set

### Session Not Persisting
- Verify cookies are being set by PHP
- Check that cookies have `HttpOnly` and `Secure` flags
- Ensure frontend uses `credentials: 'include'`

### 404 on API Calls
- Verify `VITE_API_BASE_URL` in `.env`
- Check PHP `.htaccess` or server routing configuration
- Test API endpoints directly with Postman/curl

### Build Errors
- Run `npm install` to ensure all dependencies are installed
- Clear cache: `rm -rf node_modules/.vite`
- Rebuild: `npm run build`

## Next Steps

1. **Build PHP Backend**: Implement the API endpoints listed above
2. **Database Setup**: Create tables using provided schema
3. **Seed Data**: Insert initial admin user and sample packages
4. **Test Integration**: Test all admin features with real API
5. **Deploy**: Upload PHP files to cPanel and build frontend
6. **Custom Domain**: Point your domain to the deployment

For questions or issues, refer to the main README.md or contact the development team.
