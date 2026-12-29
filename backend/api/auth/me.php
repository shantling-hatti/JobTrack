<?php
declare(strict_types=1);

require_once __DIR__ . '/../../middleware/auth.php';
requireMethod(['GET']);

$userId = requireAuth();

try {
    $pdo = getDB();
    $stmt = $pdo->prepare(
        'SELECT id, full_name, email, job_title, phone, location, created_at
         FROM users
         WHERE id = :id
         LIMIT 1'
    );
    $stmt->execute([':id' => $userId]);
    $user = $stmt->fetch();

    if (!$user) {
        $_SESSION = [];
        sendJson(['success' => false, 'message' => 'Session expired.'], 401);
    }

    sendJson([
        'success' => true,
        'user'    => $user,
    ]);
} catch (Throwable $e) {
    sendJson(['success' => false, 'message' => 'Failed to fetch user profile.'], 500);
}
