const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const seedAdmin = require('./seedAdmin');

dotenv.config();

// Stop early with a clear message if a required setting is missing.
for (const key of ['MONGO_URI', 'JWT_SECRET']) {
  if (!process.env[key]) {
    console.error(`Missing ${key} in environment variables. See .env.example.`);
    process.exit(1);
  }
}

const app = express();

// Render puts a proxy in front of the app; trust it so req.ip is the real
// visitor's IP (needed for the login rate limit).
app.set('trust proxy', 1);

// CORS: only these websites may call the API from a browser.
const allowedOrigins = ['http://localhost:3000', process.env.FRONTEND_URL]
  .filter(Boolean)
  .map((url) => url.replace(/\/$/, '')); // ignore a trailing slash

app.use(cors({
  origin(origin, callback) {
    // No origin = not a browser (curl, Postman, Render health check): allow.
    // Otherwise allow only the listed websites; others get no CORS headers,
    // so the browser blocks the response.
    callback(null, !origin || allowedOrigins.includes(origin));
  },
}));

app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('MongoDB connected');
    await seedAdmin();
  })
  .catch(err => console.error(err));

// Simple check that the server is up (used by Render)
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api', require('./routes/auth'));
app.use('/api', require('./routes/students'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
