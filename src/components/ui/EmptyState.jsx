import { Inbox } from 'lucide-react';

/**
 * Friendly placeholder for empty lists, empty charts, and missing search
 * results. `action` is an optional React node (usually a button or link).
 */
export default function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action = null,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center px-4 py-12 text-center ${className}`}
    >
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary-soft text-primary-dark">
        <Icon size={25} strokeWidth={2} aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-base font-bold tracking-tight text-ink">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm leading-6 text-muted-dark">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
