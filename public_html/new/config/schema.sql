-- Bush & Wine Adventures Database Schema
-- Run this SQL to create the necessary tables

-- Admin roles enum
CREATE TABLE IF NOT EXISTS admin_roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    permissions JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Admin users table
CREATE TABLE IF NOT EXISTS admin_users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    pin_hash VARCHAR(255),
    email VARCHAR(255),
    full_name VARCHAR(255),
    role_id INT,
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES admin_roles(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Packages table
CREATE TABLE IF NOT EXISTS packages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    category VARCHAR(100),
    summary TEXT,
    price_kes DECIMAL(10,2),
    price_usd DECIMAL(10,2),
    validity_start DATE,
    validity_end DATE,
    featured BOOLEAN DEFAULT FALSE,
    featured_image VARCHAR(500),
    gallery JSON,
    itinerary JSON,
    inclusions JSON,
    exclusions JSON,
    t_and_c JSON,
    seo_title VARCHAR(255),
    seo_description TEXT,
    published BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMP NULL,
    created_by INT,
    updated_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_slug (slug),
    INDEX idx_published (published),
    INDEX idx_category (category),
    FOREIGN KEY (created_by) REFERENCES admin_users(id) ON DELETE SET NULL,
    FOREIGN KEY (updated_by) REFERENCES admin_users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    package_id INT,
    package_title VARCHAR(255),
    guests INT DEFAULT 1,
    travel_date DATE,
    message TEXT,
    status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_email (email),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Site settings table
CREATE TABLE IF NOT EXISTS site_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    setting_group VARCHAR(50) DEFAULT 'general',
    updated_by INT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_key (setting_key),
    INDEX idx_group (setting_group)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Media/uploads table
CREATE TABLE IF NOT EXISTS media (
    id INT AUTO_INCREMENT PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    original_name VARCHAR(255),
    url VARCHAR(500) NOT NULL,
    type VARCHAR(100),
    size INT,
    category VARCHAR(50) DEFAULT 'general',
    alt_text VARCHAR(255),
    uploaded_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_category (category),
    FOREIGN KEY (uploaded_by) REFERENCES admin_users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Gallery images table
CREATE TABLE IF NOT EXISTS gallery_images (
    id INT AUTO_INCREMENT PRIMARY KEY,
    url VARCHAR(500) NOT NULL,
    alt_text VARCHAR(255),
    category VARCHAR(100),
    sort_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    uploaded_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_active (is_active),
    INDEX idx_category (category),
    FOREIGN KEY (uploaded_by) REFERENCES admin_users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Contact submissions table
CREATE TABLE IF NOT EXISTS contact_submissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    subject VARCHAR(255),
    package_interest VARCHAR(255),
    message TEXT,
    status ENUM('new', 'read', 'replied', 'archived') DEFAULT 'new',
    replied_by INT,
    replied_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_created (created_at),
    FOREIGN KEY (replied_by) REFERENCES admin_users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Audit logs table
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    admin_id INT,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id INT,
    old_value JSON,
    new_value JSON,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_admin (admin_id),
    INDEX idx_action (action),
    INDEX idx_created (created_at),
    FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default roles
INSERT INTO admin_roles (name, description, permissions) VALUES 
('super_admin', 'Full access to all features', '{"packages": true, "bookings": true, "gallery": true, "settings": true, "users": true, "contacts": true}'),
('content_editor', 'Can manage packages and gallery', '{"packages": true, "gallery": true, "contacts": false, "settings": false, "users": false, "bookings": false}'),
('bookings_manager', 'Can manage bookings and contacts', '{"packages": false, "bookings": true, "contacts": true, "gallery": false, "settings": false, "users": false}'),
('viewer', 'Read-only access to dashboard', '{"packages": false, "bookings": false, "gallery": false, "settings": false, "users": false, "contacts": false}')
ON DUPLICATE KEY UPDATE name = name;

-- Insert default admin user with super_admin role (PIN: 84969921)
INSERT INTO admin_users (username, password_hash, pin_hash, full_name, role_id) VALUES 
('admin', '$2y$10$tBRm2ZwqgNr6jWHaQZRsx.EAjhTgoA0A4x6ugbeLWjKJR9VyMSjSe', '$2y$10$tBRm2ZwqgNr6jWHaQZRsx.EAjhTgoA0A4x6ugbeLWjKJR9VyMSjSe', 'Super Admin', 1)
ON DUPLICATE KEY UPDATE username = username;

-- Insert default site settings
INSERT INTO site_settings (setting_key, setting_value, setting_group) VALUES 
('site_name', 'Bush & Wine Adventures', 'general'),
('site_tagline', 'Your Premier Safari & Beach Holiday Partner', 'general'),
('site_email', 'info@bushwineadventures.co.ke', 'contact'),
('site_phone', '+254 732 210 344', 'contact'),
('site_whatsapp', '+254732210344', 'contact'),
('site_address', 'Liaison House, State House Ave, CSRD, Nairobi, Kenya', 'contact'),
('hero_title', 'Discover Kenya\'s Wildlife & Beaches', 'homepage'),
('hero_subtitle', 'Unforgettable Safari Adventures and Beach Holidays', 'homepage'),
('about_text', 'Bush & Wine Adventures is your premier safari and beach holiday partner in Kenya.', 'homepage'),
('facebook_url', 'https://facebook.com/bushwineadventures', 'social'),
('instagram_url', 'https://instagram.com/bushwineadventures', 'social'),
('twitter_url', 'https://twitter.com/bushwineadv', 'social')
ON DUPLICATE KEY UPDATE setting_key = setting_key;
