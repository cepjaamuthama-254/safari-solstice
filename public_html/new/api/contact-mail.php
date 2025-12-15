<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit();
}

// Get JSON input
$json = file_get_contents('php://input');
$data = json_decode($json, true);

// Validate input
if (!$data || !isset($data['name']) || !isset($data['email']) || !isset($data['message'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing required fields']);
    exit();
}

// Sanitize input
$name = htmlspecialchars(strip_tags($data['name']));
$email = filter_var($data['email'], FILTER_SANITIZE_EMAIL);
$phone = isset($data['phone']) ? htmlspecialchars(strip_tags($data['phone'])) : '';
$package = isset($data['package']) ? htmlspecialchars(strip_tags($data['package'])) : '';
$message = htmlspecialchars(strip_tags($data['message']));

// Validate email
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid email address']);
    exit();
}

// Prepare email
$to = 'safaris@bushwineadventures.co.ke';
$from = 'noreply@bushwineadventures.co.ke';
$replyTo = $email;
$subject = 'New Contact Form Submission from ' . $name;

$emailBody = "New contact form submission:\n\n";
$emailBody .= "Name: $name\n";
$emailBody .= "Email: $email\n";
$emailBody .= "Phone: $phone\n";
$emailBody .= "Interested Package: $package\n\n";
$emailBody .= "Message:\n$message\n";

// Email headers
$headers = [
    'From' => $from,
    'Reply-To' => $replyTo,
    'X-Mailer' => 'PHP/' . phpversion(),
    'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=UTF-8'
];

// Log file path
$logFile = __DIR__ . '/../storage/contact-mail.log';

// Function to log messages
function logMessage($message, $logFile) {
    $timestamp = date('Y-m-d H:i:s');
    file_put_contents($logFile, "[$timestamp] $message\n", FILE_APPEND);
}

// Try SMTP with SSL (Primary)
$smtpSent = false;
try {
    $smtp = [
        'host' => 'ssl://mail.bushwineadventures.co.ke',
        'port' => 465,
        'username' => 'safaris@bushwineadventures.co.ke',
        'password' => '#JAfc&TRRaHjIEP#'
    ];

    $socket = @fsockopen($smtp['host'], $smtp['port'], $errno, $errstr, 10);
    if ($socket) {
        // SMTP conversation
        $response = fgets($socket, 515);
        fputs($socket, "EHLO bushwineadventures.co.ke\r\n");
        $response = fgets($socket, 515);
        
        fputs($socket, "AUTH LOGIN\r\n");
        $response = fgets($socket, 515);
        fputs($socket, base64_encode($smtp['username']) . "\r\n");
        $response = fgets($socket, 515);
        fputs($socket, base64_encode($smtp['password']) . "\r\n");
        $response = fgets($socket, 515);
        
        if (strpos($response, '235') !== false) {
            fputs($socket, "MAIL FROM: <$from>\r\n");
            $response = fgets($socket, 515);
            fputs($socket, "RCPT TO: <$to>\r\n");
            $response = fgets($socket, 515);
            fputs($socket, "DATA\r\n");
            $response = fgets($socket, 515);
            
            $emailMessage = "From: $from\r\n";
            $emailMessage .= "To: $to\r\n";
            $emailMessage .= "Reply-To: $replyTo\r\n";
            $emailMessage .= "Subject: $subject\r\n";
            $emailMessage .= "Content-Type: text/plain; charset=UTF-8\r\n\r\n";
            $emailMessage .= $emailBody;
            $emailMessage .= "\r\n.\r\n";
            
            fputs($socket, $emailMessage);
            $response = fgets($socket, 515);
            fputs($socket, "QUIT\r\n");
            fclose($socket);
            
            $smtpSent = true;
            logMessage("Email sent successfully via SMTP SSL", $logFile);
        }
    }
} catch (Exception $e) {
    logMessage("SMTP SSL failed: " . $e->getMessage(), $logFile);
}

// Try SMTP with STARTTLS (Fallback)
if (!$smtpSent) {
    try {
        $smtp = [
            'host' => 'mail.bushwineadventures.co.ke',
            'port' => 587,
            'username' => 'safaris@bushwineadventures.co.ke',
            'password' => '#JAfc&TRRaHjIEP#'
        ];

        $socket = @fsockopen($smtp['host'], $smtp['port'], $errno, $errstr, 10);
        if ($socket) {
            $response = fgets($socket, 515);
            fputs($socket, "EHLO bushwineadventures.co.ke\r\n");
            $response = fgets($socket, 515);
            fputs($socket, "STARTTLS\r\n");
            $response = fgets($socket, 515);
            
            if (strpos($response, '220') !== false) {
                stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT);
                
                fputs($socket, "EHLO bushwineadventures.co.ke\r\n");
                $response = fgets($socket, 515);
                fputs($socket, "AUTH LOGIN\r\n");
                $response = fgets($socket, 515);
                fputs($socket, base64_encode($smtp['username']) . "\r\n");
                $response = fgets($socket, 515);
                fputs($socket, base64_encode($smtp['password']) . "\r\n");
                $response = fgets($socket, 515);
                
                if (strpos($response, '235') !== false) {
                    fputs($socket, "MAIL FROM: <$from>\r\n");
                    $response = fgets($socket, 515);
                    fputs($socket, "RCPT TO: <$to>\r\n");
                    $response = fgets($socket, 515);
                    fputs($socket, "DATA\r\n");
                    $response = fgets($socket, 515);
                    
                    $emailMessage = "From: $from\r\n";
                    $emailMessage .= "To: $to\r\n";
                    $emailMessage .= "Reply-To: $replyTo\r\n";
                    $emailMessage .= "Subject: $subject\r\n";
                    $emailMessage .= "Content-Type: text/plain; charset=UTF-8\r\n\r\n";
                    $emailMessage .= $emailBody;
                    $emailMessage .= "\r\n.\r\n";
                    
                    fputs($socket, $emailMessage);
                    $response = fgets($socket, 515);
                    fputs($socket, "QUIT\r\n");
                    fclose($socket);
                    
                    $smtpSent = true;
                    logMessage("Email sent successfully via SMTP STARTTLS", $logFile);
                }
            }
        }
    } catch (Exception $e) {
        logMessage("SMTP STARTTLS failed: " . $e->getMessage(), $logFile);
    }
}

// Use PHP mail() as last resort
if (!$smtpSent) {
    $headersString = '';
    foreach ($headers as $key => $value) {
        $headersString .= "$key: $value\r\n";
    }
    
    if (mail($to, $subject, $emailBody, $headersString)) {
        logMessage("Email sent successfully via PHP mail()", $logFile);
        echo json_encode(['success' => true, 'message' => 'Email sent successfully']);
    } else {
        logMessage("All email methods failed", $logFile);
        http_response_code(500);
        echo json_encode(['error' => 'Failed to send email']);
    }
} else {
    echo json_encode(['success' => true, 'message' => 'Email sent successfully']);
}
?>
