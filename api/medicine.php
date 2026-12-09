
<?php

header('Content-Type: application/json');

require_once __DIR__ . '/../config/supabase.php';

// Return a JSON response
function sendResponse($success, $message, $data = null, $status = 200) {
    http_response_code($status);

    echo json_encode([
        'success' => $success,
        'message' => $message,
        'data' => $data
    ]);

    exit;
}

// Read JSON request body
$input = json_decode(file_get_contents('php://input'), true) ?? [];

$method = $_SERVER['REQUEST_METHOD'];

// Check Supabase configuration
if (empty(SUPABASE_SECRET_KEY)) {
    sendResponse(false, 'Supabase Secret Key is not configured.', null, 500);
}


// GET: Retrieve medicines or medicine batch records
if ($method === 'GET') {

    // Retrieve batches for a specific medicine
    if (($_GET['action'] ?? '') === 'by_medicine') {

        $medicineID = trim($_GET['medicineID'] ?? '');

        if ($medicineID === '') {
            sendResponse(false, 'Medicine ID is required.', null, 400);
        }

        // Get batch details for the selected medicine
        $detailsResult = supabaseRequest(
            'GET',
            'tc_medicine_batch_details',
            null,
            'select=*&medicineID=eq.' . rawurlencode($medicineID) .
            '&remainingQty=gt.0&order=expirationDate.asc'
        );

        if (!$detailsResult['success']) {
            sendResponse(false, 'Failed to retrieve medicine batch details.', $detailsResult['data'] ?? null, 500);
        }

        $batchDetails = $detailsResult['data'] ?? [];

        if (empty($batchDetails)) {
            sendResponse(true, 'No active batch records found.', []);
        }

        // Collect the batch IDs
        $batchIDs = array_values(array_unique(array_column($batchDetails, 'batchID')));

        // Retrieve the corresponding batch headers
        $batchResult = supabaseRequest(
            'GET',
            'tc_medicine_batches',
            null,
            'select=*&batchID=in.(' .
            implode(',', array_map('rawurlencode', $batchIDs)) .
            ')&status=eq.Active'
        );

        if (!$batchResult['success']) {
            sendResponse(false, 'Failed to retrieve medicine batch information.', $batchResult['data'] ?? null, 500);
        }

        // Index batch headers by batchID
        $batchMap = [];

        foreach (($batchResult['data'] ?? []) as $batch) {
            $batchMap[$batch['batchID']] = $batch;
        }

        // Combine batch details with batch header information
        $combinedBatches = [];

        foreach ($batchDetails as $detail) {

            $batchID = $detail['batchID'];

            // Skip details whose batch header is not active or does not exist
            if (!isset($batchMap[$batchID])) {
                continue;
            }

            $batch = $batchMap[$batchID];

            $combinedBatches[] = array_merge($detail, [
                'supplierName' => $batch['supplierName'],
                'receivedDate' => $batch['receivedDate'],
                'receivedBy' => $batch['receivedBy'],
                'batchStatus' => $batch['status']
            ]);
        }

        sendResponse(
            true,
            'Medicine batches retrieved successfully.',
            $combinedBatches
        );
    }

    // Default: Retrieve all medicines
    $result = supabaseRequest(
        'GET',
        'tc_medicines',
        null,
        'select=*&order=medicineID.desc'
    );

    if (!$result['success']) {
        sendResponse(false, 'Failed to retrieve medicines.', $result['data'] ?? null, 500);
    }

    sendResponse(true, 'Medicines retrieved successfully.', $result['data']);
}


