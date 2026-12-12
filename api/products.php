<?php
include 'config.php';

header('Content-Type: application/json');

try {
    $query = "SELECT * FROM fn_get_all_products()";

    $stmt = $conn->prepare($query);
    $stmt->execute();

    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "products" => $products
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "error" => "Failed to retrieve products."
    ]);
}
?>