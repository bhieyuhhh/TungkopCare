
<?php
header('Content-Type: application/json; charset=utf-8');

// Allow local development requests only.
$allowedOrigins = [
    'http://localhost:8000',
    'http://127.0.0.1:8000'
];

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if ($origin !== '' && in_array($origin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Vary: Origin');
}

header('Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if (!in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)) {
    http_response_code(403);
    echo json_encode([
        'success' => false,
        'message' => 'Access denied.'
    ]);
    exit;
}

require_once __DIR__ . '/../config/supabase.php';

function sendResponse($success, $message, $data = null, $status = 200) {
    http_response_code($status);

    echo json_encode([
        'success' => $success,
        'message' => $message,
        'data' => $data
    ]);

    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

$input = json_decode(file_get_contents('php://input'), true);

if (!is_array($input)) {
    $input = [];
}

try {
    switch ($method) {

        // GET HOUSEHOLD PROFILES
        case 'GET':

            $result = supabaseRequest(
                'GET',
                'tc_household_profiles',
                null,
                'select=*&order=household_profile_id.desc'
            );

            if (!$result['success']) {
                sendResponse(
                    false,
                    'Failed to retrieve household profiles.',
                    $result['data'] ?? null,
                    $result['status'] ?? 500
                );
            }

            sendResponse(
                true,
                'Household profiles retrieved successfully.',
                $result['data']
            );

            break;


        // ADD HOUSEHOLD PROFILE
        case 'POST':

            $requiredFields = [
                'household_number',
                'respondent_name',
                'barangay',
                'purok',
                'member_count',
                'profile_data'
            ];

            foreach ($requiredFields as $field) {
                if (!array_key_exists($field, $input)) {
                    sendResponse(
                        false,
                        "Missing required field: $field",
                        null,
                        400
                    );
                }
            }

            if (!is_array($input['profile_data'])) {
                sendResponse(
                    false,
                    'Invalid household profile data.',
                    null,
                    400
                );
            }

            $data = [
                'household_number' => $input['household_number'],
                'respondent_name' => $input['respondent_name'],
                'barangay' => $input['barangay'],
                'purok' => $input['purok'],
                'member_count' => (int) $input['member_count'],
                'profile_data' => $input['profile_data']
            ];

            // The database automatically generates household_profile_id.
            $result = supabaseRequest(
                'POST',
                'tc_household_profiles',
                $data
            );

            if (!$result['success']) {
                sendResponse(
                    false,
                    'Failed to save household profile.',
                    $result['data'] ?? null,
                    $result['status'] ?? 500
                );
            }

            sendResponse(
                true,
                'Household profile saved successfully.',
                $result['data'],
                201
            );

            break;


        // UPDATE HOUSEHOLD PROFILE
        case 'PATCH':

            $id = $input['household_profile_id'] ?? null;

            if (!is_numeric($id) || (int) $id < 1) {
                sendResponse(
                    false,
                    'Invalid household profile ID.',
                    null,
                    400
                );
            }

            $allowedFields = [
                'household_number',
                'respondent_name',
                'barangay',
                'purok',
                'member_count',
                'profile_data'
            ];

            $data = [];

            foreach ($allowedFields as $field) {
                if (array_key_exists($field, $input)) {
                    $data[$field] = $input[$field];
                }
            }

            if (empty($data)) {
                sendResponse(
                    false,
                    'No update information provided.',
                    null,
                    400
                );
            }

            if (isset($data['profile_data']) && !is_array($data['profile_data'])) {
                sendResponse(
                    false,
                    'Invalid household profile data.',
                    null,
                    400
                );
            }

            if (isset($data['member_count'])) {
                $data['member_count'] = (int) $data['member_count'];
            }

            $data['updated_at'] = date('c');

            $result = supabaseRequest(
                'PATCH',
                'tc_household_profiles',
                $data,
                'household_profile_id=eq.' . (int) $id
            );

            if (!$result['success']) {
                sendResponse(
                    false,
                    'Failed to update household profile.',
                    $result['data'] ?? null,
                    $result['status'] ?? 500
                );
            }

            if (empty($result['data'])) {
                sendResponse(
                    false,
                    'Household profile not found.',
                    null,
                    404
                );
            }

            sendResponse(
                true,
                'Household profile updated successfully.',
                $result['data']
            );

            break;


        // DELETE HOUSEHOLD PROFILE
        case 'DELETE':

            $id = $input['household_profile_id'] ?? null;

            if (!is_numeric($id) || (int) $id < 1) {
                sendResponse(
                    false,
                    'Invalid household profile ID.',
                    null,
                    400
                );
            }

            $result = supabaseRequest(
                'DELETE',
                'tc_household_profiles',
                null,
                'household_profile_id=eq.' . (int) $id
            );

            if (!$result['success']) {
                sendResponse(
                    false,
                    'Failed to delete household profile.',
                    $result['data'] ?? null,
                    $result['status'] ?? 500
                );
            }

            if (empty($result['data'])) {
                sendResponse(
                    false,
                    'Household profile not found.',
                    null,
                    404
                );
            }

            sendResponse(
                true,
                'Household profile deleted successfully.',
                $result['data']
            );

            break;


        default:

            sendResponse(
                false,
                'Method not allowed.',
                null,
                405
            );
    }

} catch (Throwable $e) {

    sendResponse(
        false,
        'An unexpected server error occurred.',
        null,
        500
    );
}