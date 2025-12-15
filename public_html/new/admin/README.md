# Admin Panel Documentation

## Default Login Credentials

- **Username:** admin
- **Password:** BushWine2025!!

⚠️ **IMPORTANT:** Change the default password immediately after first login!

## Features

### Dashboard (index.php)
- View all contact form submissions
- See statistics (total, today, this week)
- Export submissions as CSV
- View submission details (name, email, phone, package, message)

### Settings (settings.php)
- Change admin password
- Secure password management
- Password requirements enforced

## Security Features

1. **Password Hashing:** Passwords are hashed using PHP's `password_hash()` with bcrypt
2. **Session Management:** PHP sessions protect admin pages
3. **File Protection:** `.htaccess` prevents direct access to sensitive files
4. **HTTPS Recommended:** Always use HTTPS in production

## File Structure

```
admin/
├── index.php          # Main dashboard
├── login.php          # Login page
├── settings.php       # Settings & password change
├── credentials.php    # Secure credential storage (protected)
└── README.md         # This file
```

## Installation

1. Upload all files to your cPanel hosting
2. Ensure PHP 7.4+ is available
3. Make sure `credentials.php` has proper permissions (644)
4. Access via: `https://yourdomain.com/new/admin/`

## Password Management

### Changing Password

1. Login to admin panel
2. Navigate to Settings
3. Enter current password
4. Enter new password (min 8 characters)
5. Confirm new password
6. Click "Change Password"

### Resetting Password

If you forget your password:

1. Access `credentials.php` via FTP/cPanel File Manager
2. Replace the `password_hash` with a new hash
3. Generate hash using this PHP code:
   ```php
   <?php
   echo password_hash('YourNewPassword', PASSWORD_DEFAULT);
   ?>
   ```

## Security Best Practices

✅ Change default password immediately
✅ Use strong, unique passwords (12+ characters)
✅ Never share admin credentials
✅ Always logout when finished
✅ Access admin only via HTTPS
✅ Use secure networks (not public WiFi)
✅ Regularly backup submission data

## Support

For technical support or questions, contact:
- Website: https://bushwineadventures.co.ke
- Email: info@bushwineadventures.co.ke

---

**Note:** This admin panel is designed to work seamlessly with cPanel hosting without requiring a database. All data is stored in flat files with proper security measures.
