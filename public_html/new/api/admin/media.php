<?php
session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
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
    sendJson(['error' => 'Database connection failed'], 500);
}

// Uploads directory - relative to document root
$uploadsDir = $_SERVER['DOCUMENT_ROOT'] . '/new/uploads/';

// Create uploads directory if it doesn't exist
if (!is_dir($uploadsDir)) {
    if (!mkdir($uploadsDir, 0755, true)) {
        sendJson(['error' => 'Failed to create uploads directory'], 500);
    }
}

// Ensure uploads directory is writable
if (!is_writable($uploadsDir)) {
    sendJson(['error' => 'Uploads directory is not writable'], 500);
}

$method = $_SERVER['REQUEST_METHOD'];

// GET - List all media
if ($method === 'GET' && !isset($_GET['id'])) {
    $stmt = $db->query("SELECT * FROM media ORDER BY created_at DESC");
    $media = $stmt->fetchAll();
    sendJson(['media' => $media]);
}

// POST - Upload media
if ($method === 'POST') {
    if (!isset($_FILES['file'])) {
        sendJson(['error' => 'No file uploaded'], 400);
    }
    
    $file = $_FILES['file'];
    
    // Validate file
    $allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!in_array($file['type'], $allowedTypes)) {
        sendJson(['error' => 'Invalid file type. Allowed: JPEG, PNG, GIF, WebP'], 400);
    }
    
    // Max file size: 5MB
    if ($file['size'] > 5 * 1024 * 1024) {
        sendJson(['error' => 'File too large. Maximum size: 5MB'], 400);
    }
    
    // Generate unique filename
    $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
    $filename = uniqid() . '_' . time() . '.' . $extension;
    $filepath = $uploadsDir . $filename;
    
    // Move uploaded file
    if (!move_uploaded_file($file['tmp_name'], $filepath)) {
        sendJson(['error' => 'Failed to upload file'], 500);
    }
    
    // Save to database - use absolute URL for consistency
    $baseUrl = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? "https" : "http") . "://" . $_SERVER['HTTP_HOST'];
    $relativeUrl = '/new/uploads/' . $filename;
    $absoluteUrl = $baseUrl . $relativeUrl;
    
    $stmt = $db->prepare("INSERT INTO media (filename, original_name, url, type, size) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$filename, $file['name'], $relativeUrl, $file['type'], $file['size']]);
    
    $mediaId = $db->lastInsertId();
    
    // Return both relative and absolute URL for flexibility
    sendJson([
        'success' => true,
        'url' => $relativeUrl,
        'absolute_url' => $absoluteUrl,
        'media' => [
            'id' => $mediaId,
            'filename' => $filename,
            'original_name' => $file['name'],
            'url' => $relativeUrl,
            'type' => $file['type'],
            'size' => $file['size'],
            'created_at' => date('Y-m-d H:i:s')
        ]
    ], 201);
}

// DELETE - Delete media
if ($method === 'DELETE' && isset($_GET['id'])) {
    $id = intval($_GET['id']);
    
    // Get media info
    $stmt = $db->prepare("SELECT * FROM media WHERE id = ?");
    $stmt->execute([$id]);
    $media = $stmt->fetch();
    
    if ($media) {
        // Delete file
        $filepath = $uploadsDir . $media['filename'];
        if (file_exists($filepath)) {
            unlink($filepath);
        }
        
        // Delete from database
        $stmt = $db->prepare("DELETE FROM media WHERE id = ?");
        $stmt->execute([$id]);
        
        sendJson(['success' => true]);
    }
    
    sendJson(['error' => 'Media not found'], 404);
}

sendJson(['error' => 'Invalid request'], 400);
