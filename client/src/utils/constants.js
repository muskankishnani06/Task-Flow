/** Default number of tasks shown per page in the task list. */
export const TASK_PAGE_SIZE = 9;

export const TASK_CATEGORIES = Object.freeze([
  'Personal',
  'Work',
  'Study',
  'Shopping',
  'Other',
]);

export const TASK_PRIORITIES = Object.freeze(['Low', 'Medium', 'High']);

export const TASK_STATUSES = Object.freeze(['Todo', 'In Progress', 'Completed']);

export const DUE_DATE_FILTERS = Object.freeze([
  { value: 'overdue', label: 'Overdue' },
  { value: 'today', label: 'Due today' },
  { value: 'next7days', label: 'Next 7 days' },
  { value: 'upcoming', label: 'Upcoming' },
]);

export const SORT_OPTIONS = Object.freeze([
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'dueSoonest', label: 'Due date: soonest' },
  { value: 'dueLatest', label: 'Due date: latest' },
]);

export const STATUS_CHART_COLORS = Object.freeze({
  Todo: '#c7cdbf',
  'In Progress': '#879477',
  Completed: '#566347',
});

export const CHART_TOOLTIP_STYLE = Object.freeze({
  borderRadius: '14px',
  border: '1px solid #e5e8e0',
  backgroundColor: '#ffffff',
  boxShadow: '0 18px 40px -24px rgba(37, 43, 34, 0.35)',
  padding: '10px 12px',
  fontSize: '12px',
  color: '#252b22',
});

export const CHART_TOOLTIP_LABEL_STYLE = Object.freeze({
  color: '#252b22',
  fontWeight: 700,
  marginBottom: '4px',
});

export const CHART_TOOLTIP_ITEM_STYLE = Object.freeze({
  color: '#4f5b40',
  fontWeight: 600,
  fontSize: '12px',
});
