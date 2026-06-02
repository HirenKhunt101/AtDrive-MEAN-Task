const express = require('express');
const { body } = require('express-validator');
const authMiddleware = require('../middleware/auth.middleware');
const {
  createOrder,
  getOrderById,
  getAllOrders,
  updateOrder,
  deleteOrder,
} = require('../controllers/order.controller');

const router = express.Router();

// Validation rules for order creation
const orderValidation = [
  body('userId')
    .notEmpty()
    .withMessage('User ID is required')
    .isInt({ min: 1 })
    .withMessage('User ID must be a positive integer'),
  body('productIds')
    .isArray({ min: 1 })
    .withMessage('Product IDs must be a non-empty array'),
  body('productIds.*')
    .isMongoId()
    .withMessage('Each product ID must be a valid MongoDB ObjectId'),
  body('totalAmount')
    .notEmpty()
    .withMessage('Total amount is required')
    .isFloat({ min: 0 })
    .withMessage('Total amount must be a non-negative number'),
];

// All order routes require authentication
router.use(authMiddleware);

// GET /api/orders - Get all orders
router.get('/', getAllOrders);

// GET /api/orders/:id - Get order by ID
router.get('/:id', getOrderById);

// POST /api/orders - Create an order
router.post('/', orderValidation, createOrder);

// PUT /api/orders/:id - Update an order
router.put('/:id', orderValidation, updateOrder);

// DELETE /api/orders/:id - Delete an order
router.delete('/:id', deleteOrder);

module.exports = router;
