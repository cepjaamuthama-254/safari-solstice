# Bush & Wine Adventures - cPanel Website

A fully functional, cPanel-friendly website with contact form, admin dashboard, and dark/light mode toggle.

## Features

✅ No build process - direct upload to cPanel  
✅ PHP contact form with email notifications  
✅ Admin dashboard to view submissions  
✅ File-based storage (no database required)  
✅ Responsive design  
✅ Dark/light mode toggle (dark as default)  
✅ Services page with business offerings  
✅ Image gallery  
✅ Password-protected admin with settings  
✅ CSV export for submissions  
✅ Social media integration  
✅ 404 and 500 error pages  

## Installation

### 1. Upload Files to cPanel

Upload all files from the `public_html/new/` directory to your cPanel hosting:

```
/home/bushwine/new.bushwineadventures.co.ke/
├── index.html
├── services.html
├── contact.php
├── 404.html
├── 500.html
├── admin/
│   ├── index.php
│   ├── login.php
│   ├── settings.php
│   ├── credentials.php
│   └── README.md
├── css/
│   └── style.css
├── js/
│   └── main.js
├── images/
│   ├── bush-logo.png
│   ├── hero-safari.jpg
│   ├── hero-beach.jpg
│   ├── masai-mara.jpg
│   └── gallery/ (all gallery images)
├── .htaccess
└── form-submissions.txt (will be created automatically)
```

### 2. Set File Permissions

Make sure the web root directory is writable so the contact form can create and write to `form-submissions.txt`:

```bash
chmod 755 /home/bushwine/new.bushwineadventures.co.ke/
chmod 644 /home/bushwine/new.bushwineadventures.co.ke/admin/credentials.php
```

Or via cPanel File Manager:
- Right-click on the folder
- Change Permissions to `755`

### 3. Upload Images

Copy all your images to the `images/` directory:
- `bush-logo.png` (your logo)
- `hero-safari.jpg` (hero image 1)
- `hero-beach.jpg` (hero image 2)
- `masai-mara.jpg` (about section)
- `gallery/` folder with all gallery images

### 4. Configure Email (Optional)

Edit `contact.php` and update the email address on line 6:

```php
$adminEmail = 'info@bushwineadventures.co.ke'; // Change to your email
```

**Note:** Some shared hosting providers require additional configuration for PHP mail() to work. If emails are not sending:
- Check with your hosting provider about mail() function availability
- Consider using an SMTP plugin or service
- Submissions are still saved to `form-submissions.txt` even if email fails

### 5. Change Admin Password

**IMPORTANT:** The default admin credentials are:
- Username: `admin`
- Password: `BushWine2025!!`

⚠️ **Change this immediately after first login!**

To change the password:

1. Login to admin at `https://yourdomain.com/new/admin/`
2. Navigate to Settings
3. Enter current password: `BushWine2025!!`
4. Enter your new secure password (minimum 8 characters)
5. Confirm and save

The password is securely stored in `admin/credentials.php` using bcrypt hashing.

## Usage

### Public Pages

- **Homepage:** `https://new.bushwineadventures.co.ke/`
- **Services:** `https://new.bushwineadventures.co.ke/services.html`
- **Contact:** `https://new.bushwineadventures.co.ke/contact.php`

### Admin Dashboard

1. Access: `https://new.bushwineadventures.co.ke/admin/`
2. Login with your credentials
3. View all contact form submissions
4. Export submissions to CSV
5. See statistics (total, today, this week)

### Contact Form

The contact form at `contact.php`:
- Validates all inputs
- Saves to `form-submissions.txt`
- Sends email notification (if configured)
- Supports pre-filled package from URL: `contact.php?package=Masai+Mara+Safari`

### Dark/Light Mode

- Default theme: Dark
- Toggle button in header
- Preference saved in browser localStorage
- Works across all pages

## File Structure

```
├── index.html              # Homepage
├── contact.php             # Contact page with form handler
├── admin/
│   ├── login.php           # Admin login
│   └── index.php           # Admin dashboard
├── css/
│   └── style.css           # All styles
├── js/
│   └── main.js             # Theme toggle, mobile menu, hero slider
├── images/                 # All images
└── form-submissions.txt    # Contact submissions (auto-created)
```

## Security Features

- Password hashing with bcrypt
- HTML escaping for all outputs
- Input validation and sanitization
- Session-based authentication
- No SQL injection risk (no database)
- Protected admin area

## Customization

### Update Content

Edit `index.html` to change:
- Hero titles and descriptions
- Package information
- Gallery images
- About section
- Contact information

### Change Colors

Edit `css/style.css` CSS variables:
```css
:root {
    --primary: #1a5f3f;       /* Main brand color */
    --primary-hover: #15502f; /* Hover state */
    --accent: #d4af37;        /* Accent gold */
}
```

### Add More Packages

In `index.html`, duplicate a `.package-card` div and update:
- Image src
- Title
- Description
- Duration
- Price
- Book Now link

## Troubleshooting

### Form submissions not saving
- Check directory permissions (755)
- Verify PHP is enabled on your server
- Check PHP error logs in cPanel

### Emails not sending
- Verify PHP mail() is enabled
- Check spam folder
- Contact hosting provider about SMTP settings
- Submissions are still saved even if email fails

### Admin can't login
- Clear browser cookies
- Check credentials
- Verify `admin/login.php` is not corrupted

### Images not loading
- Check file paths are correct
- Verify images are uploaded to correct folders
- Check file permissions

## Support

For technical support, contact: info@bushwineadventures.co.ke

## Credits

Website developed by [MikeLabs](https://mikelabs.co.ke)

## License

© 2025 Bush & Wine Adventures. All rights reserved.
