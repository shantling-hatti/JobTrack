<?php
declare(strict_types=1);

require_once __DIR__ . '/../../middleware/auth.php';
requireMethod(['GET', 'PUT', 'DELETE']);

$userId = requireAuth();
$pdo = getDB();

$jobId = isset($_GET['id']) ? (int) $_GET['id'] : 0;
if ($jobId <= 0) {
    sendJson(['success' => false, 'message' => 'Valid job ID is required.'], 400);
}

const ALLOWED_JOB_TYPES = ['Full-time', 'Internship', 'Part-time'];
const ALLOWED_STATUSES  = ['Applied', 'Assessment', 'Interview', 'Selected', 'Rejected', 'Offer Received'];

$checkStmt = $pdo->prepare('SELECT * FROM jobs WHERE id = :id AND user_id = :user_id LIMIT 1');
$checkStmt->execute([':id' => $jobId, ':user_id' => $userId]);
$existingJob = $checkStmt->fetch();

if (!$existingJob) {
    sendJson(['success' => false, 'message' => 'Job application not found.'], 404);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    sendJson(['success' => true, 'job' => $existingJob]);
}

if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    try {
        $delStmt = $pdo->prepare('DELETE FROM jobs WHERE id = :id AND user_id = :user_id');
        $delStmt->execute([':id' => $jobId, ':user_id' => $userId]);
        sendJson(['success' => true, 'message' => 'Job application deleted.']);
    } catch (Throwable $e) {
        sendJson(['success' => false, 'message' => 'Failed to delete job application.'], 500);
    }
}

$input = getJsonInput();

$companyName     = trim((string) ($input['company_name'] ?? $existingJob['company_name']));
$jobTitle        = trim((string) ($input['job_title'] ?? $existingJob['job_title']));
$location        = trim((string) ($input['location'] ?? $existingJob['location']));
$jobType         = trim((string) ($input['job_type'] ?? $existingJob['job_type']));
$salary          = trim((string) ($input['salary'] ?? $existingJob['salary']));
$applicationDate = trim((string) ($input['application_date'] ?? $existingJob['application_date']));
$interviewDate   = array_key_exists('interview_date', $input)
    ? trim((string) ($input['interview_date'] ?? ''))
    : (string) ($existingJob['interview_date'] ?? '');
$status          = trim((string) ($input['status'] ?? $existingJob['status']));
$jobDescription  = trim((string) ($input['job_description'] ?? $existingJob['job_description']));
$companyWebsite  = trim((string) ($input['company_website'] ?? $existingJob['company_website']));
$notes           = trim((string) ($input['notes'] ?? $existingJob['notes']));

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
    sendJson(['success' => false, 'message' => 'Company website must be a valid URL.'], 400);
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
    $updateStmt = $pdo->prepare(
        'UPDATE jobs SET
            company_name = :company_name,
            job_title = :job_title,
            location = :location,
            job_type = :job_type,
            salary = :salary,
            application_date = :application_date,
            interview_date = :interview_date,
            status = :status,
            job_description = :job_description,
            company_website = :company_website,
            notes = :notes
         WHERE id = :id AND user_id = :user_id'
    );

    $updateStmt->execute([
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
        ':id'               => $jobId,
        ':user_id'          => $userId,
    ]);

    $fetchStmt = $pdo->prepare('SELECT * FROM jobs WHERE id = :id AND user_id = :user_id');
    $fetchStmt->execute([':id' => $jobId, ':user_id' => $userId]);

    sendJson([
        'success' => true,
        'message' => 'Job application updated successfully.',
        'job'     => $fetchStmt->fetch(),
    ]);
} catch (Throwable $e) {
    sendJson(['success' => false, 'message' => 'Failed to update job application.'], 500);
}
