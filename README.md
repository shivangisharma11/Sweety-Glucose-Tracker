# Sweety – Blood Glucose Tracker

A full-stack blood glucose tracking application that allows users to record, manage, and monitor their glucose readings through a simple dashboard with daily and monthly reports.

## Features

### Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected routes and user-specific reading access.

### Blood Glucose Readings
- Add, view, update, and delete glucose readings.
- Four reading slots:
  - Morning Fasting
  - After Breakfast
  - After Lunch
  - After Dinner
- Input validation:
  - Glucose value must be an integer between 40 and 600 mg/dL.
  - Only one reading per time slot per day.
  - Maximum four readings per day.
  - Future dates are not allowed.

### Reports and Dashboard
- Daily glucose report.
- Month-to-date report.
- Previous-month report.
- Highest, lowest, and average glucose values.
- Total reading count.
- Glucose trend chart.
- Date selection for viewing historical reports.

## Tech Stack

**Frontend**
- React
- Vite
- React Router
- Axios
- Recharts
- Lucide React
- CSS

**Backend**
- Node.js
- Express.js
- PostgreSQL
- JWT
- bcrypt

**Database**
- PostgreSQL 16
- Docker Compose

## Project Structure

```text
Sweety-Glucose-Tracker/
│
├── client/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env
│
├── server/
│   ├── database/
│   │   └── schema.sql
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   └── app.js
│   └── package.json
│
├── docker-compose.yml
├── .env.example
└── README.md
```

## Prerequisites

Make sure you have installed:

- Node.js (v20 or later recommended)
- npm
- Docker Desktop
- Git

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/shivangisharma11/Sweety-Glucose-Tracker.git
cd Sweety-Glucose-Tracker
```

### 2. Start PostgreSQL

Start the database using Docker Compose from the project root:

```bash
docker compose up -d postgres
```

The PostgreSQL container is configured to run on port `5433` on your local machine.

### 3. Configure backend environment variables

Copy the example environment file into the server directory.

On Windows CMD:

```cmd
copy .env.example server\.env
```

Configure `server/.env`:

```env
PORT=5000
DATABASE_URL=postgresql://postgres:sweety_dev_password@localhost:5433/sweety
JWT_SECRET=replace_with_a_secure_secret
NODE_ENV=development
```

The database password must match the password configured in `docker-compose.yml`.

Generate your own secure JWT secret before using the application.

### 4. Set up the database schema

Run the following command from the project root:

```cmd
docker exec -i sweety-postgres psql -U postgres -d sweety < server\database\schema.sql
```

### 5. Install and start the backend

```cmd
cd server
npm install
npm run dev
```

The backend API runs at:

`http://localhost:5000`

Health check:

`http://localhost:5000/api/health`

### 6. Configure and start the frontend

Open a new terminal from the project root.

```cmd
cd client
```

Create a `.env` file containing:

```env
VITE_API_URL=http://localhost:5000/api
```

Install dependencies and start the frontend:

```cmd
npm install
npm run dev
```

Open the local URL displayed by Vite, usually:

`http://localhost:5173`

## API Endpoints

All reading and report endpoints require a valid JWT access token in the Authorization header.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |

### Readings

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/readings` | Get all readings |
| POST | `/api/readings` | Create a reading |
| GET | `/api/readings/:id` | Get a reading by ID |
| PUT | `/api/readings/:id` | Update a reading |
| DELETE | `/api/readings/:id` | Delete a reading |

### Reports

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/reports/daily?date=YYYY-MM-DD` | Daily report |
| GET | `/api/reports/month-to-date?date=YYYY-MM-DD` | Month-to-date report |
| GET | `/api/reports/previous-month?date=YYYY-MM-DD` | Previous-month report |

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API status |

## Running Checks

### Frontend

Run from the `client` directory:

```bash
npm run lint
npm run build
```

### Backend

Run from the `server` directory:

```bash
npm test
```

The backend test command is configured with Node's built-in test runner. Automated backend test cases are still to be added.

## Notes

- Each user's readings are protected and accessible only through their authenticated account.
- Passwords are stored as bcrypt hashes.
- Reading values are recorded in mg/dL.
- The application uses PostgreSQL for persistent storage.
- Environment files containing credentials and secrets should never be committed to Git.

## Author

Developed by **Shivangi Sharma**.