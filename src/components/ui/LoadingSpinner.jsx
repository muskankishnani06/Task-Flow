/**
 * Inline spinner for cards and sections, or a full-page version used while
 * the session is being restored.
 */
export default function LoadingSpinner({
  label = 'Loading...',
  fullPage = false,
  className = '',
}) {
  const spinner = (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 ${className}`}
    >
      <span
        className="h-9 w-9 animate-spin rounded-full border-[3px] border-primary/20 border-t-primary"
        aria-hidden="true"
      />
      <span className="text-sm font-medium text-muted-dark">{label}</span>
    </div>
  );

  if (fullPage) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface px-6">
        {spinner}
      </div>
    );
  }

  return spinner;
}
