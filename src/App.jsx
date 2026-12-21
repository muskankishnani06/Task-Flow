import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AuthLayout from './layouts/AuthLayout.jsx';
import MainLayout from './layouts/MainLayout.jsx';
import ProtectedRoute from './components/routing/ProtectedRoute.jsx';
import PublicOnlyRoute from './components/routing/PublicOnlyRoute.jsx';
import LoadingSpinner from './components/ui/LoadingSpinner.jsx';

/**
 * Wraps a dynamically imported page in its own Suspense boundary so the
 * initial bundle stays small (Recharts, for example, only loads with the
 * Dashboard). Authenticated routes keep the app shell visible while loading.
 */
const createLazyPage = (loader, { fullPage = false } = {}) => {
  const Component = lazy(loader);

  function LazyRoute(props) {
    return (
      <Suspense
        fallback={
          fullPage ? (
            <LoadingSpinner fullPage label="Loading page..." />
          ) : (
            <div className="flex min-h-[320px] items-center justify-center">
              <LoadingSpinner label="Loading page..." />
            </div>
          )
        }
      >
        <Component {...props} />
      </Suspense>
    );
  }

  return LazyRoute;
};

const LandingRoute = createLazyPage(() => import('./pages/Landing.jsx'), {
  fullPage: true,
});
const LoginRoute = createLazyPage(() => import('./pages/Login.jsx'));
const RegisterRoute = createLazyPage(() => import('./pages/Register.jsx'));
const DashboardRoute = createLazyPage(() => import('./pages/Dashboard.jsx'));
const AllTasksRoute = createLazyPage(() => import('./pages/AllTasks.jsx'));
const CreateTaskRoute = createLazyPage(() => import('./pages/CreateTask.jsx'));
const EditTaskRoute = createLazyPage(() => import('./pages/EditTask.jsx'));
const TaskDetailsRoute = createLazyPage(() => import('./pages/TaskDetails.jsx'));
const ProfileRoute = createLazyPage(() => import('./pages/Profile.jsx'));
const NotFoundRoute = createLazyPage(() => import('./pages/NotFound.jsx'), {
  fullPage: true,
});

/** Resets scroll position when moving to a different page. */
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

/** Route table and global toast notifications. */
export default function App() {
  return (
    <>
      <ScrollToTop />

      <Routes>
        {/* Public landing page */}
        <Route path="/" element={<LandingRoute />} />

        {/* Sign-in and registration: signed-in users are sent to the app */}
        <Route element={<PublicOnlyRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginRoute />} />
            <Route path="/register" element={<RegisterRoute />} />
          </Route>
        </Route>

        {/* Private workspace: every route below requires a valid session */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<DashboardRoute />} />
            <Route path="/tasks" element={<AllTasksRoute />} />
            <Route path="/tasks/new" element={<CreateTaskRoute />} />
            <Route path="/tasks/:id" element={<TaskDetailsRoute />} />
            <Route path="/tasks/:id/edit" element={<EditTaskRoute />} />
            <Route path="/profile" element={<ProfileRoute />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundRoute />} />
      </Routes>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            borderRadius: '14px',
            background: '#252b22',
            color: '#ffffff',
            fontSize: '13px',
            fontWeight: 600,
            padding: '12px 14px',
            boxShadow: '0 18px 45px -18px rgba(37, 43, 34, 0.55)',
          },
          success: {
            iconTheme: { primary: '#a9b99a', secondary: '#252b22' },
          },
          error: {
            iconTheme: { primary: '#e77878', secondary: '#252b22' },
          },
        }}
      />
    </>
  );
}
