<?php
require __DIR__ . '/db.php';

const PAGE_SIZE = 20;
$user = requireUser();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $where = [];
    $params = [];
    $limit = '';
    $page = max(1, (int) ($_GET['page'] ?? 1));

    if (isset($_GET['all'])) {
        requireAdmin();
        if (!empty($_GET['status'])) {
            $where[] = 'o.status = ?';
            $params[] = $_GET['status'];
        }

        $limit = 'LIMIT ' . (PAGE_SIZE + 1) . ' OFFSET ' . (($page - 1) * PAGE_SIZE);
    } else {
        $where[] = 'o.customer_id = ?';
        $params[] = $user['customerId'];
    }

    $conn = db();

    $conn->beginTransaction();

    try {
        $stmt = $conn->prepare(
            "CALL sp_get_customer_orders(?, 'orders_cursor')"
        );

        $stmt->execute([$user['customerId']]);
        $stmt->closeCursor();

        $orders = $conn->query(
            'FETCH ALL FROM "orders_cursor"'
        )->fetchAll(PDO::FETCH_ASSOC);

        $conn->commit();
    } catch (PDOException $e) {
        if ($conn->inTransaction()) {
            $conn->rollBack();
        }

        throw $e;
    }

    $hasNext = $limit && count($orders) > PAGE_SIZE;
    respond(['orders' => $limit ? array_slice($orders, 0, PAGE_SIZE) : $orders, 'hasNext' => $hasNext]);
}

$data = input();

if (($data['action'] ?? '') === 'status') {
    requireAdmin();
    query('CALL sp_update_order_status(?, ?)', [(int) ($data['id'] ?? 0), (string) ($data['status'] ?? '')]);
    respond(['ok' => true]);
}


if (!$user['customerId']) {
    fail('Log in with a customer account to order.', 403);
}
$items = $data['items'] ?? [];
if (!is_array($items) || !$items) {
    fail('Your cart is empty.');
}
ksort($items);

$conn = db();
$conn->beginTransaction();

try {
    $stmt = $conn->prepare(
        "CALL sp_create_order(?, ?::JSONB, NULL)"
    );

    $stmt->execute([
        $user['customerId'],
        json_encode($items)
    ]);

    $orderId = $stmt->fetchColumn();
    $stmt->closeCursor();

    $conn->commit();

    respond(['id' => (int) $orderId]);

} catch (PDOException $e) {
    if ($conn->inTransaction()) {
        $conn->rollBack();
    }

    fail($e->getMessage(), 400);
}
