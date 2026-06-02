const request = require('supertest');
const mongoose = require('mongoose');
const express = require('express');
const Product = require('../models/product.model');
const productRoutes = require('../routes/product.routes');

// Create a test app
const app = express();
app.use(express.json());
app.use('/api/products', productRoutes);

// Test database connection
const MONGO_TEST_URI = 'mongodb://localhost:27017/meanapp_test';

beforeAll(async () => {
  await mongoose.connect(MONGO_TEST_URI);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

beforeEach(async () => {
  await Product.deleteMany({});
});

describe('Product API', () => {
  const sampleProduct = {
    name: 'Test Product',
    price: 29.99,
    description: 'A test product description',
  };

  // ─── CREATE ──────────────────────────────────────────────
  describe('POST /api/products', () => {
    it('should create a new product', async () => {
      const res = await request(app)
        .post('/api/products')
        .send(sampleProduct)
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe(sampleProduct.name);
      expect(res.body.data.price).toBe(sampleProduct.price);
      expect(res.body.data.description).toBe(sampleProduct.description);
      expect(res.body.data._id).toBeDefined();
    });
  });

  // ─── READ ALL ────────────────────────────────────────────
  describe('GET /api/products', () => {
    it('should get all products (empty)', async () => {
      const res = await request(app).get('/api/products').expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual([]);
      expect(res.body.count).toBe(0);
    });

    it('should get all products', async () => {
      await Product.create(sampleProduct);
      await Product.create({ name: 'Second', price: 50 });

      const res = await request(app).get('/api/products').expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.count).toBe(2);
      expect(res.body.data.length).toBe(2);
    });
  });

  // ─── READ ONE ────────────────────────────────────────────
  describe('GET /api/products/:id', () => {
    it('should get a product by ID', async () => {
      const product = await Product.create(sampleProduct);

      const res = await request(app)
        .get(`/api/products/${product._id}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe(sampleProduct.name);
    });

  });

  // ─── UPDATE ──────────────────────────────────────────────
  describe('PUT /api/products/:id', () => {
    it('should update a product', async () => {
      const product = await Product.create(sampleProduct);

      const res = await request(app)
        .put(`/api/products/${product._id}`)
        .send({ name: 'Updated Product', price: 49.99, description: 'Updated' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Updated Product');
      expect(res.body.data.price).toBe(49.99);
    });


  });

  // ─── DELETE ──────────────────────────────────────────────
  describe('DELETE /api/products/:id', () => {
    it('should delete a product', async () => {
      const product = await Product.create(sampleProduct);

      const res = await request(app)
        .delete(`/api/products/${product._id}`)
        .expect(200);

      expect(res.body.success).toBe(true);

      // Verify deletion
      const found = await Product.findById(product._id);
      expect(found).toBeNull();
    });

  });
});
