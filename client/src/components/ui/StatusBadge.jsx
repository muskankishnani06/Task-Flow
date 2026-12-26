import { CheckCircle2, Circle, Clock3 } from 'lucide-react';

const STATUS_CLASSES = {
  Todo: 'badge-todo',
  'In Progress': 'badge-progress',
  Completed: 'badge-completed',
};

const STATUS_ICONS = {
  Todo: Circle,
  'In Progress': Clock3,
  Completed: CheckCircle2,
};

/** Color-coded status pill with a small icon for extra clarity. */
export default function StatusBadge({ status, className = '' }) {
  const Icon = STATUS_ICONS[status] || Circle;
  const variantClass = STATUS_CLASSES[status] || 'badge-category';

  return (
    <span className={`badge ${variantClass} ${className}`}>
      <Icon size={12} strokeWidth={2.6} aria-hidden="true" />
      {status}
    </span>
  );
}
