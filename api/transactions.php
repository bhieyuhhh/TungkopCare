
<?php
// ======================================================
// TUNGKOPCARE - TRANSACTIONS API
// Supabase Backend
// ======================================================

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../config/supabase.php";


// ======================================================
// RESPONSE HELPERS
// ======================================================

function sendResponse($success, $data = null, $error = null, $status = 200)
{
    http_response_code($status);

    echo json_encode([
        "success" => $success,
        "data" => $data,
        "error" => $error
    ]);

    exit;
}


function getRequestBody()
{
    $body = file_get_contents("php://input");
    $data = json_decode($body, true);

    if (!is_array($data)) {
        sendResponse(false, null, "Invalid JSON request.", 400);
    }

    return $data;
}


function databaseRequest($method, $table, $data = null, $query = "")
{
    $result = supabaseRequest($method, $table, $data, $query);

    if (!is_array($result) || empty($result["success"])) {
        $message = $result["error"] ?? "Database request failed.";

        throw new Exception($message);
    }

    return $result["data"] ?? [];
}


// ======================================================
// GET TRANSACTION HISTORY
// ======================================================

function getTransactions()
{
    $headers = databaseRequest(
        "GET",
        "tc_transactions",
        null,
        "select=*&order=transactionDate.desc,transactionTime.desc"
    );

    $details = databaseRequest(
        "GET",
        "tc_transaction_details",
        null,
        "select=*&order=transactionItemID.asc"
    );

    $detailsByTransaction = [];

    foreach ($details as $item) {
        $transactionID = $item["transactionID"];

        if (!isset($detailsByTransaction[$transactionID])) {
            $detailsByTransaction[$transactionID] = [];
        }

        $detailsByTransaction[$transactionID][] = $item;
    }

    foreach ($headers as &$transaction) {
        $id = $transaction["transactionID"];

        $transaction["items"] =
            $detailsByTransaction[$id] ?? [];
    }

    unset($transaction);

    return $headers;
}


// ======================================================
// GET ACTIVE MEDICINES
// ======================================================

function getMedicines()
{
    return databaseRequest(
        "GET",
        "tc_medicines",
        null,
        "select=medicineID,medicineName,dosage,unit,category,minimumStock,status&status=eq.Active&order=medicineName.asc"
    );
}


// ======================================================
// GET ACTIVE PATIENTS
// ======================================================

function getPatients()
{
    return databaseRequest(
        "GET",
        "tc_patients",
        null,
        "select=patient_id,first_name,middle_name,last_name,age,age_unit,gender,purok,status&status=eq.Active&order=last_name.asc"
    );
}

// ======================================================
// GET HOUSEHOLD PROFILES
// ======================================================

function getHouseholds()
{
    return databaseRequest(
        "GET",
        "tc_household_profiles",
        null,
        "select=household_profile_id"
    );
}

// ======================================================
// GET AVAILABLE BATCH STOCK
// ======================================================

function getAvailableStock()
{
    $details = databaseRequest(
        "GET",
        "tc_medicine_batch_details",
        null,
        "select=batchDetailID,batchID,medicineID,quantityReceived,remainingQty,expirationDate&remainingQty=gt.0&order=expirationDate.asc"
    );

    $medicines = getMedicines();

    $medicineLookup = [];

    foreach ($medicines as $medicine) {
        $medicineLookup[$medicine["medicineID"]] = $medicine;
    }

    $result = [];

    foreach ($details as $detail) {
        $medicineID = $detail["medicineID"];

        if (!isset($medicineLookup[$medicineID])) {
            continue;
        }

        $medicine = $medicineLookup[$medicineID];

        $result[] = [
            "batchDetailID" => $detail["batchDetailID"],
            "batchID" => $detail["batchID"],
            "medicineID" => $medicineID,
            "medicineName" => $medicine["medicineName"],
            "dosage" => $medicine["dosage"],
            "unit" => $medicine["unit"],
            "category" => $medicine["category"],
            "quantityReceived" => (int) $detail["quantityReceived"],
            "remainingQty" => (int) $detail["remainingQty"],
            "expirationDate" => $detail["expirationDate"]
        ];
    }

    return $result;
}


// ======================================================
// RECORD STOCK RECEIVED
// ======================================================


