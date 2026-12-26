import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from './constants.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PASSWORD_MAX_LENGTH = 72;

const asObject = (value) =>
  value && typeof value === 'object' && !Array.isArray(value) ? value : {};

const fieldError = (field, message) => ({ field, message });

const isStrongPassword = (value) =>
  typeof value === 'string' &&
  value.length >= 8 &&
  value.length <= PASSWORD_MAX_LENGTH &&
  /[A-Za-z]/.test(value) &&
  /\d/.test(value);

const isValidDateValue = (value) =>
  (typeof value === 'string' || value instanceof Date) &&
  String(value).trim() !== '' &&
  !Number.isNaN(new Date(value).getTime());

export const validateRegisterInput = (body) => {
  const data = asObject(body);
  const errors = [];

  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const email = typeof data.email === 'string' ? data.email.trim() : '';
  const password = typeof data.password === 'string' ? data.password : '';
  const confirmPassword =
    typeof data.confirmPassword === 'string' ? data.confirmPassword : '';

  if (!name) {
    errors.push(fieldError('name', 'Full name is required.'));
  } else if (name.length < 2 || name.length > 60) {
    errors.push(fieldError('name', 'Full name must be between 2 and 60 characters.'));
  }

  if (!email) {
    errors.push(fieldError('email', 'Email is required.'));
  } else if (email.length > 254 || !EMAIL_REGEX.test(email)) {
    errors.push(fieldError('email', 'Please enter a valid email address.'));
  }

  if (!password) {
    errors.push(fieldError('password', 'Password is required.'));
  } else if (!isStrongPassword(password)) {
    errors.push(
      fieldError(
        'password',
        'Password must be 8–72 characters and include at least one letter and one number.',
      ),
    );
  }

  if (!confirmPassword) {
    errors.push(fieldError('confirmPassword', 'Please confirm your password.'));
  } else if (confirmPassword !== password) {
    errors.push(fieldError('confirmPassword', 'Passwords do not match.'));
  }

  return errors;
};

export const validateLoginInput = (body) => {
  const data = asObject(body);
  const errors = [];

  const email = typeof data.email === 'string' ? data.email.trim() : '';
  const password = typeof data.password === 'string' ? data.password : '';

  if (!email) {
    errors.push(fieldError('email', 'Email is required.'));
  } else if (!EMAIL_REGEX.test(email)) {
    errors.push(fieldError('email', 'Please enter a valid email address.'));
  }

  if (!password) {
    errors.push(fieldError('password', 'Password is required.'));
  }

  return errors;
};

export const validateProfileUpdate = (body) => {
  const data = asObject(body);
  const errors = [];
  const name = typeof data.name === 'string' ? data.name.trim() : '';

  if (!name) {
    errors.push(fieldError('name', 'Full name is required.'));
  } else if (name.length < 2 || name.length > 60) {
    errors.push(fieldError('name', 'Full name must be between 2 and 60 characters.'));
  }

  return errors;
};

export const validateChangePassword = (body) => {
  const data = asObject(body);
  const errors = [];

  const currentPassword =
    typeof data.currentPassword === 'string' ? data.currentPassword : '';
  const newPassword = typeof data.newPassword === 'string' ? data.newPassword : '';
  const confirmPassword =
    typeof data.confirmPassword === 'string' ? data.confirmPassword : '';

  if (!currentPassword) {
    errors.push(fieldError('currentPassword', 'Current password is required.'));
  }

  if (!newPassword) {
    errors.push(fieldError('newPassword', 'New password is required.'));
  } else if (!isStrongPassword(newPassword)) {
    errors.push(
      fieldError(
        'newPassword',
        'New password must be 8–72 characters and include at least one letter and one number.',
      ),
    );
  } else if (newPassword === currentPassword) {
    errors.push(
      fieldError('newPassword', 'New password must be different from your current password.'),
    );
  }

  if (!confirmPassword) {
    errors.push(fieldError('confirmPassword', 'Please confirm your new password.'));
  } else if (confirmPassword !== newPassword) {
    errors.push(fieldError('confirmPassword', 'Passwords do not match.'));
  }

  return errors;
};

const TASK_FIELDS = ['title', 'description', 'category', 'priority', 'status', 'dueDate'];

/**
 * Validates task input for both create (`partial: false`) and update
 * (`partial: true`). On update, only fields that were actually sent are checked.
 */
export const validateTaskInput = (body, { partial = false } = {}) => {
  const data = asObject(body);
  const errors = [];

  if (partial && !TASK_FIELDS.some((field) => data[field] !== undefined)) {
    return [fieldError('body', 'Provide at least one field to update.')];
  }

  if (!partial || data.title !== undefined) {
    const title = typeof data.title === 'string' ? data.title.trim() : '';

    if (!title) {
      errors.push(fieldError('title', 'Task title is required.'));
    } else if (title.length < 2 || title.length > 100) {
      errors.push(fieldError('title', 'Task title must be between 2 and 100 characters.'));
    }
  }

  if (data.description !== undefined) {
    if (typeof data.description !== 'string') {
      errors.push(fieldError('description', 'Description must be text.'));
    } else if (data.description.trim().length > 1000) {
      errors.push(fieldError('description', 'Description cannot exceed 1000 characters.'));
    }
  }

  const enumChecks = [
    ['category', TASK_CATEGORIES, 'Category'],
    ['priority', TASK_PRIORITIES, 'Priority'],
    ['status', TASK_STATUSES, 'Status'],
  ];

  for (const [field, allowedValues, label] of enumChecks) {
    if (data[field] !== undefined && !allowedValues.includes(data[field])) {
      errors.push(
        fieldError(
          field,
          `${label} must be one of: ${allowedValues.join(', ')}.`,
        ),
      );
    }
  }

  if (!partial || data.dueDate !== undefined) {
    if (data.dueDate === undefined || data.dueDate === null || data.dueDate === '') {
      errors.push(
        fieldError(
          'dueDate',
          partial ? 'Due date cannot be empty.' : 'Due date is required.',
        ),
      );
    } else if (!isValidDateValue(data.dueDate)) {
      errors.push(fieldError('dueDate', 'Please provide a valid due date.'));
    }
  }

  return errors;
};

export const validateTaskCreate = (body) => validateTaskInput(body, { partial: false });
export const validateTaskUpdate = (body) => validateTaskInput(body, { partial: true });
