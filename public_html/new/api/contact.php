<?php
/**
 * Contact Form API Endpoint
 * Saves to database AND sends email notification
 */

// Error logging (not display)
ini_set('display_errors', 0);
error_reporting(E_ALL);
ini_set('log_errors', 1);

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../config/database.php';

// Load mail config
$mailConfigPath = __DIR__ . '/../config/.mail-config.php';
$mailConfig = file_exists($mailConfigPath) ? require($mailConfigPath) : null;

function sendJson($data, $status = 200) {
    http_response_code($status);
    echo json_encode($data);
    exit();
}

function logMessage($message) {
    $logFile = __DIR__ . '/contact-mail.log';
    $timestamp = date('Y-m-d H:i:s');
    file_put_contents($logFile, "[$timestamp] $message\n", FILE_APPEND);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJson(['error' => 'Method not allowed'], 405);
}

try {
    $db = getDB();
} catch (Exception $e) {
    logMessage("Database connection failed: " . $e->getMessage());
    sendJson(['error' => 'Database connection failed'], 500);
}

$input = json_decode(file_get_contents('php://input'), true);

// Validate required fields
if (!isset($input['name']) || !isset($input['email']) || !isset($input['message'])) {
    sendJson(['error' => 'Name, email, and message are required'], 400);
}

// Sanitize input
$name = htmlspecialchars(trim($input['name']), ENT_QUOTES, 'UTF-8');
$email = filter_var(trim($input['email']), FILTER_SANITIZE_EMAIL);
$phone = isset($input['phone']) ? htmlspecialchars(trim($input['phone']), ENT_QUOTES, 'UTF-8') : null;
$subject = isset($input['subject']) ? htmlspecialchars(trim($input['subject']), ENT_QUOTES, 'UTF-8') : 'New Contact Form Submission';
$packageInterest = isset($input['package']) ? htmlspecialchars(trim($input['package']), ENT_QUOTES, 'UTF-8') : null;
$message = htmlspecialchars(trim($input['message']), ENT_QUOTES, 'UTF-8');

// Validate email
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    sendJson(['error' => 'Invalid email address'], 400);
}

// Validate lengths
if (strlen($name) > 100 || strlen($email) > 255 || strlen($message) > 5000) {
    sendJson(['error' => 'Input exceeds maximum length'], 400);
}

// Insert contact submission to database
try {
    $sql = "INSERT INTO contact_submissions (name, email, phone, subject, package_interest, message, status) 
            VALUES (?, ?, ?, ?, ?, ?, 'new')";
    
    $stmt = $db->prepare($sql);
    $stmt->execute([$name, $email, $phone, $subject, $packageInterest, $message]);
    $submissionId = $db->lastInsertId();
    
    logMessage("Contact saved to DB with ID: $submissionId from $email");
} catch (Exception $e) {
    logMessage("Database save failed: " . $e->getMessage());
    sendJson(['error' => 'Failed to save submission'], 500);
}

// Send email notification
$emailSent = false;
$emailError = '';