// POST: Add or restore medicine
if ($method === 'POST') {

    // Restore archived medicine
    if (($input['action'] ?? '') === 'restore') {

        $medicineID = trim($input['medicineID'] ?? '');

        if ($medicineID === '') {
            sendResponse(false, 'Medicine ID is required.', null, 400);
        }

        $result = supabaseRequest(
            'PATCH',
            'tc_medicines',
            [
                'status' => 'Active',
                'dateArchived' => null
            ],
            'medicineID=eq.' . rawurlencode($medicineID)
        );

        if (!$result['success']) {
            sendResponse(false, 'Failed to restore medicine.', $result['data'] ?? null, 500);
        }

        if (empty($result['data'])) {
            sendResponse(false, 'Medicine record not found.', null, 404);
        }

        sendResponse(true, 'Medicine restored successfully.', $result['data']);
    }

    // Add new medicine
    $medicineName = trim($input['medicineName'] ?? '');
    $dosage = trim($input['dosage'] ?? '');
    $unit = trim($input['unit'] ?? '');
    $category = trim($input['category'] ?? '');
    $minimumStock = $input['minimumStock'] ?? null;

    if (
        $medicineName === '' ||
        $dosage === '' ||
        $unit === '' ||
        $category === '' ||
        !is_numeric($minimumStock) ||
        (int)$minimumStock < 0
    ) {
        sendResponse(false, 'Please provide valid medicine information.', null, 400);
    }

    // Do not provide medicineID.
    // Supabase automatically generates MED-00001, MED-00002, etc.
    $medicineData = [
        'medicineName' => $medicineName,
        'dosage' => $dosage,
        'unit' => $unit,
        'category' => $category,
        'minimumStock' => (int)$minimumStock,
        'status' => 'Active'
    ];

    $result = supabaseRequest(
        'POST',
        'tc_medicines',
        $medicineData
    );

    if (!$result['success']) {
        sendResponse(false, 'Failed to add medicine.', $result['data'] ?? null, 500);
    }

    sendResponse(true, 'Medicine added successfully.', $result['data'], 201);
}

// PUT: Update existing medicine
if ($method === 'PUT') {

    $medicineID = trim($input['medicineID'] ?? '');

    if ($medicineID === '') {
        sendResponse(false, 'Medicine ID is required.', null, 400);
    }

    $medicineName = trim($input['medicineName'] ?? '');
    $dosage = trim($input['dosage'] ?? '');
    $unit = trim($input['unit'] ?? '');
    $category = trim($input['category'] ?? '');
    $minimumStock = $input['minimumStock'] ?? null;

    if (
        $medicineName === '' ||
        $dosage === '' ||
        $unit === '' ||
        $category === '' ||
        !is_numeric($minimumStock) ||
        (int)$minimumStock < 0
    ) {
        sendResponse(false, 'Please provide valid medicine information.', null, 400);
    }

    $medicineData = [
        'medicineName' => $medicineName,
        'dosage' => $dosage,
        'unit' => $unit,
        'category' => $category,
        'minimumStock' => (int)$minimumStock
    ];

    $result = supabaseRequest(
        'PATCH',
        'tc_medicines',
        $medicineData,
        'medicineID=eq.' . rawurlencode($medicineID)
    );

    if (!$result['success']) {
        sendResponse(false, 'Failed to update medicine.', $result['data'] ?? null, 500);
    }

    if (empty($result['data'])) {
        sendResponse(false, 'Medicine record not found.', null, 404);
    }

    sendResponse(true, 'Medicine updated successfully.', $result['data']);
}

// DELETE: Archive medicine (do not permanently delete)
if ($method === 'DELETE') {

    $medicineID = trim($input['medicineID'] ?? '');

    if ($medicineID === '') {
        sendResponse(false, 'Medicine ID is required.', null, 400);
    }

    $result = supabaseRequest(
        'PATCH',
        'tc_medicines',
        [
            'status' => 'Archived',
            'dateArchived' => date('Y-m-d')
        ],
        'medicineID=eq.' . rawurlencode($medicineID)
    );

    if (!$result['success']) {
        sendResponse(false, 'Failed to archive medicine.', $result['data'] ?? null, 500);
    }

    if (empty($result['data'])) {
        sendResponse(false, 'Medicine record not found.', null, 404);
    }

    sendResponse(true, 'Medicine archived successfully.', $result['data']);
}

// Unsupported request method
sendResponse(false, 'Method not allowed.', null, 405);