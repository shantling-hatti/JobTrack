<?php
declare(strict_types=1);

require_once __DIR__ . '/../../middleware/auth.php';
requireMethod(['PUT', 'POST']);

$userId = requireAuth();
$pdo = getDB();
$input = getJsonInput();

$fullName        = trim((string) ($input['full_name'] ?? ''));
$jobTitle        = trim((string) ($input['job_title'] ?? ''));
$phone           = trim((string) ($input['phone'] ?? ''));
$location        = trim((string) ($input['location'] ?? ''));
$currentPassword = (string) ($input['current_password'] ?? '');
$newPassword     = (string) ($input['new_password'] ?? '');

if (strlen($fullName) < 2 || strlen($fullName) > 100) {
    sendJson(['success' => false, 'message' => 'Full name must be between 2 and 100 characters.'], 400);
}

try {
    $stmt = $pdo->prepare('SELECT password_hash FROM users WHERE id = :id LIMIT 1');
    $stmt->execute([':id' => $userId]);
    $userRow = $stmt->fetch();

    if (!$userRow) {
        sendJson(['success' => false, 'message' => 'User not found.'], 404);
    }

    if ($newPassword !== '') {
        if (strlen($newPassword) < 6) {
            sendJson(['success' => false, 'message' => 'New password must be at least 6 characters.'], 400);
        }
        if (!password_verify($currentPassword, $userRow['password_hash'])) {
            sendJson(['success' => false, 'message' => 'Current password is incorrect.'], 400);
        }

        $newHash = password_hash($newPassword, PASSWORD_DEFAULT);
        $updateStmt = $pdo->prepare(
            'UPDATE users
             SET full_name = :full_name, job_title = :job_title, phone = :phone,
                 location = :location, password_hash = :password_hash
             WHERE id = :id'
        );
        $updateStmt->execute([
            ':full_name'     => $fullName,
            ':job_title'     => $jobTitle,
            ':phone'         => $phone,
            ':location'      => $location,
            ':password_hash' => $newHash,
            ':id'            => $userId,
        ]);
    } else {
        $updateStmt = $pdo->prepare(
            'UPDATE users
             SET full_name = :full_name, job_title = :job_title, phone = :phone, location = :location
             WHERE id = :id'
        );
        $updateStmt->execute([
            ':full_name' => $fullName,
            ':job_title' => $jobTitle,
            ':phone'     => $phone,
            ':location'  => $location,
            ':id'        => $userId,
        ]);
    }

    $fetchStmt = $pdo->prepare(
        'SELECT id, full_name, email, job_title, phone, location, created_at FROM users WHERE id = :id'
    );
    $fetchStmt->execute([':id' => $userId]);

    sendJson([
        'success' => true,
        'message' => 'Profile updated successfully.',
        'user'    => $fetchStmt->fetch(),
    ]);
} catch (Throwable $e) {
    sendJson(['success' => false, 'message' => 'Failed to update profile.'], 500);
}
