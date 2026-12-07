<?php
header('Content-Type: application/json');

require_once dirname(__DIR__, 3) . '/database/db.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
        exit;
    }

    $communityName = trim($_POST['community_name'] ?? '');
    $barangay = trim($_POST['barangay'] ?? '');
    $municipality = trim($_POST['municipality'] ?? '');
    $province = trim($_POST['province'] ?? '');
    $region = trim($_POST['region'] ?? '');
    $address = trim($_POST['address'] ?? '');
    $contactPerson = trim($_POST['contact_person'] ?? '');
    $contactNumber = trim($_POST['contact_number'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $dateRegistered = trim($_POST['date_registered'] ?? '');
    $status = trim($_POST['status'] ?? '');
    $remarks = trim($_POST['remarks'] ?? '');

    if ($communityName === '') {
        throw new InvalidArgumentException('Community name is required.');
    }

    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new InvalidArgumentException('Please enter a valid email address.');
    }

    if (!in_array($status, ['Proposed', 'Selected'], true)) {
        throw new InvalidArgumentException('Status must be Proposed or Selected.');
    }

    $population = trim($_POST['population'] ?? '');
    $householdCount = trim($_POST['household_count'] ?? '');

    if ($population !== '' && (!ctype_digit($population) || (int) $population < 0)) {
        throw new InvalidArgumentException('Population must be a valid number.');
    }
    if ($householdCount !== '' && (!ctype_digit($householdCount) || (int) $householdCount < 0)) {
        throw new InvalidArgumentException('Household count must be a valid number.');
    }

    $population = $population === '' ? null : (int) $population;
    $householdCount = $householdCount === '' ? null : (int) $householdCount;
    $dateRegistered = $dateRegistered === '' ? null : $dateRegistered;

    $database = new Database();
    $conn = $database->getConnection();

    $sql = "INSERT INTO ce_communities
        (community_name, barangay, municipality, province, region, population, household_count,
         address, contact_person, contact_number, email, date_registered, status, remarks)
        VALUES
        (:community_name, :barangay, :municipality, :province, :region, :population, :household_count,
         :address, :contact_person, :contact_number, :email, :date_registered, :status, :remarks)";

    $stmt = $conn->prepare($sql);
    $stmt->execute([
        ':community_name' => $communityName,
        ':barangay' => $barangay === '' ? null : $barangay,
        ':municipality' => $municipality === '' ? null : $municipality,
        ':province' => $province === '' ? null : $province,
        ':region' => $region === '' ? null : $region,
        ':population' => $population,
        ':household_count' => $householdCount,
        ':address' => $address === '' ? null : $address,
        ':contact_person' => $contactPerson === '' ? null : $contactPerson,
        ':contact_number' => $contactNumber === '' ? null : $contactNumber,
        ':email' => $email === '' ? null : $email,
        ':date_registered' => $dateRegistered,
        ':status' => $status,
        ':remarks' => $remarks === '' ? null : $remarks
    ]);

    echo json_encode([
        'success' => true,
        'id' => (int) $conn->lastInsertId()
    ]);
} catch (InvalidArgumentException $e) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
