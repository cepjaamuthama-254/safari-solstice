<?php
session_start();

// Configuration
$submissionsFile = __DIR__ . '/form-submissions.txt';
$adminEmail = 'info@bushwineadventures.co.ke';

// Handle form submission
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Get form data
    $name = htmlspecialchars(trim($_POST['name'] ?? ''));
    $email = filter_var(trim($_POST['email'] ?? ''), FILTER_SANITIZE_EMAIL);
    $phone = htmlspecialchars(trim($_POST['phone'] ?? ''));
    $package = htmlspecialchars(trim($_POST['package'] ?? ''));
    $message = htmlspecialchars(trim($_POST['message'] ?? ''));
    
    // Validate
    $errors = [];
    if (empty($name)) $errors[] = 'Name is required';
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'Valid email is required';
    if (empty($phone)) $errors[] = 'Phone is required';
    if (empty($message)) $errors[] = 'Message is required';
    
    if (empty($errors)) {
        // Prepare submission data
        $timestamp = date('Y-m-d H:i:s');
        $submissionData = [
            'timestamp' => $timestamp,
            'name' => $name,
            'email' => $email,
            'phone' => $phone,
            'package' => $package,
            'message' => $message,
            'ip' => $_SERVER['REMOTE_ADDR'] ?? 'Unknown'
        ];
        
        // Save to file
        $line = json_encode($submissionData) . "\n";
        file_put_contents($submissionsFile, $line, FILE_APPEND | LOCK_EX);
        
        // Send email notification
        $emailSubject = "New Contact Form Submission - Bush & Wine Adventures";
        $emailBody = "New contact form submission received:\n\n";
        $emailBody .= "Name: $name\n";
        $emailBody .= "Email: $email\n";
        $emailBody .= "Phone: $phone\n";
        $emailBody .= "Package: " . ($package ?: 'Not specified') . "\n";
        $emailBody .= "Message:\n$message\n\n";
        $emailBody .= "Submitted: $timestamp\n";
        $emailBody .= "IP: {$submissionData['ip']}\n";
        
        $headers = "From: noreply@bushwineadventures.co.ke\r\n";
        $headers .= "Reply-To: $email\r\n";
        
        @mail($adminEmail, $emailSubject, $emailBody, $headers);
        
        // Set success message
        $_SESSION['success'] = 'Thank you for contacting us! We will get back to you soon.';
        header('Location: contact.php');
        exit;
    } else {
        $_SESSION['errors'] = $errors;
    }
}

// Get success/error messages
$success = $_SESSION['success'] ?? '';
$errors = $_SESSION['errors'] ?? [];
unset($_SESSION['success'], $_SESSION['errors']);

// Get package from URL if present
$selectedPackage = htmlspecialchars($_GET['package'] ?? '');
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Contact Us | Bush & Wine Adventures</title>
    <meta name="description" content="Get in touch with Bush & Wine Adventures. Call, email, or WhatsApp us to book your safari, beach holiday, or custom tour in Kenya.">
    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="icon" href="favicon.ico">
