<?php
require __DIR__ . '/db.php';
$conn = db();

// Admin: add, edit or delete a product (the admin page posts here).
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdmin();
    $data = input();

    if (($data['action'] ?? '') === 'delete') {
        query('CALL sp_delete_product(?)', [(int) ($data['id'] ?? 0)]);
        respond(['ok' => true]);
    }

    $fields = [
        trim((string) ($data['itemNo'] ?? '')),
        trim((string) ($data['name'] ?? '')),
        (int) ($data['category'] ?? 0),
        trim((string) ($data['image'] ?? '')) ?: null,
        $data['price'] ?? null,
        $data['stock'] ?? null,
    ];

    if (!empty($data['id'])) {
        query('CALL sp_update_products(?, ?, ?, ?, ?, ?, ?)', [(int) $data['id'], ...$fields]);
    } else {
        query('CALL sp_create_product(?, ?, ?, ?, ?, ?)', $fields);
    }
    respond(['ok' => true]);
}

header('Content-Type: application/json');

try {
    $conn->beginTransaction();

    $stmt = $conn->prepare("CALL sp_get_all_products('products_cursor')");
    $stmt->execute();
    $stmt->closeCursor();

    $stmt = $conn->query('FETCH ALL FROM "products_cursor"');

    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $stmt->closeCursor();

    $conn->commit();

    echo json_encode([
        "products" => $products
    ]);
} catch (PDOException $e) {
    if ($conn->inTransaction()) {
        $conn->rollBack();
    }

    http_response_code(500);

    echo json_encode([
        "error" => "Failed to retrieve products."
    ]);
}
