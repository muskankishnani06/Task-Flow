/**
 * Wraps an async controller so a rejected promise is forwarded to Express's
 * centralized error handler instead of needing try/catch in every function.
 */
const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

export default asyncHandler;
