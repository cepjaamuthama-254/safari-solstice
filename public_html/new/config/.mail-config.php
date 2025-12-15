<?php
/**
 * SMTP Configuration for Bush & Wine Adventures
 * SECURITY: This file is protected by .htaccess - not accessible via web
 * Update these values on your cPanel server
 */

return [
    'smtp' => [
        'host' => 'mail.bushwineadventures.co.ke',
        'username' => 'safaris@bushwineadventures.co.ke',
        'password' => '', // Set on server only - DO NOT commit
        'from_email' => 'noreply@bushwineadventures.co.ke',
        'from_name' => 'Bush & Wine Adventures',
        'to_email' => 'safaris@bushwineadventures.co.ke',
        'to_name' => 'Bush & Wine Adventures',
    ],
    'ports' => [
        'ssl' => 465,
        'tls' => 587,
    ],
];
