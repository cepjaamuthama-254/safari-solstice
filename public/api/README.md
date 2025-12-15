# Contact Form PHP API

This folder contains the PHP backend for the contact form.

## Files

- `contact-mail.php` - Main email handler with SMTP fallback
- `contact-mail.log` - Auto-generated log file (created on first run)

## Installation on cPanel

### 1. PHPMailer (Recommended)

**Via Terminal/SSH:**
```bash
cd ~/public_html
composer require phpmailer/phpmailer
```

**Manual Install:**
1. Download: https://github.com/PHPMailer/PHPMailer
2. Extract to `public_html/vendor/phpmailer/`

### 2. File Permissions

```bash
chmod 755 api/contact-mail.php
chmod 666 api/contact-mail.log
```

### 3. SMTP Configuration

Edit `contact-mail.php` lines 135-142 with your actual credentials:

```php
$mail->Username = 'your-email@bushwineadventures.co.ke';
$mail->Password = 'your-actual-password';
```

⚠️ **Security:** Store passwords outside public_html or use environment variables!

## Testing

### Test via curl:
```bash
curl -X POST https://yourdomain.com/api/contact-mail.php \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "1234567890",
    "message": "This is a test message"
  }'
```

### Expected Response:
```json
{
  "success": true,
  "message": "Message sent successfully!"
}
```

## Troubleshooting

**Check logs:**
```bash
tail -f api/contact-mail.log
```

**Common Issues:**

1. **500 Error**
   - Check PHP error logs in cPanel
   - Verify PHPMailer is installed
   - Check file permissions

2. **SMTP Connection Failed**
   - Verify SMTP credentials
   - Check if port 465/587 is open
   - Try alternative SMTP settings

3. **No email received**
   - Check spam folder
   - Verify email address is correct
   - Check logs for errors

## SMTP Fallback Strategy

The script tries three methods in order:

1. **SSL (Port 465)** - Primary method
2. **STARTTLS (Port 587)** - Fallback
3. **PHP mail()** - Last resort

If all fail, check `contact-mail.log` for details.

## Security Features

✅ Input sanitization
✅ Email validation
✅ Length limits
✅ CORS headers
✅ POST-only endpoint
✅ Error logging (not display)
✅ HTML special chars encoding

## Production Checklist

- [ ] PHPMailer installed
- [ ] SMTP credentials updated
- [ ] File permissions set (755/666)
- [ ] HTTPS enabled
- [ ] Test email sent successfully
- [ ] Logs accessible and monitored
- [ ] Passwords in environment variables (not hardcoded)

---

For full deployment instructions, see `CPANEL_DEPLOYMENT.md` in project root.
