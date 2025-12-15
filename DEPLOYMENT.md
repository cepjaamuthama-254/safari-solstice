# Bush & Wine Adventures - cPanel Deployment Guide

## Building for Production

This React application needs to be built before uploading to cPanel. Follow these steps:

### 1. Build the Application

Run the build command in your terminal:

```bash
npm run build
```

This will create a `dist` folder containing all the static files ready for deployment.

### 2. Prepare for cPanel Upload

After building, your `dist` folder will contain:
- `index.html` - Main entry point
- `assets/` - CSS, JS, and image files
- Other static assets

### 3. Upload to cPanel

#### Option A: File Manager
1. Log into your cPanel account
2. Navigate to **File Manager**
3. Go to `public_html` directory
4. Upload the **contents** of the `dist` folder (not the folder itself)
5. Ensure the `.htaccess` file from `dist` is uploaded

#### Option B: FTP
1. Connect to your hosting via FTP client (FileZilla, etc.)
2. Navigate to `public_html` directory
3. Upload all contents from the `dist` folder
4. Verify `.htaccess` file is present

### 4. File Structure on cPanel

Your `public_html` should look like:
```
public_html/
├── index.html
├── .htaccess (from dist folder - handles React Router)
├── assets/
│   ├── index-[hash].js
│   ├── index-[hash].css
│   └── [images]
├── robots.txt
└── new/ (PHP admin system)
    ├── index.html
    ├── contact.php
    ├── admin/
    └── ...
```

### 5. Important Notes

- **React App**: Main application runs from root (`/`)
- **PHP Admin**: Accessible at `/new/admin/`
- **Contact Form**: PHP form at `/new/contact.php`

### 6. React Router Configuration

The `.htaccess` file in the `dist` folder ensures:
- All React routes work correctly
- Direct URL access works (e.g., `/about`, `/packages`)
- 404 and 500 error pages display properly

### 7. After Deployment

Test the following:
- ✅ Homepage loads
- ✅ Navigation between pages works
- ✅ Direct URL access works (try `/about` directly)
- ✅ Images load correctly
- ✅ Dark/light mode toggle works
- ✅ Contact form submits to PHP backend
- ✅ Admin login works at `/new/admin/`

### 8. Updating the Site

To update content:
1. Make changes to source files
2. Run `npm run build` again
3. Upload new `dist` contents to cPanel
4. Clear browser cache if needed

### 9. Environment Variables

If you need to configure API endpoints or other settings:
1. Create `.env.production` in project root
2. Add variables prefixed with `VITE_`
3. Rebuild the application

Example:
```env
VITE_API_URL=https://yourdomain.com/api
```

### 10. Troubleshooting

**Issue: Pages show 404 when accessing directly**
- Solution: Ensure `.htaccess` file is in `public_html`

**Issue: Images not loading**
- Solution: Check file paths and permissions (755 for folders, 644 for files)

**Issue: CSS not applying**
- Solution: Clear browser cache, verify `assets` folder uploaded

**Issue: Admin not working**
- Solution: PHP admin is separate - verify `/new/` folder exists

## Quick Commands

```bash
# Install dependencies
npm install

# Development server
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview
```

## Support

For technical assistance:
- Website: https://bushwineadventures.co.ke
- Email: info@bushwineadventures.co.ke

---

**Note**: Always test locally with `npm run preview` before uploading to cPanel.
