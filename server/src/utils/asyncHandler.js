// Wraps an async route handler so any thrown error / rejected promise is passed
// to Express's error handler instead of crashing or hanging the request.
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
