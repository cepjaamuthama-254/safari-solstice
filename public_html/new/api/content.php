<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

function sendJson($data, $status = 200) {
    http_response_code($status);
    echo json_encode($data);
    exit();
}

// Return site content
$content = [
    'site_name' => 'Bush & Wine Adventures',
    'tagline' => 'Discover Kenya\'s Hidden Treasures',
    'description' => 'Experience unforgettable safari adventures and cultural tours across Kenya.',
    'contact' => [
        'email' => 'info@bushwineadventures.co.ke',
        'phone' => '+254 123 456 789',
        'address' => 'Nairobi, Kenya'
    ],
    'social' => [
        'facebook' => 'https://facebook.com/bushwineadventures',
        'twitter' => 'https://twitter.com/bushwineadv',
        'instagram' => 'https://instagram.com/bushwineadventures'
    ]
];

sendJson(['content' => $content]);
