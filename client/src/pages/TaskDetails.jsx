import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock3,
  FileQuestion,
  LoaderCircle,
  Pencil,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmDeleteModal from '../components/tasks/ConfirmDeleteModal.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import PriorityBadge from '../components/ui/PriorityBadge.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { getApiError } from '../services/api.js';
import { taskService } from '../services/taskService.js';
import { formatDateTime, formatLongDate } from '../utils/formatters.js';
import { getDueDateMeta } from '../utils/taskHelpers.js';

const STATUS_ACTIONS = [
  { status: 'Todo', icon: Circle, helper: 'Not started yet' },
  { status: 'In Progress', icon: Clock3, helper: 'Actively working on it' },
  { status: 'Completed', icon: CheckCircle2, helper: 'Done and dusted' },
];

const DUE_TONE_STYLES = {
  overdue: 'bg-danger-soft text-danger-dark',
  soon: 'bg-[#fbf1e2] text-[#8a5d23]',
  normal: 'bg-surface text-muted-dark',
  completed: 'bg-[#eaf0e3] text-[#4c6039]',
};

/**
 * Task Details page. Shows one task owned by the signed-in user, offers
 * one-click status updates, and provides Edit and Delete actions.
 */
export default function TaskDetails() {
  useDocumentTitle('Task Details');
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState({ status: 0, message: '' });
  const [retryCount, setRetryCount] = useState(0);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(null);

  useEffect(() => {
    let isActive = true;

    const loadTask = async () => {
      setIsLoading(true);
      setError({ status: 0, message: '' });

      try {
        const response = await taskService.getById(id);

        if (isActive) {
          setTask(response.data.task);
        }
      } catch (requestError) {
        if (isActive) {
          const apiError = getApiError(requestError);
          setTask(null);
          setError({ status: apiError.status, message: apiError.message });
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    loadTask();

    return () => {
      isActive = false;
    };
  }, [id, retryCount]);

  const handleStatusChange = async (nextStatus) => {
    if (!task || updatingStatus || task.status === nextStatus) {
      return;
    }

    setUpdatingStatus(nextStatus);

    try {
      const response = await taskService.update(task._id, { status: nextStatus });
      setTask(response.data.task);
      toast.success(`Status updated to ${nextStatus}.`);
    } catch (requestError) {
      toast.error(getApiError(requestError).message);
      // Reload so the screen reflects the server if the update failed.
      setRetryCount((current) => current + 1);
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!task) {
      return;
    }

    setIsDeleting(true);

    try {
      await taskService.remove(task._id);
      toast.success(`“${task.title}” was deleted.`);
      navigate('/tasks', { replace: true });
    } catch (requestError) {
      toast.error(getApiError(requestError).message);
      setIsDeleting(false);
    }
  };

  const isMissing = error.status === 404 || error.status === 400;
  const dueMeta = task ? getDueDateMeta(task) : null;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            to="/tasks"
            className="inline-flex items-center gap-1.5 rounded-lg text-xs font-bold text-muted-dark transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            Back to tasks
          </Link>

          <p className="eyebrow mt-5">Task details</p>
          <p className="page-subtitle mt-2">
            Review the details, update progress, or make changes.
          </p>
        </div>

        {task && (
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <Link to={`/tasks/${task._id}/edit`} className="btn btn-secondary">
              <Pencil size={16} aria-hidden="true" />
              Edit task
            </Link>
            <button
              type="button"
              onClick={() => setIsDeleteOpen(true)}
              className="btn btn-danger-soft"
            >
              <Trash2 size={16} aria-hidden="true" />
              Delete
            </button>
          </div>
        )}
      </section>

      {isLoading && !task ? (
        <div className="card-surface flex min-h-[380px] items-center justify-center">
          <LoadingSpinner label="Loading task..." />
        </div>
      ) : error.message && !task ? (
        <div className="card-surface flex min-h-[380px] flex-col items-center justify-center px-6 py-12 text-center">
          <span
            className={`grid h-14 w-14 place-items-center rounded-2xl ${
              isMissing
                ? 'bg-primary-soft text-primary-dark'
                : 'bg-danger-soft text-danger-dark'
            }`}
          >
            {isMissing ? (
              <FileQuestion size={26} aria-hidden="true" />
            ) : (
              <AlertCircle size={26} aria-hidden="true" />
            )}
          </span>
          <h3 className="mt-4 text-base font-bold text-ink">
            {isMissing ? 'Task not found' : 'We couldn’t load this task'}
          </h3>
          <p className="mt-1.5 max-w-md text-sm leading-6 text-muted-dark">
            {isMissing
              ? 'This task may have been deleted, or it does not belong to your account.'
              : error.message}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            {!isMissing && (
              <button
                type="button"
                onClick={() => setRetryCount((current) => current + 1)}
                className="btn btn-primary"
              >
                <RefreshCw size={16} aria-hidden="true" />
                Try again
              </button>
            )}
            <Link to="/tasks" className="btn btn-secondary">
              <ArrowLeft size={16} aria-hidden="true" />
              Back to tasks
            </Link>
          </div>
        </div>
      ) : (
        task &&
        dueMeta && (
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,0.85fr)]">
            {/* Main task card ------------------------------------------- */}
            <article className="card-surface min-w-0 p-5 sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={task.status} />
                <PriorityBadge priority={task.priority} />
                <span className="badge badge-category">{task.category}</span>
              </div>

              <h2 className="mt-4 text-2xl leading-tight font-extrabold tracking-tight break-words text-ink sm:text-[30px]">
                {task.title}
              </h2>

              <div className="mt-6 border-t border-line pt-6">
                <h3 className="text-[11px] font-bold tracking-[0.16em] text-muted-dark uppercase">
                  Description
                </h3>
                {task.description ? (
                  <p className="mt-3 text-[15px] leading-7 break-words whitespace-pre-line text-muted-dark">
                    {task.description}
                  </p>
                ) : (
                  <p className="mt-3 text-sm leading-6 text-muted italic">
                    No description has been added for this task yet. Edit the
                    task to add notes or context.
                  </p>
                )}
              </div>

              <dl className="mt-7 grid gap-4 border-t border-line pt-5 text-xs sm:grid-cols-2">
                <div>
                  <dt className="font-semibold text-muted-dark">Created</dt>
                  <dd className="mt-1 font-bold text-ink">
                    {formatDateTime(task.createdAt)}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-muted-dark">Last updated</dt>
                  <dd className="mt-1 font-bold text-ink">
                    {formatDateTime(task.updatedAt)}
                  </dd>
                </div>
              </dl>
            </article>

            {/* Side column ---------------------------------------------- */}
            <aside className="space-y-5">
              {/* Quick status */}
              <section className="card-surface p-5">
                <h3 className="text-sm font-extrabold tracking-tight text-ink">
                  Quick status
                </h3>
                <p className="mt-1 text-xs leading-5 text-muted-dark">
                  Move this task forward with one click.
                </p>

                <div className="mt-4 space-y-2.5">
                  {STATUS_ACTIONS.map(({ status, icon: Icon, helper }) => {
                    const isActive = task.status === status;
                    const isUpdating = updatingStatus === status;
                    const isBusy = Boolean(updatingStatus);

                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => handleStatusChange(status)}
                        disabled={isActive || isBusy}
                        aria-pressed={isActive}
                        className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-default ${
                          isActive
                            ? 'border-primary bg-primary text-white shadow-[0_10px_22px_-14px_rgba(101,113,83,0.95)]'
                            : isBusy
                              ? 'border-line bg-white text-muted-dark opacity-60'
                              : 'border-line bg-white text-muted-dark hover:border-primary/30 hover:bg-primary-soft/50 hover:text-ink'
                        }`}
                      >
                        <span
                          className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                            isActive
                              ? 'bg-white/15 text-white'
                              : 'bg-surface text-muted-dark'
                          }`}
                        >
                          {isUpdating ? (
                            <LoaderCircle
                              size={17}
                              className="animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <Icon size={17} aria-hidden="true" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-bold">
                            {status}
                          </span>
                          <span
                            className={`mt-0.5 block text-[11px] font-medium ${
                              isActive ? 'text-white/70' : 'text-muted-dark'
                            }`}
                          >
                            {isUpdating ? 'Updating...' : helper}
                          </span>
                        </span>
                        {isActive && (
                          <span className="shrink-0 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
                            Current
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Due date */}
              <section className="card-surface p-5">
                <div className="flex items-start gap-3.5">
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${
                      DUE_TONE_STYLES[dueMeta.tone] || DUE_TONE_STYLES.normal
                    }`}
                  >
                    <CalendarDays size={20} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-muted-dark">
                      Due date
                    </p>
                    <p className="mt-0.5 text-base font-extrabold tracking-tight text-ink">
                      {formatLongDate(task.dueDate)}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-muted-dark">
                      {task.status === 'Completed'
                        ? 'This task is completed.'
                        : dueMeta.label}
                    </p>
                  </div>
                </div>
              </section>
            </aside>
          </div>
        )
      )}

      {isDeleteOpen && task && (
        <ConfirmDeleteModal
          task={task}
          onCancel={() => {
            if (!isDeleting) {
              setIsDeleteOpen(false);
            }
          }}
          onConfirm={handleConfirmDelete}
          isDeleting={isDeleting}
        />
      )}
    </div>
  );
}
