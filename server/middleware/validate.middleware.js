import ApiError from '../utils/ApiError.js';

/**
 * Runs a validator function against req.body. Validators return an array of
 * `{ field, message }` objects; an empty array means the request is valid.
 */
export const validateBody = (validator) => (req, res, next) => {
  const errors = validator(req.body);

  if (errors.length > 0) {
    return next(new ApiError(400, 'Please fix the highlighted fields.', errors));
  }

  return next();
};
