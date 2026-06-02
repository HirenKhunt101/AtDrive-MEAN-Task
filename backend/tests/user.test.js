const request = require('supertest');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Mock mysql2/promise
jest.mock('mysql2/promise', () => {
  const mockPool = {
    query: jest.fn(),
    getConnection: jest.fn().mockResolvedValue({
      release: jest.fn(),
    }),
  };
  return {
    createPool: jest.fn(() => mockPool),
    __mockPool: mockPool,
  };
});

// Set environment variables for tests
process.env.JWT_SECRET = 'test-secret-key';

const mysql = require('mysql2/promise');
const { getPool } = require('../config/db.mysql');
const userRoutes = require('../routes/user.routes');

// Create a test app
const app = express();
app.use(express.json());
app.use('/api/users', userRoutes);

// Mock getPool to return our mock pool
jest.mock('../config/db.mysql', () => ({
  getPool: jest.fn(),
  connectMySQL: jest.fn(),
}));

const mockPool = mysql.__mockPool;

beforeEach(() => {
  jest.clearAllMocks();
  getPool.mockReturnValue(mockPool);
});

describe('User API', () => {
  // ─── REGISTER ────────────────────────────────────────────
  describe('POST /api/users/register', () => {
    it('should register a new user', async () => {
      // Mock: no existing user
      mockPool.query
        .mockResolvedValueOnce([[]])  // SELECT check
        .mockResolvedValueOnce([{ insertId: 1 }]);  // INSERT

      const res = await request(app)
        .post('/api/users/register')
        .send({ username: 'testuser', password: 'password123' })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.username).toBe('testuser');
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.id).toBe(1);
    });
  });

  // ─── LOGIN ───────────────────────────────────────────────
  describe('POST /api/users/login', () => {
    it('should login with valid credentials', async () => {
      const hashedPassword = await bcrypt.hash('password123', 10);
      mockPool.query.mockResolvedValueOnce([
        [{ id: 1, username: 'testuser', password: hashedPassword }],
      ]);

      const res = await request(app)
        .post('/api/users/login')
        .send({ username: 'testuser', password: 'password123' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();

      // Verify the token is valid
      const decoded = jwt.verify(res.body.data.token, process.env.JWT_SECRET);
      expect(decoded.username).toBe('testuser');
    });
  });
});
