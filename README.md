# Bush & Wine Adventures

A modern, premium website for Bush & Wine Adventures - Kenya's premier safari and coastal travel company.

## 🚀 Technology Stack

- **React** (Vite) - Fast, modern frontend framework
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling with custom design system
- **React Router** - Client-side routing
- **React Helmet Async** - SEO management
- **shadcn/ui** - High-quality, accessible UI components

## 🎨 Features

- **Responsive Design** - Optimized for all devices
- **SEO Optimized** - Dynamic meta tags, structured data, semantic HTML
- **Performance Focused** - Lazy loading, optimized images, code splitting
- **Accessible** - WCAG compliant, keyboard navigation, ARIA labels
- **Conversion Optimized** - Prominent CTAs, WhatsApp integration, booking forms

## 📦 Pages

- **Home** - Hero section, featured packages, testimonials, trust badges
- **About** - Company profile, mission, values, team
- **Packages** - Filterable package listings with categories
- **Package Detail** - Full itinerary, pricing, inclusions/exclusions, booking CTAs
- **Gallery** - Image gallery with lightbox
- **Contact** - Contact form, map, WhatsApp buttons, contact cards
- **404** - Custom not found page

## 🛠️ Development

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>

# Navigate to project directory
cd bush-wine-adventures

# Install dependencies
npm install
```

### Running Locally

```bash
# Start development server
npm run dev

# Server will run on http://localhost:8080
```

### Building for Production

```bash
# Create optimized production build
npm run build

# Preview production build
npm run preview
```

## 🌐 Deployment to cPanel

This site is designed to work seamlessly with cPanel hosting. See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions.

### Quick Deployment Steps

1. **Build the Application**
   ```bash
   npm run build
   ```

2. **Upload to cPanel**
   - Log into cPanel File Manager
   - Navigate to `public_html`
   - Upload **contents** of `dist` folder (not the folder itself)
   - Ensure `.htaccess` file is included

3. **Verify PHP Admin**
   - PHP admin system should be in `public_html/new/admin/`
   - Access at: `https://yourdomain.com/new/admin/`
   - Default login: `admin` / `BushWine2025!!`

### File Structure on Server

```
public_html/
├── index.html              # React app entry
├── .htaccess              # React Router config
├── assets/                # Built CSS/JS
├── robots.txt
└── new/                   # PHP backend
    ├── admin/            # Admin dashboard
    ├── contact.php       # Contact form
    └── ...
```

### Alternative: Netlify Deployment

1. Build command: `npm run build`
2. Publish directory: `dist`
3. Deploy site (auto-deploys on push)

## 📝 Content Management

### Updating Packages

Edit `src/data/packages.ts` to modify package data:

```typescript
export const packages: Package[] = [
  {
    id: '1',
    slug: 'masai-mara-safari',
    title: 'Masai Mara Safari',
    // ... other fields
  }
];
```

### SEO Customization

Each page uses the `SEO` component for meta tags:

```tsx
<SEO
  title="Your Page Title"
  description="Your page description"
  image="https://yoursite.com/image.jpg"
  url="https://yoursite.com/page"
/>
```

### Design System

Customize colors, fonts, and styles in:
- `src/index.css` - CSS custom properties and design tokens
- `tailwind.config.ts` - Tailwind theme configuration

## 🔗 Contact Information

- **Email**: info@bushwineadventures.co.ke
- **Phone**: +254 732 210 344, +254 720 827 020
- **Address**: Liaison House, State House Ave, CSRD, Nairobi
- **Website**: https://bushwineadventures.co.ke

## 📄 License

© 2025 Bush & Wine Adventures. All rights reserved.

---

**Developed by [MikeLabs](https://mikelabs.co.ke)**
