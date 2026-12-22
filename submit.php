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

$to = 'sale@halalfoodistan.com';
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

if ($mailSent) {
    echo json_encode(['ok' => true, 'message' => 'Brief submitted successfully']);
} else {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Email delivery failed']);
}
?>
