<?php
session_start();

// Load credentials
$credentialsFile = __DIR__ . '/credentials.php';
if (!file_exists($credentialsFile)) {
    die('Credentials file not found. Please contact system administrator.');
}
$credentials = require $credentialsFile;

// Check if already logged in
if (isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true) {
    header('Location: index.php');
    exit;
}

// Handle login
$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';
    
    if ($username === $credentials['username'] && password_verify($password, $credentials['password_hash'])) {
        $_SESSION['admin_logged_in'] = true;
        $_SESSION['admin_username'] = $username;
        header('Location: index.php');
        exit;
    } else {
        $error = 'Invalid username or password';
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Login | Bush & Wine Adventures</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="icon" href="../favicon.ico">
    <style>
        .login-container {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #1a5f3f 0%, #2d8659 100%);
            padding: 1rem;
        }
        .login-box {
            background: white;
            padding: 2rem;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
            width: 100%;
            max-width: 400px;
        }
        .dark .login-box {
            background: #1a1a1a;
            border: 1px solid #333;
        }
        .login-logo {
            text-align: center;
            margin-bottom: 2rem;
        }
        .login-logo img {
            max-width: 120px;
        }
        .login-title {
            text-align: center;
            font-size: 1.5rem;
            font-weight: bold;
            margin-bottom: 1.5rem;
        }
    </style>
</head>
<body class="dark">
    <div class="login-container">
        <div class="login-box">
            <div class="login-logo">
                <img src="../images/bush-logo.png" alt="Bush & Wine Adventures">
            </div>
            <h1 class="login-title">Admin Login</h1>
            
            <?php if ($error): ?>
                <div class="alert alert-error" style="margin-bottom: 1rem;">
                    <?= htmlspecialchars($error) ?>
                </div>
            <?php endif; ?>
            
            <form method="POST" action="login.php">
                <div class="form-group">
                    <label for="username">Username</label>
                    <input type="text" id="username" name="username" required autofocus>
                </div>
                <div class="form-group">
                    <label for="password">Password</label>
                    <input type="password" id="password" name="password" required>
                </div>
                <button type="submit" class="btn btn-primary btn-block btn-lg">Login</button>
            </form>
            
            <p style="text-align: center; margin-top: 1.5rem; font-size: 0.875rem; opacity: 0.7;">
                Default: admin / BushWine2025!!
            </p>
        </div>
    </div>
</body>
</html>
