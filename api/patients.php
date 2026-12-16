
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

// Calculate age using birth date
function calculatePatientAge($birthDate) {
    try {
        $birth = new DateTime($birthDate);
        $today = new DateTime('today');

        if ($birth > $today) {
            return false;
        }

        $difference = $birth->diff($today);

        if ($difference->y >= 1) {
            return [
                'age' => $difference->y,
                'age_unit' => 'years'
            ];
        }

        $months = ($difference->y * 12) + $difference->m;

        return [
            'age' => $months,
            'age_unit' => 'months'
        ];

    } catch (Exception $e) {
        return false;
    }
}


// Validate required patient information
function validatePatient($data, $isUpdate = false) {
    $required = [
        'first_name',
        'last_name',
        'birth_date',
        'gender',
        'purok',
        'contact'
    ];

    if (!$isUpdate) {
        foreach ($required as $field) {
            if (empty(trim((string)($data[$field] ?? '')))) {
                return "Missing required field: {$field}";
            }
        }
    }

    // Validate contact number when provided or required.
    if (!$isUpdate || array_key_exists('contact', $data)) {
        $contact = trim((string)($data['contact'] ?? ''));

        if (!preg_match('/^[0-9]{11}$/', $contact)) {
            return 'Contact number must contain exactly 11 digits.';
        }
    }

    if (isset($data['gender']) &&
        !in_array($data['gender'], ['Male', 'Female'], true)) {
        return 'Invalid gender.';
    }

    if (isset($data['birth_date'])) {
        $ageData = calculatePatientAge($data['birth_date']);

        if ($ageData === false || $ageData['age'] > 130) {
            return 'Invalid birth date or patient age.';
        }
    }

    return null;
}

// GET: Retrieve all patients
if ($method === 'GET') {

    $result = supabaseRequest(
        'GET',
        'tc_patients',
        null,
        'select=*&order=created_at.desc'
    );

    if (!$result['success']) {
        sendResponse(false, 'Unable to retrieve patients.', $result['data'] ?? null, $result['status']);
    }

    sendResponse(true, 'Patients retrieved successfully.', $result['data']);
}

// POST: Register a new patient
if ($method === 'POST') {

    if (!is_array($input)) {
        sendResponse(false, 'Invalid request data.', null, 400);
    }

    $validationError = validatePatient($input);

    if ($validationError !== null) {
        sendResponse(false, $validationError, null, 400);
    }

    // Check if patient already exists
    $duplicateQuery =
        'select=patient_id' .
        '&first_name=eq.' . rawurlencode(trim($input['first_name'])) .
        '&middle_name=eq.' . rawurlencode(trim($input['middle_name'] ?? '')) .
        '&last_name=eq.' . rawurlencode(trim($input['last_name'])) .
        '&birth_date=eq.' . rawurlencode($input['birth_date']) .
        '&gender=eq.' . rawurlencode($input['gender']);

    $duplicateResult = supabaseRequest(
        'GET',
        'tc_patients',
        null,
        $duplicateQuery
    );

    if (!$duplicateResult['success']) {
        sendResponse(
            false,
            'Unable to verify existing patient records.',
            $duplicateResult['data'] ?? null,
            $duplicateResult['status']
        );
    }

    if (!empty($duplicateResult['data'])) {
        sendResponse(
            false,
            'This patient is already registered. Please check the existing patient records.',
            null,
            409
        );
    }

    $ageData = calculatePatientAge($input['birth_date']);

    $patientData = [
        'first_name' => trim($input['first_name']),
        'middle_name' => trim($input['middle_name'] ?? ''),
        'last_name' => trim($input['last_name']),
        'birth_date' => $input['birth_date'],
        'age' => $ageData['age'],
        'age_unit' => $ageData['age_unit'],
        'gender' => $input['gender'],
        'purok' => trim($input['purok']),
        'contact' => trim($input['contact'] ?? ''),
        'status' => 'Active',
        'date_archived' => null
    ];

    // Patient ID and patient number are generated by PostgreSQL
    $result = supabaseRequest(
        'POST',
        'tc_patients',
        $patientData
    );

    if (!$result['success']) {
        sendResponse(false, 'Unable to register patient.', $result['data'] ?? null, $result['status']);
    }

    sendResponse(true, 'Patient registered successfully.', $result['data'], 201);
}

// PATCH: Update, archive, or restore a patient
if ($method === 'PATCH') {

    if (!is_array($input)) {
        sendResponse(false, 'Invalid request data.', null, 400);
    }

    $patientId = trim($input['patient_id'] ?? '');
    $action = $input['action'] ?? 'update';

    if ($patientId === '') {
        sendResponse(false, 'Patient ID is required.', null, 400);
    }

    // Archive patient
    if ($action === 'archive') {

        $updateData = [
            'status' => 'Archived',
            'date_archived' => date('Y-m-d')
        ];

    // Restore patient
    } elseif ($action === 'restore') {

        $updateData = [
            'status' => 'Active',
            'date_archived' => null
        ];

    // Update patient information
    } elseif ($action === 'update') {

        $allowedFields = [
            'first_name',
            'middle_name',
            'last_name',
            'birth_date',
            'gender',
            'purok',
            'contact'
        ];

        $updateData = [];

        foreach ($allowedFields as $field) {
            if (array_key_exists($field, $input)) {
                $updateData[$field] = $input[$field];
            }
        }

        if (empty($updateData)) {
            sendResponse(false, 'No patient information provided.', null, 400);
        }

        $validationError = validatePatient($updateData, true);

        if ($validationError !== null) {
            sendResponse(false, $validationError, null, 400);
        }

        // Recalculate age if birth date is updated
        if (isset($updateData['birth_date'])) {
            $ageData = calculatePatientAge($updateData['birth_date']);

            $updateData['age'] = $ageData['age'];
            $updateData['age_unit'] = $ageData['age_unit'];
        }

    } else {
        sendResponse(false, 'Invalid patient action.', null, 400);
    }

    $query = 'patient_id=eq.' . rawurlencode($patientId);

    $result = supabaseRequest(
        'PATCH',
        'tc_patients',
        $updateData,
        $query
    );

    if (!$result['success']) {
        sendResponse(false, 'Unable to update patient.', $result['data'] ?? null, $result['status']);
    }

    if (empty($result['data'])) {
        sendResponse(false, 'Patient not found.', null, 404);
    }

    sendResponse(true, 'Patient information updated successfully.', $result['data']);
}

// Unsupported request method
sendResponse(false, 'Method not allowed.', null, 405);

?>