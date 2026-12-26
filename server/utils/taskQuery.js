import ApiError from './ApiError.js';
import {
  DUE_FILTERS,
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_SCOPES,
  TASK_SORTS,
  TASK_STATUSES,
} from './constants.js';

const SORT_OPTIONS = Object.freeze({
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  dueSoonest: { dueDate: 1, createdAt: -1, _id: -1 },
  dueLatest: { dueDate: -1, createdAt: -1, _id: -1 },
});

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

const TASK_QUERY_PARAMS = new Set([
  'search',
  'status',
  'priority',
  'category',
  'due',
  'scope',
  'sort',
  'page',
  'limit',
]);

/**
 * Rejects query parameters the task list does not understand so typos like
 * `?statuss=Todo` fail loudly instead of silently returning unfiltered data.
 */
export const assertKnownTaskQueryParams = (rawQuery = {}) => {
  for (const key of Object.keys(rawQuery)) {
    if (!TASK_QUERY_PARAMS.has(key)) {
      const safeKey = String(key).slice(0, 50);

      throw new ApiError(400, `Unknown query parameter: ${safeKey}.`, [
        {
          field: safeKey,
          message: `Query parameter "${safeKey}" is not supported.`,
        },
      ]);
    }
  }
};

const parsePaginationValue = (rawValue, field, { defaultValue, max, label }) => {
  if (rawValue === undefined || rawValue === null) {
    return defaultValue;
  }

  if (typeof rawValue !== 'string') {
    throw new ApiError(400, `Invalid ${field} parameter.`, [
      {
        field,
        message: `The ${field} parameter must be a single whole number.`,
      },
    ]);
  }

  const trimmed = rawValue.trim();

  if (trimmed === '') {
    return defaultValue;
  }

  if (!/^\d+$/.test(trimmed)) {
    throw new ApiError(400, `Invalid ${field} parameter.`, [
      { field, message: `${label} must be a whole number.` },
    ]);
  }

  const value = Number(trimmed);

  if (
    !Number.isSafeInteger(value) ||
    value < 1 ||
    (max !== undefined && value > max)
  ) {
    throw new ApiError(400, `Invalid ${field} parameter.`, [
      {
        field,
        message:
          max !== undefined
            ? `${label} must be between 1 and ${max}.`
            : `${label} must be 1 or greater.`,
      },
    ]);
  }

  return value;
};

/**
 * Parses `page` and `limit` into safe positive integers. The controller uses
 * `skip` and `limit` for `.skip().limit()` and echoes `page` and `limit` back
 * in the response metadata.
 */
export const buildTaskPagination = (rawQuery = {}) => {
  const page = parsePaginationValue(rawQuery.page, 'page', {
    defaultValue: DEFAULT_PAGE,
    label: 'Page',
  });
  const limit = parsePaginationValue(rawQuery.limit, 'limit', {
    defaultValue: DEFAULT_LIMIT,
    max: MAX_LIMIT,
    label: 'Limit',
  });
  const skip = (page - 1) * limit;

  if (!Number.isSafeInteger(skip)) {
    throw new ApiError(400, 'Invalid page parameter.', [
      { field: 'page', message: 'Page is too large.' },
    ]);
  }

  return { page, limit, skip };
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const startOfLocalDay = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const addDays = (date, days) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

/**
 * Query parameters should be single strings. Repeated parameters like
 * `?status=Todo&status=Work` arrive as arrays and are rejected cleanly.
 */
const readParam = (value, field) => {
  if (value === undefined || value === null) {
    return undefined;
  }

  if (typeof value !== 'string') {
    throw new ApiError(400, `Invalid ${field} filter.`, [
      { field, message: `The ${field} filter must be a single value.` },
    ]);
  }

  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
};

const assertAllowed = (value, allowedValues, field, label) => {
  if (value !== undefined && !allowedValues.includes(value)) {
    throw new ApiError(400, `Invalid ${label.toLowerCase()} filter.`, [
      {
        field,
        message: `${label} must be one of: ${allowedValues.join(', ')}.`,
      },
    ]);
  }
};

/**
 * Builds API query parameters into a scoped MongoDB filter.
 *
 * Every filter starts with `{ user: userId }`, so even a malformed or hostile
 * query can never return another user's tasks.
 */
export const buildTaskFilter = (userId, rawQuery = {}) => {
  const search = readParam(rawQuery.search, 'search');
  const status = readParam(rawQuery.status, 'status');
  const priority = readParam(rawQuery.priority, 'priority');
  const category = readParam(rawQuery.category, 'category');
  const due = readParam(rawQuery.due, 'due');
  const scope = readParam(rawQuery.scope, 'scope');

  if (search !== undefined && search.length > 100) {
    throw new ApiError(400, 'Search is too long.', [
      { field: 'search', message: 'Search text cannot exceed 100 characters.' },
    ]);
  }

  assertAllowed(status, TASK_STATUSES, 'status', 'Status');
  assertAllowed(priority, TASK_PRIORITIES, 'priority', 'Priority');
  assertAllowed(category, TASK_CATEGORIES, 'category', 'Category');
  assertAllowed(due, DUE_FILTERS, 'due', 'Due date filter');
  assertAllowed(scope, TASK_SCOPES, 'scope', 'Scope');

  const conditions = [{ user: userId }];

  if (search) {
    conditions.push({
      title: { $regex: escapeRegex(search), $options: 'i' },
    });
  }

  if (status) {
    conditions.push({ status });
  }

  if (priority) {
    conditions.push({ priority });
  }

  if (category) {
    conditions.push({ category });
  }

  // My Tasks = active workload (Todo + In Progress).
  if (scope === 'active') {
    conditions.push({ status: { $in: ['Todo', 'In Progress'] } });
  }

  if (due) {
    const now = new Date();
    const startOfToday = startOfLocalDay(now);
    const startOfTomorrow = addDays(startOfToday, 1);
    const endOfNextSevenDays = addDays(startOfToday, 7);

    if (due === 'overdue') {
      conditions.push({ status: { $ne: 'Completed' }, dueDate: { $lt: now } });
    } else if (due === 'upcoming') {
      conditions.push({ status: { $ne: 'Completed' }, dueDate: { $gte: now } });
    } else if (due === 'today') {
      conditions.push({
        dueDate: { $gte: startOfToday, $lt: startOfTomorrow },
      });
    } else if (due === 'next7days') {
      conditions.push({
        dueDate: { $gte: startOfToday, $lt: endOfNextSevenDays },
      });
    }
  }

  return conditions.length === 1 ? conditions[0] : { $and: conditions };
};

/**
 * Maps a whitelisted sort key to a MongoDB sort object. The extra `_id`
 * tiebreaker keeps ordering stable when two tasks share a timestamp or date.
 */
export const buildTaskSort = (rawSort) => {
  const sort = readParam(rawSort, 'sort') ?? 'newest';

  assertAllowed(sort, TASK_SORTS, 'sort', 'Sort');

  return SORT_OPTIONS[sort];
};
