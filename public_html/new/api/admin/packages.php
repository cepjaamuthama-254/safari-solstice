<?php
session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../../config/database.php';

function sendJson($data, $status = 200) {
    http_response_code($status);
    echo json_encode($data);
    exit();
}

// Check authentication
if (!isset($_SESSION['admin_logged_in']) || !$_SESSION['admin_logged_in']) {
    sendJson(['error' => 'Not authenticated'], 401);
}

try {
    $db = getDB();
} catch (Exception $e) {
    sendJson(['error' => 'Database connection failed: ' . $e->getMessage()], 500);
}

$method = $_SERVER['REQUEST_METHOD'];

// Helper function to decode JSON fields and normalize package data
function decodePackage($package) {
    if (!$package) return null;
    
    // Decode JSON fields
    $package['gallery'] = json_decode($package['gallery'], true) ?: [];
    $package['itinerary'] = json_decode($package['itinerary'], true) ?: [];
    $package['inclusions'] = json_decode($package['inclusions'], true) ?: [];
    $package['exclusions'] = json_decode($package['exclusions'], true) ?: [];
    $package['t_and_c'] = json_decode($package['t_and_c'], true) ?: [];
    
    // Cast boolean fields
    $package['published'] = (bool)$package['published'];
    $package['featured'] = (bool)$package['featured'];
    
    // Cast numeric fields
    $package['id'] = (int)$package['id'];
    $package['price_kes'] = $package['price_kes'] !== null ? (float)$package['price_kes'] : null;
    $package['price_usd'] = $package['price_usd'] !== null ? (float)$package['price_usd'] : null;
    
    return $package;
}

// GET - List all packages
if ($method === 'GET' && !isset($_GET['id'])) {
    try {
        $stmt = $db->query("SELECT * FROM packages ORDER BY featured DESC, created_at DESC");
        $packages = $stmt->fetchAll();
        
        foreach ($packages as &$package) {
            $package = decodePackage($package);
        }
        
        sendJson(['packages' => $packages]);
    } catch (Exception $e) {
        sendJson(['error' => 'Failed to fetch packages: ' . $e->getMessage()], 500);
    }
}

// GET - Get single package by ID
if ($method === 'GET' && isset($_GET['id'])) {
    $id = intval($_GET['id']);
    
    try {
        $stmt = $db->prepare("SELECT * FROM packages WHERE id = ?");
        $stmt->execute([$id]);
        $package = $stmt->fetch();
        
        if ($package) {
            sendJson(['package' => decodePackage($package)]);
        }
        
        sendJson(['error' => 'Package not found'], 404);
    } catch (Exception $e) {
        sendJson(['error' => 'Failed to fetch package: ' . $e->getMessage()], 500);
    }
}

