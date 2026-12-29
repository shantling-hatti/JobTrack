<?php
declare(strict_types=1);

require_once __DIR__ . '/../../middleware/auth.php';
requireMethod(['POST']);

$input = getJsonInput();
$fullName = trim((string) ($input['full_name'] ?? ''));
$email    = strtolower(trim((string) ($input['email'] ?? '')));
$password = (string) ($input['password'] ?? '');

if (strlen($fullName) < 2 || strlen($fullName) > 100) {
    sendJson(['success' => false, 'message' => 'Full name must be between 2 and 100 characters.'], 400);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    sendJson(['success' => false, 'message' => 'Please provide a valid email address.'], 400);
}

if (strlen($password) < 6) {
    sendJson(['success' => false, 'message' => 'Password must be at least 6 characters long.'], 400);
}

try {
    $pdo = getDB();

    $checkStmt = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
    $checkStmt->execute([':email' => $email]);
    if ($checkStmt->fetch()) {
        sendJson(['success' => false, 'message' => 'An account with this email already exists.'], 409);
    }

    $passwordHash = password_hash($password, PASSWORD_DEFAULT);

    $insertStmt = $pdo->prepare(
        'INSERT INTO users (full_name, email, password_hash) VALUES (:full_name, :email, :password_hash)'
    );
    $insertStmt->execute([
        ':full_name'     => $fullName,
        ':email'         => $email,
        ':password_hash' => $passwordHash,
    ]);

    $userId = (int) $pdo->lastInsertId();

    session_regenerate_id(true);
    $_SESSION['user_id'] = $userId;

    sendJson([
        'success' => true,
        'message' => 'Account created successfully.',
        'user' => [
            'id'        => $userId,
            'full_name' => $fullName,
            'email'     => $email,
            'job_title' => '',
            'phone'     => '',
            'location'  => '',
        ],
    ], 201);
} catch (Throwable $e) {
    sendJson(['success' => false, 'message' => 'Registration failed. Please try again.'], 500);
}
