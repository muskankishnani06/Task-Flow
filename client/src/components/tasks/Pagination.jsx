import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatCount } from '../../utils/formatters.js';

/**
 * Builds a compact list of page numbers with ellipses for long ranges.
 * Always includes the first and last page and keeps the current page visible
 * alongside its immediate neighbours.
 */
const getPageItems = (currentPage, totalPages) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const start = Math.max(2, Math.min(currentPage - 1, totalPages - 4));
  const end = Math.min(totalPages - 1, Math.max(currentPage + 1, 5));
  const items = [1];

  if (start > 2) {
    items.push('start-ellipsis');
  }

  for (let page = start; page <= end; page += 1) {
    items.push(page);
  }

  if (end < totalPages - 1) {
    items.push('end-ellipsis');
  }

  items.push(totalPages);
  return items;
};

/**
 * Accessible pagination footer for the task list. Shows the visible range out
 * of the total number of matching tasks, with previous/next controls and
 * numbered page buttons.
 */
export default function Pagination({
  page,
  limit,
  total,
  totalPages,
  onPageChange,
}) {
  if (total <= 0 || totalPages <= 1) {
    return null;
  }

  const firstItem = (page - 1) * limit + 1;
  const lastItem = Math.min(page * limit, total);
  const pageItems = getPageItems(page, totalPages);

  return (
    <nav
      aria-label="Task list pagination"
      className="card-surface flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-xs font-semibold text-muted-dark">
        Showing{' '}
        <span className="font-bold text-ink">
          {firstItem}–{lastItem}
        </span>{' '}
        of <span className="font-bold text-ink">{formatCount(total, 'task')}</span>
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className="btn btn-secondary px-3 py-2 text-xs"
        >
          <ChevronLeft size={15} strokeWidth={2.4} aria-hidden="true" />
          <span className="hidden sm:inline">Previous</span>
        </button>

        <div className="flex flex-wrap items-center gap-1">
          {pageItems.map((item) =>
            typeof item === 'number' ? (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                aria-label={`Go to page ${item}`}
                aria-current={item === page ? 'page' : undefined}
                className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-xs font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                  item === page
                    ? 'bg-primary text-white shadow-sm'
                    : 'border border-line bg-white text-muted-dark hover:border-primary/30 hover:bg-primary-soft/60 hover:text-primary-dark'
                }`}
              >
                {item}
              </button>
            ) : (
              <span
                key={item}
                aria-hidden="true"
                className="inline-flex h-9 w-6 items-center justify-center text-xs font-bold text-muted"
              >
                …
              </span>
            ),
          )}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
          className="btn btn-secondary px-3 py-2 text-xs"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight size={15} strokeWidth={2.4} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
