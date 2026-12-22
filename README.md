# Student Management System

A full-stack (MERN) web app where an admin logs in and manages student records: add, view, update, delete, search and browse page by page.

## Live Demo

**[student-management-system-ochre-three.vercel.app](https://student-management-system-ochre-three.vercel.app)**

> The backend runs on Render's free plan, which sleeps when unused. The first load can take about a minute while it wakes up; after that it's fast.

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
- **Login rate limit**: after 10 failed logins in 15 minutes, that IP address must wait (stops password guessing)
- **CORS allow-list**: only `localhost:3000` and your deployed frontend can call the API from a browser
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
| Frontend | React 19, React Router 7, Axios, Create React App, plain CSS (Inter font); deployed on Vercel |
| Backend  | Node.js, Express 4; deployed on Render |
| Database | MongoDB with Mongoose 7 (MongoDB Atlas in production) |
| Auth     | JSON Web Tokens (`jsonwebtoken`), password hashing (`bcryptjs`), login rate limit (`express-rate-limit`) |
| Testing  | Node test runner (API), Jest + React Testing Library (frontend) |

## Project Structure

```
.
├── backend/
│   ├── middleware/
│   │   ├── auth.js            # JWT check for protected routes
│   │   └── loginLimiter.js    # limits failed login attempts
│   ├── models/                # Admin and Student schemas
│   ├── routes/                # /api/login and /api/students
│   ├── seedAdmin.js           # creates the admin account on startup
│   ├── server.js              # Express app entry point
│   ├── tests/                 # API and rate-limit tests
│   └── .env.example           # template for environment variables
└── frontend/                  # React app
    ├── vercel.json            # lets Vercel serve pages like /students on refresh
    ├── .env.example           # REACT_APP_API_URL for the deployed backend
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
| `FRONTEND_URL`   | Deployed frontend address allowed by CORS (leave empty locally) |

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

Locally the frontend needs no `.env`: requests to `/api` are forwarded to `http://localhost:5000` by the `proxy` setting in `frontend/package.json`.

### 5. Run the tests

**Backend API tests.** Keep the backend running (step 3), then in another terminal:

```bash
cd backend
npm test
```

They test the health check, CORS, login, add, view, update, delete, search and pagination with 25 fake students, and delete them afterwards. The login rate limit is tested on a separate mini server, so your admin login is never blocked.

**Frontend tests.**

```bash
cd frontend
npm test
```

## Deployment

The app is deployed in three parts:

| Part     | Service       | Folder      |
|----------|---------------|-------------|
| Database | MongoDB Atlas | none        |
| Backend  | Render        | `backend/`  |
| Frontend | Vercel        | `frontend/` |

Do the steps in this order, because each part needs the address of the one before it.

### 1. Database: MongoDB Atlas

1. Create a free account at [mongodb.com/atlas](https://www.mongodb.com/atlas) and create a free **M0** cluster.
2. **Database Access** → add a database user with a username and a strong password.
3. **Network Access** → add `0.0.0.0/0` (allow from anywhere). Render's free plan has no fixed IP address, so this is needed; the database password still protects it.
4. **Connect** → **Drivers** → copy the connection string and add the database name before the `?`:
   ```
   mongodb+srv://<user>:<password>@<cluster>.mongodb.net/student-management?retryWrites=true&w=majority
   ```
   If the password contains special characters such as `@` or `#`, [URL-encode](https://www.urlencoder.org/) it.

### 2. Backend: Render

1. At [render.com](https://render.com), choose **New** → **Web Service** and connect this GitHub repository.
2. Settings:

   | Setting           | Value          |
   |-------------------|----------------|
   | Root Directory    | `backend`      |
   | Runtime           | Node           |
   | Build Command     | `npm install`  |
   | Start Command     | `npm start`    |
   | Health Check Path | `/api/health`  |

3. **Environment variables** (don't set `PORT`; Render sets it automatically):

   | Variable         | Value |
   |------------------|-------|
   | `MONGO_URI`      | Your Atlas connection string from step 1 |
   | `JWT_SECRET`     | A long random string, e.g. from `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
   | `ADMIN_EMAIL`    | The admin's email |
   | `ADMIN_PASSWORD` | A strong admin password |
   | `FRONTEND_URL`   | Leave empty for now; you set it in step 4 |

4. Deploy. Your backend address looks like `https://your-backend.onrender.com`. Check that `https://your-backend.onrender.com/api/health` shows `{"status":"ok"}`.

> On Render's free plan the server sleeps when unused, so the first request after a while can take about a minute.

### 3. Frontend: Vercel

1. At [vercel.com](https://vercel.com), choose **Add New** → **Project** and import this GitHub repository.
2. Set **Root Directory** to `frontend`. Vercel detects Create React App by itself (build command `npm run build`, output folder `build`).
3. **Environment variable**:

   | Variable            | Value |
   |---------------------|-------|
   | `REACT_APP_API_URL` | Your Render address, e.g. `https://your-backend.onrender.com` (no `/api` at the end) |

4. Deploy. Your frontend address looks like `https://your-app.vercel.app`.

`frontend/vercel.json` sends every page address to `index.html`, so refreshing `/students` loads the app instead of a 404 error.

> `REACT_APP_API_URL` is built into the app when Vercel builds it. If you change it later, redeploy the frontend.

### 4. Connect the frontend to the backend

1. In Render, set `FRONTEND_URL` to your Vercel address, e.g. `https://your-app.vercel.app`, and save. Render restarts the backend.
2. Open your Vercel address and log in with `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

If the browser console shows a **CORS** error, check that `FRONTEND_URL` exactly matches the address in the browser bar (with `https://`).

## API Endpoints

All `/api/students` routes need the header `Authorization: Bearer <token>`.

| Method | Endpoint            | Description |
|--------|---------------------|-------------|
| GET    | `/api/health`       | Health check (no login needed) |
| POST   | `/api/login`        | Log in; returns a token. Limited to 10 failed attempts per 15 minutes |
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