// POST - Create new package or publish existing
if ($method === 'POST') {
    // Check if this is a publish action
    if (isset($_GET['action']) && $_GET['action'] === 'publish' && isset($_GET['id'])) {
        $id = intval($_GET['id']);
        
        try {
            $stmt = $db->prepare("UPDATE packages SET published = 1, published_at = NOW(), updated_at = NOW() WHERE id = ?");
            $stmt->execute([$id]);
            
            $stmt = $db->prepare("SELECT * FROM packages WHERE id = ?");
            $stmt->execute([$id]);
            $package = $stmt->fetch();
            
            if ($package) {
                sendJson(['package' => decodePackage($package)]);
            }
            sendJson(['error' => 'Package not found'], 404);
        } catch (Exception $e) {
            sendJson(['error' => 'Failed to publish package: ' . $e->getMessage()], 500);
        }
    }
    
    // Create new package
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        sendJson(['error' => 'Invalid JSON input'], 400);
    }
    
    if (!isset($input['title']) || !isset($input['slug'])) {
        sendJson(['error' => 'Title and slug are required'], 400);
    }
    
    try {
        // Prepare data with defaults
        $data = [
            'title' => trim($input['title']),
            'slug' => trim($input['slug']),
            'category' => isset($input['category']) ? trim($input['category']) : 'safari',
            'summary' => isset($input['summary']) ? trim($input['summary']) : '',
            'price_kes' => isset($input['price_kes']) && $input['price_kes'] !== '' ? floatval($input['price_kes']) : null,
            'price_usd' => isset($input['price_usd']) && $input['price_usd'] !== '' ? floatval($input['price_usd']) : null,
            'validity_start' => isset($input['validity_start']) && $input['validity_start'] ? $input['validity_start'] : null,
            'validity_end' => isset($input['validity_end']) && $input['validity_end'] ? $input['validity_end'] : null,
            'featured' => isset($input['featured']) ? ($input['featured'] ? 1 : 0) : 0,
            'featured_image' => isset($input['featured_image']) ? trim($input['featured_image']) : '',
            'gallery' => isset($input['gallery']) ? json_encode($input['gallery']) : '[]',
            'itinerary' => isset($input['itinerary']) ? json_encode($input['itinerary']) : '[]',
            'inclusions' => isset($input['inclusions']) ? json_encode($input['inclusions']) : '[]',
            'exclusions' => isset($input['exclusions']) ? json_encode($input['exclusions']) : '[]',
            't_and_c' => isset($input['t_and_c']) ? json_encode($input['t_and_c']) : '[]',
            'seo_title' => isset($input['seo_title']) ? trim($input['seo_title']) : null,
            'seo_description' => isset($input['seo_description']) ? trim($input['seo_description']) : null,
            'published' => isset($input['published']) ? ($input['published'] ? 1 : 0) : 0,
        ];
        
        $sql = "INSERT INTO packages (
            title, slug, category, summary, price_kes, price_usd, 
            validity_start, validity_end, featured, featured_image, 
            gallery, itinerary, inclusions, exclusions, t_and_c,
            seo_title, seo_description, published, published_at
        ) VALUES (
            :title, :slug, :category, :summary, :price_kes, :price_usd,
            :validity_start, :validity_end, :featured, :featured_image,
            :gallery, :itinerary, :inclusions, :exclusions, :t_and_c,
            :seo_title, :seo_description, :published, :published_at
        )";
        
        $stmt = $db->prepare($sql);
        $stmt->execute([
            ':title' => $data['title'],
            ':slug' => $data['slug'],
            ':category' => $data['category'],
            ':summary' => $data['summary'],
            ':price_kes' => $data['price_kes'],
            ':price_usd' => $data['price_usd'],
            ':validity_start' => $data['validity_start'],
            ':validity_end' => $data['validity_end'],
            ':featured' => $data['featured'],
            ':featured_image' => $data['featured_image'],
            ':gallery' => $data['gallery'],
            ':itinerary' => $data['itinerary'],
            ':inclusions' => $data['inclusions'],
            ':exclusions' => $data['exclusions'],
            ':t_and_c' => $data['t_and_c'],
            ':seo_title' => $data['seo_title'],
            ':seo_description' => $data['seo_description'],
            ':published' => $data['published'],
            ':published_at' => $data['published'] ? date('Y-m-d H:i:s') : null,
        ]);
        
        $packageId = $db->lastInsertId();
        
        $stmt = $db->prepare("SELECT * FROM packages WHERE id = ?");
        $stmt->execute([$packageId]);
        $package = $stmt->fetch();
        
        sendJson(['package' => decodePackage($package), 'success' => true], 201);
    } catch (Exception $e) {
        sendJson(['error' => 'Failed to create package: ' . $e->getMessage()], 500);
    }
}

