<?php
header('Content-Type: application/json');

$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Invalid JSON payload']);
    exit;
}

function field($data, $key) {
    $value = $data[$key] ?? '';
    if (is_array($value)) {
        $value = implode(', ', $value);
    }
    // strip newlines from header-sensitive values and trim
    return trim(strip_tags((string) $value));
}

$to = 'info@halalfoodistan.com';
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

// Also save to Google Sheets (paste your Apps Script web app URL here).
// Note: Code.gs also emails, so set its EMAIL_TO property to "none" to avoid duplicate emails.
$SHEETS_URL = '';
$sheetSaved = false;
if ($SHEETS_URL !== '') {
    $ch = curl_init($SHEETS_URL);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($data),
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
