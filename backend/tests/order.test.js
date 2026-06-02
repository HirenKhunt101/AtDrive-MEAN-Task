const request = require('supertest');
const mongoose = require('mongoose');
const express = require('express');
const jwt = require('jsonwebtoken');
const Order = require('../models/order.model');
const Product = require('../models/product.model');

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
const orderRoutes = require('../routes/order.routes');

// Mock getPool
jest.mock('../config/db.mysql', () => ({
  getPool: jest.fn(),
  connectMySQL: jest.fn(),
}));

const { getPool } = require('../config/db.mysql');
const mockPool = mysql.__mockPool;

// Create a test app
const app = express();
app.use(express.json());
app.use('/api/orders', orderRoutes);

const MONGO_TEST_URI = 'mongodb://localhost:27017/meanapp_test_orders';

// Generate a valid JWT token for tests
const testToken = jwt.sign(
  { id: 1, username: 'testuser' },
  process.env.JWT_SECRET,
  { expiresIn: '1h' }
);

beforeAll(async () => {
  await mongoose.connect(MONGO_TEST_URI);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

beforeEach(async () => {
  jest.clearAllMocks();
  getPool.mockReturnValue(mockPool);
  await Order.deleteMany({});
  await Product.deleteMany({});
});

describe('Order API', () => {
  let testProducts;

  beforeEach(async () => {
    // Create test products
    testProducts = await Product.create([
      { name: 'Product A', price: 10 },
      { name: 'Product B', price: 20 },
    ]);
  });

  // ─── CREATE ──────────────────────────────────────────────
  describe('POST /api/orders', () => {
    it('should create a new order', async () => {
      mockPool.query.mockResolvedValueOnce([[{ id: 1 }]]);  // User exists

      const orderData = {
        userId: 1,
        productIds: testProducts.map((p) => p._id.toString()),
        totalAmount: 30,
      };

      const res = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${testToken}`)
        .send(orderData)
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.userId).toBe(1);
      expect(res.body.data.totalAmount).toBe(30);
      expect(res.body.data.productIds).toHaveLength(2);
    });
  });

  // ─── READ ────────────────────────────────────────────────
  describe('GET /api/orders/:id', () => {
    it('should get an order by ID', async () => {
      const order = await Order.create({
        userId: 1,
        productIds: [testProducts[0]._id],
        totalAmount: 10,
      });

      const res = await request(app)
        .get(`/api/orders/${order._id}`)
        .set('Authorization', `Bearer ${testToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data._id).toBe(order._id.toString());
    });
  });

  // ─── DELETE ──────────────────────────────────────────────
  describe('DELETE /api/orders/:id', () => {
    it('should delete an order', async () => {
      const order = await Order.create({
        userId: 1,
        productIds: [testProducts[0]._id],
        totalAmount: 10,
      });

      const res = await request(app)
        .delete(`/api/orders/${order._id}`)
        .set('Authorization', `Bearer ${testToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);

      const found = await Order.findById(order._id);
      expect(found).toBeNull();
    });
  });
});
