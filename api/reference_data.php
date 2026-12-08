
<?php

header("Content-Type: application/json");

require_once __DIR__ . "/../config/supabase.php";

// Allow local development access only.
$allowedAddresses = ["127.0.0.1", "::1"];
$remoteAddress = $_SERVER["REMOTE_ADDR"] ?? "";

if (!in_array($remoteAddress, $allowedAddresses, true)) {
    http_response_code(403);
    echo json_encode([
        "success" => false,
        "message" => "Access denied."
    ]);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Method not allowed."
    ]);
    exit;
}

$type = $_GET["type"] ?? "";

switch ($type) {

    case "puroks":
        $result = supabaseRequest(
            "GET",
            "tc_puroks",
            null,
            "select=*&is_active=eq.true&order=purok_name.asc"
        );
        break;

    case "immunization_schedule":
        $result = supabaseRequest(
            "GET",
            "tc_immunization_schedule",
            null,
            "select=*&is_active=eq.true&order=sort_order.asc"
        );
        break;

    default:
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "Invalid reference data type."
        ]);
        exit;
}

http_response_code($result["status"] ?? 500);
echo json_encode($result);