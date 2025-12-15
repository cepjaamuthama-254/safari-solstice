#!/bin/bash

# Bush & Wine Adventures - cPanel Deployment Script
# This script builds the React app and prepares it for cPanel upload

echo "🚀 Starting cPanel deployment preparation..."

# Step 1: Clean previous build
echo "📦 Cleaning previous build..."
rm -rf dist

# Step 2: Build React app
echo "⚛️  Building React application..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed! Please fix errors and try again."
    exit 1
fi

# Step 3: Verify dist folder exists
if [ ! -d "dist" ]; then
    echo "❌ dist folder not found!"
    exit 1
fi

echo "✅ Build completed successfully!"

# Step 4: Copy PHP API files to dist
echo "📋 Copying PHP API files..."
mkdir -p dist/api
cp public/api/contact-mail.php dist/api/

# Step 5: Copy video files if they exist
if [ -d "public/videos" ]; then
    echo "🎥 Copying video files..."
    cp -r public/videos dist/
fi

# Step 6: Verify .htaccess is in dist
if [ -f "public/.htaccess" ]; then
    echo "⚙️  .htaccess found in dist"
else
    echo "⚠️  Warning: .htaccess not found in public folder!"
fi

echo ""
echo "✅ Deployment package ready!"
echo ""
echo "📁 Your dist folder is ready for cPanel upload."
echo ""
echo "Next steps:"
echo "1. Login to your cPanel File Manager"
echo "2. Navigate to public_html"
echo "3. Upload all contents from the 'dist' folder"
echo "4. Install PHPMailer: composer require phpmailer/phpmailer"
echo "5. Set permissions: chmod 755 api/contact-mail.php"
echo "6. Test at: https://bushwineadventures.co.ke"
echo ""
echo "📖 Full instructions: See CPANEL_DEPLOYMENT.md"
echo ""
