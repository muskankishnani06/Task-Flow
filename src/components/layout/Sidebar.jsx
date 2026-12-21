import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  ListTodo,
  LoaderCircle,
  LogOut,
  Plus,
  UserRound,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '../ui/Logo.jsx';
import useAuth from '../../hooks/useAuth.js';
import { getApiError } from '../../services/api.js';
import { getInitials } from '../../utils/formatters.js';

const NAV_SECTIONS = [
  {
    title: 'Workspace',
    items: [
      { key: 'dashboard', label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
      { key: 'all-tasks', label: 'All Tasks', to: '/tasks', icon: ListTodo },
      { key: 'my-tasks', label: 'My Tasks', to: '/tasks?scope=active', icon: ClipboardList },
      { key: 'completed', label: 'Completed', to: '/tasks?status=Completed', icon: CheckCircle2 },
      {
        key: 'upcoming',
        label: 'Upcoming',
        to: '/tasks?due=upcoming&sort=dueSoonest',
        icon: CalendarClock,
      },
    ],
  },
  {
    title: 'Account',
    items: [{ key: 'profile', label: 'Profile', to: '/profile', icon: UserRound }],
  },
];

/**
 * Decides which sidebar link should be highlighted. Completed, Upcoming, and
 * My Tasks are preset views of /tasks, so the query string matters.
 */
const getActiveKey = (pathname, search) => {
  if (pathname === '/dashboard') {
    return 'dashboard';
  }

  if (pathname === '/profile') {
    return 'profile';
  }

  if (pathname.startsWith('/tasks')) {
    const params = new URLSearchParams(search);

    if (params.get('due') === 'upcoming') {
      return 'upcoming';
    }

    if (params.get('status') === 'Completed') {
      return 'completed';
    }

    if (params.get('scope') === 'active') {
      return 'my-tasks';
    }

    return 'all-tasks';
  }

  return '';
};

/**
 * Fixed desktop sidebar and slide-in mobile drawer. It contains every required
 * navigation link, the New Task shortcut, the signed-in user summary, and Logout.
 */
export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const activeKey = getActiveKey(location.pathname, location.search);

  const handleLogout = async () => {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);

    try {
      await logout();
      onClose();
      toast.success('You have been logged out.');
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error(getApiError(error).message);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <aside
      id="app-sidebar"
      aria-label="TaskFlow sidebar"
      className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-line bg-white shadow-sidebar transition-transform duration-300 ease-out lg:translate-x-0 ${
        isOpen ? 'visible translate-x-0' : 'invisible -translate-x-full lg:visible'
      }`}
    >
      <div className="flex h-20 shrink-0 items-center justify-between px-6">
        <Logo to="/dashboard" onClick={onClose} />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="icon-btn lg:hidden"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="shrink-0 px-5 pb-3">
        <Link
          to="/tasks/new"
          onClick={onClose}
          className="btn btn-primary w-full"
        >
          <Plus size={18} strokeWidth={2.5} aria-hidden="true" />
          New Task
        </Link>
      </div>

      <nav
        aria-label="Main navigation"
        className="flex-1 space-y-6 overflow-y-auto px-4 py-4"
      >
        {NAV_SECTIONS.map((section) => (
          <div key={section.title}>
            <p className="px-3.5 pb-2 text-[10px] font-bold tracking-[0.2em] text-muted-dark uppercase">
              {section.title}
            </p>
            <ul className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeKey === item.key;

                return (
                  <li key={item.key}>
                    <Link
                      to={item.to}
                      onClick={onClose}
                      aria-current={isActive ? 'page' : undefined}
                      className={`sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
                    >
                      <Icon
                        size={18}
                        strokeWidth={isActive ? 2.4 : 2}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                      {isActive && (
                        <span
                          className="ml-auto h-1.5 w-1.5 rounded-full bg-primary"
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-line p-4">
        {user && (
          <div className="mb-3 flex items-center gap-3 rounded-2xl bg-surface/80 p-3">
            <span
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-sm font-extrabold text-primary-dark"
              aria-hidden="true"
            >
              {getInitials(user.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-ink">{user.name}</p>
              <p className="truncate text-xs text-muted-dark">{user.email}</p>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-muted-dark transition hover:bg-danger-soft hover:text-danger-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-danger/30 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoggingOut ? (
            <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
          ) : (
            <LogOut size={18} aria-hidden="true" />
          )}
          {isLoggingOut ? 'Logging out...' : 'Logout'}
        </button>
      </div>
    </aside>
  );
}
