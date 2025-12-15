<?php
session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS');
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

$method = $_SERVER['REQUEST_METHOD'];

// GET - Get site settings
if ($method === 'GET' && !isset($_GET['action'])) {
    $stmt = $db->query("SELECT setting_key, setting_value FROM site_settings");
    $rows = $stmt->fetchAll();
    
    $settings = [];
    foreach ($rows as $row) {
        $settings[$row['setting_key']] = $row['setting_value'];
    }
    
    // Ensure defaults exist
    if (empty($settings)) {
        $settings = [
            'site_name' => 'Bush & Wine Adventures',
            'site_email' => 'info@bushwineadventures.co.ke',
            'site_phone' => '+254 123 456 789'
        ];
    }
    
    sendJson(['settings' => $settings]);
}

// PUT - Update site settings
if ($method === 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    foreach ($input as $key => $value) {
        $stmt = $db->prepare("INSERT INTO site_settings (setting_key, setting_value) 
                              VALUES (?, ?) 
                              ON DUPLICATE KEY UPDATE setting_value = ?");
        $stmt->execute([$key, $value, $value]);
    }
    
    sendJson(['settings' => $input]);
}

// POST - Change password
if ($method === 'POST' && isset($_GET['action']) && $_GET['action'] === 'change-password') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($input['current']) || !isset($input['new'])) {
        sendJson(['error' => 'Current and new password required'], 400);
    }
    
    // Get current admin user
    $stmt = $db->prepare("SELECT * FROM admin_users WHERE id = ?");
    $stmt->execute([$_SESSION['admin_id'] ?? 1]);
    $admin = $stmt->fetch();
    
    if (!$admin) {
        sendJson(['error' => 'Admin user not found'], 404);
    }
    
    // Verify current password
    if (!password_verify($input['current'], $admin['password_hash'])) {
        sendJson(['error' => 'Current password incorrect'], 401);
    }
    
    // Hash new password
    $newHash = password_hash($input['new'], PASSWORD_DEFAULT);
    
    // Update password
    $stmt = $db->prepare("UPDATE admin_users SET password_hash = ?, updated_at = NOW() WHERE id = ?");
    $stmt->execute([$newHash, $admin['id']]);
    
    sendJson(['success' => true]);
}

// GET - Get audit logs (placeholder)
if ($method === 'GET' && isset($_GET['action']) && $_GET['action'] === 'audit-logs') {
    sendJson(['logs' => []]);
}

sendJson(['error' => 'Invalid request'], 400);
