<?php
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    respond(['user' => $_SESSION['user'] ?? null]);
}

function signIn(array $row): void
{
    session_regenerate_id(true);
    $_SESSION['user'] = [
        'role' => $row['account_role'],
        'customerId' => $row['customer_id'],
    ];
    respond(['user' => $_SESSION['user']]);
}

$data = input();
$action = $data['action'] ?? '';
$email = strtolower(trim((string) ($data['email'] ?? '')));
$password = (string) ($data['password'] ?? '');

if ($action === 'login') {

    if ($email === '' || $password === '') {
        fail('Email and password are required.');
    }

    $conn = db();
    $conn->beginTransaction();

    try {
        $stmt = $conn->prepare(
            "CALL sp_get_user_for_login(?, 'login_cursor')"
        );

        $stmt->execute([$email]);
        $stmt->closeCursor();

        $row = $conn->query(
            'FETCH ALL FROM "login_cursor"'
        )->fetch(PDO::FETCH_ASSOC);

        $conn->query('CLOSE "login_cursor"');
        $conn->commit();

        if (!$row || !password_verify($password, $row['password_hash'])) {
            fail('Wrong email or password.', 401);
        }

        signIn($row);
    } catch (Throwable $e) {
        if ($conn->inTransaction()) {
            $conn->rollBack();
        }

        error_log('Login Error: ' . $e->getMessage());

        fail('Login failed. Please try again.', 500);
    }
}


if ($action === 'register') {
    $name = trim((string) ($data['name'] ?? ''));

    if (
        $name === '' || strlen($name) > 100 || strlen($email) > 50
        || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8
    ) {
        fail('Enter a name, a valid email (up to 50 characters) and a password of 8 or more characters.');
    }

    $passwordHash = password_hash($password, PASSWORD_DEFAULT);

    $conn = db();
    $conn->beginTransaction();

    try {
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

        if (!$result || !isset($result['p_customer_id'])) {
            throw new RuntimeException(
                'Customer ID was not returned.'
            );
        }

        $id = (int) $result['p_customer_id'];

        $conn->commit();

        signIn([
            'account_role' => 'CUSTOMER',
            'customer_id' => $id
        ]);
    } catch (Throwable $e) {
        if ($conn->inTransaction()) {
            $conn->rollBack();
        }

        error_log('Registration Error: ' . $e->getMessage());

        fail('Registration failed. Please check your information.', 400);
    }
}

if ($action === 'logout') {
    $_SESSION = [];
    session_destroy();
    respond(['user' => null]);
}

fail('Unknown action.');
