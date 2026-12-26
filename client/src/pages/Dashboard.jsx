import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Circle,
  CircleCheckBig,
  Clock3,
  Inbox,
  ListTodo,
  Plus,
  RefreshCw,
  Target,
  TrendingUp,
  TriangleAlert,
} from 'lucide-react';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import DashboardCard from '../components/dashboard/DashboardCard.jsx';
import StatusPieChart from '../components/dashboard/StatusPieChart.jsx';
import WeeklyActivityChart from '../components/dashboard/WeeklyActivityChart.jsx';
import TaskForm from '../components/tasks/TaskForm.jsx';
import TaskModal from '../components/tasks/TaskModal.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import PriorityBadge from '../components/ui/PriorityBadge.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import { getApiError } from '../services/api.js';
import { dashboardService } from '../services/dashboardService.js';
import { taskService } from '../services/taskService.js';
import { formatCount, formatDate } from '../utils/formatters.js';
import { getDueDateMeta } from '../utils/taskHelpers.js';

const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

const DUE_TONE_CLASSES = {
  overdue: 'text-danger-dark',
  soon: 'text-[#8a5d23]',
  normal: 'text-muted-dark',
  completed: 'text-muted-dark',
};

/**
 * The authenticated home page. Every number, chart, and list comes from
 * GET /api/dashboard/stats, and creating a task through Quick Add refreshes
 * that data from the server.
 */
