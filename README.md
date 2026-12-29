# JobTrack – Job Application Management System

A full-stack SaaS web application for tracking job applications, interviews, offers, and analytics.

## Tech Stack
- **Frontend:** React.js (Vite), Tailwind CSS, Lucide React, Recharts
- **Backend:** PHP 8+ REST API (PDO Prepared Statements, Session Auth)
- **Database:** MySQL (`jobtrack`)

## Setup Instructions (XAMPP)

### 1. Place the Project in XAMPP
1. Extract this ZIP so the folder is located at:
   `C:\xampp\htdocs\jobtrack`
2. Open **XAMPP Control Panel** and start **Apache** and **MySQL**.

### 2. Import the MySQL Database
1. Open [http://localhost/phpmyadmin](http://localhost/phpmyadmin).
2. Click **Import** in the top menu.
3. Choose `C:\xampp\htdocs\jobtrack\database\jobtrack.sql` and click **Import / Go**.
4. Verify the `jobtrack` database is created with `users` and `jobs` tables.

> **Database Config:** By default, `backend/config/database.php` connects to `127.0.0.1`, user `root`, empty password `""` (XAMPP default). Update it if your MySQL credentials differ.

### 3. Install & Run the React Frontend
1. Open a terminal in `C:\xampp\htdocs\jobtrack\frontend`:
   ```bash
   cd C:\xampp\htdocs\jobtrack\frontend
   npm install
   npm run dev
   ```
2. Open the URL shown in the terminal (default: `http://localhost:5173`).

### 4. Demo Account
- **Email:** `demo@jobtrack.io`
- **Password:** `password`

Or register a brand new account directly from the Sign Up page.
