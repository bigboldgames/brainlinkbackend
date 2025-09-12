const express = require("express");
const cors = require("cors");
const path = require("path");

const authRoutes = require("./routes/authRoutes");
const gameRoutes = require("./routes/gameRoutes");
const leaderboardRoutes = require("./routes/leaderboardRoutes");
const profileRoutes = require("./routes/profileRoutes");
const adminRoutes = require("./routes/adminRoutes");
const pageRoutes = require('./routes/pageRoutes');
const userGameRoutes = require('./routes/userGameRoutes');

const app = express();

// Middleware order is important!
// Custom middleware to handle text/plain content-type BEFORE express.json()
app.use((req, res, next) => {
  if (req.headers['content-type'] === 'text/plain;charset=UTF-8' || 
      req.headers['content-type'] === 'text/plain') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        req.body = JSON.parse(body);
        next();
      } catch (err) {
        console.error('Error parsing text/plain body:', err);
        req.body = {};
        next();
      }
    });
  } else {
    next();
  }
});

app.use(express.json({ limit: '10mb' })); // Parse JSON bodies
app.use(express.urlencoded({ extended: true, limit: '10mb' })); // Parse URL-encoded bodies
app.use(express.static('public')); // Serve static files from public directory
app.use(cors()); // Then handle CORS

// Debug middleware to log requests
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  console.log('Headers:', req.headers);
  console.log('Body:', req.body);
  console.log('---');
  next();
});

// Home page route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.use("/api/auth", authRoutes);
app.use("/api/game", gameRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/admin/pages", pageRoutes);
app.use("/api/users", userGameRoutes);

module.exports = app;
