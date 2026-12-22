# Student Management System

A full-stack (MERN) web app where an admin logs in and manages student records: add, view, update, delete, search and browse page by page.

## Features

- **Admin login** with JWT authentication (tokens expire after 1 hour)
- **Automatic logout** when the token expires or is invalid
- **Student records**: name, roll number, email, phone, age and course
- **Add, view, update and delete** students
- **Search** by name, roll number or course (search starts as you type)
- **Pagination**: 10 students per page with Previous / Next buttons, done in the backend
- **Search and pagination work together**: results are filtered first, then split into pages
- **Validation** on both the form and the server:
  - roll number, email and phone must be unique
  - phone must be 7–15 digits, optionally starting with `+`
  - age must be between 1 and 120
- **Clear error messages** shown in the page (for example "A student with this roll already exists")
- **Delete confirmation popup** inside the app, showing the student's name
- **Clean, responsive admin dashboard design**: works on phones, with visible keyboard focus and readable contrast
- **Protected API**: every student route requires a valid token
- **Admin account created automatically** from environment variables on first start

## Screenshots

### Login
![Login page](docs/screenshots/login.png)

### Student list
![Student list with search and pagination](docs/screenshots/student-list.png)

### Delete confirmation
![Delete confirmation popup](docs/screenshots/delete-popup.png)

### Add student
![Add student form](docs/screenshots/add-student.png)

### Edit student
![Edit student form](docs/screenshots/edit-student.png)

### Keyboard focus
![Keyboard focus outline on the Logout button](docs/screenshots/keyboard-focus.png)

### Mobile

| Login | Student list | Add student |
|:---:|:---:|:---:|
| <img src="docs/screenshots/mobile-login.png" alt="Login on mobile" width="250"> | <img src="docs/screenshots/mobile-student-list.png" alt="Student list on mobile" width="250"> | <img src="docs/screenshots/mobile-add-student.png" alt="Add student on mobile" width="250"> |

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | React 19, React Router 7, Axios, Create React App, plain CSS (Inter font) |
| Backend  | Node.js, Express 4 |
| Database | MongoDB with Mongoose 7 |
| Auth     | JSON Web Tokens (`jsonwebtoken`), password hashing (`bcryptjs`) |
| Testing  | Node test runner (API), Jest + React Testing Library (frontend) |

## Project Structure

```
.
├── backend/
│   ├── middleware/auth.js     # JWT check for protected routes
│   ├── models/                # Admin and Student schemas
│   ├── routes/                # /api/login and /api/students
│   ├── seedAdmin.js           # creates the admin account on startup
│   ├── server.js              # Express app entry point
│   ├── tests/api.test.js      # end-to-end API tests
│   └── .env.example           # template for environment variables
└── frontend/                  # React app
    └── src/
        ├── api.js             # shared Axios client (token + auto logout)
        ├── components/        # ConfirmDialog (delete popup)
        ├── css/               # global.css holds the colour variables
        ├── Layout/Navbar.jsx
        └── pages/             # Login, StudentList, AddStudent, UpdateStudent, StudentForm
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

**Backend API tests.** Keep the backend running (step 3), then in another terminal:

```bash
cd backend
npm test
```

They test login, add, view, update, delete, search and pagination with 25 fake students and delete them afterwards.

**Frontend tests.**

```bash
cd frontend
npm test
```

## API Endpoints

All `/api/students` routes need the header `Authorization: Bearer <token>`.

| Method | Endpoint            | Description |
|--------|---------------------|-------------|
| POST   | `/api/login`        | Log in; returns a token |
| GET    | `/api/students`     | List students (with search and pagination) |
| GET    | `/api/students/:id` | Get one student |
| POST   | `/api/students`     | Add a student |
| PUT    | `/api/students/:id` | Update a student |
| DELETE | `/api/students/:id` | Delete a student |

### Search and pagination

`GET /api/students` accepts these optional query parameters:

| Parameter | Default | Description |
|-----------|---------|-------------|
| `search`  | none    | Matches name or course (partial, not case-sensitive) or the exact roll number |
| `page`    | `1`     | Page number to return |
| `limit`   | `10`    | Students per page (maximum 100) |

Example: `GET /api/students?search=physics&page=2&limit=10`

```json
{
  "students": [ /* up to 10 students, sorted by roll number */ ],
  "page": 2,
  "limit": 10,
  "total": 25,
  "totalPages": 3
}
```
