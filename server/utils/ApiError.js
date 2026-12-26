/**
 * An error we intentionally throw from controllers and middleware.
 * `statusCode` is sent to the client and `errors` can hold field-level details.
 */
class ApiError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export default ApiError;
