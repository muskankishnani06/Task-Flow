import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Inbox,
  LayoutGrid,
  List,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmDeleteModal from '../components/tasks/ConfirmDeleteModal.jsx';
import FilterDropdown from '../components/tasks/FilterDropdown.jsx';
import Pagination from '../components/tasks/Pagination.jsx';
import SearchBar from '../components/tasks/SearchBar.jsx';
import TaskCard from '../components/tasks/TaskCard.jsx';
import TaskTable from '../components/tasks/TaskTable.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import useDebounce from '../hooks/useDebounce.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import useTasks from '../hooks/useTasks.js';
import { getApiError } from '../services/api.js';
import {
  DUE_DATE_FILTERS,
  SORT_OPTIONS,
  TASK_CATEGORIES,
  TASK_PAGE_SIZE,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../utils/constants.js';
import { formatCount } from '../utils/formatters.js';

const STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All statuses' },
  ...TASK_STATUSES.map((status) => ({ value: status, label: status })),
];

const PRIORITY_FILTER_OPTIONS = [
  { value: '', label: 'All priorities' },
  ...TASK_PRIORITIES.map((priority) => ({ value: priority, label: priority })),
];

const CATEGORY_FILTER_OPTIONS = [
  { value: '', label: 'All categories' },
  ...TASK_CATEGORIES.map((category) => ({ value: category, label: category })),
];

const DUE_FILTER_OPTIONS = [
  { value: '', label: 'Any due date' },
  ...DUE_DATE_FILTERS,
];

const SORT_SELECT_OPTIONS = SORT_OPTIONS;

const VIEW_MODES = ['cards', 'table'];
const VIEW_STORAGE_KEY = 'taskflow:view-mode';

const readStoredView = () => {
  try {
    const stored = window.localStorage.getItem(VIEW_STORAGE_KEY);
    return VIEW_MODES.includes(stored) ? stored : 'cards';
  } catch {
    return 'cards';
  }
};

const pickAllowed = (value, allowedValues, fallback = '') =>
  allowedValues.includes(value) ? value : fallback;

const parsePageParam = (rawValue) => {
  if (!rawValue || !/^[1-9]\d*$/.test(rawValue)) {
    return 1;
  }

  const parsed = Number(rawValue);
  return Number.isSafeInteger(parsed) ? parsed : 1;
};

/**
 * All Tasks — the hub for searching, filtering, sorting, viewing, and deleting
 * tasks. Every filter lives in the URL query string so sidebar preset views,
 * browser navigation, and refreshes all behave consistently.
 */
