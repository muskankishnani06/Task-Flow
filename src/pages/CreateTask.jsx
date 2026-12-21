import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Flag,
  ListChecks,
  Sparkles,
  Target,
} from 'lucide-react';
import toast from 'react-hot-toast';
import TaskForm from '../components/tasks/TaskForm.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { taskService } from '../services/taskService.js';

const TIPS = [
  {
    icon: Target,
    title: 'Start with a clear action',
    text: 'Titles that begin with a verb — “Draft”, “Book”, “Review” — make it obvious what done looks like.',
  },
  {
    icon: CalendarDays,
    title: 'Pick a realistic due date',
    text: 'A due date helps your dashboard surface overdue work and upcoming deadlines at the right time.',
  },
  {
    icon: Flag,
    title: 'Use priority with intention',
    text: 'Reserve High priority for tasks that genuinely need attention first, so it stays meaningful.',
  },
];

/** Create Task page. On success it opens the new task's details. */
export default function CreateTask() {
  useDocumentTitle('Create Task');
  const navigate = useNavigate();

  const handleCreate = async (payload) => {
    const response = await taskService.create(payload);
    const createdTask = response.data.task;

    toast.success('Task created successfully.');
    navigate(`/tasks/${createdTask._id}`);
  };

  return (
    <div className="space-y-6">
      <section>
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1.5 rounded-lg text-xs font-bold text-muted-dark transition hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Back to tasks
        </Link>

        <p className="eyebrow mt-5">New task</p>
        <h2 className="page-title mt-2">Create a task</h2>
        <p className="page-subtitle">
          Give it a clear title, a due date, and the right priority. You can
          always refine the details later.
        </p>
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,0.85fr)]">
        <section className="card-surface min-w-0 p-5 sm:p-7">
          <div className="mb-6 flex items-center gap-3 border-b border-line pb-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary-dark">
              <ListChecks size={21} aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-extrabold tracking-tight text-ink">
                Task details
              </h3>
              <p className="mt-0.5 text-sm text-muted-dark">
                Title and due date are required.
              </p>
            </div>
          </div>

          <TaskForm
            onSubmit={handleCreate}
            onCancel={() => navigate('/tasks')}
            submitLabel="Create task"
          />
        </section>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-primary/10 bg-[#f0f3eb] p-6">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-primary-dark shadow-sm">
                <Sparkles size={17} aria-hidden="true" />
              </span>
              <h3 className="text-sm font-extrabold tracking-tight text-ink">
                A little structure goes a long way
              </h3>
            </div>

            <ul className="mt-5 space-y-5">
              {TIPS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/70 text-primary-dark">
                    <Icon size={16} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-ink">{title}</p>
                    <p className="mt-1 text-xs leading-5 text-muted-dark">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="card-surface p-5">
            <h3 className="text-sm font-extrabold tracking-tight text-ink">
              Good to know
            </h3>
            <p className="mt-2 text-xs leading-5 text-muted-dark">
              New tasks begin as <span className="font-bold text-ink">Personal</span>,{' '}
              <span className="font-bold text-ink">Medium</span> priority, and{' '}
              <span className="font-bold text-ink">Todo</span>. Adjust any of
              those in the form before saving.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
