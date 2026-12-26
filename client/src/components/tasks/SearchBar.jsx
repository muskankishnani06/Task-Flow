import { Search, X } from 'lucide-react';

/**
 * Controlled search input. The parent owns the value so it can debounce it
 * and sync the applied search text with the URL and API query.
 */
export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search tasks by title...',
  id = 'task-search',
}) {
  const handleKeyDown = (event) => {
    if (event.key === 'Escape' && value) {
      onChange('');
    }
  };

  return (
    <div>
      <label htmlFor={id} className="sr-only">
        Search tasks by title
      </label>
      <div className="relative">
        <Search
          size={18}
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
        <input
          id={id}
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          className="input-field py-3 pr-11 pl-10 [&::-webkit-search-cancel-button]:hidden"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search"
            className="absolute top-1/2 right-2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-muted transition hover:bg-surface hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
