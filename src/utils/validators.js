import { dateInputToISO } from './formatters.js';
import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from './constants.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const isStrongPassword = (value) =>
  typeof value === 'string' &&
  value.length >= 8 &&
  value.length <= 72 &&
  /[A-Za-z]/.test(value) &&
  /\d/.test(value);

export const hasErrors = (errors) => Object.keys(errors).length > 0;

export const validateLoginForm = (values) => {
  const errors = {};
  const email = values.email?.trim() || '';
  const password = values.password || '';

  if (!email) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  }

  return errors;
};

export const validateRegisterForm = (values) => {
  const errors = {};
  const name = values.name?.trim() || '';
  const email = values.email?.trim() || '';
  const password = values.password || '';
  const confirmPassword = values.confirmPassword || '';

  if (!name) {
    errors.name = 'Full name is required.';
  } else if (name.length < 2 || name.length > 60) {
    errors.name = 'Full name must be between 2 and 60 characters.';
  }

  if (!email) {
    errors.email = 'Email is required.';
  } else if (email.length > 254 || !EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (!isStrongPassword(password)) {
    errors.password =
      'Use 8–72 characters with at least one letter and one number.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
};

export const validateTaskForm = (values) => {
  const errors = {};
  const title = values.title?.trim() || '';
  const description = values.description?.trim() || '';

  if (!title) {
    errors.title = 'Task title is required.';
  } else if (title.length < 2 || title.length > 100) {
    errors.title = 'Task title must be between 2 and 100 characters.';
  }

  if (description.length > 1000) {
    errors.description = 'Description cannot exceed 1000 characters.';
  }

  if (!TASK_CATEGORIES.includes(values.category)) {
    errors.category = 'Please choose a valid category.';
  }

  if (!TASK_PRIORITIES.includes(values.priority)) {
    errors.priority = 'Please choose a valid priority.';
  }

  if (!TASK_STATUSES.includes(values.status)) {
    errors.status = 'Please choose a valid status.';
  }

  if (!values.dueDate) {
    errors.dueDate = 'Due date is required.';
  } else if (!dateInputToISO(values.dueDate)) {
    errors.dueDate = 'Please choose a valid due date.';
  }

  return errors;
};

export const validateProfileForm = (values) => {
  const errors = {};
  const name = values.name?.trim() || '';

  if (!name) {
    errors.name = 'Full name is required.';
  } else if (name.length < 2 || name.length > 60) {
    errors.name = 'Full name must be between 2 and 60 characters.';
  }

  return errors;
};

export const validatePasswordForm = (values) => {
  const errors = {};
  const currentPassword = values.currentPassword || '';
  const newPassword = values.newPassword || '';
  const confirmPassword = values.confirmPassword || '';

  if (!currentPassword) {
    errors.currentPassword = 'Current password is required.';
  }

  if (!newPassword) {
    errors.newPassword = 'New password is required.';
  } else if (!isStrongPassword(newPassword)) {
    errors.newPassword =
      'Use 8–72 characters with at least one letter and one number.';
  } else if (newPassword === currentPassword) {
    errors.newPassword = 'New password must be different from your current password.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your new password.';
  } else if (confirmPassword !== newPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
};
