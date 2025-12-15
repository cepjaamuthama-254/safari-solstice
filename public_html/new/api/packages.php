<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../config/database.php';

function sendJson($data, $status = 200) {
    http_response_code($status);
    echo json_encode($data);
    exit();
}

try {
    $db = getDB();
} catch (Exception $e) {
    sendJson(['error' => 'Database connection failed'], 500);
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

// GET - Get package by slug
if ($method === 'GET' && isset($_GET['slug'])) {
    $slug = $_GET['slug'];
    
    try {
        $stmt = $db->prepare("SELECT * FROM packages WHERE slug = ? AND published = 1");
        $stmt->execute([$slug]);
        $package = $stmt->fetch();
        
        if ($package) {
            sendJson(['package' => decodePackage($package)]);
        }
        
        sendJson(['error' => 'Package not found'], 404);
    } catch (Exception $e) {
        sendJson(['error' => 'Failed to fetch package'], 500);
    }
}

// GET - List published packages with pagination
if ($method === 'GET') {
    $page = isset($_GET['page']) ? max(1, intval($_GET['page'])) : 1;
    $limit = isset($_GET['limit']) ? min(50, max(1, intval($_GET['limit']))) : 12;
    $publishedOnly = isset($_GET['published']) && $_GET['published'] === 'true';
    $category = isset($_GET['category']) ? trim($_GET['category']) : null;
    $featured = isset($_GET['featured']) && $_GET['featured'] === 'true';
    
    $offset = ($page - 1) * $limit;
    
    try {
        // Build query
        $where = [];
        $params = [];
        
        if ($publishedOnly) {
            $where[] = "published = 1";
        }
        
        if ($category && $category !== 'all') {
            $where[] = "category = ?";
            $params[] = $category;
        }
        
        if ($featured) {
            $where[] = "featured = 1";
        }
        
        $whereClause = count($where) > 0 ? "WHERE " . implode(" AND ", $where) : "";
        
        // Get total count
        $countSql = "SELECT COUNT(*) as total FROM packages $whereClause";
        $countStmt = $db->prepare($countSql);
        $countStmt->execute($params);
        $total = $countStmt->fetch()['total'];
        
        // Get paginated packages - featured first, then by date
        $sql = "SELECT * FROM packages $whereClause ORDER BY featured DESC, created_at DESC LIMIT ? OFFSET ?";
        $params[] = $limit;
        $params[] = $offset;
        
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $packages = $stmt->fetchAll();
        
        // Decode JSON fields for each package
        foreach ($packages as &$package) {
            $package = decodePackage($package);
        }
        
        sendJson([
            'packages' => $packages,
            'total' => (int)$total,
            'page' => $page,
            'limit' => $limit,
            'totalPages' => (int)ceil($total / $limit)
        ]);
    } catch (Exception $e) {
        sendJson(['error' => 'Failed to fetch packages'], 500);
    }
}

sendJson(['error' => 'Invalid request'], 400);
