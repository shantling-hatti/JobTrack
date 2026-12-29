<?php
declare(strict_types=1);

require_once __DIR__ . '/../../middleware/auth.php';
requireMethod(['GET']);

$userId = requireAuth();
$pdo = getDB();

function sanitizeCsvCell(?string $value): string {
    $val = (string) ($value ?? '');
    if ($val !== '' && in_array($val[0], ['=', '+', '-', '@'], true)) {
        return "'" . $val;
    }
    return $val;
}

try {
    $stmt = $pdo->prepare(
        'SELECT company_name, job_title, location, job_type, salary,
                application_date, interview_date, status, company_website, notes
         FROM jobs
         WHERE user_id = :user_id
         ORDER BY application_date DESC'
    );
    $stmt->execute([':user_id' => $userId]);
    $rows = $stmt->fetchAll();

    $filename = 'jobtrack_applications_' . date('Y-m-d') . '.csv';
    header('Content-Type: text/csv; charset=utf-8');
    header("Content-Disposition: attachment; filename=\"{$filename}\"");

    $output = fopen('php://output', 'w');
    fputcsv($output, [
        'Company Name',
        'Job Title',
        'Location',
        'Job Type',
        'Salary',
        'Application Date',
        'Interview Date',
        'Status',
        'Company Website',
        'Notes',
    ]);

    foreach ($rows as $row) {
        fputcsv($output, [
            sanitizeCsvCell($row['company_name']),
            sanitizeCsvCell($row['job_title']),
            sanitizeCsvCell($row['location']),
            sanitizeCsvCell($row['job_type']),
            sanitizeCsvCell($row['salary']),
            sanitizeCsvCell($row['application_date']),
            sanitizeCsvCell($row['interview_date']),
            sanitizeCsvCell($row['status']),
            sanitizeCsvCell($row['company_website']),
            sanitizeCsvCell($row['notes']),
        ]);
    }

    fclose($output);
    exit;
} catch (Throwable $e) {
    sendJson(['success' => false, 'message' => 'Failed to export CSV.'], 500);
}
