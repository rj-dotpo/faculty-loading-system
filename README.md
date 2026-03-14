# St. Catherine of Siena Parish - Church Monitoring System

A web-based system for monitoring baptized Catholics by Barangay and MSK (Munting Sambayanang Kristiyano).

## Features

- Role-based login (Admin, Encoder/MSK Leader)
- Barangay management (add/edit/delete)
- MSK group management and leader assignment
- Baptized member registration and filtering
- Dashboard with totals per parish, barangay, and MSK group
- Reports page with Excel and PDF export

## Tech Stack

- Frontend: HTML, CSS, JavaScript + Bootstrap + Chart.js
- Backend: Node.js + Express
- Database: MySQL

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy env file:
   ```bash
   cp .env.example .env
   ```
3. Create and seed database:
   - Run `database/schema.sql` in MySQL.
4. Start the app:
   ```bash
   npm start
   ```
5. Open `http://localhost:3000`.

## Default Admin

- Username: `admin`
- Password: `admin123`

> Change the default admin password immediately after first login.
