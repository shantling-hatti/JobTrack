<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';

function sendJson(array $data, int $statusCode = 200): void {
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data);
    exit;
}

function getJsonInput(): array {
    $raw = file_get_contents('php://input');
    if (!$raw) {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function requireMethod(array $allowedMethods): void {
    if (!in_array($_SERVER['REQUEST_METHOD'], $allowedMethods, true)) {
        sendJson([
            'success' => false,
            'message' => 'Method not allowed.',
        ], 405);
    }
}

function requireAuth(): int {
    if (empty($_SESSION['user_id'])) {
        sendJson([
            'success' => false,
            'message' => 'Unauthorized. Please sign in to continue.',
        ], 401);
    }
    return (int) $_SESSION['user_id'];
}
