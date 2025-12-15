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
    sendJson(['error' => 'Database connection failed'], 500);
}

$method = $_SERVER['REQUEST_METHOD'];

// GET - Export bookings as CSV
if ($method === 'GET' && isset($_GET['action']) && $_GET['action'] === 'export') {
    $stmt = $db->query("SELECT * FROM bookings ORDER BY created_at DESC");
    $bookings = $stmt->fetchAll();
    
    header('Content-Type: text/csv');
    header('Content-Disposition: attachment; filename="bookings-' . date('Y-m-d') . '.csv"');
    
    $output = fopen('php://output', 'w');
    
    // CSV headers
    fputcsv($output, ['ID', 'Name', 'Email', 'Phone', 'Package', 'Guests', 'Travel Date', 'Status', 'Message', 'Created At']);
    
    foreach ($bookings as $booking) {
        fputcsv($output, [
            $booking['id'],
            $booking['name'],
            $booking['email'],
            $booking['phone'] ?? '',
            $booking['package_title'] ?? '',
            $booking['guests'] ?? 1,
            $booking['travel_date'] ?? '',
            $booking['status'],
            $booking['message'] ?? '',
            $booking['created_at']
        ]);
    }
    
    fclose($output);
    exit();
}

// GET - List all bookings
if ($method === 'GET' && !isset($_GET['id'])) {
    $stmt = $db->query("SELECT * FROM bookings ORDER BY created_at DESC");
    $bookings = $stmt->fetchAll();
    sendJson(['bookings' => $bookings]);
}

// GET - Get single booking
if ($method === 'GET' && isset($_GET['id'])) {
    $id = intval($_GET['id']);
    
    $stmt = $db->prepare("SELECT * FROM bookings WHERE id = ?");
    $stmt->execute([$id]);
    $booking = $stmt->fetch();
    
    if ($booking) {
        sendJson(['booking' => $booking]);
    }
    
    sendJson(['error' => 'Booking not found'], 404);
}

// POST - Update booking status
if ($method === 'POST' && isset($_GET['action']) && $_GET['action'] === 'status' && isset($_GET['id'])) {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = intval($_GET['id']);
    
    if (!isset($input['status'])) {
        sendJson(['error' => 'Status required'], 400);
    }
    
    $validStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
    if (!in_array($input['status'], $validStatuses)) {
        sendJson(['error' => 'Invalid status'], 400);
    }
    
    $stmt = $db->prepare("UPDATE bookings SET status = ?, updated_at = NOW() WHERE id = ?");
    $stmt->execute([$input['status'], $id]);
    
    if ($stmt->rowCount() > 0) {
        $stmt = $db->prepare("SELECT * FROM bookings WHERE id = ?");
        $stmt->execute([$id]);
        $booking = $stmt->fetch();
        sendJson(['booking' => $booking]);
    }
    
    sendJson(['error' => 'Booking not found'], 404);
}

// DELETE - Delete booking
if ($method === 'DELETE' && isset($_GET['id'])) {
    $id = intval($_GET['id']);
    
    $stmt = $db->prepare("DELETE FROM bookings WHERE id = ?");
    $stmt->execute([$id]);
    
    if ($stmt->rowCount() > 0) {
        sendJson(['success' => true]);
    }
    
    sendJson(['error' => 'Booking not found'], 404);
}

sendJson(['error' => 'Invalid request'], 400);
