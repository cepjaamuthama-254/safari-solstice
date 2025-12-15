# cPanel Deployment Guide - Bush & Wine Adventures

## Prerequisites

1. **cPanel hosting account** with PHP 7.4+ support
2. **SSH/FTP access** to your hosting
3. **Composer** (optional, for PHPMailer)
4. **Node.js** installed locally to build the project

## Step-by-Step Deployment

### 1. Build the React App Locally

```bash
# Install dependencies (if not already done)
npm install

# Build the production version
npm run build
```

This creates a `dist` folder with all compiled static files.

### 2. Prepare Your cPanel Directory Structure

Your cPanel `public_html` should look like this:

```
public_html/
├── index.html              (from dist folder)
├── assets/                 (from dist folder)
├── .htaccess              (from public folder)
├── _redirects             (from public folder)
├── robots.txt             (from public folder)
├── videos/                (your video files)
│   └── hero-video.mp4
├── api/                   (PHP backend)
│   ├── contact-mail.php
│   └── contact-mail.log   (will be created automatically)
└── vendor/                (PHPMailer - optional)
    └── autoload.php
```

### 3. Upload Files to cPanel

**Option A: Using File Manager**
1. Login to cPanel
2. Open **File Manager**
3. Navigate to `public_html`
4. Delete existing files (backup first!)
5. Upload contents of `dist` folder
6. Upload `public/.htaccess` to `public_html/.htaccess`
7. Create `api` folder and upload `public/api/contact-mail.php`
8. Upload `public/videos/` folder if you have videos

**Option B: Using FTP (Recommended)**
1. Connect via FTP (FileZilla, Cyberduck, etc.)
2. Upload `dist/*` to `public_html/`
3. Upload `public/.htaccess` to `public_html/`
4. Upload `public/api/` folder to `public_html/api/`
5. Upload `public/videos/` to `public_html/videos/`

**Option C: Using Git (Advanced)**
```bash
# On your server via SSH
cd public_html
git clone your-repo-url .
npm install
npm run build
cp -r dist/* .
cp public/.htaccess .
```

### 4. Install PHPMailer (Recommended)

**Via Composer in cPanel:**
1. Login to cPanel
2. Open **Terminal** or **SSH Access**
3. Navigate to your public_html:
   ```bash
   cd public_html
   ```
4. Install Composer dependencies:
   ```bash
   composer require phpmailer/phpmailer
   ```

**Manual Installation (if no Composer):**
1. Download PHPMailer: https://github.com/PHPMailer/PHPMailer/archive/master.zip
2. Extract and upload to `public_html/vendor/phpmailer/phpmailer/`

### 5. Configure File Permissions

```bash
chmod 755 public_html/api/contact-mail.php
chmod 666 public_html/api/contact-mail.log
```

Or via cPanel File Manager:
- Right-click `contact-mail.php` → Permissions → Set to 755
- Create empty `contact-mail.log` → Set permissions to 666

### 6. Configure Email Settings

Edit `api/contact-mail.php` if needed:

```php
// Line 135 & 142 - SMTP credentials
$mail->Username = 'safaris@bushwineadventures.co.ke';
$mail->Password = 'YOUR_PASSWORD_HERE'; // ⚠️ Use environment variable in production!

// Line 145 & 158 - Email addresses
$mail->setFrom('noreply@bushwineadventures.co.ke', 'Bush & Wine Adventures');
$mail->addAddress('safaris@bushwineadventures.co.ke');
```

**Security Best Practice:**
Store credentials in a separate config file outside `public_html`:
```php
// In /home/username/config.php (outside public_html)
<?php
return [
    'smtp_user' => 'safaris@bushwineadventures.co.ke',
    'smtp_pass' => 'YOUR_PASSWORD'
];

// In contact-mail.php
$config = require $_SERVER['DOCUMENT_ROOT'] . '/../config.php';
$mail->Username = $config['smtp_user'];
$mail->Password = $config['smtp_pass'];
```

### 7. Test Your Deployment

