import { Link } from 'react-router-dom';
import { CalendarDays, Eye, Pencil, Trash2 } from 'lucide-react';
import PriorityBadge from '../ui/PriorityBadge.jsx';
import StatusBadge from '../ui/StatusBadge.jsx';
import { getDueDateMeta } from '../../utils/taskHelpers.js';

const HEADER_CLASS =
  'px-4 py-3 text-[11px] font-bold tracking-[0.12em] text-muted-dark uppercase whitespace-nowrap';

const DUE_TONE_CLASSES = {
  overdue: 'text-danger-dark',
  soon: 'text-[#8a5d23]',
  normal: 'text-muted-dark',
  completed: 'text-muted-dark',
};

/**
 * Task list in a table for scanning many items at once. The wrapper scrolls
 * horizontally on narrow screens so no columns are lost.
 */
export default function TaskTable({ tasks, onDelete }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[880px] border-collapse text-left">
        <caption className="sr-only">
          Your tasks. Use the actions in each row to view, edit, or delete a task.
        </caption>
        <thead>
          <tr className="border-b border-line bg-surface/70">
            <th scope="col" className={HEADER_CLASS}>
              Task
            </th>
            <th scope="col" className={HEADER_CLASS}>
              Category
            </th>
            <th scope="col" className={HEADER_CLASS}>
              Priority
            </th>
            <th scope="col" className={HEADER_CLASS}>
              Status
            </th>
            <th scope="col" className={HEADER_CLASS}>
              Due date
            </th>
            <th scope="col" className={`${HEADER_CLASS} text-right`}>
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line/80">
          {tasks.map((task) => {
            const dueMeta = getDueDateMeta(task);

            return (
              <tr key={task._id} className="align-middle transition hover:bg-surface/60">
                <td className="max-w-[300px] px-4 py-4">
                  <Link
                    to={`/tasks/${task._id}`}
                    className="line-clamp-1 rounded-md font-bold tracking-tight text-ink transition hover:text-primary-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  >
                    {task.title}
                  </Link>
                  <p className="mt-0.5 line-clamp-1 text-xs text-muted-dark">
                    {task.description || 'No description'}
                  </p>
                </td>
                <td className="px-4 py-4">
                  <span className="badge badge-category">{task.category}</span>
                </td>
                <td className="px-4 py-4">
                  <PriorityBadge priority={task.priority} />
                </td>
                <td className="px-4 py-4">
                  <StatusBadge status={task.status} />
                </td>
                <td
                  className={`px-4 py-4 text-xs font-semibold whitespace-nowrap ${
                    DUE_TONE_CLASSES[dueMeta.tone] || DUE_TONE_CLASSES.normal
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={14} aria-hidden="true" />
                    {dueMeta.label}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center justify-end gap-0.5">
                    <Link
                      to={`/tasks/${task._id}`}
                      aria-label={`View ${task.title}`}
                      title="View details"
                      className="icon-btn"
                    >
                      <Eye size={16} aria-hidden="true" />
                    </Link>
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
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
