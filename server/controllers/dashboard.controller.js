import Task from '../models/Task.js';
import asyncHandler from '../utils/asyncHandler.js';
import { TASK_STATUSES } from '../utils/constants.js';

const startOfLocalDay = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const addDays = (date, days) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const formatDateKey = (date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');

// GET /api/dashboard/stats
export const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const startOfToday = startOfLocalDay(now);
  const recentTaskLimit = 5;
  const upcomingLimit = 5;

  // Seven calendar days ending today, oldest first.
  const weekStarts = Array.from({ length: 7 }, (_, index) =>
    addDays(startOfToday, index - 6),
  );

  const notCompleted = { status: { $ne: 'Completed' } };

  const [
    total,
    completed,
    pending,
    inProgress,
    overdue,
    recentTasks,
    upcomingDeadlines,
    weeklyCounts,
  ] = await Promise.all([
    Task.countDocuments({ user: userId }),
    Task.countDocuments({ user: userId, status: 'Completed' }),
    // "Pending" is the UI label for tasks still in the Todo status.
    Task.countDocuments({ user: userId, status: 'Todo' }),
    Task.countDocuments({ user: userId, status: 'In Progress' }),
    Task.countDocuments({
      user: userId,
      ...notCompleted,
      dueDate: { $lt: now },
    }),
    Task.find({ user: userId }).sort({ createdAt: -1, _id: -1 }).limit(recentTaskLimit),
    Task.find({
      user: userId,
      ...notCompleted,
      dueDate: { $gte: now },
    })
      .sort({ dueDate: 1, _id: 1 })
      .limit(upcomingLimit),
    Promise.all(
      weekStarts.map((dayStart) => {
        const dayEnd = addDays(dayStart, 1);

        return Task.countDocuments({
          user: userId,
          createdAt: { $gte: dayStart, $lt: dayEnd },
        });
      }),
    ),
  ]);

  const statusCounts = { Todo: pending, 'In Progress': inProgress, Completed: completed };

  const statusDistribution = TASK_STATUSES.map((status) => ({
    name: status,
    value: statusCounts[status],
  }));

  const weeklyActivity = weekStarts.map((dayStart, index) => ({
    day: dayStart.toLocaleDateString('en-US', { weekday: 'short' }),
    date: formatDateKey(dayStart),
    tasks: weeklyCounts[index],
  }));

  res.status(200).json({
    success: true,
    message: 'Dashboard statistics retrieved successfully.',
    data: {
      stats: {
        total,
        completed,
        pending,
        inProgress,
        overdue,
        completionRate: total === 0 ? 0 : Math.round((completed / total) * 100),
      },
      statusDistribution,
      weeklyActivity,
      recentTasks,
      upcomingDeadlines,
    },
  });
});
