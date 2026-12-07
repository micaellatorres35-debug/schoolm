<?php
header('Content-Type: application/json');

require_once dirname(__DIR__, 3) . '/database/db.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
        exit;
    }

    $communityId = filter_var($_POST['community_id'] ?? null, FILTER_VALIDATE_INT);
    $status = trim($_POST['status'] ?? '');

    if ($communityId === false || $communityId <= 0) {
        throw new InvalidArgumentException('A valid community_id is required.');
    }

    if (!in_array($status, ['Selected', 'Proposed', 'Inactive'], true)) {
        throw new InvalidArgumentException('Status must be Selected, Proposed, or Inactive.');
    }

    $database = new Database();
    $conn = $database->getConnection();

    $sql = "UPDATE ce_communities SET status = :status WHERE community_id = :id";
    $stmt = $conn->prepare($sql);
    $stmt->execute([
        ':status' => $status,
        ':id' => (int) $communityId
    ]);

    echo json_encode([
        'success' => true,
        'message' => 'Status updated.'
    ]);
} catch (InvalidArgumentException $e) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
