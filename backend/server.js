const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const indexRouter = require('./routes/index.routes');
const connectMongoDB = require('./config/db.mongo');
const { connectMySQL } = require('./config/db.mysql');
const errorHandler = require('./middleware/error.middlewares');

// Load environment variables
dotenv.config();

const app = express();

// ─── Middleware ───────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api', indexRouter)

// ─── Health Check ────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'MEAN Stack API is running',
    timestamp: new Date().toISOString(),
  });
});

// ─── 404 Handler ─────────────────────────────────────────────
app.use((req, res) => {
  throw new ApiError(404, `Route ${req.originalUrl} not found`, []);
});

// ─── Global Error Handler ────────────────────────────────────
app.use(errorHandler);

// ─── Start Server ────────────────────────────────────────────
const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    // Connect to databases
    await connectMongoDB();
    await connectMySQL();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

// Only start the server if this file is run directly (not required for tests)
if (require.main === module) {
  startServer();
}

module.exports = app;
