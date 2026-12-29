<?php
declare(strict_types=1);

require_once __DIR__ . '/../../middleware/auth.php';
requireMethod(['POST']);

$input = getJsonInput();
$email    = strtolower(trim((string) ($input['email'] ?? '')));
$password = (string) ($input['password'] ?? '');

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
    sendJson(['success' => false, 'message' => 'Valid email and password are required.'], 400);
}

try {
    $pdo = getDB();
    $stmt = $pdo->prepare(
        'SELECT id, full_name, email, password_hash, job_title, phone, location
         FROM users
         WHERE email = :email
         LIMIT 1'
    );
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        sendJson(['success' => false, 'message' => 'Invalid email or password.'], 401);
    }

    session_regenerate_id(true);
    $_SESSION['user_id'] = (int) $user['id'];

    unset($user['password_hash']);

    sendJson([
        'success' => true,
        'message' => 'Signed in successfully.',
        'user'    => $user,
    ]);
} catch (Throwable $e) {
    sendJson(['success' => false, 'message' => 'Login failed. Please try again.'], 500);
}
