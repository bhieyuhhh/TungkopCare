
<?php

header('Content-Type: application/json; charset=utf-8');

// Allow access only from this computer
$allowedOrigins = [
    'http://localhost:8000',
    'http://127.0.0.1:8000'
];

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if ($origin !== '' && !in_array($origin, $allowedOrigins, true)) {
    http_response_code(403);
    echo json_encode([
        'success' => false,
        'message' => 'Access denied.'
    ]);
    exit;
}

if (!in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)) {
    http_response_code(403);
    echo json_encode([
        'success' => false,
        'message' => 'Local access only.'
    ]);
    exit;
}

require_once __DIR__ . '/../config/supabase.php';

// Send JSON response
function sendResponse($success, $message, $data = null, $status = 200) {
    http_response_code($status);

    echo json_encode([
        'success' => $success,
        'message' => $message,
        'data' => $data
    ]);

    exit;
}

// Read request body
$input = json_decode(file_get_contents('php://input'), true);
$method = $_SERVER['REQUEST_METHOD'];

// Validate assessment data
function validateAssessment($data) {

    if (empty(trim((string)($data['client_name'] ?? '')))) {
        return 'Client name is required.';
    }

    if (!isset($data['age']) || !filter_var($data['age'], FILTER_VALIDATE_INT)) {
        return 'A valid age is required.';
    }

    if ((int)$data['age'] < 20) {
        return 'Risk Assessment is only for clients aged 20 and above.';
    }

    return null;
}

// Allowed database fields
$allowedFields = [
    'id_no',
    'client_name',
    'age',
    'sex',
    'address',
    'risk_level',
    'bmi',
    'bp_summary',
    'findings',
    'management_summary',
    'assessment_date',
    'assessment_data'
];

// GET: Retrieve all assessments
if ($method === 'GET') {

    $result = supabaseRequest(
        'GET',
        'tc_risk_assessments',
        null,
        'select=*&order=assessment_id.desc'
    );

    if (!$result['success']) {
        sendResponse(
            false,
            'Unable to retrieve risk assessments.',
            $result['data'] ?? null,
            $result['status']
        );
    }

    sendResponse(
        true,
        'Risk assessments retrieved successfully.',
        $result['data']
    );
}

// POST: Create a new assessment
if ($method === 'POST') {

    if (!is_array($input)) {
        sendResponse(false, 'Invalid request data.', null, 400);
    }

    $validationError = validateAssessment($input);

    if ($validationError !== null) {
        sendResponse(false, $validationError, null, 400);
    }

    $assessmentData = [];

    foreach ($allowedFields as $field) {
        if (array_key_exists($field, $input)) {
            $assessmentData[$field] = $input[$field];
        }
    }

    // Ensure assessment_data is an object/array
    if (
        isset($assessmentData['assessment_data']) &&
        !is_array($assessmentData['assessment_data'])
    ) {
        sendResponse(false, 'Invalid assessment answers.', null, 400);
    }

    // Assessment ID is generated automatically by PostgreSQL
    $result = supabaseRequest(
        'POST',
        'tc_risk_assessments',
        $assessmentData
    );

    if (!$result['success']) {
        sendResponse(
            false,
            'Unable to save risk assessment.',
            $result['data'] ?? null,
            $result['status']
        );
    }

    sendResponse(
        true,
        'Risk assessment saved successfully.',
        $result['data'],
        201
    );
}

// PATCH: Update an existing assessment
if ($method === 'PATCH') {

    if (!is_array($input)) {
        sendResponse(false, 'Invalid request data.', null, 400);
    }

    $assessmentId = trim((string)($input['assessment_id'] ?? ''));

    if ($assessmentId === '' || !ctype_digit($assessmentId)) {
        sendResponse(false, 'Valid Assessment ID is required.', null, 400);
    }

    $updateData = [];

    foreach ($allowedFields as $field) {
        if (array_key_exists($field, $input)) {
            $updateData[$field] = $input[$field];
        }
    }

    if (empty($updateData)) {
        sendResponse(false, 'No assessment information provided.', null, 400);
    }

    if (
        isset($updateData['client_name']) &&
        trim((string)$updateData['client_name']) === ''
    ) {
        sendResponse(false, 'Client name is required.', null, 400);
    }

    if (isset($updateData['age'])) {
        if (
            !filter_var($updateData['age'], FILTER_VALIDATE_INT) ||
            (int)$updateData['age'] < 20
        ) {
            sendResponse(false, 'Client must be at least 20 years old.', null, 400);
        }
    }

    if (
        isset($updateData['assessment_data']) &&
        !is_array($updateData['assessment_data'])
    ) {
        sendResponse(false, 'Invalid assessment answers.', null, 400);
    }

    $updateData['updated_at'] = date('c');

    $query = 'assessment_id=eq.' . rawurlencode($assessmentId);

    $result = supabaseRequest(
        'PATCH',
        'tc_risk_assessments',
        $updateData,
        $query
    );

    if (!$result['success']) {
        sendResponse(
            false,
            'Unable to update risk assessment.',
            $result['data'] ?? null,
            $result['status']
        );
    }

    if (empty($result['data'])) {
        sendResponse(false, 'Risk assessment not found.', null, 404);
    }

    sendResponse(
        true,
        'Risk assessment updated successfully.',
        $result['data']
    );
}

// DELETE: Delete an assessment
if ($method === 'DELETE') {

    if (!is_array($input)) {
        sendResponse(false, 'Invalid request data.', null, 400);
    }

    $assessmentId = trim((string)($input['assessment_id'] ?? ''));

    if ($assessmentId === '' || !ctype_digit($assessmentId)) {
        sendResponse(false, 'Valid Assessment ID is required.', null, 400);
    }

    $query = 'assessment_id=eq.' . rawurlencode($assessmentId);

    $result = supabaseRequest(
        'DELETE',
        'tc_risk_assessments',
        null,
        $query
    );

    if (!$result['success']) {
        sendResponse(
            false,
            'Unable to delete risk assessment.',
            $result['data'] ?? null,
            $result['status']
        );
    }

    if (empty($result['data'])) {
        sendResponse(false, 'Risk assessment not found.', null, 404);
    }

    sendResponse(
        true,
        'Risk assessment deleted successfully.',
        $result['data']
    );
}

// Unsupported request method
sendResponse(false, 'Method not allowed.', null, 405);

?>