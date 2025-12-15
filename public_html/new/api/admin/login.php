<?php
session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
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

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJson(['error' => 'Method not allowed'], 405);
}

$input = json_decode(file_get_contents('php://input'), true);

// Support both PIN and username/password login
$pin = isset($input['pin']) ? trim($input['pin']) : null;
$username = isset($input['username']) ? trim($input['username']) : null;
$password = isset($input['password']) ? trim($input['password']) : null;

try {
    $db = getDB();
} catch (Exception $e) {
    sendJson(['error' => 'Database connection failed'], 500);
}

function getAdminWithRole($db, $adminId) {
    $stmt = $db->prepare("
        SELECT au.*, ar.name as role_name, ar.permissions 
        FROM admin_users au 
        LEFT JOIN admin_roles ar ON au.role_id = ar.id 
        WHERE au.id = ? AND au.is_active = 1
    ");
    $stmt->execute([$adminId]);
    return $stmt->fetch();
}

function loginSuccess($db, $admin) {
    $_SESSION['admin_logged_in'] = true;
    $_SESSION['admin_id'] = $admin['id'];
    $_SESSION['admin_username'] = $admin['username'];
    $_SESSION['admin_role'] = $admin['role_name'] ?? 'viewer';
    $_SESSION['admin_permissions'] = json_decode($admin['permissions'] ?? '{}', true);
    
    // Update last login
    $stmt = $db->prepare("UPDATE admin_users SET last_login = NOW() WHERE id = ?");
    $stmt->execute([$admin['id']]);
    
    sendJson([
        'success' => true,
        'admin' => [
            'id' => $admin['id'],
            'username' => $admin['username'],
            'full_name' => $admin['full_name'],
            'role' => $admin['role_name'] ?? 'viewer',
            'permissions' => json_decode($admin['permissions'] ?? '{}', true)
        ]
    ]);
}

// PIN-based login
if ($pin) {
    // Check against stored PIN hash (for backwards compatibility, check password_hash first, then pin_hash)
    $stmt = $db->prepare("
        SELECT au.*, ar.name as role_name, ar.permissions 
        FROM admin_users au 
        LEFT JOIN admin_roles ar ON au.role_id = ar.id 
        WHERE au.is_active = 1
    ");
    $stmt->execute();
    $admins = $stmt->fetchAll();
    
    foreach ($admins as $admin) {
        // Check PIN against both pin_hash and password_hash for compatibility
        if (password_verify($pin, $admin['pin_hash'] ?? '') || password_verify($pin, $admin['password_hash'])) {
            loginSuccess($db, $admin);
        }
    }
    
    sendJson(['error' => 'Invalid PIN'], 401);
}

// Username/password login
if ($username && $password) {
    $stmt = $db->prepare("
        SELECT au.*, ar.name as role_name, ar.permissions 
        FROM admin_users au 
        LEFT JOIN admin_roles ar ON au.role_id = ar.id 
        WHERE au.username = ? AND au.is_active = 1
    ");
    $stmt->execute([$username]);
    $admin = $stmt->fetch();
    
    if ($admin && password_verify($password, $admin['password_hash'])) {
        loginSuccess($db, $admin);
    }
    
    sendJson(['error' => 'Invalid credentials'], 401);
}

sendJson(['error' => 'PIN or username/password required'], 400);