export default function AllTasks() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(
    () => searchParams.get('search')?.trim() || '',
  );
  const [viewMode, setViewMode] = useState(readStoredView);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const resultsTopRef = useRef(null);

  // Read only values the API understands. Anything else in a hand-edited URL
  // is ignored so the UI never gets stuck on an unknown option.
  const urlSearch = searchParams.get('search')?.trim() || '';
  const urlStatus = pickAllowed(searchParams.get('status') || '', TASK_STATUSES);
  const urlPriority = pickAllowed(
    searchParams.get('priority') || '',
    TASK_PRIORITIES,
  );
  const urlCategory = pickAllowed(
    searchParams.get('category') || '',
    TASK_CATEGORIES,
  );
  const urlDue = pickAllowed(
    searchParams.get('due') || '',
    DUE_DATE_FILTERS.map((option) => option.value),
  );
  const urlScope = searchParams.get('scope') === 'active' ? 'active' : '';
  const urlSort = pickAllowed(
    searchParams.get('sort') || '',
    SORT_OPTIONS.map((option) => option.value),
    'newest',
  );
  const urlPage = parsePageParam(searchParams.get('page'));

  const pageTitle =
    urlDue === 'upcoming'
      ? 'Upcoming'
      : urlStatus === 'Completed'
        ? 'Completed'
        : urlScope === 'active'
          ? 'My Tasks'
          : 'All Tasks';

  useDocumentTitle(pageTitle);

  // Any filter, sort, or search change resets the list to page 1 unless the
  // caller explicitly asks for a different page.
  const updateParams = useCallback(
    (updates, { replace = false } = {}) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);

          if (!Object.prototype.hasOwnProperty.call(updates, 'page')) {
            next.delete('page');
          }

          Object.entries(updates).forEach(([key, value]) => {
            if (value === '' || value === null || value === undefined) {
              next.delete(key);
            } else {
              next.set(key, value);
            }
          });

          return next;
        },
        { replace },
      );
    },
    [setSearchParams],
  );

  // Debounce typing, then write the trimmed text to the URL. The equality
  // check prevents a stale debounced value from overriding a newer input or
  // an external navigation (for example, clicking a sidebar preset).
  const debouncedSearch = useDebounce(searchInput, 350);

  useEffect(() => {
    if (debouncedSearch !== searchInput) {
      return;
    }

    const trimmed = debouncedSearch.trim();

    if (trimmed !== urlSearch) {
      updateParams({ search: trimmed }, { replace: true });
    }
  }, [debouncedSearch, searchInput, urlSearch, updateParams]);

  // Keep the input in sync when the URL changes from outside the search box
  // (sidebar links, Clear filters, or browser back/forward).
  useEffect(() => {
    setSearchInput((current) => (current.trim() === urlSearch ? current : urlSearch));
  }, [urlSearch]);

  useEffect(() => {
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, viewMode);
    } catch {
      // Storage can be unavailable in private browsing; the toggle still works.
    }
  }, [viewMode]);

  const filters = useMemo(
    () => ({
      search: urlSearch,
      status: urlStatus,
      priority: urlPriority,
      category: urlCategory,
      due: urlDue,
      scope: urlScope,
      sort: urlSort,
      page: urlPage,
      limit: TASK_PAGE_SIZE,
    }),
    [
      urlSearch,
      urlStatus,
      urlPriority,
      urlCategory,
      urlDue,
      urlScope,
      urlSort,
      urlPage,
    ],
  );

  const { tasks, pagination, isLoading, error, refetch, removeTask } =
    useTasks(filters);

  // If a page no longer exists (deleting the last task on the final page, or
  // visiting a hand-edited URL), step back to the nearest valid page.
  const needsPageCorrection =
    !isLoading &&
    !error &&
    ((pagination.totalPages === 0 && urlPage > 1) ||
      (pagination.totalPages > 0 && urlPage > pagination.totalPages));
  const isPageMismatch = urlPage !== pagination.page;
  const isBusy = isLoading || needsPageCorrection || isPageMismatch;

  useEffect(() => {
    if (!needsPageCorrection) {
      return;
    }

    const targetPage = pagination.totalPages > 1 ? pagination.totalPages : 1;
    updateParams({ page: targetPage > 1 ? String(targetPage) : '' }, { replace: true });
  }, [needsPageCorrection, pagination.totalPages, updateParams]);

  const handlePageChange = (nextPage) => {
    if (
      nextPage < 1 ||
      nextPage > pagination.totalPages ||
      nextPage === urlPage
    ) {
      return;
    }

    updateParams({ page: nextPage > 1 ? String(nextPage) : '' });
    resultsTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const hasFilterValues = Boolean(
    urlSearch || urlStatus || urlPriority || urlCategory || urlDue || urlScope,
  );
  const showClearButton = hasFilterValues || urlSort !== 'newest';

  const description =
    urlDue === 'upcoming'
      ? 'Unfinished tasks that are coming due, soonest first so you can plan ahead.'
      : urlStatus === 'Completed'
        ? 'Everything you have finished. Take a moment to appreciate how far you have come.'
        : urlScope === 'active'
          ? 'Your active workload — tasks that are still To do or In progress.'
          : 'Search, filter, and manage everything on your list in one calm place.';

  const handleStatusChange = (value) => {
    const updates = { status: value };

    // An explicit status filter replaces the "active" preset scope.
    if (searchParams.has('scope')) {
      updates.scope = '';
    }

    updateParams(updates);
  };

  const handleClearFilters = () => {
    setSearchInput('');
    // Keep `replace` so clearing a long filter session does not flood history.
    setSearchParams({}, { replace: true });
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) {
      return;
    }

    setIsDeleting(true);

    try {
      await removeTask(taskToDelete._id);
      toast.success(`“${taskToDelete.title}” was deleted.`);
      setTaskToDelete(null);
    } catch (deleteError) {
      toast.error(getApiError(deleteError).message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page heading ------------------------------------------------------ */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Task workspace</p>
          <h2 className="page-title mt-2">{pageTitle}</h2>
          <p className="page-subtitle">{description}</p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {!isBusy && !error && (
            <span className="text-sm font-semibold text-muted-dark">
              {formatCount(pagination.total, 'task')}
            </span>
          )}
          <Link to="/tasks/new" className="btn btn-primary">
            <Plus size={17} strokeWidth={2.5} aria-hidden="true" />
            New Task
          </Link>
        </div>
      </section>

      {/* Search, filters, and view toggle -------------------------------- */}
      <section className="card-surface p-4 sm:p-5" aria-label="Task filters">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-12">
          <div className="md:col-span-2 xl:col-span-4">
            <span className="mb-1.5 block text-[11px] font-bold tracking-[0.12em] text-muted-dark uppercase">
              Search
            </span>
            <SearchBar
              id="task-search"
              value={searchInput}
              onChange={setSearchInput}
              placeholder="Search tasks by title..."
            />
          </div>

          <FilterDropdown
            id="filter-status"
            label="Status"
            value={urlStatus}
            onChange={handleStatusChange}
            options={STATUS_FILTER_OPTIONS}
            className="xl:col-span-2"
          />
          <FilterDropdown
            id="filter-priority"
            label="Priority"
            value={urlPriority}
            onChange={(value) => updateParams({ priority: value })}
            options={PRIORITY_FILTER_OPTIONS}
            className="xl:col-span-2"
          />
          <FilterDropdown
            id="filter-category"
            label="Category"
            value={urlCategory}
            onChange={(value) => updateParams({ category: value })}
            options={CATEGORY_FILTER_OPTIONS}
            className="xl:col-span-2"
          />
          <FilterDropdown
            id="filter-due"
            label="Due date"
            value={urlDue}
            onChange={(value) => updateParams({ due: value })}
            options={DUE_FILTER_OPTIONS}
            className="xl:col-span-2"
          />
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-line/80 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-muted-dark">
              <SlidersHorizontal size={14} aria-hidden="true" />
              <label htmlFor="sort-tasks">Sort by</label>
            </div>
            <div className="relative">
              <select
                id="sort-tasks"
                value={urlSort}
                onChange={(event) =>
                  updateParams({
                    sort: event.target.value === 'newest' ? '' : event.target.value,
                  })
                }
                className="input-field w-auto cursor-pointer py-2 pr-8 pl-3 text-xs font-bold"
              >
                {SORT_SELECT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {urlScope === 'active' && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft py-1.5 pr-1 pl-3 text-[11px] font-bold text-primary-dark">
                Active tasks only
                <button
                  type="button"
                  onClick={() => updateParams({ scope: '' })}
                  aria-label="Remove active tasks filter"
                  className="grid h-5 w-5 place-items-center rounded-full transition hover:bg-primary/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  <X size={12} strokeWidth={2.6} aria-hidden="true" />
                </button>
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
            {showClearButton && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="btn btn-ghost px-3 py-2 text-xs"
              >
                <X size={14} aria-hidden="true" />
                Clear filters
              </button>
            )}

            <div
              role="group"
              aria-label="Task view"
              className="inline-flex rounded-xl border border-line bg-surface/80 p-1"
            >
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                aria-pressed={viewMode === 'cards'}
                aria-label="Card view"
                title="Card view"
                className={`inline-flex h-8 w-9 items-center justify-center rounded-lg transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                  viewMode === 'cards'
                    ? 'bg-white text-primary-dark shadow-sm'
                    : 'text-muted-dark hover:text-ink'
                }`}
              >
                <LayoutGrid size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-pressed={viewMode === 'table'}
                aria-label="Table view"
                title="Table view"
                className={`inline-flex h-8 w-9 items-center justify-center rounded-lg transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                  viewMode === 'table'
                    ? 'bg-white text-primary-dark shadow-sm'
                    : 'text-muted-dark hover:text-ink'
                }`}
              >
                <List size={17} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Results ---------------------------------------------------------- */}
      <div ref={resultsTopRef} className="scroll-mt-24 space-y-4">
        {isBusy ? (
          <div className="card-surface flex min-h-[320px] items-center justify-center">
            <LoadingSpinner
              label={isLoading ? 'Loading your tasks...' : 'Loading page...'}
            />
          </div>
        ) : error ? (
          <div className="card-surface flex min-h-[320px] flex-col items-center justify-center px-6 py-12 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-danger-soft text-danger-dark">
              <AlertCircle size={26} aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-base font-bold text-ink">
              We couldn’t load your tasks
            </h3>
            <p className="mt-1.5 max-w-md text-sm leading-6 text-muted-dark">
              {error}
            </p>
            <button type="button" onClick={refetch} className="btn btn-primary mt-5">
              <RefreshCw size={16} aria-hidden="true" />
              Try again
            </button>
          </div>
        ) : tasks.length === 0 ? (
          <div className="card-surface">
            {hasFilterValues ? (
              <EmptyState
                icon={Search}
                title="No tasks match these filters"
                description="Try a different search phrase, or clear a filter to bring more tasks back into view."
                action={
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="btn btn-primary"
                  >
                    <X size={16} aria-hidden="true" />
                    Clear filters
                  </button>
                }
              />
            ) : (
              <EmptyState
                icon={Inbox}
                title="Your task list is ready for its first item"
                description="Add a task with a due date and priority, and it will show up here along with your live dashboard progress."
                action={
                  <Link to="/tasks/new" className="btn btn-primary">
                    <Plus size={17} strokeWidth={2.5} aria-hidden="true" />
                    Create your first task
                  </Link>
                }
              />
            )}
          </div>
        ) : viewMode === 'table' ? (
          <div className="card-surface overflow-hidden">
            <TaskTable tasks={tasks} onDelete={setTaskToDelete} />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {tasks.map((task) => (
              <TaskCard key={task._id} task={task} onDelete={setTaskToDelete} />
            ))}
          </div>
        )}

        {!isBusy && !error && tasks.length > 0 && (
          <Pagination
            page={pagination.page}
            limit={pagination.limit}
            total={pagination.total}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
          />
        )}
      </div>

      {taskToDelete && (
        <ConfirmDeleteModal
          task={taskToDelete}
          onCancel={() => {
            if (!isDeleting) {
              setTaskToDelete(null);
            }
          }}
          onConfirm={handleConfirmDelete}
          isDeleting={isDeleting}
        />
      )}
    </div>
  );
}