function recordStockReceived($request)
{
    $supplier = trim($request["supplierName"] ?? "");
    $receivedDate = $request["receivedDate"] ?? "";
    $receivedBy = trim($request["receivedBy"] ?? "");
    $items = $request["items"] ?? [];

    if ($supplier === "") {
        throw new Exception("Supplier name is required.");
    }

    if ($receivedDate === "") {
        throw new Exception("Received date is required.");
    }

    if ($receivedBy === "") {
        throw new Exception("Received by is required.");
    }

    if (!is_array($items) || count($items) === 0) {
        throw new Exception("Add at least one medicine.");
    }

    // Use Philippine local date for expiration validation.
    $timezone = new DateTimeZone("Asia/Manila");

    $today = new DateTimeImmutable("today", $timezone);
    $cutoffDate = $today->modify("+30 days");

    $formattedItems = [];

    foreach ($items as $item) {
        $medicineID = trim($item["medicineID"] ?? "");

        $quantity = filter_var(
            $item["quantity"] ?? null,
            FILTER_VALIDATE_INT
        );

        $expirationDate = trim(
            $item["expirationDate"] ?? ""
        );

        if ($medicineID === "") {
            throw new Exception("A medicine ID is missing.");
        }

        if ($quantity === false || $quantity <= 0) {
            throw new Exception("Enter a valid medicine quantity.");
        }

        if ($expirationDate === "") {
            throw new Exception("An expiration date is missing.");
        }

        // Validate the exact YYYY-MM-DD date format.
        $expiration = DateTimeImmutable::createFromFormat(
            "!Y-m-d",
            $expirationDate,
            $timezone
        );

        if (
            !$expiration ||
            $expiration->format("Y-m-d") !== $expirationDate
        ) {
            throw new Exception(
                "Invalid expiration date for medicine: {$medicineID}."
            );
        }

        // Reject expired and near-expiry medicines.
        if ($expiration <= $cutoffDate) {
            throw new Exception(
                "Cannot receive medicine {$medicineID}. " .
                "Its expiration date is expired or within the next 30 days."
            );
        }

        $formattedItems[] = [
            "medicineID" => $medicineID,
            "quantity" => $quantity,
            "expirationDate" => $expirationDate
        ];
    }

    return databaseRequest(
        "POST",
        "rpc/tc_record_stock_received",
        [
            "p_supplier_name" => $supplier,
            "p_received_date" => $receivedDate,
            "p_received_by" => $receivedBy,
            "p_items" => $formattedItems
        ]
    );
}


// ======================================================
// RECORD MEDICINE DISPENSING
// ======================================================

function recordMedicineDispensing($request)
{
    $patientID = trim($request["patientID"] ?? "");
    $dispensedDate = $request["dispensedDate"] ?? "";
    $dispensedBy = trim($request["dispensedBy"] ?? "");
    $items = $request["items"] ?? [];

    if ($patientID === "") {
        throw new Exception("Please select a patient.");
    }

    if ($dispensedDate === "") {
        throw new Exception("Dispensing date is required.");
    }

    if ($dispensedBy === "") {
        throw new Exception("Dispensed by is required.");
    }

    if (!is_array($items) || count($items) === 0) {
        throw new Exception("Add at least one medicine.");
    }

    $formattedItems = [];

    foreach ($items as $item) {
        $medicineID = trim($item["medicineID"] ?? "");
        $quantity = filter_var(
            $item["quantity"] ?? null,
            FILTER_VALIDATE_INT
        );

        if ($medicineID === "") {
            throw new Exception("A medicine ID is missing.");
        }

        if ($quantity === false || $quantity <= 0) {
            throw new Exception("Enter a valid dispensing quantity.");
        }

        $formattedItems[] = [
            "medicineID" => $medicineID,
            "quantity" => $quantity
        ];
    }

    return databaseRequest(
        "POST",
        "rpc/tc_record_medicine_dispensing",
        [
            "p_patient_id" => $patientID,
            "p_dispensed_date" => $dispensedDate,
            "p_dispensed_by" => $dispensedBy,
            "p_items" => $formattedItems
        ]
    );
}


// ======================================================
// MAIN API ROUTER
// ======================================================

try {
    $method = $_SERVER["REQUEST_METHOD"];

    if ($method === "GET") {
        $resource = $_GET["resource"] ?? "transactions";

        switch ($resource) {
            case "transactions":
                sendResponse(true, getTransactions());
                break;

            case "medicines":
                sendResponse(true, getMedicines());
                break;

            case "patients":
                sendResponse(true, getPatients());
                break;

            case "households":
                sendResponse(true, getHouseholds());
                break;

            case "stock":
                sendResponse(true, getAvailableStock());
                break;

            default:
                sendResponse(false, null, "Unknown resource.", 404);
        }
    }


    if ($method === "POST") {
        $request = getRequestBody();
        $action = $request["action"] ?? "";

        switch ($action) {
            case "receive":
                $result = recordStockReceived($request);
                sendResponse(true, $result);
                break;

            case "dispense":
                $result = recordMedicineDispensing($request);
                sendResponse(true, $result);
                break;

            default:
                sendResponse(false, null, "Unknown transaction action.", 400);
        }
    }


    sendResponse(false, null, "Method not allowed.", 405);

} catch (Throwable $error) {
    error_log("TungkopCare Transactions API: " . $error->getMessage());

    sendResponse(
        false,
        null,
        $error->getMessage(),
        400
    );
}