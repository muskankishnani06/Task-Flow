import { useCallback, useEffect, useRef, useState } from 'react';
import { getApiError } from '../services/api.js';
import { taskService } from '../services/taskService.js';
import { TASK_PAGE_SIZE } from '../utils/constants.js';

const EMPTY_PAGINATION = Object.freeze({
  page: 1,
  limit: TASK_PAGE_SIZE,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
});

const buildEmptyPagination = (filters = {}) => ({
  ...EMPTY_PAGINATION,
  page: Number.isInteger(filters.page) && filters.page > 0 ? filters.page : 1,
  limit:
    Number.isInteger(filters.limit) && filters.limit > 0
      ? filters.limit
      : TASK_PAGE_SIZE,
});

/**
 * Loads one page of tasks from the API whenever the filters or page change.
 * A request id guards against an older, slower response overwriting newer data.
 */
export default function useTasks(filters = {}) {
  const filtersKey = JSON.stringify(filters);
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState(() =>
    buildEmptyPagination(filters),
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const requestIdRef = useRef(0);

  const fetchTasks = useCallback(
    async ({ silent = false } = {}) => {
      const requestId = ++requestIdRef.current;
      const requestFilters = JSON.parse(filtersKey);

      if (!silent) {
        setIsLoading(true);
        setError('');
      }

      try {
        const response = await taskService.getAll(requestFilters);

        if (requestId !== requestIdRef.current) {
          return;
        }

        const nextTasks = response.data.tasks || [];
        const nextPagination = response.data.pagination;

        setTasks(nextTasks);
        setPagination(
          nextPagination || {
            ...buildEmptyPagination(requestFilters),
            total: response.data.count ?? nextTasks.length,
          },
        );
        setError('');
      } catch (requestError) {
        if (requestId !== requestIdRef.current) {
          return;
        }

        // A background refresh after a delete should never wipe out the
        // locally updated list; the next navigation will fetch fresh data.
        if (silent) {
          return;
        }

        setTasks([]);
        setPagination(buildEmptyPagination(requestFilters));
        setError(getApiError(requestError).message);
      } finally {
        if (!silent && requestId === requestIdRef.current) {
          setIsLoading(false);
        }
      }
    },
    [filtersKey],
  );

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const refetch = useCallback(() => fetchTasks(), [fetchTasks]);

  // Remove a deleted task locally, then refresh quietly so the next task from
  // the following page fills the gap and the pagination metadata stays exact.
  const removeTask = useCallback(
    async (taskId) => {
      await taskService.remove(taskId);

      setTasks((current) => current.filter((task) => task._id !== taskId));
      setPagination((current) => {
        const total = Math.max(0, current.total - 1);
        const totalPages = Math.ceil(total / current.limit);

        return {
          ...current,
          total,
          totalPages,
          hasNextPage: current.page < totalPages,
          hasPreviousPage: current.page > 1,
        };
      });

      await fetchTasks({ silent: true });
    },
    [fetchTasks],
  );

  return {
    tasks,
    pagination,
    count: pagination.total,
    isLoading,
    error,
    refetch,
    removeTask,
  };
}
