# Student Management System

A full-stack (MERN) web app where an admin logs in and manages student records: add, view, update and delete.

## Features

- **Admin login** with JWT authentication (tokens expire after 1 hour)
- **Automatic logout** when the token expires or is invalid
- **Student records**: name, roll number, email, phone, age and course
- **Add, view, update and delete** students
- **Validation** on both the form and the server:
  - roll number, email and phone must be unique
  - phone must be 7–15 digits, optionally starting with `+`
  - age must be between 1 and 120
- **Clear error messages** (for example "A student with this roll already exists")
- **Protected API**: every student route requires a valid token
- **Admin account created automatically** from environment variables on first start

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | React 19, React Router 7, Axios, Create React App |
| Backend  | Node.js, Express 4 |
| Database | MongoDB with Mongoose 7 |
| Auth     | JSON Web Tokens (`jsonwebtoken`), password hashing (`bcryptjs`) |
| Testing  | Jest, React Testing Library |

## Project Structure

```
.
├── backend/
│   ├── middleware/auth.js     # JWT check for protected routes
│   ├── models/                # Admin and Student schemas
│   ├── routes/                # /api/login and /api/students
│   ├── seedAdmin.js           # creates the admin account on startup
│   ├── server.js              # Express app entry point
│   └── .env.example           # template for environment variables
└── frontend/                  # React app
    └── src/
        ├── api.js             # shared Axios client (token + auto logout)
        ├── Layout/Navbar.jsx
        └── pages/             # Login, StudentList, AddStudent, UpdateStudent
```

## Setup

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer
- [MongoDB](https://www.mongodb.com/try/download/community) running locally, or a MongoDB Atlas connection string

### 1. Clone the repository

```bash
git clone https://github.com/Aditya1620-o/student-management-system.git
cd student-management-system
```

### 2. Configure environment variables

Copy the template and fill in your own values:

```bash
cd backend
cp .env.example .env
```

The backend `.env` needs these variables:

| Variable         | Purpose |
|------------------|---------|
| `MONGO_URI`      | MongoDB connection string |
| `JWT_SECRET`     | Secret key used to sign login tokens (use a long random string) |
| `PORT`           | Port the backend listens on (the frontend expects `5000`) |
| `ADMIN_EMAIL`    | Email of the admin account created on first start |
| `ADMIN_PASSWORD` | Password of the admin account created on first start |

> Never commit your real `.env` file. It is already listed in `.gitignore`.

### 3. Install and start the backend

```bash
npm install
npm start          # or: npm run dev   (auto-restarts with nodemon)
```

The API runs at `http://localhost:5000`. On first start it creates the admin account from `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

### 4. Install and start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm start
```

The app opens at `http://localhost:3000`. Log in with your admin email and password.

### 5. Run the tests

```bash
cd frontend
npm test
```

## API Endpoints

All `/api/students` routes need the header `Authorization: Bearer <token>`.

| Method | Endpoint            | Description |
|--------|---------------------|-------------|
| POST   | `/api/login`        | Log in; returns a token |
| GET    | `/api/students`     | List all students |
| GET    | `/api/students/:id` | Get one student |
| POST   | `/api/students`     | Add a student |
| PUT    | `/api/students/:id` | Update a student |
| DELETE | `/api/students/:id` | Delete a student |