// PUT - Update package
if ($method === 'PUT' && isset($_GET['id'])) {
    $id = intval($_GET['id']);
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        sendJson(['error' => 'Invalid JSON input'], 400);
    }
    
    try {
        // Check if package exists
        $stmt = $db->prepare("SELECT * FROM packages WHERE id = ?");
        $stmt->execute([$id]);
        $existing = $stmt->fetch();
        
        if (!$existing) {
            sendJson(['error' => 'Package not found'], 404);
        }
        
        // Prepare update data - use existing values as defaults
        $data = [
            'title' => isset($input['title']) ? trim($input['title']) : $existing['title'],
            'slug' => isset($input['slug']) ? trim($input['slug']) : $existing['slug'],
            'category' => isset($input['category']) ? trim($input['category']) : $existing['category'],
            'summary' => isset($input['summary']) ? trim($input['summary']) : $existing['summary'],
            'price_kes' => isset($input['price_kes']) ? (is_numeric($input['price_kes']) ? floatval($input['price_kes']) : null) : $existing['price_kes'],
            'price_usd' => isset($input['price_usd']) ? (is_numeric($input['price_usd']) ? floatval($input['price_usd']) : null) : $existing['price_usd'],
            'validity_start' => isset($input['validity_start']) ? ($input['validity_start'] ?: null) : $existing['validity_start'],
            'validity_end' => isset($input['validity_end']) ? ($input['validity_end'] ?: null) : $existing['validity_end'],
            'featured' => isset($input['featured']) ? ($input['featured'] ? 1 : 0) : $existing['featured'],
            'featured_image' => isset($input['featured_image']) ? trim($input['featured_image']) : $existing['featured_image'],
            'gallery' => isset($input['gallery']) ? json_encode($input['gallery']) : $existing['gallery'],
            'itinerary' => isset($input['itinerary']) ? json_encode($input['itinerary']) : $existing['itinerary'],
            'inclusions' => isset($input['inclusions']) ? json_encode($input['inclusions']) : $existing['inclusions'],
            'exclusions' => isset($input['exclusions']) ? json_encode($input['exclusions']) : $existing['exclusions'],
            't_and_c' => isset($input['t_and_c']) ? json_encode($input['t_and_c']) : $existing['t_and_c'],
            'seo_title' => isset($input['seo_title']) ? trim($input['seo_title']) : $existing['seo_title'],
            'seo_description' => isset($input['seo_description']) ? trim($input['seo_description']) : $existing['seo_description'],
            'published' => isset($input['published']) ? ($input['published'] ? 1 : 0) : $existing['published'],
        ];
        
        $sql = "UPDATE packages SET 
            title = :title, slug = :slug, category = :category, summary = :summary,
            price_kes = :price_kes, price_usd = :price_usd,
            validity_start = :validity_start, validity_end = :validity_end,
            featured = :featured, featured_image = :featured_image,
            gallery = :gallery, itinerary = :itinerary,
            inclusions = :inclusions, exclusions = :exclusions, t_and_c = :t_and_c,
            seo_title = :seo_title, seo_description = :seo_description,
            published = :published, updated_at = NOW()
            WHERE id = :id";
        
        $stmt = $db->prepare($sql);
        $stmt->execute([
            ':title' => $data['title'],
            ':slug' => $data['slug'],
            ':category' => $data['category'],
            ':summary' => $data['summary'],
            ':price_kes' => $data['price_kes'],
            ':price_usd' => $data['price_usd'],
            ':validity_start' => $data['validity_start'],
            ':validity_end' => $data['validity_end'],
            ':featured' => $data['featured'],
            ':featured_image' => $data['featured_image'],
            ':gallery' => $data['gallery'],
            ':itinerary' => $data['itinerary'],
            ':inclusions' => $data['inclusions'],
            ':exclusions' => $data['exclusions'],
            ':t_and_c' => $data['t_and_c'],
            ':seo_title' => $data['seo_title'],
            ':seo_description' => $data['seo_description'],
            ':published' => $data['published'],
            ':id' => $id,
        ]);
        
        // Fetch updated package
        $stmt = $db->prepare("SELECT * FROM packages WHERE id = ?");
        $stmt->execute([$id]);
        $package = $stmt->fetch();
        
        sendJson(['package' => decodePackage($package), 'success' => true]);
    } catch (Exception $e) {
        sendJson(['error' => 'Failed to update package: ' . $e->getMessage()], 500);
    }
}

// DELETE - Delete package
if ($method === 'DELETE' && isset($_GET['id'])) {
    $id = intval($_GET['id']);
    
    try {
        $stmt = $db->prepare("DELETE FROM packages WHERE id = ?");
        $stmt->execute([$id]);
        
        if ($stmt->rowCount() > 0) {
            sendJson(['success' => true, 'message' => 'Package deleted successfully']);
        }
        
        sendJson(['error' => 'Package not found'], 404);
    } catch (Exception $e) {
        sendJson(['error' => 'Failed to delete package: ' . $e->getMessage()], 500);
    }
}

sendJson(['error' => 'Invalid request'], 400);