if ($mailConfig) {
    $smtp = $mailConfig['smtp'];
    $ports = $mailConfig['ports'];
    
    // Prepare email content
    $emailSubject = $packageInterest 
        ? "New Inquiry: $packageInterest - from $name" 
        : "New Contact Form: $name";
    
    $emailBody = "
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #2d5016; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9f9f9; }
        .field { margin-bottom: 15px; }
        .label { font-weight: bold; color: #2d5016; }
        .footer { text-align: center; padding: 15px; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class='container'>
        <div class='header'>
            <h2>New Contact Form Submission</h2>
        </div>
        <div class='content'>
            <div class='field'>
                <span class='label'>Name:</span> $name
            </div>
            <div class='field'>
                <span class='label'>Email:</span> <a href='mailto:$email'>$email</a>
            </div>
            <div class='field'>
                <span class='label'>Phone:</span> " . ($phone ?: 'Not provided') . "
            </div>
            <div class='field'>
                <span class='label'>Package Interest:</span> " . ($packageInterest ?: 'Not specified') . "
            </div>
            <div class='field'>
                <span class='label'>Message:</span><br>
                " . nl2br($message) . "
            </div>
        </div>
        <div class='footer'>
            <p>Submission ID: #$submissionId</p>
            <p>This message was sent from the Bush & Wine Adventures website contact form.</p>
        </div>
    </div>
</body>
</html>";

    // Try to send via SMTP with SSL (port 465)
    $emailSent = sendViaSMTP(
        $smtp['host'], 
        $ports['ssl'], 
        $smtp['username'], 
        $smtp['password'],
        $smtp['from_email'],
        $smtp['from_name'],
        $smtp['to_email'],
        $smtp['to_name'],
        $emailSubject,
        $emailBody,
        $email,
        $name,
        'ssl'
    );
    
    if (!$emailSent) {
        logMessage("SSL SMTP failed, trying STARTTLS...");
        // Try STARTTLS (port 587)
        $emailSent = sendViaSMTP(
            $smtp['host'], 
            $ports['tls'], 
            $smtp['username'], 
            $smtp['password'],
            $smtp['from_email'],
            $smtp['from_name'],
            $smtp['to_email'],
            $smtp['to_name'],
            $emailSubject,
            $emailBody,
            $email,
            $name,
            'tls'
        );
    }
    
    if (!$emailSent) {
        logMessage("SMTP failed, trying PHP mail()...");
        // Fallback to PHP mail()
        $emailSent = sendViaPHPMail(
            $smtp['to_email'],
            $emailSubject,
            $emailBody,
            $smtp['from_email'],
            $smtp['from_name'],
            $email,
            $name
        );
    }
}

if ($emailSent) {
    logMessage("Email sent successfully for submission #$submissionId");
} else {
    logMessage("Email sending failed for submission #$submissionId - but submission saved to DB");
}

// Always return success if saved to DB (email is secondary)
sendJson([
    'success' => true,
    'message' => 'Thank you for your message. We will get back to you soon!',
    'submission_id' => $submissionId,
    'email_sent' => $emailSent
], 201);

/**
 * Send email via SMTP
 */
function sendViaSMTP($host, $port, $username, $password, $fromEmail, $fromName, $toEmail, $toName, $subject, $htmlBody, $replyToEmail, $replyToName, $encryption = 'ssl') {
    try {
        $prefix = ($encryption === 'ssl') ? 'ssl://' : '';
        $socket = @fsockopen($prefix . $host, $port, $errno, $errstr, 30);
        
        if (!$socket) {
            logMessage("SMTP connection failed ($encryption): $errstr ($errno)");
            return false;
        }
        
        stream_set_timeout($socket, 30);
        
        // Read greeting
        $response = fgets($socket, 515);
        if (substr($response, 0, 3) != '220') {
            fclose($socket);
            return false;
        }
        
        // EHLO
        fputs($socket, "EHLO " . gethostname() . "\r\n");
        $response = '';
        while ($line = fgets($socket, 515)) {
            $response .= $line;
            if (substr($line, 3, 1) == ' ') break;
        }
        
        // STARTTLS for TLS connection
        if ($encryption === 'tls') {
            fputs($socket, "STARTTLS\r\n");
            $response = fgets($socket, 515);
            if (substr($response, 0, 3) != '220') {
                fclose($socket);
                return false;
            }
            stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT);
            
            // Send EHLO again after TLS
            fputs($socket, "EHLO " . gethostname() . "\r\n");
            while ($line = fgets($socket, 515)) {
                if (substr($line, 3, 1) == ' ') break;
            }
        }
        
        // AUTH LOGIN
        fputs($socket, "AUTH LOGIN\r\n");
        $response = fgets($socket, 515);
        if (substr($response, 0, 3) != '334') {
            fclose($socket);
            return false;
        }
        
        // Username
        fputs($socket, base64_encode($username) . "\r\n");
        $response = fgets($socket, 515);
        if (substr($response, 0, 3) != '334') {
            fclose($socket);
            return false;
        }
        
        // Password
        fputs($socket, base64_encode($password) . "\r\n");
        $response = fgets($socket, 515);
        if (substr($response, 0, 3) != '235') {
            logMessage("SMTP auth failed");
            fclose($socket);
            return false;
        }
        
        // MAIL FROM
        fputs($socket, "MAIL FROM:<$fromEmail>\r\n");
        $response = fgets($socket, 515);
        if (substr($response, 0, 3) != '250') {
            fclose($socket);
            return false;
        }
        
        // RCPT TO
        fputs($socket, "RCPT TO:<$toEmail>\r\n");
        $response = fgets($socket, 515);
        if (substr($response, 0, 3) != '250') {
            fclose($socket);
            return false;
        }
        
        // DATA
        fputs($socket, "DATA\r\n");
        $response = fgets($socket, 515);
        if (substr($response, 0, 3) != '354') {
            fclose($socket);
            return false;
        }
        
        // Email headers and body
        $boundary = md5(uniqid(time()));
        $headers = "MIME-Version: 1.0\r\n";
        $headers .= "From: $fromName <$fromEmail>\r\n";
        $headers .= "To: $toName <$toEmail>\r\n";
        $headers .= "Reply-To: $replyToName <$replyToEmail>\r\n";
        $headers .= "Subject: $subject\r\n";
        $headers .= "Content-Type: text/html; charset=UTF-8\r\n";
        $headers .= "Date: " . date('r') . "\r\n";
        
        fputs($socket, $headers . "\r\n" . $htmlBody . "\r\n.\r\n");
        $response = fgets($socket, 515);
        
        // QUIT
        fputs($socket, "QUIT\r\n");
        fclose($socket);
        
        return (substr($response, 0, 3) == '250');
        
    } catch (Exception $e) {
        logMessage("SMTP exception: " . $e->getMessage());
        return false;
    }
}

/**
 * Send email via PHP mail() as fallback
 */
function sendViaPHPMail($toEmail, $subject, $htmlBody, $fromEmail, $fromName, $replyToEmail, $replyToName) {
    $headers = "MIME-Version: 1.0\r\n";
    $headers .= "Content-type: text/html; charset=UTF-8\r\n";
    $headers .= "From: $fromName <$fromEmail>\r\n";
    $headers .= "Reply-To: $replyToName <$replyToEmail>\r\n";
    $headers .= "X-Mailer: PHP/" . phpversion();
    
    return @mail($toEmail, $subject, $htmlBody, $headers);
}
