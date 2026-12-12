<?php
include 'config.php';

header('Content-Type: application/json');

try {
    $query = "SELECT * FROM fn_get_all_product_types()";
    $stmt = $conn->prepare($query);
    $stmt->execute();

    $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "categories" => $categories
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "error" => "Failed to retrieve categories."
    ]);
}
?>