import ApiError from '../utils/ApiError.js';

/**
 * Any request that does not match an API route ends up here.
 */
export const notFound = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

/**
 * Centralized error handler. Controllers only need to throw; this single
 * function decides the HTTP status and the JSON body sent to the client.
 */
export const errorHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode || error.status || 500;
  let message = error.message || 'Something went wrong on the server.';
  let errors = Array.isArray(error.errors) ? error.errors : [];

  if (error.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Malformed JSON in the request body.';
    errors = [];
  } else if (error.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body is too large.';
    errors = [];
  } else if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Please fix the highlighted fields.';
    errors = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${error.path || 'resource'} ID.`;
    errors = [];
  } else if (error.code === 11000) {
    const field = Object.keys(error.keyValue || {})[0] || 'field';

    statusCode = 409;
    message =
      field === 'email'
        ? 'An account with this email already exists.'
        : `A record with this ${field} already exists.`;
    errors = [{ field, message }];
  }

  // Never leak internal details for unexpected server errors.
  if (statusCode >= 500) {
    console.error('Unexpected server error:', error);
    statusCode = 500;
    message = 'Something went wrong on the server. Please try again later.';
    errors = [];
  }

  const response = { success: false, message };

  if (errors.length > 0) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};
