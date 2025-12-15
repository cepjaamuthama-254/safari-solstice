<?php
/**
 * Contact Form Email Handler for Bush & Wine Adventures
 * cPanel Deployment Version
 */

error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/contact-mail.log');

// CORS headers
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Only allow POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

// Load mail configuration
$config_file = __DIR__ . '/.mail-config.php';
if (!file_exists($config_file)) {
    log_message('CRITICAL: Mail configuration file not found');
    http_response_code(500);
    echo json_encode(['error' => 'Server configuration error']);
    exit;
}
$mail_config = require $config_file;

// Try to load PHPMailer (if available via Composer)
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

$phpmailer_paths = [
    __DIR__ . '/../../vendor/autoload.php',
    __DIR__ . '/../../../vendor/autoload.php',
    $_SERVER['DOCUMENT_ROOT'] . '/vendor/autoload.php',
];

$phpmailer_loaded = false;
foreach ($phpmailer_paths as $path) {
    if (file_exists($path)) {
        require $path;
        $phpmailer_loaded = true;
        break;
    }
}

/**
 * Sanitize input data
 */
function sanitize_input($data) {
    $data = trim($data);
    $data = stripslashes($data);
    $data = htmlspecialchars($data, ENT_QUOTES, 'UTF-8');
    return $data;
}

/**
 * Validate email
 */
function validate_email($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL);
}

/**
 * Log message
 */
function log_message($message) {
    $timestamp = date('Y-m-d H:i:s');
    error_log("[$timestamp] $message\n", 3, __DIR__ . '/contact-mail.log');
}

// Get JSON input
$json_input = file_get_contents('php://input');
$data = json_decode($json_input, true);

// Validate input
if (!$data || !isset($data['name']) || !isset($data['email']) || !isset($data['message'])) {
    log_message('Invalid input: Missing required fields');
    http_response_code(400);
    echo json_encode(['error' => 'Missing required fields']);
    exit;
}

// Sanitize inputs
$name = sanitize_input($data['name']);
$email = sanitize_input($data['email']);
$phone = isset($data['phone']) ? sanitize_input($data['phone']) : '';
$package = isset($data['package']) ? sanitize_input($data['package']) : '';
$message = sanitize_input($data['message']);

// Validate email
if (!validate_email($email)) {
    log_message("Invalid email format: $email");
    http_response_code(400);
    echo json_encode(['error' => 'Invalid email address']);
    exit;
}

// Validate lengths
if (strlen($name) > 100 || strlen($email) > 255 || strlen($message) > 5000) {
    log_message('Input too long');
    http_response_code(400);
    echo json_encode(['error' => 'Input exceeds maximum length']);
    exit;
}

log_message("Processing contact form from: $email");

/**
 * Send with PHPMailer SMTP
 */
function send_with_smtp($config, $mail_config, $name, $email, $phone, $package, $message) {
    $mail = new PHPMailer(true);
    
    try {
        $mail->isSMTP();
        $mail->Host = $config['host'];
        $mail->SMTPAuth = true;
        $mail->Username = $mail_config['smtp']['username'];
        $mail->Password = $mail_config['smtp']['password'];
        $mail->SMTPSecure = $config['secure'];
        $mail->Port = $config['port'];
        $mail->CharSet = 'UTF-8';
        $mail->Timeout = 10;
        $mail->SMTPDebug = 0;
        
        $mail->setFrom($mail_config['smtp']['from_email'], $mail_config['smtp']['from_name']);
        $mail->addAddress($mail_config['smtp']['to_email'], $mail_config['smtp']['to_name']);
        $mail->addReplyTo($email, $name);
        
        $mail->isHTML(true);
        $mail->Subject = 'New Contact Form - Bush & Wine Adventures';
        
        $html = "
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #2c5f2d; color: white; padding: 20px; text-align: center; }
                .content { background: #f9f9f9; padding: 20px; border: 1px solid #ddd; }
                .field { margin-bottom: 15px; }
                .label { font-weight: bold; color: #2c5f2d; }
            </style>
        </head>
        <body>
            <div class='container'>
                <div class='header'><h2>New Contact Form Submission</h2></div>
                <div class='content'>
                    <div class='field'><span class='label'>Name:</span> $name</div>
                    <div class='field'><span class='label'>Email:</span> $email</div>";
        
        if ($phone) $html .= "<div class='field'><span class='label'>Phone:</span> $phone</div>";
        if ($package) $html .= "<div class='field'><span class='label'>Package:</span> $package</div>";
        
        $html .= "
                    <div class='field'><span class='label'>Message:</span><br>" . nl2br($message) . "</div>
                </div>
            </div>
        </body>
        </html>";
        
        $mail->Body = $html;
        $mail->AltBody = "Name: $name\nEmail: $email\nPhone: $phone\nPackage: $package\n\nMessage:\n$message";
        
        $mail->send();
        return true;
    } catch (Exception $e) {
        log_message("SMTP Error: {$mail->ErrorInfo}");
        return false;
    }
}

/**
 * Fallback: PHP mail()
 */
function send_with_php_mail($mail_config, $name, $email, $phone, $package, $message) {
    $to = $mail_config['smtp']['to_email'];
    $subject = 'New Contact Form - Bush & Wine Adventures';
    $headers = "From: {$mail_config['smtp']['from_email']}\r\n";
    $headers .= "Reply-To: $email\r\n";
    $headers .= "MIME-Version: 1.0\r\n";
    $headers .= "Content-Type: text/html; charset=UTF-8\r\n";
    
    $html = "<h2>Contact Form</h2><p><b>Name:</b> $name</p><p><b>Email:</b> $email</p>";
    if ($phone) $html .= "<p><b>Phone:</b> $phone</p>";
    if ($package) $html .= "<p><b>Package:</b> $package</p>";
    $html .= "<p><b>Message:</b><br>" . nl2br($message) . "</p>";
    
    return mail($to, $subject, $html, $headers);
}

$success = false;

// Try PHPMailer with SMTP
if ($phpmailer_loaded) {
    // Try SSL first
    $config_ssl = [
        'host' => $mail_config['smtp']['host'],
        'secure' => PHPMailer::ENCRYPTION_SMTPS,
        'port' => $mail_config['ports']['ssl']
    ];
    log_message('Attempting SSL...');
    $success = send_with_smtp($config_ssl, $mail_config, $name, $email, $phone, $package, $message);
    
    // Fallback to STARTTLS
    if (!$success) {
        $config_tls = [
            'host' => $mail_config['smtp']['host'],
            'secure' => PHPMailer::ENCRYPTION_STARTTLS,
            'port' => $mail_config['ports']['tls']
        ];
        log_message('Attempting STARTTLS...');
        $success = send_with_smtp($config_tls, $mail_config, $name, $email, $phone, $package, $message);
    }
}

// Last resort: PHP mail()
if (!$success) {
    log_message('Attempting PHP mail()...');
    $success = send_with_php_mail($mail_config, $name, $email, $phone, $package, $message);
}

// Response
if ($success) {
    log_message("Email sent for: $email");
    echo json_encode(['success' => true, 'message' => 'Message sent successfully!']);
} else {
    log_message("All methods failed for: $email");
    http_response_code(500);
    echo json_encode(['error' => 'Failed to send. Please contact safaris@bushwineadventures.co.ke']);
}
