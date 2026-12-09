
<?php
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../gemini_config.php';

if (!function_exists('curl_init')) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'PHP cURL is not enabled.'
    ]);
    exit;
}

$prompt = "You are the AI medicine stock analysis assistant of TungkopCare. Reply with a short greeting and explain that you can help analyze historical medicine dispensing records.";

$requestData = [
    'contents' => [
        [
            'role' => 'user',
            'parts' => [
                ['text' => $prompt]
            ]
        ]
    ],
    'generationConfig' => [
        'temperature' => 0.3,
        'maxOutputTokens' => 300
    ]
];

$ch = curl_init(GEMINI_API_URL);

curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'x-goog-api-key: ' . GEMINI_API_KEY
    ],
    CURLOPT_POSTFIELDS => json_encode($requestData),
    CURLOPT_TIMEOUT => 60
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);

curl_close($ch);

if ($response === false) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Gemini connection failed.',
        'error' => $curlError
    ]);
    exit;
}

$result = json_decode($response, true);

if ($httpCode < 200 || $httpCode >= 300) {
    http_response_code($httpCode);
    echo json_encode([
        'success' => false,
        'message' => 'Gemini API returned an error.',
        'details' => $result
    ]);
    exit;
}

$aiText = $result['candidates'][0]['content']['parts'][0]['text'] ?? null;

if (!$aiText) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Gemini returned an empty response.',
        'details' => $result
    ]);
    exit;
}

echo json_encode([
    'success' => true,
    'model' => GEMINI_MODEL,
    'message' => $aiText
], JSON_PRETTY_PRINT);
