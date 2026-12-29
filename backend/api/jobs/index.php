<?php
declare(strict_types=1);

require_once __DIR__ . '/../../middleware/auth.php';
requireMethod(['GET', 'POST']);

$userId = requireAuth();
$pdo = getDB();

const ALLOWED_JOB_TYPES = ['Full-time', 'Internship', 'Part-time'];
const ALLOWED_STATUSES  = ['Applied', 'Assessment', 'Interview', 'Selected', 'Rejected', 'Offer Received'];

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $search  = trim((string) ($_GET['search'] ?? ''));
    $company = trim((string) ($_GET['company'] ?? ''));
    $title   = trim((string) ($_GET['job_title'] ?? ''));
    $status  = trim((string) ($_GET['status'] ?? ''));

    $sql = 'SELECT * FROM jobs WHERE user_id = :user_id';
    $params = [':user_id' => $userId];

    if ($search !== '') {
        $sql .= ' AND (company_name LIKE :search_company OR job_title LIKE :search_title OR location LIKE :search_loc)';
        $like = "%{$search}%";
        $params[':search_company'] = $like;
        $params[':search_title']   = $like;
        $params[':search_loc']     = $like;
    }

    if ($company !== '') {
        $sql .= ' AND company_name LIKE :company';
        $params[':company'] = "%{$company}%";
    }

    if ($title !== '') {
        $sql .= ' AND job_title LIKE :job_title';
        $params[':job_title'] = "%{$title}%";
    }

    if ($status !== '' && $status !== 'All' && in_array($status, ALLOWED_STATUSES, true)) {
        $sql .= ' AND status = :status';
        $params[':status'] = $status;
    }

    $sql .= ' ORDER BY application_date DESC, created_at DESC';

    try {
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $jobs = $stmt->fetchAll();

        sendJson([
            'success' => true,
            'jobs'    => $jobs,
        ]);
    } catch (Throwable $e) {
        sendJson(['success' => false, 'message' => 'Failed to load job applications.'], 500);
    }
}

$input = getJsonInput();

$companyName     = trim((string) ($input['company_name'] ?? ''));
$jobTitle        = trim((string) ($input['job_title'] ?? ''));
$location        = trim((string) ($input['location'] ?? ''));
$jobType         = trim((string) ($input['job_type'] ?? 'Full-time'));
$salary          = trim((string) ($input['salary'] ?? ''));
$applicationDate = trim((string) ($input['application_date'] ?? date('Y-m-d')));
$interviewDate   = trim((string) ($input['interview_date'] ?? ''));
$status          = trim((string) ($input['status'] ?? 'Applied'));
$jobDescription  = trim((string) ($input['job_description'] ?? ''));
$companyWebsite  = trim((string) ($input['company_website'] ?? ''));
$notes           = trim((string) ($input['notes'] ?? ''));

if ($companyName === '' || $jobTitle === '') {
    sendJson(['success' => false, 'message' => 'Company name and job title are required.'], 400);
}

if (!in_array($jobType, ALLOWED_JOB_TYPES, true)) {
    sendJson(['success' => false, 'message' => 'Invalid job type selected.'], 400);
}

if (!in_array($status, ALLOWED_STATUSES, true)) {
    sendJson(['success' => false, 'message' => 'Invalid application status selected.'], 400);
}

if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $applicationDate)) {
    sendJson(['success' => false, 'message' => 'Application date must be in YYYY-MM-DD format.'], 400);
}

if ($companyWebsite !== '' && !filter_var($companyWebsite, FILTER_VALIDATE_URL)) {
    sendJson(['success' => false, 'message' => 'Company website must be a valid URL (including https://).'], 400);
}

$formattedInterviewDate = null;
if ($interviewDate !== '') {
    $ts = strtotime($interviewDate);
    if ($ts === false) {
        sendJson(['success' => false, 'message' => 'Invalid interview date/time format.'], 400);
    }
    $formattedInterviewDate = date('Y-m-d H:i:s', $ts);
}

try {
    $stmt = $pdo->prepare(
        'INSERT INTO jobs (
            user_id, company_name, job_title, location, job_type, salary,
            application_date, interview_date, status, job_description, company_website, notes
        ) VALUES (
            :user_id, :company_name, :job_title, :location, :job_type, :salary,
            :application_date, :interview_date, :status, :job_description, :company_website, :notes
        )'
    );

    $stmt->execute([
        ':user_id'          => $userId,
        ':company_name'     => $companyName,
        ':job_title'        => $jobTitle,
        ':location'         => $location,
        ':job_type'         => $jobType,
        ':salary'           => $salary,
        ':application_date' => $applicationDate,
        ':interview_date'   => $formattedInterviewDate,
        ':status'           => $status,
        ':job_description'  => $jobDescription,
        ':company_website'  => $companyWebsite,
        ':notes'            => $notes,
    ]);

    $newId = (int) $pdo->lastInsertId();
    $fetchStmt = $pdo->prepare('SELECT * FROM jobs WHERE id = :id AND user_id = :user_id');
    $fetchStmt->execute([':id' => $newId, ':user_id' => $userId]);

    sendJson([
        'success' => true,
        'message' => 'Job application added successfully.',
        'job'     => $fetchStmt->fetch(),
    ], 201);
} catch (Throwable $e) {
    sendJson(['success' => false, 'message' => 'Failed to create job application.'], 500);
}
