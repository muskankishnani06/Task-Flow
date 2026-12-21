import { Link, useLocation } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';
import useAuth from '../../hooks/useAuth.js';
import { getInitials } from '../../utils/formatters.js';

const getPageTitle = (pathname) => {
  if (pathname === '/dashboard') return 'Dashboard';
  if (pathname === '/tasks') return 'Tasks';
  if (pathname === '/tasks/new') return 'Create Task';
  if (pathname === '/profile') return 'Profile';
  if (/^\/tasks\/[^/]+\/edit$/.test(pathname)) return 'Edit Task';
  if (/^\/tasks\/[^/]+$/.test(pathname)) return 'Task Details';
  return 'TaskFlow';
};

const getTodayLabel = () =>
  new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

/**
 * Top navigation bar for the authenticated app. It shows the mobile menu
 * button, the current page title, a New Task shortcut, and a profile link.
 */
export default function Navbar({ onOpenSidebar, isSidebarOpen }) {
  const location = useLocation();
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-surface/85 backdrop-blur-md">
      <div className="flex h-[72px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open navigation"
            aria-controls="app-sidebar"
            aria-expanded={isSidebarOpen}
            className="icon-btn -ml-1 border border-line bg-white lg:hidden"
          >
            <Menu size={20} aria-hidden="true" />
          </button>

          <div className="min-w-0">
            <p className="hidden text-[10px] font-bold tracking-[0.18em] text-muted-dark uppercase sm:block">
              {getTodayLabel()}
            </p>
            <h1 className="truncate text-base font-extrabold tracking-tight text-ink sm:text-lg">
              {getPageTitle(location.pathname)}
            </h1>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link
            to="/tasks/new"
            aria-label="Create new task"
            className="icon-btn border border-line bg-white sm:hidden"
          >
            <Plus size={19} aria-hidden="true" />
          </Link>

          <Link to="/tasks/new" className="btn btn-primary hidden sm:inline-flex">
            <Plus size={17} strokeWidth={2.5} aria-hidden="true" />
            New Task
          </Link>

          <Link
            to="/profile"
            aria-label="Open profile"
            className="flex items-center gap-2 rounded-2xl border border-line bg-white p-1.5 pr-2 shadow-[0_2px_8px_rgba(37,43,34,0.04)] transition hover:border-primary/25 hover:shadow-card focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 md:pr-3"
          >
            <span
              className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-primary-soft text-xs font-extrabold text-primary-dark"
              aria-hidden="true"
            >
              {getInitials(user?.name || '')}
            </span>
            <span className="hidden text-left md:block">
              <span className="block max-w-[130px] truncate text-xs leading-4 font-bold text-ink">
                {user?.name || 'Profile'}
              </span>
              <span className="block text-[10px] leading-4 font-medium text-muted-dark">
                View profile
              </span>
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
