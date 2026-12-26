import { formatCount, formatDate, toValidDate } from './formatters.js';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const startOfLocalDay = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

/**
 * Overdue means the due timestamp has passed and the task is not completed.
 * This matches the dashboard's overdue count on the server.
 */
export const isTaskOverdue = (task) => {
  if (!task || task.status === 'Completed') {
    return false;
  }

  const dueDate = toValidDate(task.dueDate);
  return Boolean(dueDate && dueDate.getTime() < Date.now());
};

/**
 * Returns a friendly due-date label and a visual tone:
 * overdue | soon | normal | completed.
 */
export const getDueDateMeta = (task) => {
  const dueDate = toValidDate(task?.dueDate);

  if (!dueDate) {
    return { label: 'No due date', tone: 'normal' };
  }

  if (task.status === 'Completed') {
    return { label: formatDate(dueDate), tone: 'completed' };
  }

  if (isTaskOverdue(task)) {
    const dayDifference = Math.round(
      (startOfLocalDay(dueDate) - startOfLocalDay(new Date())) / MS_PER_DAY,
    );

    return {
      label:
        dayDifference < 0
          ? `Overdue by ${formatCount(Math.abs(dayDifference), 'day')}`
          : 'Overdue',
      tone: 'overdue',
    };
  }

  const dayDifference = Math.round(
    (startOfLocalDay(dueDate) - startOfLocalDay(new Date())) / MS_PER_DAY,
  );

  if (dayDifference === 0) {
    return { label: 'Due today', tone: 'soon' };
  }

  if (dayDifference === 1) {
    return { label: 'Due tomorrow', tone: 'soon' };
  }

  if (dayDifference > 1 && dayDifference <= 7) {
    return { label: `Due in ${dayDifference} days`, tone: 'soon' };
  }

  return { label: `Due ${formatDate(dueDate)}`, tone: 'normal' };
};
