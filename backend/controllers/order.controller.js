const Order = require('../models/order.model');
const Product = require('../models/product.model');
const { validationResult } = require('express-validator');
const { getPool } = require('../config/db.mysql');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

/**
 * @desc    Create a new order
 * @route   POST /api/orders
 */
const createOrder = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError(400, "Invalid body", errors.array());
  }

  const { userId, productIds, totalAmount } = req.body;

  // Verify user exists in MySQL
  const pool = getPool();
  const [users] = await pool.query('SELECT id FROM users WHERE id = ?', [
    userId,
  ]);
  if (users.length === 0) {
    throw new ApiError(404, "User not found", []);
  }

  // Verify all products exist in MongoDB
  if (productIds && productIds.length > 0) {
    const products = await Product.find({ _id: { $in: productIds } });
    if (products.length !== productIds.length) {
      throw new ApiError(400, "One or more product IDs are invalid", []);
    }
  }

  const order = await Order.create({ userId, productIds, totalAmount });

  res.status(201).json({
    success: true,
    message: 'Order created successfully',
    data: order,
  });

})

/**
 * @desc    Get order by ID
 * @route   GET /api/orders/:id
 */
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('productIds');
  if (!order) {
    throw new ApiError(404, "Order not found", []);
  }

  res.status(200).json({
    success: true,
    data: order,
  });
})

/**
 * @desc    Get all orders
 * @route   GET /api/orders
 */
const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .populate('productIds')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: orders.length,
    data: orders,
  });
})

/**
 * @desc    Update an order
 * @route   PUT /api/orders/:id
 */
const updateOrder = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError(400, "Invalid body", errors.array());
  }

  const { userId, productIds, totalAmount } = req.body;

  // Verify user exists if userId is provided
  if (userId) {
    const pool = getPool();
    const [users] = await pool.query('SELECT id FROM users WHERE id = ?', [
      userId,
    ]);
    if (users.length === 0) {
      throw new ApiError(404, "User not found", []);
    }
  }

  // Verify products exist if productIds are provided
  if (productIds && productIds.length > 0) {
    const products = await Product.find({ _id: { $in: productIds } });
    if (products.length !== productIds.length) {
      throw new ApiError(400, "One or more product IDs are invalid", []);
    }
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { userId, productIds, totalAmount },
    { new: true, runValidators: true }
  ).populate('productIds');

  if (!order) {
    throw new ApiError(404, "Order not found", []);
  }

  res.status(200).json({
    success: true,
    message: 'Order updated successfully',
    data: order,
  });
})

/**
 * @desc    Delete an order
 * @route   DELETE /api/orders/:id
 */
const deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findByIdAndDelete(req.params.id);

  if (!order) {
    throw new ApiError(404, "Order not found", []);
  }

  res.status(200).json({
    success: true,
    message: 'Order deleted successfully',
    data: order,
  });
})

module.exports = {
  createOrder,
  getOrderById,
  getAllOrders,
  updateOrder,
  deleteOrder,
};