1. **Test Website:** Visit `https://yourdomain.com`
2. **Test Contact Form:** 
   - Fill out the contact form
   - Submit and check for success message
3. **Check Email:** Verify email arrives at safaris@bushwineadventures.co.ke
4. **Check Logs:** View `public_html/api/contact-mail.log` for any errors

**Test PHP Endpoint Directly:**
```bash
curl -X POST https://yourdomain.com/api/contact-mail.php \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","phone":"1234567890","message":"Test message"}'
```

### 8. Common Issues & Solutions

**Issue: 404 on Contact Form Submission**
- Verify `api/contact-mail.php` is uploaded to correct location
- Check `.htaccess` RewriteRule for API exceptions

**Issue: 500 Internal Server Error**
- Check PHP error logs in cPanel
- Verify PHPMailer is installed correctly
- Check file permissions (755 for .php, 666 for .log)
- Enable error display temporarily:
  ```php
  ini_set('display_errors', 1);
  error_reporting(E_ALL);
  ```

**Issue: SMTP Connection Failed**
- Verify SMTP credentials in contact-mail.php
- Test SMTP settings using cPanel Email Accounts → Connect Devices
- Check if hosting provider blocks outgoing SMTP (port 465/587)
- Contact hosting support to enable SMTP

**Issue: CORS Errors**
- Verify `.htaccess` includes CORS headers
- Check that `mod_headers` is enabled in cPanel

**Issue: React Router 404 on Refresh**
- Verify `.htaccess` includes SPA routing rules
- Ensure `RewriteRule ^ index.html [L]` is present

### 9. Enable SSL/HTTPS (Strongly Recommended)

1. In cPanel, go to **SSL/TLS Status**
2. Enable **AutoSSL** for your domain
3. Or install **Let's Encrypt** certificate
4. Force HTTPS in `.htaccess`:
   ```apache
   # Add at top of .htaccess
   RewriteCond %{HTTPS} off
   RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
   ```

### 10. Performance Optimization

**Enable Gzip Compression:**
Already in `.htaccess`, verify `mod_deflate` is enabled.

**Enable Browser Caching:**
Already configured in `.htaccess`.

**Optimize Images:**
```bash
# Before building
npm install -g imagemin-cli
imagemin src/assets/* --out-dir=src/assets/
```

**CDN (Optional):**
Consider Cloudflare for free CDN and DDoS protection.

### 11. Maintenance & Monitoring

1. **Check Logs Regularly:**
   ```bash
   tail -f public_html/api/contact-mail.log
   ```

2. **Monitor Email Delivery:**
   - Check spam folder for test emails
   - Verify SPF/DKIM records for your domain

3. **Backup Regularly:**
   - Use cPanel backup feature
   - Keep local copy of production build

4. **Update Dependencies:**
   ```bash
   cd /path/to/local/project
   npm update
   npm run build
   # Upload new dist files
   ```

## Quick Redeploy Script

Create `deploy.sh` for quick updates:

```bash
#!/bin/bash
echo "Building project..."
npm run build

echo "Uploading to server..."
scp -r dist/* username@yourserver.com:public_html/
scp public/.htaccess username@yourserver.com:public_html/

echo "Deployment complete!"
```

## Support

- **cPanel Issues:** Contact your hosting provider
- **PHP/Email Issues:** Check `contact-mail.log`
- **React/Build Issues:** Run `npm run build` locally first
- **Domain/DNS Issues:** Contact domain registrar

## Security Checklist

- ✅ HTTPS enabled
- ✅ Passwords in environment variables (not in code)
- ✅ Log files protected in `.htaccess`
- ✅ Input validation and sanitization enabled
- ✅ CORS properly configured
- ✅ Error display disabled in production
- ✅ Regular backups scheduled
- ⚠️ Consider adding CAPTCHA to contact form

---

**Your site will be live at:** `https://bushwineadventures.co.ke`

The PHP endpoint will be accessible at: `https://bushwineadventures.co.ke/api/contact-mail.php`
