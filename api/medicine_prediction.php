
<?php

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/supabase.php';
require_once __DIR__ . '/../gemini_config.php';

// Standard JSON response
function predictionResponse($success, $message, $data = null, $status = 200) {
    http_response_code($status);

    echo json_encode([
        'success' => $success,
        'message' => $message,
        'data' => $data
    ], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);

    exit;
}

// Only GET requests are allowed
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    predictionResponse(false, 'Method not allowed.', null, 405);
}

// Check API configuration
if (
    !defined('SUPABASE_SECRET_KEY') ||
    !defined('GEMINI_API_KEY') ||
    empty(SUPABASE_SECRET_KEY) ||
    empty(GEMINI_API_KEY)
) {
    predictionResponse(false, 'API configuration is incomplete.', null, 500);
}

// Retrieve all historical dispensing records
$historyResult = supabaseRequest(
    'GET',
    'tc_historical_dispensations',
    null,
    'select=dispensed_date,medicine_name_raw,quantity_raw,quantity_value,quantity_unit,review_status,data_source&order=dispensed_date.asc&limit=2000'
);

if (!$historyResult['success']) {
    predictionResponse(
        false,
        'Failed to retrieve historical dispensing records.',
        $historyResult['data'] ?? null,
        500
    );
}

$records = $historyResult['data'] ?? [];

if (empty($records)) {
    predictionResponse(false, 'No historical dispensing records found.', null, 404);
}

// Initialize summaries
$medicineSummaries = [];
$yearSummaries = [];

$actualCount = 0;
$simulatedCount = 0;
$verifiedCount = 0;
$unverifiedCount = 0;

$dates = [];

foreach ($records as $record) {

    $name = $record['medicine_name_raw'] ?? 'Unknown medicine';
    $unit = $record['quantity_unit'] ?: 'unknown';
    $source = $record['data_source'] ?? 'actual';
    $year = substr($record['dispensed_date'], 0, 4);

    $dates[] = $record['dispensed_date'];

    // Count data sources
    if ($source === 'simulated') {
        $simulatedCount++;
    } else {
        $actualCount++;
    }

    if (($record['review_status'] ?? '') === 'verified') {
        $verifiedCount++;
    } else {
        $unverifiedCount++;
    }

    // Initialize medicine summary
    if (!isset($medicineSummaries[$name])) {
        $medicineSummaries[$name] = [
            'medicine' => $name,
            'total_entries' => 0,
            'sources' => [
                'actual' => 0,
                'simulated' => 0
            ],
            'units' => []
        ];
    }

    $medicineSummaries[$name]['total_entries']++;

    $medicineSummaries[$name]['sources'][$source] =
        ($medicineSummaries[$name]['sources'][$source] ?? 0) + 1;

    // Preserve different units separately
    if (!isset($medicineSummaries[$name]['units'][$unit])) {
        $medicineSummaries[$name]['units'][$unit] = [
            'actual_entries' => 0,
            'simulated_entries' => 0,
            'verified_entries' => 0,
            'unverified_entries' => 0
        ];
    }

    if ($source === 'simulated') {
        $medicineSummaries[$name]['units'][$unit]['simulated_entries']++;
    } else {
        $medicineSummaries[$name]['units'][$unit]['actual_entries']++;
    }

    if (($record['review_status'] ?? '') === 'verified') {
        $medicineSummaries[$name]['units'][$unit]['verified_entries']++;
    } else {
        $medicineSummaries[$name]['units'][$unit]['unverified_entries']++;
    }

    // Yearly summary
    if (!isset($yearSummaries[$year])) {
        $yearSummaries[$year] = [
            'year' => $year,
            'actual_records' => 0,
            'simulated_records' => 0,
            'total_records' => 0
        ];
    }

    $yearSummaries[$year]['total_records']++;

    if ($source === 'simulated') {
        $yearSummaries[$year]['simulated_records']++;
    } else {
        $yearSummaries[$year]['actual_records']++;
    }
}

// Sort yearly summaries
ksort($yearSummaries);

// Data coverage
$firstDate = min($dates);
$lastDate = max($dates);

$uniqueDates = array_unique($dates);

// Prepare data for Gemini
$analysisData = [
    'dataset_information' => [
        'first_recorded_date' => $firstDate,
        'last_recorded_date' => $lastDate,
        'total_records' => count($records),
        'total_medicines' => count($medicineSummaries),
        'actual_records' => $actualCount,
        'simulated_records' => $simulatedCount,
        'verified_records' => $verifiedCount,
        'unverified_records' => $unverifiedCount,
        'distinct_recorded_dates' => count($uniqueDates)
    ],

    'yearly_records' => array_values($yearSummaries),

    'medicine_summaries' => array_values($medicineSummaries)
];

// Gemini prompt
$prompt = "
You are TungkopCare's AI Medicine Demand Analysis Assistant.

