<?php
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail('Invalid request method.', 405);
}

$data = input();

$name = trim((string) ($data['name'] ?? ''));
$email = strtolower(trim((string) ($data['email'] ?? '')));
$password = (string) ($data['password'] ?? '');

if ($name === '' || strlen($name) > 100) {
    fail('Please enter a valid name.');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 50) {
    fail('Please enter a valid email address.');
}

if (strlen($password) < 8) {
    fail('Password must be at least 8 characters.');
}

$passwordHash = password_hash($password, PASSWORD_DEFAULT);

$conn = db();

try {

    $conn->beginTransaction();

    $stmt = $conn->prepare(
        'CALL sp_register_customer(?, ?, ?, NULL::INTEGER)'
    );

    $stmt->execute([
        $name,
        $email,
        $passwordHash
    ]);

    $result = $stmt->fetch(PDO::FETCH_ASSOC);

    $stmt->closeCursor();

    if (
        !$result ||
        !isset($result['p_customer_id']) ||
        !$result['p_customer_id']
    ) {
        throw new RuntimeException(
            'Customer ID was not returned by the procedure.'
        );
    }

        $customerId = (int) $result['p_customer_id'];

    $conn->commit();

    session_regenerate_id(true);

    $_SESSION['user'] = [
        'role' => 'CUSTOMER',
        'customerId' => $customerId
    ];

    respond([
        'user' => $_SESSION['user'],
        'message' => 'Account successfully created.'
    ]);
} catch (Throwable $e) {

    if ($conn->inTransaction()) {
        $conn->rollBack();
    }

    $state = $e instanceof PDOException
        ? ($e->errorInfo[0] ?? $e->getCode())
        : '';

    if ($state === '23505') {
        fail('Email or username is already registered.', 409);
    }

    if ($state === 'P0001') {
        $message = $e instanceof PDOException
            ? ($e->errorInfo[2] ?? '')
            : '';

        if (preg_match('/ERROR:\s*(.*)/', $message, $matches)) {
            fail(trim($matches[1]));
        }

        fail('Registration information is invalid.');
    }

    error_log((string) $e);
    fail('Registration failed. Please try again.', 500);
}
