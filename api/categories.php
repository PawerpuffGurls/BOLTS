<?php
require __DIR__ . '/db.php';
$conn = db();

header('Content-Type: application/json');

try {
    $conn->beginTransaction();

    $stmt = $conn->prepare("CALL sp_get_all_product_types('categories_cursor')");
    $stmt->execute();
    $stmt->closeCursor();

    $stmt = $conn->query('FETCH ALL FROM "categories_cursor"');

    $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $stmt->closeCursor();

    $conn->commit();

    echo json_encode([
        "categories" => $categories
    ]);
} catch (PDOException $e) {
    if ($conn->inTransaction()) {
        $conn->rollBack();
    }

    http_response_code(500);

    echo json_encode([
        "error" => "Failed to retrieve categories."
    ]);
}
