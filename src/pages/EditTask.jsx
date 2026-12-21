import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  FileQuestion,
  Pencil,
  RefreshCw,
} from 'lucide-react';
import toast from 'react-hot-toast';
import TaskForm from '../components/tasks/TaskForm.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { getApiError } from '../services/api.js';
import { taskService } from '../services/taskService.js';
import { formatDateTime } from '../utils/formatters.js';

/**
 * Edit Task page. Loads the task from the API, feeds it into the shared
 * TaskForm, saves via PUT, and returns to the details page.
 */
export default function EditTask() {
  useDocumentTitle('Edit Task');
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState({ status: 0, message: '' });
  const [retryCount, setRetryCount] = useState(0);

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

  const handleUpdate = async (payload) => {
    const response = await taskService.update(task._id, payload);

    toast.success('Task updated successfully.');
    navigate(`/tasks/${response.data.task._id}`, { replace: true });
  };

  const isMissing = error.status === 404 || error.status === 400;

  return (
    <div className="space-y-6">
      <section>
        <Link
          to={task ? `/tasks/${task._id}` : '/tasks'}
          className="inline-flex items-center gap-1.5 rounded-lg text-xs font-bold text-muted-dark transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          {task ? 'Back to task details' : 'Back to tasks'}
        </Link>

        <p className="eyebrow mt-5">Update task</p>
        <h2 className="page-title mt-2">Edit task</h2>
        <p className="page-subtitle">
          Adjust the details, move the due date, or change its status. Your
          dashboard updates as soon as you save.
        </p>
      </section>

      {isLoading ? (
        <div className="card-surface flex min-h-[360px] items-center justify-center">
          <LoadingSpinner label="Loading task..." />
        </div>
      ) : error.message ? (
        <div className="card-surface flex min-h-[360px] flex-col items-center justify-center px-6 py-12 text-center">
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
        task && (
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,0.85fr)]">
            <section className="card-surface min-w-0 p-5 sm:p-7">
              <div className="mb-6 flex items-center gap-3 border-b border-line pb-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary-dark">
                  <Pencil size={20} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-base font-extrabold tracking-tight text-ink">
                    Task details
                  </h3>
                  <p className="mt-0.5 truncate text-sm text-muted-dark">
                    Editing “{task.title}”
                  </p>
                </div>
              </div>

              <TaskForm
                initialValues={task}
                onSubmit={handleUpdate}
                onCancel={() => navigate(`/tasks/${task._id}`)}
                submitLabel="Save changes"
              />
            </section>

            <aside className="space-y-5">
              <section className="card-surface p-5">
                <h3 className="text-sm font-extrabold tracking-tight text-ink">
                  Task history
                </h3>
                <dl className="mt-4 space-y-3 text-xs">
                  <div className="flex items-start gap-2.5">
                    <CalendarDays
                      size={15}
                      className="mt-0.5 shrink-0 text-muted"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="font-semibold text-muted-dark">Created</dt>
                      <dd className="mt-0.5 font-bold text-ink">
                        {formatDateTime(task.createdAt)}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CalendarDays
                      size={15}
                      className="mt-0.5 shrink-0 text-muted"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="font-semibold text-muted-dark">
                        Last updated
                      </dt>
                      <dd className="mt-0.5 font-bold text-ink">
                        {formatDateTime(task.updatedAt)}
                      </dd>
                    </div>
                  </div>
                </dl>
              </section>

              <section className="rounded-2xl border border-primary/10 bg-[#f0f3eb] p-5">
                <h3 className="text-sm font-extrabold tracking-tight text-ink">
                  A quick tip
                </h3>
                <p className="mt-2 text-xs leading-5 text-muted-dark">
                  Marking a task as <span className="font-bold text-ink">Completed</span>{' '}
                  removes it from overdue counts and upcoming deadlines, and
                  gives your completion rate a healthy nudge.
                </p>
              </section>
            </aside>
          </div>
        )
      )}
    </div>
  );
}
