<?php
declare(strict_types=1);

require_once __DIR__ . '/../../middleware/auth.php';
requireMethod(['GET']);

$userId = requireAuth();
$pdo = getDB();

try {
    $summaryStmt = $pdo->prepare(
        "SELECT
            COUNT(*) AS total,
            SUM(CASE WHEN status = 'Applied' THEN 1 ELSE 0 END) AS applied,
            SUM(CASE WHEN status = 'Assessment' THEN 1 ELSE 0 END) AS assessment,
            SUM(CASE WHEN status = 'Interview' THEN 1 ELSE 0 END) AS interview,
            SUM(CASE WHEN status = 'Selected' THEN 1 ELSE 0 END) AS selected,
            SUM(CASE WHEN status = 'Offer Received' THEN 1 ELSE 0 END) AS offers,
            SUM(CASE WHEN status = 'Rejected' THEN 1 ELSE 0 END) AS rejected
         FROM jobs
         WHERE user_id = :user_id"
    );
    $summaryStmt->execute([':user_id' => $userId]);
    $rawSummary = $summaryStmt->fetch();

    $summary = [
        'total'      => (int) ($rawSummary['total'] ?? 0),
        'applied'    => (int) ($rawSummary['applied'] ?? 0),
        'assessment' => (int) ($rawSummary['assessment'] ?? 0),
        'interview'  => (int) ($rawSummary['interview'] ?? 0),
        'selected'   => (int) ($rawSummary['selected'] ?? 0),
        'offers'     => (int) ($rawSummary['offers'] ?? 0),
        'rejected'   => (int) ($rawSummary['rejected'] ?? 0),
    ];

    $statusBreakdown = [
        ['name' => 'Applied',        'value' => $summary['applied']],
        ['name' => 'Assessment',     'value' => $summary['assessment']],
        ['name' => 'Interview',      'value' => $summary['interview']],
        ['name' => 'Selected',       'value' => $summary['selected']],
        ['name' => 'Offer Received', 'value' => $summary['offers']],
        ['name' => 'Rejected',       'value' => $summary['rejected']],
    ];

    $trendStmt = $pdo->prepare(
        "SELECT
            DATE_FORMAT(application_date, '%Y-%m') AS month_key,
            DATE_FORMAT(application_date, '%b %Y') AS month_label,
            COUNT(*) AS applications
         FROM jobs
         WHERE user_id = :user_id
           AND application_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
         GROUP BY month_key, month_label
         ORDER BY month_key ASC"
    );
    $trendStmt->execute([':user_id' => $userId]);
    $monthlyTrend = array_map(static function ($row) {
        return [
            'month'        => $row['month_label'],
            'applications' => (int) $row['applications'],
        ];
    }, $trendStmt->fetchAll());

    $recentStmt = $pdo->prepare(
        'SELECT id, company_name, job_title, location, job_type, salary, application_date, status
         FROM jobs
         WHERE user_id = :user_id
         ORDER BY application_date DESC, created_at DESC
         LIMIT 5'
    );
    $recentStmt->execute([':user_id' => $userId]);
    $recentJobs = $recentStmt->fetchAll();

    $reminderStmt = $pdo->prepare(
        'SELECT id, company_name, job_title, interview_date, location, status
         FROM jobs
         WHERE user_id = :user_id
           AND interview_date IS NOT NULL
           AND interview_date >= NOW()
         ORDER BY interview_date ASC
         LIMIT 5'
    );
    $reminderStmt->execute([':user_id' => $userId]);
    $upcomingInterviews = $reminderStmt->fetchAll();

    sendJson([
        'success'             => true,
        'summary'             => $summary,
        'status_breakdown'    => $statusBreakdown,
        'monthly_trend'       => $monthlyTrend,
        'recent_jobs'         => $recentJobs,
        'upcoming_interviews' => $upcomingInterviews,
    ]);
} catch (Throwable $e) {
    sendJson(['success' => false, 'message' => 'Failed to load dashboard statistics.'], 500);
}
