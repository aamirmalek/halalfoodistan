<?php
header('Content-Type: application/json');
header('X-Content-Type-Options: nosniff');

// ---- Settings ---------------------------------------------------------------
// Google Sheets Apps Script web app URL (leave empty to only email).
$SHEETS_URL = '';
// Long random password shared with Code.gs (script property SHARED_SECRET).
// It stays on the server and is never sent to visitors' browsers.
$SHEETS_SECRET = '';
// -----------------------------------------------------------------------------

function fail($code, $msg) {
    http_response_code($code);
    echo json_encode(['ok' => false, 'error' => $msg]);
    exit;
}

// 1. Only accept POST requests.
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    fail(405, 'Method not allowed');
}

// 2. Only accept submissions coming from this website.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$host = $_SERVER['HTTP_HOST'] ?? '';
if ($origin !== '' && parse_url($origin, PHP_URL_HOST) !== preg_replace('/:\d+$/', '', $host)) {
    fail(403, 'Forbidden');
}

// 3. Reject oversized payloads.
$input = file_get_contents('php://input', false, null, 0, 20000);
$data = json_decode($input, true);
if (!is_array($data)) {
    fail(400, 'Invalid JSON payload');
}

// 4. Bot checks: hidden honeypot field must be empty, and form can't be filled in under 5 seconds.
if (!empty($data['company_website'])) {
    echo json_encode(['ok' => true]); // pretend success so bots don't retry
    exit;
}
if (isset($data['elapsedMs']) && (int) $data['elapsedMs'] < 5000) {
    echo json_encode(['ok' => true]);
    exit;
}

// 5. Rate limit: max 5 submissions per IP every 10 minutes.
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rateFile = sys_get_temp_dir() . '/hf_rate_' . md5($ip);
$now = time();
$hits = array_filter(
    json_decode(@file_get_contents($rateFile) ?: '[]', true) ?: [],
    fn($t) => $t > $now - 600
);
if (count($hits) >= 5) {
    fail(429, 'Too many submissions, please try again later');
}
$hits[] = $now;
@file_put_contents($rateFile, json_encode(array_values($hits)), LOCK_EX);

// 6. Keep only known fields, with length limits.
$allowed = ['businessType', 'businessName', 'location', 'instagram', 'highlights', 'signatureItem', 'whyLove',
    'goal', 'vibe', 'services', 'timeline', 'contactName', 'phone', 'email', 'contactDate', 'contactTime', 'bestTimeToReach', 'contactMethod', 'notes',
    'leadScore', 'recommendation', 'videoIdea', 'source', 'submittedAt'];
$clean = [];
foreach ($allowed as $key) {
    $v = $data[$key] ?? '';
    if (is_array($v)) {
        $v = array_slice(array_map(fn($x) => mb_substr(trim(strip_tags((string) $x)), 0, 100), $v), 0, 12);
    } else {
        $v = mb_substr(trim(strip_tags((string) $v)), 0, $key === 'notes' || $key === 'whyLove' ? 1000 : 300);
    }
    $clean[$key] = $v;
}
if ($clean['contactName'] === '' || strlen(preg_replace('/\D/', '', $clean['phone'])) < 10) {
    fail(400, 'Missing contact details');
}
$data = $clean;

function field($data, $key) {
    $value = $data[$key] ?? '';
    if (is_array($value)) {
        $value = implode(', ', $value);
    }
    return trim((string) $value);
}

$to = 'info@halalfoodistan.com, sales@halalfoodistan.net';
$business = field($data, 'businessName') ?: 'Unknown Business';
$subject = 'New Video Brief - ' . preg_replace('/[\r\n]+/', ' ', $business);

$rows = [
    'Business'         => 'businessName',
    'Business Type'    => 'businessType',
    'Location'         => 'location',
    'Instagram'        => 'instagram',
    'Show Off'         => 'highlights',
    'Star Item'        => 'signatureItem',
    'Why Customers Love Them' => 'whyLove',
    'Goal'             => 'goal',
    'Video Style'      => 'vibe',
    'Services'         => 'services',
    'Timeline'         => 'timeline',
    'Contact Name'     => 'contactName',
    'Phone'            => 'phone',
    'Email'            => 'email',
    'Best Time To Reach' => 'bestTimeToReach',
    'Preferred Contact'=> 'contactMethod',
    'Notes'            => 'notes',
    'Lead Score'       => 'leadScore',
    'Package'          => 'recommendation',
    'Video Idea'       => 'videoIdea',
    'Source'           => 'source',
    'Submitted'        => 'submittedAt',
];

$body = ['New video brief from the Halal Foodistan website.', ''];
foreach ($rows as $label => $key) {
    $body[] = $label . ': ' . field($data, $key);
}

$replyTo = filter_var($data['email'] ?? '', FILTER_VALIDATE_EMAIL) ?: 'no-reply@halalfoodistan.com';
$headers = [
    'From: no-reply@halalfoodistan.com',
    'Reply-To: ' . $replyTo,
    'Content-Type: text/plain; charset=UTF-8',
];

$mailSent = mail($to, $subject, implode("\n", $body), implode("\r\n", $headers));

// Also save to Google Sheets (URL + secret are set at the top of this file).
// Note: Code.gs also emails, so set its EMAIL_TO property to "none" to avoid duplicate emails.
$sheetSaved = false;
if ($SHEETS_URL !== '') {
    $ch = curl_init($SHEETS_URL);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($data + ['secret' => $SHEETS_SECRET]),
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_TIMEOUT => 15,
    ]);
    $resp = curl_exec($ch);
    $sheetSaved = $resp !== false && curl_getinfo($ch, CURLINFO_HTTP_CODE) < 400;
    curl_close($ch);
}

if ($mailSent || $sheetSaved) {
    echo json_encode(['ok' => true, 'emailed' => $mailSent, 'saved' => $sheetSaved]);
} else {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Email delivery and sheet save both failed']);
}
?>
