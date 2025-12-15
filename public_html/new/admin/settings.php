<?php
session_start();

// Check authentication
if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
    header('Location: login.php');
    exit;
}

$credentialsFile = __DIR__ . '/credentials.php';
$success = '';
$error = '';

// Handle password change
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $currentPassword = $_POST['current_password'] ?? '';
    $newPassword = $_POST['new_password'] ?? '';
    $confirmPassword = $_POST['confirm_password'] ?? '';
    
    $credentials = require $credentialsFile;
    
    // Validate current password
    if (!password_verify($currentPassword, $credentials['password_hash'])) {
        $error = 'Current password is incorrect';
    } elseif (strlen($newPassword) < 8) {
        $error = 'New password must be at least 8 characters long';
    } elseif ($newPassword !== $confirmPassword) {
        $error = 'New passwords do not match';
    } else {
        // Update password
        $newHash = password_hash($newPassword, PASSWORD_DEFAULT);
        $newCredentials = "<?php\n// Admin credentials\n// DO NOT COMMIT THIS FILE TO PUBLIC REPOSITORIES\n\n";
        $newCredentials .= "return [\n";
        $newCredentials .= "    'username' => 'admin',\n";
        $newCredentials .= "    // Password: (changed on " . date('Y-m-d H:i:s') . ")\n";
        $newCredentials .= "    'password_hash' => '$newHash'\n";
        $newCredentials .= "];\n";
        
        if (file_put_contents($credentialsFile, $newCredentials)) {
            $success = 'Password changed successfully!';
        } else {
            $error = 'Failed to update password. Please check file permissions.';
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Settings | Admin Dashboard</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="icon" href="../favicon.ico">
    <style>
        .admin-header {
            background: #1a5f3f;
            color: white;
            padding: 1rem 0;
            margin-bottom: 2rem;
        }
        .admin-header .container {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 1rem;
        }
        .admin-header h1 {
            font-size: 1.5rem;
            margin: 0;
        }
        .admin-nav {
            display: flex;
            gap: 1rem;
            margin-top: 1rem;
        }
        .admin-nav a {
            color: white;
            text-decoration: none;
            padding: 0.5rem 1rem;
            border-radius: 4px;
            transition: background 0.3s;
        }
        .admin-nav a:hover {
            background: rgba(255,255,255,0.1);
        }
        .admin-nav a.active {
            background: rgba(255,255,255,0.2);
        }
        .settings-card {
            background: white;
            padding: 2rem;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            max-width: 600px;
            margin: 0 auto;
        }
        .dark .settings-card {
            background: #1a1a1a;
            border: 1px solid #333;
        }
        .settings-card h2 {
            margin-top: 0;
            margin-bottom: 1.5rem;
            color: #1a5f3f;
        }
        .dark .settings-card h2 {
            color: #d4af37;
        }
        .password-requirements {
            background: #f0f9ff;
            border-left: 4px solid #0284c7;
            padding: 1rem;
            margin-bottom: 1.5rem;
            border-radius: 4px;
        }
        .dark .password-requirements {
            background: #1a2938;
            border-left-color: #38bdf8;
        }
        .password-requirements ul {
            margin: 0.5rem 0 0 1.5rem;
            padding: 0;
        }
        .password-requirements li {
            margin: 0.25rem 0;
        }
    </style>
</head>
<body class="dark">
    <div class="admin-header">
        <div class="container">
            <h1><i class="fas fa-cog"></i> Settings</h1>
            <div>
                <span style="margin-right: 1rem;">Welcome, <?= htmlspecialchars($_SESSION['admin_username']) ?></span>
                <a href="?logout=1" class="btn btn-secondary">Logout</a>
            </div>
        </div>
        <div class="container">
            <nav class="admin-nav">
                <a href="index.php"><i class="fas fa-home"></i> Dashboard</a>
                <a href="settings.php" class="active"><i class="fas fa-cog"></i> Settings</a>
            </nav>
        </div>
    </div>

    <div class="container" style="padding-bottom: 3rem;">
        <?php if ($success): ?>
            <div class="alert alert-success" style="margin-bottom: 2rem;">
                <i class="fas fa-check-circle"></i> <?= htmlspecialchars($success) ?>
            </div>
        <?php endif; ?>
        
        <?php if ($error): ?>
            <div class="alert alert-error" style="margin-bottom: 2rem;">
                <i class="fas fa-exclamation-circle"></i> <?= htmlspecialchars($error) ?>
            </div>
        <?php endif; ?>

        <div class="settings-card">
            <h2><i class="fas fa-key"></i> Change Password</h2>
            
            <div class="password-requirements">
                <strong><i class="fas fa-info-circle"></i> Password Requirements:</strong>
                <ul>
                    <li>Minimum 8 characters</li>
                    <li>Use a strong, unique password</li>
                    <li>Consider using a password manager</li>
                </ul>
            </div>

            <form method="POST" action="settings.php">
                <div class="form-group">
                    <label for="current_password">
                        <i class="fas fa-lock"></i> Current Password
                    </label>
                    <input 
                        type="password" 
                        id="current_password" 
                        name="current_password" 
                        required 
                        autofocus
                    >
                </div>

                <div class="form-group">
                    <label for="new_password">
                        <i class="fas fa-key"></i> New Password
                    </label>
                    <input 
                        type="password" 
                        id="new_password" 
                        name="new_password" 
                        required 
                        minlength="8"
                    >
                </div>

                <div class="form-group">
                    <label for="confirm_password">
                        <i class="fas fa-check-double"></i> Confirm New Password
                    </label>
                    <input 
                        type="password" 
                        id="confirm_password" 
                        name="confirm_password" 
                        required 
                        minlength="8"
                    >
                </div>

                <button type="submit" class="btn btn-primary btn-block btn-lg">
                    <i class="fas fa-save"></i> Change Password
                </button>
            </form>
        </div>

        <div class="settings-card" style="margin-top: 2rem;">
            <h2><i class="fas fa-shield-alt"></i> Security Tips</h2>
            <ul style="line-height: 1.8;">
                <li><i class="fas fa-check" style="color: #1a5f3f;"></i> Never share your admin password with anyone</li>
                <li><i class="fas fa-check" style="color: #1a5f3f;"></i> Use a unique password for this admin panel</li>
                <li><i class="fas fa-check" style="color: #1a5f3f;"></i> Change your password regularly</li>
                <li><i class="fas fa-check" style="color: #1a5f3f;"></i> Always logout when finished</li>
                <li><i class="fas fa-check" style="color: #1a5f3f;"></i> Do not access admin panel on public WiFi</li>
            </ul>
        </div>
    </div>
</body>
</html>
