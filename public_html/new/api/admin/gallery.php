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
if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
    sendJson(['error' => 'Unauthorized'], 401);
}

// Check permission for gallery
$permissions = $_SESSION['admin_permissions'] ?? [];
if (!($permissions['gallery'] ?? false) && ($_SESSION['admin_role'] ?? '') !== 'super_admin') {
    sendJson(['error' => 'Permission denied'], 403);
}

try {
    $db = getDB();
} catch (Exception $e) {
    sendJson(['error' => 'Database connection failed'], 500);
}

$method = $_SERVER['REQUEST_METHOD'];

// GET - List all gallery images
if ($method === 'GET') {
    $category = isset($_GET['category']) ? $_GET['category'] : null;
    
    if ($category) {
        $stmt = $db->prepare("SELECT * FROM gallery_images WHERE category = ? ORDER BY sort_order, created_at DESC");
        $stmt->execute([$category]);
    } else {
        $stmt = $db->query("SELECT * FROM gallery_images ORDER BY sort_order, created_at DESC");
    }
    
    sendJson($stmt->fetchAll());
}

// POST - Add new gallery image
if ($method === 'POST') {
    // Check if it's a file upload
    if (isset($_FILES['file'])) {
        $uploadDir = '../../storage/gallery/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }
        
        $file = $_FILES['file'];
        $allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        
        if (!in_array($file['type'], $allowedTypes)) {
            sendJson(['error' => 'Invalid file type. Only JPEG, PNG, GIF, and WebP allowed.'], 400);
        }
        
        $ext = pathinfo($file['name'], PATHINFO_EXTENSION);
        $filename = uniqid('gallery_') . '.' . $ext;
        $filepath = $uploadDir . $filename;
        
        if (move_uploaded_file($file['tmp_name'], $filepath)) {
            $url = '/new/storage/gallery/' . $filename;
            $alt = isset($_POST['alt_text']) ? $_POST['alt_text'] : '';
            $category = isset($_POST['category']) ? $_POST['category'] : 'general';
            
            $stmt = $db->prepare("INSERT INTO gallery_images (url, alt_text, category, uploaded_by) VALUES (?, ?, ?, ?)");
            $stmt->execute([$url, $alt, $category, $_SESSION['admin_id']]);
            
            sendJson([
                'success' => true,
                'id' => $db->lastInsertId(),
                'url' => $url,
                'message' => 'Image uploaded successfully'
            ]);
        }
        
        sendJson(['error' => 'Upload failed'], 500);
    }
    
    // JSON data for adding image by URL
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($input['url'])) {
        sendJson(['error' => 'URL is required'], 400);
    }
    
    $stmt = $db->prepare("INSERT INTO gallery_images (url, alt_text, category, sort_order, uploaded_by) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([
        $input['url'],
        $input['alt_text'] ?? '',
        $input['category'] ?? 'general',
        $input['sort_order'] ?? 0,
        $_SESSION['admin_id']
    ]);
    
    sendJson([
        'success' => true,
        'id' => $db->lastInsertId(),
        'message' => 'Gallery image added'
    ]);
}

// PUT - Update gallery image
if ($method === 'PUT') {
    $id = isset($_GET['id']) ? intval($_GET['id']) : null;
    if (!$id) {
        sendJson(['error' => 'ID required'], 400);
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    $updates = [];
    $params = [];
    
    if (isset($input['alt_text'])) {
        $updates[] = 'alt_text = ?';
        $params[] = $input['alt_text'];
    }
    if (isset($input['category'])) {
        $updates[] = 'category = ?';
        $params[] = $input['category'];
    }
    if (isset($input['sort_order'])) {
        $updates[] = 'sort_order = ?';
        $params[] = $input['sort_order'];
    }
    if (isset($input['is_active'])) {
        $updates[] = 'is_active = ?';
        $params[] = $input['is_active'] ? 1 : 0;
    }
    
    if (empty($updates)) {
        sendJson(['error' => 'No fields to update'], 400);
    }
    
    $params[] = $id;
    $sql = "UPDATE gallery_images SET " . implode(', ', $updates) . " WHERE id = ?";
    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    
    sendJson(['success' => true, 'message' => 'Gallery image updated']);
}

// DELETE - Remove gallery image
if ($method === 'DELETE') {
    $id = isset($_GET['id']) ? intval($_GET['id']) : null;
    if (!$id) {
        sendJson(['error' => 'ID required'], 400);
    }
    
    // Get file path to delete
    $stmt = $db->prepare("SELECT url FROM gallery_images WHERE id = ?");
    $stmt->execute([$id]);
    $image = $stmt->fetch();
    
    if ($image) {
        // Delete file if it's a local upload
        if (strpos($image['url'], '/new/storage/gallery/') === 0) {
            $filepath = '../../storage/gallery/' . basename($image['url']);
            if (file_exists($filepath)) {
                unlink($filepath);
            }
        }
        
        $stmt = $db->prepare("DELETE FROM gallery_images WHERE id = ?");
        $stmt->execute([$id]);
        
        sendJson(['success' => true, 'message' => 'Gallery image deleted']);
    }
    
    sendJson(['error' => 'Image not found'], 404);
}

sendJson(['error' => 'Invalid request'], 400);
