<?php
session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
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

if (!isset($_SESSION['admin_logged_in']) || !$_SESSION['admin_logged_in']) {
    sendJson(['error' => 'Not authenticated'], 401);
}

// Get fresh data from database including role
try {
    $db = getDB();
    $stmt = $db->prepare("
        SELECT au.*, ar.name as role_name, ar.permissions 
        FROM admin_users au 
        LEFT JOIN admin_roles ar ON au.role_id = ar.id 
        WHERE au.id = ?
    ");
    $stmt->execute([$_SESSION['admin_id']]);
    $admin = $stmt->fetch();
    
    if ($admin) {
        sendJson([
            'admin' => [
                'id' => $admin['id'],
                'username' => $admin['username'],
                'full_name' => $admin['full_name'],
                'role' => $admin['role_name'] ?? 'viewer',
                'permissions' => json_decode($admin['permissions'] ?? '{}', true)
            ]
        ]);
    }
} catch (Exception $e) {
    // Fallback to session data
}

sendJson([
    'admin' => [
        'id' => $_SESSION['admin_id'] ?? 1,
        'username' => $_SESSION['admin_username'] ?? 'admin',
        'role' => $_SESSION['admin_role'] ?? 'super_admin',
        'permissions' => $_SESSION['admin_permissions'] ?? ['packages' => true, 'bookings' => true, 'gallery' => true, 'settings' => true, 'users' => true, 'contacts' => true]
    ]
]);
