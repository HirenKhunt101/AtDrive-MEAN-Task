const jwt = require('jsonwebtoken');

/**
 * JWT Authentication Middleware.
 * Verifies the Bearer token from the Authorization header.
 * Attaches decoded user info to req.user on success.
 */
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, "Access denied. No token provided.", []);
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    throw new ApiError(401, "Invalid or expired token.", []);
  }
};

module.exports = authMiddleware;
