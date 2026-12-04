<?php
header('Content-Type: application/json');

require_once dirname(__DIR__, 3) . '/database/db.php';

try {
    $database = new Database();
    $conn = $database->getConnection();

    $stmt = $conn->prepare("SELECT community_id, community_name, barangay, municipality, province, region, population, household_count, address, contact_person, contact_number, email, date_registered, status, remarks FROM ce_communities ORDER BY community_id ASC");
    $stmt->execute();

    echo json_encode([
        'success' => true,
        'data' => $stmt->fetchAll(PDO::FETCH_ASSOC)
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'data' => [],
        'message' => $e->getMessage()
    ]);
}
