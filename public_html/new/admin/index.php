<?php
session_start();

// Check authentication
if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
    header('Location: login.php');
    exit;
}

// Handle logout
if (isset($_GET['logout'])) {
    session_destroy();
    header('Location: login.php');
    exit;
}

// Load submissions
$submissionsFile = __DIR__ . '/../form-submissions.txt';
$submissions = [];
if (file_exists($submissionsFile)) {
    $lines = file($submissionsFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $data = json_decode($line, true);
        if ($data) {
            $submissions[] = $data;
        }
    }
}
$submissions = array_reverse($submissions); // Most recent first

// Export CSV
if (isset($_GET['export'])) {
    header('Content-Type: text/csv');
    header('Content-Disposition: attachment; filename="submissions-' . date('Y-m-d') . '.csv"');
    
    $output = fopen('php://output', 'w');
    fputcsv($output, ['Timestamp', 'Name', 'Email', 'Phone', 'Package', 'Message', 'IP']);
    
    foreach ($submissions as $sub) {
        fputcsv($output, [
            $sub['timestamp'],
            $sub['name'],
            $sub['email'],
            $sub['phone'],
            $sub['package'],
            $sub['message'],
            $sub['ip']
        ]);
    }
    
    fclose($output);
    exit;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Dashboard | Bush & Wine Adventures</title>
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
        .admin-stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1rem;
            margin-bottom: 2rem;
        }
        .stat-card {
            background: white;
            padding: 1.5rem;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .dark .stat-card {
            background: #1a1a1a;
            border: 1px solid #333;
        }
        .stat-card h3 {
            margin: 0 0 0.5rem 0;
            font-size: 0.875rem;
            opacity: 0.7;
        }
        .stat-card .stat-value {
            font-size: 2rem;
            font-weight: bold;
            color: #1a5f3f;
        }
        .submissions-table {
            background: white;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .dark .submissions-table {
            background: #1a1a1a;
            border: 1px solid #333;
        }
        .table-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 1.5rem;
            border-bottom: 1px solid #e5e5e5;
        }
        .dark .table-header {
            border-bottom-color: #333;
        }
        .table-header h2 {
            margin: 0;
            font-size: 1.25rem;
        }
        table {
            width: 100%;
            border-collapse: collapse;
        }
        th, td {
            padding: 1rem;
            text-align: left;
            border-bottom: 1px solid #e5e5e5;
        }
        .dark th, .dark td {
            border-bottom-color: #333;
        }
        th {
            background: #f5f5f5;
            font-weight: 600;
        }
        .dark th {
            background: #0a0a0a;
        }
        tr:hover {
            background: #f9f9f9;
        }
        .dark tr:hover {
            background: #222;
        }
        .submission-message {
            max-width: 300px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .no-submissions {
            padding: 3rem;
            text-align: center;
            opacity: 0.7;
        }
    </style>
</head>
<body class="dark">
    <div class="admin-header">
        <div class="container">
            <h1><i class="fas fa-tachometer-alt"></i> Admin Dashboard</h1>
            <div>
                <span style="margin-right: 1rem;">Welcome, <?= htmlspecialchars($_SESSION['admin_username']) ?></span>
                <a href="?logout=1" class="btn btn-secondary"><i class="fas fa-sign-out-alt"></i> Logout</a>
            </div>
        </div>
        <div class="container">
            <nav class="admin-nav">
                <a href="index.php" class="active"><i class="fas fa-home"></i> Dashboard</a>
                <a href="settings.php"><i class="fas fa-cog"></i> Settings</a>
            </nav>
        </div>
    </div>

    <div class="container" style="padding-bottom: 3rem;">
        <div class="admin-stats">
            <div class="stat-card">
                <h3><i class="fas fa-envelope"></i> Total Submissions</h3>
                <div class="stat-value"><?= count($submissions) ?></div>
            </div>
            <div class="stat-card">
                <h3><i class="fas fa-calendar-day"></i> Today's Submissions</h3>
                <div class="stat-value">
                    <?php
                    $today = date('Y-m-d');
                    $todayCount = 0;
                    foreach ($submissions as $sub) {
                        if (strpos($sub['timestamp'], $today) === 0) {
                            $todayCount++;
                        }
                    }
                    echo $todayCount;
                    ?>
                </div>
            </div>
            <div class="stat-card">
                <h3><i class="fas fa-calendar-week"></i> This Week</h3>
                <div class="stat-value">
                    <?php
                    $weekAgo = date('Y-m-d', strtotime('-7 days'));
                    $weekCount = 0;
                    foreach ($submissions as $sub) {
                        if ($sub['timestamp'] >= $weekAgo) {
                            $weekCount++;
                        }
                    }
                    echo $weekCount;
                    ?>
                </div>
            </div>
        </div>

        <div class="submissions-table">
            <div class="table-header">
                <h2><i class="fas fa-inbox"></i> Contact Form Submissions</h2>
                <?php if (!empty($submissions)): ?>
                    <a href="?export=csv" class="btn btn-primary"><i class="fas fa-download"></i> Export CSV</a>
                <?php endif; ?>
            </div>

            <?php if (empty($submissions)): ?>
                <div class="no-submissions">
                    <p>No submissions yet. When customers fill out the contact form, they will appear here.</p>
                </div>
            <?php else: ?>
                <div style="overflow-x: auto;">
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Package</th>
                                <th>Message</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ($submissions as $sub): ?>
                                <tr>
                                    <td style="white-space: nowrap;"><?= htmlspecialchars($sub['timestamp']) ?></td>
                                    <td><?= htmlspecialchars($sub['name']) ?></td>
                                    <td><a href="mailto:<?= htmlspecialchars($sub['email']) ?>"><?= htmlspecialchars($sub['email']) ?></a></td>
                                    <td><a href="tel:<?= htmlspecialchars($sub['phone']) ?>"><?= htmlspecialchars($sub['phone']) ?></a></td>
                                    <td><?= htmlspecialchars($sub['package'] ?: '-') ?></td>
                                    <td class="submission-message" title="<?= htmlspecialchars($sub['message']) ?>">
                                        <?= htmlspecialchars($sub['message']) ?>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            <?php endif; ?>
        </div>
    </div>
</body>
</html>
