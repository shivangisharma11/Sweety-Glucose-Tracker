# Sweety – Blood Glucose Tracker

A full-stack blood glucose tracking application built with React, Node.js, Express and PostgreSQL. Sweety allows users to securely record and manage their daily blood glucose readings and monitor their glucose trends through daily and monthly reports.

## Features

### 1. Authentication
- User registration with name, email and password.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Protected routes and APIs.
- Users can only access and manage their own readings.

### 2. Blood Glucose Readings
- Add, view, update and delete glucose readings.
- Record readings in mg/dL.
- Four predefined reading slots:
  - Morning (Fasting)
  - After Breakfast
  - After Lunch
  - After Dinner

**Validation rules:**
- Glucose value is required.
- Value must be a whole number between 40 and 600 mg/dL.
- Only one reading is allowed per time slot per day.
- Maximum four readings are allowed per day.
- Future dates are not allowed.
- Validation is handled by the backend, with clear error messages displayed in the frontend.

### 3. Reports and Dashboard
- Daily glucose report for a selected date.
- Month-to-date report.
- Previous calendar month report.
- Highest, lowest and average glucose readings.
- Total number of readings.
- Daily report includes individual readings and their time slots.
- Friendly empty states when no readings are available.
- Interactive glucose trend chart using Recharts.
- Date selection for viewing historical reports.

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, React Router, Axios |
| UI | CSS, Lucide React |
| Charts | Recharts |
| Backend | Node.js, Express.js |
| Database | PostgreSQL 16 |
| Authentication | JWT, bcrypt |
| Database Setup | Docker Compose |
| Testing | Node.js built-in test runner |

## Project Structure

Sweety-Glucose-Tracker/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   └── package.json
│
├── server/
│   ├── database/
│   │   └── schema.sql
│   ├── scripts/
│   │   └── seed.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   │   └── server.js
│   │   └── app.js
│   ├── tests/
│   └── package.json
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md

## Prerequisites

Install the following before setting up the project:

- Node.js (v20 or later recommended)
- npm
- Docker Desktop
- Git

## Getting Started

Follow these steps to run Sweety locally.

### 1. Clone the repository

```bash
git clone https://github.com/shivangisharma11/Sweety-Glucose-Tracker.git

cd Sweety-Glucose-Tracker
```

### 2. Start PostgreSQL using Docker Compose

Make sure Docker Desktop is running.

From the project root, execute:

```bash
docker compose up -d postgres
```

This starts the PostgreSQL database container.

The database is exposed on port `5433` on the local machine.

### 3. Configure backend environment variables

Copy the example environment file into the server directory.

**Windows CMD:**

```cmd
copy .env.example server\.env
```

**macOS/Linux:**

```bash
cp .env.example server/.env
```

Configure `server/.env` with the required values:

```env
PORT=5000
DATABASE_URL=postgresql://postgres:sweety_dev_password@localhost:5433/sweety
JWT_SECRET=replace_with_a_secure_secret
NODE_ENV=development
```

**Important:**
- The database credentials must match the configuration in `docker-compose.yml`.
- Replace the JWT secret with a secure, randomly generated value.
- Never commit actual environment files or secrets to GitHub.

### 4. Initialize the database schema

Run the following command from the project root:

**Windows CMD:**

```cmd
docker exec -i sweety-postgres psql -U postgres -d sweety < server\database\schema.sql
```

This creates the required database tables and schema.

### 5. Install and run the backend

Open a terminal and navigate to the server directory:

```bash
cd server
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The backend API will be available at:

`http://localhost:5000`

Health check endpoint:

`http://localhost:5000/api/health`


### 6. Configure and run the frontend

Open another terminal and navigate to the client directory:

```bash
cd client
```

Create the frontend environment file from the example.

**Windows CMD:**

```cmd
copy .env.example .env
```

**macOS/Linux:**

```bash
cp .env.example .env
```

The frontend environment file contains:

```env
VITE_API_URL=http://localhost:5000/api
```

Install frontend dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

`http://localhost:5173`

## API Endpoints

All reading and report endpoints require a valid JWT access token in the Authorization header.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |

### Blood Glucose Readings

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/readings` | Retrieve all readings for the authenticated user |
| POST | `/api/readings` | Create a new reading |
| GET | `/api/readings/:id` | Retrieve a reading by ID |
| PUT | `/api/readings/:id` | Update an existing reading |
| DELETE | `/api/readings/:id` | Delete a reading |

### Reports

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/reports/daily?date=YYYY-MM-DD` | Retrieve the daily report |
| GET | `/api/reports/month-to-date?date=YYYY-MM-DD` | Retrieve the month-to-date report |
| GET | `/api/reports/previous-month?date=YYYY-MM-DD` | Retrieve the previous month's report |

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API health |

## Running Tests and Checks

### Backend Tests

Navigate to the server directory:

```bash
cd server
```

Run the automated test suite:

```bash
npm test
```

The backend uses Node.js's built-in test runner.

The automated test suite contains 16 test cases covering:

- Authentication middleware.
- Reading controller operations and validations.
- Report controller calculations and date ranges.

### Frontend Checks

Navigate to the client directory:

```bash
cd client
```

Run ESLint:

```bash
npm run lint
```

Create a production build:

```bash
npm run build
```

## Demo Account

A seed script is provided to create a demo user with sample blood glucose readings.

**Demo credentials:**

| Field | Value |
|---|---|
| Email | `demo@sweety.app` |
| Password | `Demo@12345` |

To populate the database with demo data, run the following commands from the project root:

```cmd
cd server
npm run seed
```

The seed script is idempotent, so running it multiple times does not create duplicate demo data.
## Notes

### Assumptions

- Each user can record a maximum of four glucose readings per day, with one reading allowed for each predefined time slot.
- Glucose values must be whole numbers between 40 and 600 mg/dL.
- Future reading dates are not allowed.
- Daily reports include readings recorded on the selected date.
- Month-to-date reports include readings from the first day of the selected month through the selected date.
- Monthly reports represent the complete previous calendar month relative to the selected date.
- Average glucose values are calculated using all readings within the selected date range and rounded to one decimal place.
- Users can only view, update and delete their own readings.
- The application records glucose readings but does not provide medical diagnoses or treatment recommendations.

### What I Would Improve With More Time

- **Authentication Security:** Implement refresh tokens, token rotation and session revocation for improved session management.
- **API Security:** Add rate limiting and strengthen protection against common API attacks.
- **Testing:** Expand test coverage with API integration tests, frontend component tests and end-to-end tests.
- **Performance:** Introduce Redis caching for frequently requested reports and pagination for larger reading histories.
- **Data Export:** Allow users to export their glucose readings and reports in CSV or PDF formats.
- **User Experience:** Further improve accessibility, mobile responsiveness and loading and error states.
- **Deployment:** Set up a production deployment pipeline with automated builds, environment-specific configuration and application monitoring.

## Author

**Shivangi Sharma**

GitHub: https://github.com/shivangisharma11