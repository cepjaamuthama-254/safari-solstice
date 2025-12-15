<?php
session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, PUT, DELETE, OPTIONS');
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

// Check permission for contacts
$permissions = $_SESSION['admin_permissions'] ?? [];
if (!($permissions['contacts'] ?? false) && ($_SESSION['admin_role'] ?? '') !== 'super_admin') {
    sendJson(['error' => 'Permission denied'], 403);
}

try {
    $db = getDB();
} catch (Exception $e) {
    sendJson(['error' => 'Database connection failed'], 500);
}

$method = $_SERVER['REQUEST_METHOD'];

// GET - List all contact submissions
if ($method === 'GET') {
    $id = isset($_GET['id']) ? intval($_GET['id']) : null;
    $status = isset($_GET['status']) ? $_GET['status'] : null;
    
    if ($id) {
        $stmt = $db->prepare("SELECT * FROM contact_submissions WHERE id = ?");
        $stmt->execute([$id]);
        $contact = $stmt->fetch();
        
        if (!$contact) {
            sendJson(['error' => 'Contact not found'], 404);
        }
        
        sendJson($contact);
    }
    
    if ($status) {
        $stmt = $db->prepare("SELECT * FROM contact_submissions WHERE status = ? ORDER BY created_at DESC");
        $stmt->execute([$status]);
    } else {
        $stmt = $db->query("SELECT * FROM contact_submissions ORDER BY created_at DESC");
    }
    
    sendJson($stmt->fetchAll());
}

// PUT - Update contact submission status
if ($method === 'PUT') {
    $id = isset($_GET['id']) ? intval($_GET['id']) : null;
    if (!$id) {
        sendJson(['error' => 'ID required'], 400);
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    $updates = [];
    $params = [];
    
    if (isset($input['status'])) {
        $validStatuses = ['new', 'read', 'replied', 'archived'];
        if (!in_array($input['status'], $validStatuses)) {
            sendJson(['error' => 'Invalid status'], 400);
        }
        $updates[] = 'status = ?';
        $params[] = $input['status'];
        
        if ($input['status'] === 'replied') {
            $updates[] = 'replied_by = ?';
            $updates[] = 'replied_at = NOW()';
            $params[] = $_SESSION['admin_id'];
        }
    }
    
    if (empty($updates)) {
        sendJson(['error' => 'No fields to update'], 400);
    }
    
    $params[] = $id;
    $sql = "UPDATE contact_submissions SET " . implode(', ', $updates) . " WHERE id = ?";
    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    
    sendJson(['success' => true, 'message' => 'Contact updated']);
}

// DELETE - Delete contact submission
if ($method === 'DELETE') {
    $id = isset($_GET['id']) ? intval($_GET['id']) : null;
    if (!$id) {
        sendJson(['error' => 'ID required'], 400);
    }
    
    $stmt = $db->prepare("DELETE FROM contact_submissions WHERE id = ?");
    $stmt->execute([$id]);
    
    if ($stmt->rowCount() > 0) {
        sendJson(['success' => true, 'message' => 'Contact deleted']);
    }
    
    sendJson(['error' => 'Contact not found'], 404);
}

sendJson(['error' => 'Invalid request'], 400);
