const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// Protects routes: expects "Authorization: Bearer <token>".
// On success it attaches the logged-in user to req.user.
const protect = asyncHandler(async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new AppError('Not authorized, token missing', 401);
  }

  // Throws JsonWebTokenError / TokenExpiredError if invalid -> handled as 401.
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  const user = await User.findById(decoded.id);
  if (!user) throw new AppError('User for this token no longer exists', 401);

  req.user = user;
  next();
});

module.exports = protect;
