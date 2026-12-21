const PRIORITY_CLASSES = {
  Low: 'badge-low',
  Medium: 'badge-medium',
  High: 'badge-high',
};

const PRIORITY_DOTS = {
  Low: 'bg-[#6f8fa3]',
  Medium: 'bg-[#c48a3f]',
  High: 'bg-[#d45b5b]',
};

/** Color-coded priority pill with a colored dot (also readable without color). */
export default function PriorityBadge({ priority, className = '' }) {
  const variantClass = PRIORITY_CLASSES[priority] || 'badge-category';
  const dotClass = PRIORITY_DOTS[priority] || 'bg-muted';

  return (
    <span className={`badge ${variantClass} ${className}`}>
      <span
        className={`h-1.5 w-1.5 rounded-full ${dotClass}`}
        aria-hidden="true"
      />
      {priority}
    </span>
  );
}