export default function Dashboard() {
  useDocumentTitle('Dashboard');
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);

  const fetchStats = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setIsLoading(true);
    }

    setError('');

    try {
      const response = await dashboardService.getStats();
      setDashboard(response.data);
    } catch (requestError) {
      if (silent) {
        toast.error(getApiError(requestError).message);
      } else {
        setError(getApiError(requestError).message);
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleQuickAdd = async (payload) => {
    await taskService.create(payload);
    setIsQuickAddOpen(false);
    toast.success('Task added to your workspace.');
    await fetchStats({ silent: true });
  };

  const stats = dashboard?.stats;

  const cards = useMemo(() => {
    if (!stats) {
      return [];
    }

    return [
      {
        label: 'Total tasks',
        value: stats.total,
        helper: 'Everything in your workspace',
        icon: Inbox,
        tone: 'primary',
      },
      {
        label: 'Completed',
        value: stats.completed,
        helper:
          stats.total === 0
            ? 'Finished tasks will show up here'
            : `${stats.completionRate}% of all your tasks`,
        icon: CircleCheckBig,
        tone: 'success',
      },
      {
        label: 'In progress',
        value: stats.inProgress,
        helper: 'Tasks you are actively working on',
        icon: Clock3,
        tone: 'info',
      },
      {
        label: 'Pending',
        value: stats.pending,
        helper: 'To-do tasks waiting to start',
        icon: ListTodo,
        tone: 'neutral',
      },
      {
        label: 'Overdue',
        value: stats.overdue,
        helper:
          stats.overdue === 0
            ? 'Nothing is past its due date'
            : 'Past due and not yet completed',
        icon: TriangleAlert,
        tone: stats.overdue > 0 ? 'danger' : 'success',
      },
      {
        label: 'Completion rate',
        value: `${stats.completionRate}%`,
        helper:
          stats.total === 0
            ? 'Add a task to start tracking progress'
            : `${stats.completed} of ${formatCount(stats.total, 'task')} finished`,
        icon: TrendingUp,
        tone: 'warm',
      },
    ];
  }, [stats]);

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'there';
  const todayLabel = formatDate(new Date());

  return (
    <div className="space-y-6">
      {/* Page heading ------------------------------------------------------ */}
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">{todayLabel}</p>
          <h2 className="page-title mt-2">
            {getGreeting()}, {firstName}
          </h2>
          <p className="page-subtitle">
            {stats && stats.total > 0
              ? stats.overdue > 0
                ? `You have ${formatCount(stats.overdue, 'overdue task')} that could use some attention.`
                : stats.pending + stats.inProgress > 0
                  ? `${formatCount(stats.pending + stats.inProgress, 'task')} still on your list — keep the momentum going.`
                  : 'Everything on your list is complete. Enjoy the clear runway.'
              : 'Here is a clear view of your tasks and progress. Add your first task to get started.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => fetchStats()}
            disabled={isLoading}
            className="btn btn-secondary"
          >
            <RefreshCw
              size={16}
              className={isLoading ? 'animate-spin' : ''}
              aria-hidden="true"
            />
            Refresh
          </button>
          <Link to="/tasks" className="btn btn-secondary">
            View all tasks
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setIsQuickAddOpen(true)}
            className="btn btn-primary"
          >
            <Plus size={17} strokeWidth={2.5} aria-hidden="true" />
            Quick add task
          </button>
        </div>
      </section>

      {error && dashboard && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-danger/20 bg-danger-soft px-4 py-3.5 text-sm leading-6 font-medium text-danger-dark sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="flex items-start gap-2.5">
            <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              We couldn’t refresh your dashboard, so you’re seeing the last
              loaded data. {error}
            </span>
          </span>
          <button
            type="button"
            onClick={() => fetchStats()}
            disabled={isLoading}
            className="btn btn-secondary shrink-0 self-start px-3.5 py-2 text-xs sm:self-auto"
          >
            <RefreshCw
              size={14}
              className={isLoading ? 'animate-spin' : ''}
              aria-hidden="true"
            />
            Try again
          </button>
        </div>
      )}

      {isLoading && !dashboard ? (
        <div className="card-surface flex min-h-[420px] items-center justify-center">
          <LoadingSpinner label="Loading your dashboard..." />
        </div>
      ) : error && !dashboard ? (
        <div className="card-surface flex min-h-[420px] flex-col items-center justify-center px-6 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-danger-soft text-danger-dark">
            <AlertCircle size={26} aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-base font-bold text-ink">
            We couldn’t load your dashboard
          </h3>
          <p className="mt-1.5 max-w-md text-sm leading-6 text-muted-dark">
            {error}
          </p>
          <button
            type="button"
            onClick={() => fetchStats()}
            className="btn btn-primary mt-5"
          >
            <RefreshCw size={16} aria-hidden="true" />
            Try again
          </button>
        </div>
      ) : (
        dashboard &&
        stats && (
          <>
            {/* Stat cards ------------------------------------------------ */}
            <section
              aria-label="Task statistics"
              className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
            >
              {cards.map((card) => (
                <DashboardCard key={card.label} {...card} />
              ))}
            </section>

            {/* Charts ---------------------------------------------------- */}
            <section className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
              <article className="card-surface min-w-0 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-base font-extrabold tracking-tight text-ink">
                      Weekly activity
                    </p>
                    <p className="mt-1 text-sm leading-6 text-muted-dark">
                      Tasks created on each of the last seven days
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1.5 text-[11px] font-bold text-primary-dark">
                    <CalendarDays size={13} aria-hidden="true" />
                    Last 7 days
                  </span>
                </div>

                <div className="mt-6">
                  <WeeklyActivityChart data={dashboard.weeklyActivity} />
                </div>
              </article>

              <article className="card-surface min-w-0 p-5 sm:p-6">
                <div>
                  <p className="text-base font-extrabold tracking-tight text-ink">
                    Status breakdown
                  </p>
                  <p className="mt-1 text-sm leading-6 text-muted-dark">
                    How your tasks are distributed right now
                  </p>
                </div>

                <div className="mt-4">
                  <StatusPieChart data={dashboard.statusDistribution} />
                </div>
              </article>
            </section>

            {/* Lists ----------------------------------------------------- */}
            <section className="grid gap-5 lg:grid-cols-2">
              {/* Recent tasks */}
              <article className="card-surface flex min-w-0 flex-col p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-base font-extrabold tracking-tight text-ink">
                      Recent tasks
                    </p>
                    <p className="mt-1 text-sm leading-6 text-muted-dark">
                      The five newest items in your workspace
                    </p>
                  </div>
                  <Link
                    to="/tasks"
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg text-xs font-bold text-primary-dark transition hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  >
                    View all
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </div>

                {dashboard.recentTasks.length === 0 ? (
                  <EmptyState
                    icon={ListTodo}
                    title="No tasks yet"
                    description="Your latest tasks will appear here as soon as you create them."
                    action={
                      <button
                        type="button"
                        onClick={() => setIsQuickAddOpen(true)}
                        className="btn btn-primary"
                      >
                        <Plus size={17} aria-hidden="true" />
                        Add your first task
                      </button>
                    }
                    className="flex-1 py-10"
                  />
                ) : (
                  <ul className="mt-4 flex-1 divide-y divide-line/80">
                    {dashboard.recentTasks.map((task) => (
                      <li key={task._id}>
                        <Link
                          to={`/tasks/${task._id}`}
                          className="group -mx-2 flex items-center gap-3 rounded-xl px-2 py-3.5 transition hover:bg-surface/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                        >
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface text-muted-dark transition group-hover:bg-primary-soft group-hover:text-primary-dark">
                            {task.status === 'Completed' ? (
                              <CheckCircle2 size={18} aria-hidden="true" />
                            ) : task.status === 'In Progress' ? (
                              <Clock3 size={18} aria-hidden="true" />
                            ) : (
                              <Circle size={18} aria-hidden="true" />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-ink transition group-hover:text-primary-dark">
                              {task.title}
                            </p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-2">
                              <StatusBadge status={task.status} />
                              <PriorityBadge priority={task.priority} />
                              <span className="text-[11px] font-medium text-muted-dark">
                                Due {formatDate(task.dueDate)}
                              </span>
                            </div>
                          </div>
                          <ArrowUpRight
                            size={16}
                            className="shrink-0 text-muted opacity-0 transition group-hover:opacity-100"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </article>

              {/* Upcoming deadlines */}
              <article className="card-surface flex min-w-0 flex-col p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-base font-extrabold tracking-tight text-ink">
                      Upcoming deadlines
                    </p>
                    <p className="mt-1 text-sm leading-6 text-muted-dark">
                      The next unfinished tasks coming due
                    </p>
                  </div>
                  <Link
                    to="/tasks?due=upcoming&sort=dueSoonest"
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg text-xs font-bold text-primary-dark transition hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  >
                    See upcoming
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </div>

                {dashboard.upcomingDeadlines.length === 0 ? (
                  <EmptyState
                    icon={CalendarClock}
                    title="Nothing coming due"
                    description="Unfinished tasks with future due dates will show up here so you can plan ahead."
                    action={
                      <Link to="/tasks/new" className="btn btn-secondary">
                        <Plus size={17} aria-hidden="true" />
                        Create a task
                      </Link>
                    }
                    className="flex-1 py-10"
                  />
                ) : (
                  <ul className="mt-4 flex-1 divide-y divide-line/80">
                    {dashboard.upcomingDeadlines.map((task) => {
                      const dueMeta = getDueDateMeta(task);

                      return (
                        <li key={task._id}>
                          <Link
                            to={`/tasks/${task._id}`}
                            className="group -mx-2 flex items-center gap-3 rounded-xl px-2 py-3.5 transition hover:bg-surface/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                          >
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary-dark">
                              <Target size={18} aria-hidden="true" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-bold text-ink transition group-hover:text-primary-dark">
                                {task.title}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium text-muted-dark">
                                <span className="inline-flex items-center gap-1">
                                  <CalendarDays size={12} aria-hidden="true" />
                                  {formatDate(task.dueDate)}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{task.category}</span>
                              </div>
                            </div>
                            <span
                              className={`shrink-0 text-right text-[11px] font-bold ${
                                DUE_TONE_CLASSES[dueMeta.tone] ||
                                DUE_TONE_CLASSES.normal
                              }`}
                            >
                              {dueMeta.label}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </article>
            </section>
          </>
        )
      )}

      {isQuickAddOpen && (
        <TaskModal
          title="Quick add task"
          description="Capture it now — you can always add more detail later."
          onClose={() => setIsQuickAddOpen(false)}
        >
          <TaskForm
            onSubmit={handleQuickAdd}
            onCancel={() => setIsQuickAddOpen(false)}
            submitLabel="Add task"
          />
        </TaskModal>
      )}
    </div>
  );
}
