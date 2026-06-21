require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Routes
const studentRoutes = require('./src/routes/students');
const examRoutes = require('./src/routes/exams');

app.use('/api', studentRoutes);
app.use('/api', examRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date() });
});

// Serve index.html for all other routes (SPA)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════╗
  ║   Student Exam Score Management System   ║
  ║        Server running on port ${PORT}           ║
  ╚══════════════════════════════════════════╝
  
  API Endpoints:
  - GET  /api/students              - Get all students
  - GET  /api/student/:id           - Get student details & scores
  - GET  /api/student/:id/scores    - Get student exam scores
  - GET  /api/exams                 - Get all exams
  - GET  /api/health                - Health check
  
  Frontend: http://localhost:${PORT}
  `);
});
