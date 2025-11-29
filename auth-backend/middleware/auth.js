const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    // Get token from Authorization header (Bearer token) or cookies
    let token = null;

    // Check Authorization header first
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    // If no token in header, check cookies
    else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    // Return 401 if no token
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, no token provided',
      });
    }

    // Verify token with jsonwebtoken
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user and attach to req.user
    req.user = await User.findById(decoded.userId).select('-password');

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not found',
      });
    }

    next();
  } catch (error) {
    // Return 401 if token is invalid
    return res.status(401).json({
      success: false,
      message: 'Not authorized, token invalid',
    });
  }
};

module.exports = { protect };

