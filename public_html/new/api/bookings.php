<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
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

// POST - Create new booking
if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validate required fields
    if (!isset($input['name']) || !isset($input['email'])) {
        sendJson(['error' => 'Name and email required'], 400);
    }
    
    // Sanitize input
    $name = trim($input['name']);
    $email = filter_var(trim($input['email']), FILTER_SANITIZE_EMAIL);
    $phone = isset($input['phone']) ? trim($input['phone']) : null;
    $package_id = isset($input['package_id']) ? intval($input['package_id']) : null;
    $package_title = isset($input['package_title']) ? trim($input['package_title']) : null;
    $guests = isset($input['guests']) ? intval($input['guests']) : 1;
    $travel_date = isset($input['travel_date']) ? $input['travel_date'] : null;
    $message = isset($input['message']) ? trim($input['message']) : null;
    
    // Validate email
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        sendJson(['error' => 'Invalid email address'], 400);
    }
    
    // Insert booking
    $sql = "INSERT INTO bookings (name, email, phone, package_id, package_title, guests, travel_date, message, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')";
    
    $stmt = $db->prepare($sql);
    $stmt->execute([$name, $email, $phone, $package_id, $package_title, $guests, $travel_date, $message]);
    
    $bookingId = $db->lastInsertId();
    
    // Fetch the created booking
    $stmt = $db->prepare("SELECT * FROM bookings WHERE id = ?");
    $stmt->execute([$bookingId]);
    $booking = $stmt->fetch();
    
    sendJson(['booking' => $booking], 201);
}

sendJson(['error' => 'Invalid request'], 400);
