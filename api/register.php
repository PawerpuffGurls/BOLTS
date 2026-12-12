<?php
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail('Invalid request method.', 405);
}

$data = input();

$name = trim((string) ($data['name'] ?? ''));
$email = strtolower(trim((string) ($data['email'] ?? '')));
$password = (string) ($data['password'] ?? '');

// Validate inputs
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

try {

    db()->beginTransaction();

    $stmt = query(
        'CALL sp_register_customer(?, ?, ?)',
        [$name, $email, $passwordHash]
    );

    $stmt->closeCursor();

    $customer = query(
        'SELECT customer_id
         FROM customers
         WHERE LOWER(email) = LOWER(?)',
        [$email]
    )->fetch();

    if (!$customer) {
        throw new RuntimeException('Customer registration failed.');
    }

    db()->commit();

    session_regenerate_id(true);

    $_SESSION['user'] = [
        'role' => 'CUSTOMER',
        'customerId' => (int) $customer['customer_id']
    ];

    respond([
        'user' => $_SESSION['user'],
        'message' => 'Account successfully created.'
    ]);

} catch (Throwable $e) {

    if (db()->inTransaction()) {
        db()->rollBack();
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
?>