<?php
require __DIR__ . '/db.php';

const PAGE_SIZE = 20;

requireAdmin();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {

    if (isset($_GET['id'])) {
        $orderId = (int) $_GET['id'];

        if ($orderId <= 0) {
            fail('Invalid order ID.');
        }

        $conn = db();
        $conn->beginTransaction();

        try {
            $stmt = $conn->prepare(
                "CALL sp_get_order_details(?, 'order_details')"
            );

            $stmt->execute([$orderId]);
            $stmt->closeCursor();

            $details = $conn
                ->query('FETCH ALL FROM "order_details"')
                ->fetchAll(PDO::FETCH_ASSOC);

            $conn->commit();

            if (!$details) {
                fail('Order not found.', 404);
            }

            $first = $details[0];

            $items = array_map(function ($row) {
                return [
                    'product_name' => $row['product_name'],
                    'unit_price' => $row['unit_price'],
                    'quantity' => $row['quantity'],
                    'subtotal' => $row['subtotal']
                ];
            }, $details);

            respond([
                'order' => [
                    'id' => $first['order_id'],
                    'date' => $first['order_date'],
                    'status' => $first['status'],
                    'total' => $first['total_amount']
                ],
                'customer' => [
                    'name' => $first['customer_name'],
                    'email' => $first['email'],
                    'date_registered' => $first['date_registered']
                ],
                'items' => $items
            ]);

        } catch (PDOException $e) {
            if ($conn->inTransaction()) {
                $conn->rollBack();
            }

            throw $e;
        }
    }

    $status = trim($_GET['status'] ?? '');
    $status = $status !== '' ? strtoupper($status) : null;

    $page = max(1, (int) ($_GET['page'] ?? 1));
    $limit = PAGE_SIZE + 1;
    $offset = ($page - 1) * PAGE_SIZE;

    $conn = db();
    $conn->beginTransaction();

    try {
        $stmt = $conn->prepare(
            "CALL sp_get_all_orders(?, ?, ?, 'admin_orders')"
        );

        $stmt->execute([$status, $limit, $offset]);
        $stmt->closeCursor();

        $orders = $conn
            ->query('FETCH ALL FROM "admin_orders"')
            ->fetchAll(PDO::FETCH_ASSOC);

        $conn->commit();

        $hasNext = count($orders) > PAGE_SIZE;

        respond([
            'orders' => array_slice($orders, 0, PAGE_SIZE),
            'hasNext' => $hasNext
        ]);

    } catch (PDOException $e) {
        if ($conn->inTransaction()) {
            $conn->rollBack();
        }

        throw $e;
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = input();

    if (($data['action'] ?? '') === 'status') {
        $id = (int) ($data['id'] ?? 0);
        $status = strtoupper(trim($data['status'] ?? ''));

        query(
            'CALL sp_update_order_status(?, ?)',
            [$id, $status]
        );

        respond(['ok' => true]);
    }
}

fail('Invalid request method.', 405);