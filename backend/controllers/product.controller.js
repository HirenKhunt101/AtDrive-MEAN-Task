const Product = require('../models/product.model');
const { validationResult } = require('express-validator');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

/**
 * @desc    Get all products
 * @route   GET /api/products
 */
const getAllProducts = asyncHandler(async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    count: products.length,
    data: products,
  });

})

/**
 * @desc    Get single product by ID
 * @route   GET /api/products/:id
 */
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ApiError(404, "Product not found", []);
  }
  res.status(200).json({
    success: true,
    data: product,
  });
})

/**
 * @desc    Create a new product
 * @route   POST /api/products
 */
const createProduct = asyncHandler(async (req, res) => {
  // Check for validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError(400, "Invalid body", errors.array());
  }

  const { name, price, description } = req.body;
  const product = await Product.create({ name, price, description });

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: product,
  });
})

/**
 * @desc    Update an existing product
 * @route   PUT /api/products/:id
 */
const updateProduct = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError(400, "Invalid body", errors.array());
  }

  const { name, price, description } = req.body;
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { name, price, description },
    { new: true, runValidators: true }
  );

  if (!product) {
    throw new ApiError(404, "Product not found", []);
  }

  res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    data: product,
  });
})

/**
 * @desc    Delete a product
 * @route   DELETE /api/products/:id
 */
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);

  if (!product) {
    throw new ApiError(404, "Product not found", []);
  }

  res.status(200).json({
    success: true,
    message: 'Product deleted successfully',
    data: product,
  });
})

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
