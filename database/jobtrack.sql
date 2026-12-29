CREATE DATABASE IF NOT EXISTS jobtrack
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE jobtrack;

CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    job_title VARCHAR(100) DEFAULT '',
    phone VARCHAR(30) DEFAULT '',
    location VARCHAR(100) DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS jobs (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    company_name VARCHAR(150) NOT NULL,
    job_title VARCHAR(150) NOT NULL,
    location VARCHAR(150) DEFAULT '',
    job_type ENUM('Full-time', 'Internship', 'Part-time') NOT NULL DEFAULT 'Full-time',
    salary VARCHAR(100) DEFAULT '',
    application_date DATE NOT NULL,
    interview_date DATETIME NULL,
    status ENUM(
        'Applied',
        'Assessment',
        'Interview',
        'Selected',
        'Rejected',
        'Offer Received'
    ) NOT NULL DEFAULT 'Applied',
    job_description TEXT,
    company_website VARCHAR(255) DEFAULT '',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_jobs_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE,

    INDEX idx_jobs_user_id (user_id),
    INDEX idx_jobs_status (status),
    INDEX idx_jobs_company (company_name),
    INDEX idx_jobs_app_date (application_date),
    INDEX idx_jobs_interview_date (interview_date)
) ENGINE=InnoDB;

-- Demo Login: demo@jobtrack.io / password
INSERT INTO users (full_name, email, password_hash, job_title, phone, location)
VALUES (
    'Alex Mercer',
    'demo@jobtrack.io',
    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    'Full-Stack Software Engineer',
    '+1 (555) 234-8910',
    'San Francisco, CA'
);

SET @demo_user_id = LAST_INSERT_ID();

INSERT INTO jobs (
    user_id, company_name, job_title, location, job_type, salary,
    application_date, interview_date, status, job_description, company_website, notes
) VALUES
(
    @demo_user_id, 'Stripe', 'Frontend Engineer', 'Remote (US)', 'Full-time', '$145,000 - $165,000',
    DATE_SUB(CURDATE(), INTERVAL 2 DAY), DATE_ADD(NOW(), INTERVAL 3 DAY), 'Interview',
    'Build high-reliability payment dashboards and developer tools using React and TypeScript.',
    'https://stripe.com', 'Recruiter call went well. Prepare system design for checkout UI.'
),
(
    @demo_user_id, 'Linear', 'Product Engineer', 'Remote', 'Full-time', '$155,000',
    DATE_SUB(CURDATE(), INTERVAL 5 DAY), DATE_ADD(NOW(), INTERVAL 6 DAY), 'Interview',
    'Craft fast, keyboard-first interfaces for issue tracking and roadmap workflows.',
    'https://linear.app', 'Technical deep dive with hiring manager scheduled.'
),
(
    @demo_user_id, 'Vercel', 'Solutions Engineer', 'San Francisco, CA', 'Full-time', '$140,000',
    DATE_SUB(CURDATE(), INTERVAL 10 DAY), NULL, 'Offer Received',
    'Partner with enterprise teams to architect modern web deployments.',
    'https://vercel.com', 'Offer letter received! Reviewing equity package and start date.'
),
(
    @demo_user_id, 'Figma', 'Software Engineer Intern', 'New York, NY', 'Internship', '$55/hr',
    DATE_SUB(CURDATE(), INTERVAL 14 DAY), NULL, 'Assessment',
    'Work on multiplayer canvas performance and browser rendering pipelines.',
    'https://figma.com', 'Online coding assessment due this Friday.'
),
(
    @demo_user_id, 'Notion', 'Full-Stack Developer', 'San Francisco, CA', 'Full-time', '$150,000',
    DATE_SUB(CURDATE(), INTERVAL 18 DAY), NULL, 'Applied',
    'Develop collaborative editor blocks and real-time sync APIs.',
    'https://notion.so', 'Applied via employee referral.'
),
(
    @demo_user_id, 'Datadog', 'UI Engineer', 'Boston, MA', 'Full-time', '$135,000',
    DATE_SUB(CURDATE(), INTERVAL 25 DAY), NULL, 'Rejected',
    'Build high-density observability charts and log explorers.',
    'https://datadoghq.com', 'Feedback: strong React skills, wanted deeper Go backend experience.'
),
(
    @demo_user_id, 'Shopify', 'Backend PHP/API Developer', 'Remote', 'Part-time', '$75/hr',
    DATE_SUB(CURDATE(), INTERVAL 35 DAY), NULL, 'Selected',
    'Maintain partner integrations and webhook reliability pipelines.',
    'https://shopify.com', 'Final round cleared; awaiting formal offer paperwork.'
),
(
    @demo_user_id, 'Atlassian', 'React Developer', 'Austin, TX', 'Full-time', '$138,000',
    DATE_SUB(CURDATE(), INTERVAL 42 DAY), NULL, 'Applied',
    'Work on Jira Cloud board performance and accessibility.',
    'https://atlassian.com', 'Submitted updated portfolio link.'
);
