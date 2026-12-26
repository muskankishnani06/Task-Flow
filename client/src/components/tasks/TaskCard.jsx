import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, Pencil, Trash2 } from 'lucide-react';
import PriorityBadge from '../ui/PriorityBadge.jsx';
import StatusBadge from '../ui/StatusBadge.jsx';
import { getDueDateMeta } from '../../utils/taskHelpers.js';

const DUE_TONE_CLASSES = {
  overdue: 'text-danger-dark',
  soon: 'text-[#8a5d23]',
  normal: 'text-muted-dark',
  completed: 'text-muted-dark',
};

/**
 * Task summary in the card grid. Navigation and deletion are delegated to the
 * parent so the card stays a reusable, presentational component.
 */
export default function TaskCard({ task, onDelete }) {
  const dueMeta = getDueDateMeta(task);

  return (
    <article className="card-surface group flex h-full flex-col p-5 transition duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-float">
      <div className="flex items-start justify-between gap-3">
        <StatusBadge status={task.status} />
        <div className="-mt-1 -mr-1 flex items-center gap-0.5">
          <Link
            to={`/tasks/${task._id}/edit`}
            aria-label={`Edit ${task.title}`}
            title="Edit task"
            className="icon-btn"
          >
            <Pencil size={16} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => onDelete(task)}
            aria-label={`Delete ${task.title}`}
            title="Delete task"
            className="icon-btn hover:bg-danger-soft hover:text-danger-dark"
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      <Link
        to={`/tasks/${task._id}`}
        className="mt-4 block rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <h3 className="line-clamp-2 text-base leading-6 font-bold tracking-tight text-ink transition group-hover:text-primary-dark">
          {task.title}
        </h3>
      </Link>

      <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-dark">
        {task.description || 'No description added.'}
      </p>

      <div className="mt-auto">
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <PriorityBadge priority={task.priority} />
          <span className="badge badge-category">{task.category}</span>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-line/80 pt-4">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
              DUE_TONE_CLASSES[dueMeta.tone] || DUE_TONE_CLASSES.normal
            }`}
          >
            <CalendarDays size={14} aria-hidden="true" />
            {dueMeta.label}
          </span>
          <Link
            to={`/tasks/${task._id}`}
            className="inline-flex items-center gap-1 rounded-md text-xs font-bold text-primary-dark transition hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            View details
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