</head>
<body class="dark">
    <!-- Header -->
    <header class="header">
        <div class="container">
            <div class="nav-wrapper">
                <a href="index.html" class="logo">
                    <img src="images/bush-logo.png" alt="Bush & Wine Adventures">
                </a>
                <nav class="nav-desktop">
                    <a href="index.html" class="nav-link">Home</a>
                    <a href="index.html#packages" class="nav-link">Packages</a>
                    <a href="services.html" class="nav-link">Services</a>
                    <a href="index.html#gallery" class="nav-link">Gallery</a>
                    <a href="index.html#about" class="nav-link">About</a>
                    <a href="contact.php" class="nav-link active">Contact</a>
                </nav>
                <div class="header-actions">
                    <button id="theme-toggle" class="theme-toggle" aria-label="Toggle theme">
                        <svg class="sun-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="5"></circle>
                            <line x1="12" y1="1" x2="12" y2="3"></line>
                            <line x1="12" y1="21" x2="12" y2="23"></line>
                            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                            <line x1="1" y1="12" x2="3" y2="12"></line>
                            <line x1="21" y1="12" x2="23" y2="12"></line>
                            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                        </svg>
                        <svg class="moon-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                        </svg>
                    </button>
                    <button id="mobile-menu-toggle" class="mobile-menu-toggle">
                        <span></span>
                        <span></span>
                        <span></span>
                    </button>
                </div>
            </div>
        </div>
    </header>

    <!-- Mobile Menu -->
    <nav id="mobile-menu" class="mobile-menu">
        <a href="index.html" class="nav-link">Home</a>
        <a href="index.html#packages" class="nav-link">Packages</a>
        <a href="services.html" class="nav-link">Services</a>
        <a href="index.html#gallery" class="nav-link">Gallery</a>
        <a href="index.html#about" class="nav-link">About</a>
        <a href="contact.php" class="nav-link">Contact</a>
    </nav>

    <!-- Hero -->
    <section class="hero hero-small" style="background-image: url('images/hero-beach.jpg');">
        <div class="hero-overlay"></div>
        <div class="hero-content">
            <h1 class="hero-title">Contact Us</h1>
            <p class="hero-subtitle">Let's Plan Your Next Adventure</p>
        </div>
    </section>

    <!-- Contact Section -->
    <section class="section">
        <div class="container">
            <?php if ($success): ?>
                <div class="alert alert-success"><?= $success ?></div>
            <?php endif; ?>
            
            <?php if (!empty($errors)): ?>
                <div class="alert alert-error">
                    <ul>
                        <?php foreach ($errors as $error): ?>
                            <li><?= htmlspecialchars($error) ?></li>
                        <?php endforeach; ?>
                    </ul>
                </div>
            <?php endif; ?>

            <div class="contact-grid">
                <!-- Contact Form -->
                <div class="contact-form-section">
                    <div class="card">
                        <h2>Send Us a Message</h2>
                        <form method="POST" action="contact.php" class="contact-form">
                            <div class="form-group">
                                <label for="name">Full Name *</label>
                                <input type="text" id="name" name="name" required placeholder="John Doe" value="<?= htmlspecialchars($_POST['name'] ?? '') ?>">
                            </div>
                            <div class="form-group">
                                <label for="email">Email *</label>
                                <input type="email" id="email" name="email" required placeholder="john@example.com" value="<?= htmlspecialchars($_POST['email'] ?? '') ?>">
                            </div>
                            <div class="form-group">
                                <label for="phone">Phone Number *</label>
                                <input type="tel" id="phone" name="phone" required placeholder="+254 xxx xxx xxx" value="<?= htmlspecialchars($_POST['phone'] ?? '') ?>">
                            </div>
                            <div class="form-group">
                                <label for="package">Interested Package (Optional)</label>
                                <input type="text" id="package" name="package" placeholder="e.g., Masai Mara Safari" value="<?= $selectedPackage ?: htmlspecialchars($_POST['package'] ?? '') ?>">
                            </div>
                            <div class="form-group">
                                <label for="message">Message *</label>
                                <textarea id="message" name="message" required rows="5" placeholder="Tell us about your travel plans..."><?= htmlspecialchars($_POST['message'] ?? '') ?></textarea>
                            </div>
                            <button type="submit" class="btn btn-primary btn-block btn-lg">Send Message</button>
                        </form>
                    </div>
                </div>

                <!-- Contact Info -->
                <div class="contact-info-section">
                    <div class="card contact-info-card">
                        <h3>Office Address</h3>
                        <p>Liaison House, State House Ave<br>CSRD, Nairobi<br>Kenya</p>
                    </div>
                    
                    <div class="card contact-info-card">
                        <h3>Phone Numbers</h3>
                        <p>
                            <a href="tel:+254732210344">+254 732 210 344</a><br>
                            <a href="tel:+254720827020">+254 720 827 020</a>
                        </p>
                    </div>
                    
                    <div class="card contact-info-card">
                        <h3>Email</h3>
                        <p><a href="mailto:info@bushwineadventures.co.ke">info@bushwineadventures.co.ke</a></p>
                    </div>
                    
                    <div class="card contact-info-card whatsapp-card">
                        <h3>WhatsApp Us</h3>
                        <p>Get instant responses to your queries</p>
                        <a href="https://wa.me/254732210344?text=Hello%20Bush%20%26%20Wine%20Adventures" class="btn btn-whatsapp btn-block" target="_blank">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                            </svg>
                            +254 732 210 344
                        </a>
                        <a href="https://wa.me/254720827020?text=Hello%20Bush%20%26%20Wine%20Adventures" class="btn btn-whatsapp btn-block" target="_blank" style="margin-top: 0.5rem;">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                            </svg>
                            +254 720 827 020
                        </a>
                    </div>

                    <div class="card" style="padding: 0; overflow: hidden;">
                        <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.815546978362!2d36.8145!3d-1.2864!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMcKwMTcnMTEuMCJTIDM2wrA0OCc1Mi4yIkU!5e0!3m2!1sen!2ske!4v1234567890" width="100%" height="300" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Bush & Wine Adventures Office Location"></iframe>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Footer -->
    <footer class="footer">
        <div class="container">
            <div class="footer-content">
                <div class="footer-section">
                    <h3>Bush & Wine Adventures</h3>
                    <p>Your gateway to unforgettable African experiences</p>
                </div>
                <div class="footer-section">
                    <h4>Quick Links</h4>
                    <ul>
                        <li><a href="index.html">Home</a></li>
                        <li><a href="index.html#packages">Packages</a></li>
                        <li><a href="services.html">Services</a></li>
                        <li><a href="index.html#gallery">Gallery</a></li>
                        <li><a href="contact.php">Contact</a></li>
                    </ul>
                </div>
                <div class="footer-section">
                    <h4>Contact Info</h4>
                    <ul>
                        <li>Liaison House, State House Ave</li>
                        <li>Nairobi, Kenya</li>
                        <li><a href="tel:+254732210344">+254 732 210 344</a></li>
                        <li><a href="mailto:info@bushwineadventures.co.ke">info@bushwineadventures.co.ke</a></li>
                    </ul>
                </div>
                <div class="footer-section">
                    <h4>Follow Us</h4>
                    <div class="social-links">
                        <a href="https://www.instagram.com/bushandwineadventures" target="_blank" aria-label="Instagram">
                            <i class="fab fa-instagram"></i>
                        </a>
                        <a href="https://www.facebook.com/BushWineAdventures" target="_blank" aria-label="Facebook">
                            <i class="fab fa-facebook"></i>
                        </a>
                        <a href="https://www.youtube.com/@bushwineadventures2773" target="_blank" aria-label="YouTube">
                            <i class="fab fa-youtube"></i>
                        </a>
                        <a href="https://x.com/BushnWine" target="_blank" aria-label="X (Twitter)">
                            <i class="fab fa-x-twitter"></i>
                        </a>
                        <a href="https://www.tiktok.com/@bushwineadventures" target="_blank" aria-label="TikTok">
                            <i class="fab fa-tiktok"></i>
                        </a>
                        <a href="https://www.threads.net/@bushandwineadventures" target="_blank" aria-label="Threads">
                            <i class="fab fa-threads"></i>
                        </a>
                    </div>
                </div>
            </div>
            <div class="footer-bottom">
                <p>&copy; 2025 Bush & Wine Adventures. All rights reserved.</p>
                <p>Made with ❤️ by <a href="https://mikelabs.co.ke" target="_blank">MikeLabs</a></p>
            </div>
        </div>
    </footer>

    <script src="js/main.js"></script>
</body>
</html>