Your task is to analyze the supplied five-year demonstration dataset
and provide a cautious medicine demand outlook.

DATASET INFORMATION:

The dataset contains two different types of records:

1. ACTUAL:
These are dispensing entries imported from the health center's
2026 medicine logbook.

2. SIMULATED:
These are artificially generated demonstration records for 2022,
2023, 2024, and 2025. They were created by shifting the dates of
2026 records backward while preserving the same medicine and
quantity information.

CRITICAL RULES:

1. Never describe simulated records as genuine historical records.
2. Never claim that the health center actually dispensed the
   simulated quantities during 2022, 2023, 2024, or 2025.
3. The simulated years repeat the 2026 pattern. They do not
   demonstrate genuine historical growth or decline.
4. The actual dataset contains only a limited number of recorded
   dates from 2026.
5. The records represent quantities dispensed, NOT inventory balances.
6. All records may be unverified. Check the supplied verification
   counts before making recommendations.
7. Do not assume unknown quantities are tablets or capsules.
8. Never combine boxes, bottles, packs, tablets, pieces, sachets,
   or unknown units.
9. Do not convert packaging units.
10. Do not invent stock balances, exact future dispensing quantities,
    or guaranteed stockout dates.
11. Do not infer medical conditions or treatment indications from
    medicine names.
12. Distinguish observed data from simulated data and assumptions.
13. If reliable numerical forecasting is not possible, clearly state
    that the forecast is a demonstration outlook only.
14. Do not provide medical treatment advice.

YOUR TASK:

Analyze the medicine records and provide:

1. Overall Analysis
Explain the five-year dataset and distinguish actual and simulated
records.

2. Medicines to Monitor
Identify medicines with frequent entries in the available records.
Do not interpret entry counts as verified quantities consumed.

3. Dispensing Patterns
Describe what can be observed in the records.
Explain the limitations of the repeated simulated pattern.

4. 30-Day Demand Outlook
Provide a cautious directional outlook for the next 30 days.

5. 60-Day Demand Outlook
Provide a cautious directional outlook for the next 60 days.

6. 90-Day Demand Outlook
Provide a cautious directional outlook for the next 90 days.

7. Data Quality Warnings
Identify unverified quantities, unknown units, and limited actual
historical coverage.

8. Recommendations
Explain what staff should verify before using the estimates for
purchasing and inventory decisions.

FORECASTING RESTRICTIONS:

The 30-, 60-, and 90-day outlooks must be qualitative unless
the data supports a reliable numerical calculation.

Do not invent numerical demand forecasts merely to fill the sections.

Explain that simulated records are useful for demonstrating the
AI feature but cannot validate real-world demand trends.

Use clear, simple English suitable for a barangay health center
dashboard.

HISTORICAL DATA:
" . json_encode($analysisData, JSON_UNESCAPED_UNICODE);

// Prepare Gemini request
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
        'temperature' => 0.2,
        'maxOutputTokens' => 4000
    ]
];

// Send request to Gemini
$ch = curl_init(GEMINI_API_URL);

curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'x-goog-api-key: ' . GEMINI_API_KEY
    ],
    CURLOPT_POSTFIELDS => json_encode($requestData),
    CURLOPT_TIMEOUT => 90
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);

curl_close($ch);

if ($response === false) {
    predictionResponse(
        false,
        'Unable to connect to Gemini.',
        $curlError,
        500
    );
}

$geminiResult = json_decode($response, true);

if ($httpCode < 200 || $httpCode >= 300) {
    predictionResponse(
        false,
        'Gemini analysis failed.',
        $geminiResult,
        $httpCode
    );
}

$candidate = $geminiResult['candidates'][0] ?? [];

$parts = $candidate['content']['parts'] ?? [];

$aiAnalysis = '';

foreach ($parts as $part) {
    if (isset($part['text'])) {
        $aiAnalysis .= $part['text'];
    }
}

$finishReason = $candidate['finishReason'] ?? 'UNKNOWN';

if (!$aiAnalysis) {
    predictionResponse(
        false,
        'Gemini returned an empty analysis.',
        $geminiResult,
        500
    );
}

// Return analysis and data coverage
predictionResponse(
    true,
    'Five-year medicine demand demonstration analysis generated successfully.',
    [
        'analysis' => $aiAnalysis,
        'finish_reason' => $finishReason,

        'data_coverage' => [
            'first_date' => $firstDate,
            'last_date' => $lastDate,
            'recorded_dates' => count($uniqueDates),
            'total_records' => count($records),
            'total_medicines' => count($medicineSummaries),

            'actual_records' => $actualCount,
            'simulated_records' => $simulatedCount,

            'verified_records' => $verifiedCount,
            'unverified_records' => $unverifiedCount,

            'yearly_records' => array_values($yearSummaries),

            'forecast_type' => 'Qualitative demonstration outlook',
            'is_validated_forecast' => false
        ]
    ]
);