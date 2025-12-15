# Contact Mail PHP Setup

## Important Notice

**This PHP endpoint will NOT work on Lovable's production hosting.** Lovable only serves static files (HTML, CSS, JS) and cannot execute PHP code.

## Setup Instructions

### 1. Host PHP Backend Separately

You need to host the `public_html/new/api/` folder on a PHP server:

- **Shared Hosting** (Bluehost, HostGator, cPanel, etc.)
- **VPS/Cloud** (DigitalOcean, AWS, Linode)
- **Your Own Server** with PHP 7.4+ installed

### 2. Install PHPMailer

The contact-mail.php uses PHPMailer for reliable SMTP support.

**Via Composer (Recommended):**
```bash
cd public_html/new
composer require phpmailer/phpmailer
```

**Or Manual Installation:**
1. Download PHPMailer from https://github.com/PHPMailer/PHPMailer
2. Extract to `public_html/new/vendor/phpmailer/`

### 3. Update Contact Form URL

In your React app (`src/pages/Contact.tsx`), update the API endpoint:

```typescript
// Change from:
const response = await fetch('/public_html/new/api/contact-mail.php', {

// To your actual PHP server URL:
const response = await fetch('https://your-php-server.com/api/contact-mail.php', {
```

### 4. Configure SMTP Credentials

The PHP file includes these settings:

- **Primary SMTP:** `ssl://mail.bushwineadventures.co.ke:465`
- **Fallback SMTP:** `mail.bushwineadventures.co.ke:587`
- **Username:** `safaris@bushwineadventures.co.ke`
- **Password:** `#JAfc&TRRaHj` ⚠️ **Change this in production!**

### 5. Set Permissions

```bash
chmod 755 public_html/new/api/contact-mail.php
chmod 666 public_html/new/contact-mail.log
```

### 6. Test the Endpoint

```bash
curl -X POST https://your-server.com/api/contact-mail.php \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","message":"Test message"}'
```

## Security Notes

⚠️ **CRITICAL:**
1. **Never commit passwords to Git** - Use environment variables instead
2. **Enable HTTPS** on your PHP server
3. **Implement rate limiting** to prevent spam
4. **Add CAPTCHA** for production use (Google reCAPTCHA, hCaptcha)
5. Check `contact-mail.log` regularly for errors

## Debugging

Check the log file at: `public_html/new/contact-mail.log`

Common issues:
- **500 Error:** Check PHP error logs, verify PHPMailer is installed
- **SMTP Connection Failed:** Verify SMTP credentials and server access
- **CORS Error:** Ensure proper CORS headers in PHP file
- **Timeout:** Increase timeout in PHP settings

## Alternative: Use Lovable Cloud Instead

For a production-ready solution that works with Lovable hosting:

1. Enable Lovable Cloud (backend infrastructure)
2. Use Edge Functions with Resend.com for email
3. Secure credential storage (no passwords in code)
4. Automatic scaling and monitoring

Contact me in chat if you'd like to migrate to this approach.
