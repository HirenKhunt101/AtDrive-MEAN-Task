const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const { getPool } = require('../config/db.mysql');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

/**
 * @desc    Register a new user
 * @route   POST /api/users/register
 */
const register = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError(400, "Invalid body", errors.array());
  }

  const { username, password } = req.body;
  const pool = getPool();

  // Check if user already exists
  const [existing] = await pool.query(
    'SELECT id FROM users WHERE username = ?',
    [username]
  );

  if (existing.length > 0) {
    throw new ApiError(409, "Username already exists", []);
  }

  // Hash password with bcrypt (10 salt rounds)
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // Insert user into MySQL
  const [result] = await pool.query(
    'INSERT INTO users (username, password) VALUES (?, ?)',
    [username, hashedPassword]
  );

  // Generate JWT token
  const token = jwt.sign(
    { id: result.insertId, username },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      id: result.insertId,
      username,
      token,
    },
  });

})

/**
 * @desc    Login user
 * @route   POST /api/users/login
 */
const login = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError(400, "Invalid body", errors.array());
  }

  const { username, password } = req.body;
  const pool = getPool();

  // Find user by username
  const [users] = await pool.query(
    'SELECT * FROM users WHERE username = ?',
    [username]
  );

  if (users.length === 0) {
    throw new ApiError(401, "Invalid credentials", []);
  }

  const user = users[0];

  // Compare password with bcrypt hash
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid credentials", []);
  }

  // Generate JWT token
  const token = jwt.sign(
    { id: user.id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      id: user.id,
      username: user.username,
      token,
    },
  });

})

module.exports = { register, login };
