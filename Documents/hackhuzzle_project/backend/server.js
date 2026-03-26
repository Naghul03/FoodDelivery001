require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/patients', require('./src/routes/patientRoutes'));
app.use('/api/reports', require('./src/routes/reportRoutes'));
app.use('/api/ai', require('./src/routes/aiRoutes'));
app.use('/api/queue', require('./src/routes/queueRoutes'));
app.use('/api/appointments', require('./src/routes/appointmentRoutes'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'ClinervaAI Backend is running',
    ai_mode: process.env.GEMINI_API_KEY ? 'Gemini AI' : 'Mock AI',
    timestamp: new Date().toISOString(),
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`\n🚀 ClinervaAI Backend running at http://localhost:${PORT}`);
  console.log(`🤖 AI Mode: ${process.env.GEMINI_API_KEY ? '✅ Gemini API' : '🔁 Mock AI (add GEMINI_API_KEY to .env for real AI)'}`);
  console.log(`🏥 Health: http://localhost:${PORT}/api/health\n`);
});
