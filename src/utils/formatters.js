const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

const LONG_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

/** Returns a valid Date object, or null for empty/invalid input. */
export const toValidDate = (value) => {
  if (!value) {
    return null;
  }

  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const formatDate = (value) => {
  const date = toValidDate(value);
  return date ? DATE_FORMATTER.format(date) : '—';
};

export const formatDateTime = (value) => {
  const date = toValidDate(value);
  return date ? DATE_TIME_FORMATTER.format(date) : '—';
};

export const formatLongDate = (value) => {
  const date = toValidDate(value);
  return date ? LONG_DATE_FORMATTER.format(date) : '—';
};

/** Converts a Date into the local `YYYY-MM-DD` string an <input type="date"> expects. */
export const formatDateInput = (value) => {
  const date = toValidDate(value);

  if (!date) {
    return '';
  }

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
};

/**
 * A due date is stored as the end of the selected local day (23:59:59.999).
 * This keeps "Due Dec 20" from shifting to Dec 19 for users behind UTC.
 */
export const dateInputToISO = (dateString) => {
  if (typeof dateString !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return '';
  }

  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day, 23, 59, 59, 999);

  const isSameDate =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;

  return isSameDate ? date.toISOString() : '';
};

export const getInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return 'U';
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts.at(-1)[0]}`.toUpperCase();
};

export const formatCount = (count, singular, plural = `${singular}s`) =>
  `${count} ${count === 1 ? singular : plural}`;
