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

// Check permission for users - only super_admin can manage users
$permissions = $_SESSION['admin_permissions'] ?? [];
if (($_SESSION['admin_role'] ?? '') !== 'super_admin') {
    sendJson(['error' => 'Permission denied - Super Admin only'], 403);
}

try {
    $db = getDB();
} catch (Exception $e) {
    sendJson(['error' => 'Database connection failed'], 500);
}

$method = $_SERVER['REQUEST_METHOD'];

// GET - List users and roles
if ($method === 'GET') {
    $type = isset($_GET['type']) ? $_GET['type'] : 'users';
    
    if ($type === 'roles') {
        $stmt = $db->query("SELECT * FROM admin_roles ORDER BY id");
        sendJson($stmt->fetchAll());
    }
    
    // Get users with roles
    $stmt = $db->query("
        SELECT au.id, au.username, au.email, au.full_name, au.is_active, au.last_login, au.created_at,
               ar.id as role_id, ar.name as role_name, ar.permissions
        FROM admin_users au
        LEFT JOIN admin_roles ar ON au.role_id = ar.id
        ORDER BY au.created_at DESC
    ");
    
    $users = $stmt->fetchAll();
    foreach ($users as &$user) {
        $user['permissions'] = json_decode($user['permissions'] ?? '{}', true);
        unset($user['password_hash'], $user['pin_hash']);
    }
    
    sendJson($users);
}

// POST - Create new user
if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($input['username']) || !isset($input['password'])) {
        sendJson(['error' => 'Username and password required'], 400);
    }
    
    // Check if username exists
    $stmt = $db->prepare("SELECT id FROM admin_users WHERE username = ?");
    $stmt->execute([$input['username']]);
    if ($stmt->fetch()) {
        sendJson(['error' => 'Username already exists'], 400);
    }
    
    $passwordHash = password_hash($input['password'], PASSWORD_DEFAULT);
    $pinHash = isset($input['pin']) ? password_hash($input['pin'], PASSWORD_DEFAULT) : null;
    
    $stmt = $db->prepare("
        INSERT INTO admin_users (username, password_hash, pin_hash, email, full_name, role_id, is_active)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ");
    $stmt->execute([
        $input['username'],
        $passwordHash,
        $pinHash,
        $input['email'] ?? null,
        $input['full_name'] ?? null,
        $input['role_id'] ?? 4, // Default to 'viewer' role
        $input['is_active'] ?? true
    ]);
    
    sendJson([
        'success' => true,
        'id' => $db->lastInsertId(),
        'message' => 'User created successfully'
    ]);
}

// PUT - Update user
if ($method === 'PUT') {
    $id = isset($_GET['id']) ? intval($_GET['id']) : null;
    if (!$id) {
        sendJson(['error' => 'ID required'], 400);
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    $updates = [];
    $params = [];
    
    if (isset($input['email'])) {
        $updates[] = 'email = ?';
        $params[] = $input['email'];
    }
    if (isset($input['full_name'])) {
        $updates[] = 'full_name = ?';
        $params[] = $input['full_name'];
    }
    if (isset($input['role_id'])) {
        $updates[] = 'role_id = ?';
        $params[] = $input['role_id'];
    }
    if (isset($input['is_active'])) {
        $updates[] = 'is_active = ?';
        $params[] = $input['is_active'] ? 1 : 0;
    }
    if (isset($input['password']) && !empty($input['password'])) {
        $updates[] = 'password_hash = ?';
        $params[] = password_hash($input['password'], PASSWORD_DEFAULT);
    }
    if (isset($input['pin']) && !empty($input['pin'])) {
        $updates[] = 'pin_hash = ?';
        $params[] = password_hash($input['pin'], PASSWORD_DEFAULT);
    }
    
    if (empty($updates)) {
        sendJson(['error' => 'No fields to update'], 400);
    }
    
    $params[] = $id;
    $sql = "UPDATE admin_users SET " . implode(', ', $updates) . " WHERE id = ?";
    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    
    sendJson(['success' => true, 'message' => 'User updated']);
}

// DELETE - Delete user
if ($method === 'DELETE') {
    $id = isset($_GET['id']) ? intval($_GET['id']) : null;
    if (!$id) {
        sendJson(['error' => 'ID required'], 400);
    }
    
    // Prevent deleting the main admin (id = 1)
    if ($id === 1) {
        sendJson(['error' => 'Cannot delete the primary admin user'], 400);
    }
    
    $stmt = $db->prepare("DELETE FROM admin_users WHERE id = ?");
    $stmt->execute([$id]);
    
    if ($stmt->rowCount() > 0) {
        sendJson(['success' => true, 'message' => 'User deleted']);
    }
    
    sendJson(['error' => 'User not found'], 404);
}

sendJson(['error' => 'Invalid request'], 400);
