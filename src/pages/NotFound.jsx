import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, LayoutDashboard } from 'lucide-react';
import Logo from '../components/ui/Logo.jsx';
import useAuth from '../hooks/useAuth.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';

/** Friendly 404 page for any unknown route. */
export default function NotFound() {
  useDocumentTitle('Page not found');
  const { isAuthenticated } = useAuth();

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-surface">
      <div
        className="pointer-events-none absolute -top-32 -right-24 h-[28rem] w-[28rem] rounded-full bg-primary-soft blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-36 -left-24 h-96 w-96 rounded-full bg-[#e9efe2] opacity-80 blur-3xl"
        aria-hidden="true"
      />

      <header className="relative mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo to={isAuthenticated ? '/dashboard' : '/'} />
        <Link to="/" className="btn btn-ghost">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to home
        </Link>
      </header>

      <main className="relative mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full text-center">
          <div className="relative mx-auto max-w-lg">
            <p
              className="select-none text-[8.5rem] leading-none font-extrabold tracking-tighter text-primary-soft sm:text-[11rem]"
              aria-hidden="true"
            >
              404
            </p>
            <span className="absolute top-1/2 left-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-3xl bg-primary text-white shadow-float sm:h-24 sm:w-24">
              <Compass size={38} className="sm:hidden" aria-hidden="true" />
              <Compass size={44} className="hidden sm:block" aria-hidden="true" />
            </span>
          </div>

          <p className="eyebrow mt-2">Off the beaten path</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            This page took a detour.
          </h1>
          <p className="mx-auto mt-4 max-w-md text-[15px] leading-7 text-muted-dark">
            The page you are looking for does not exist, may have moved, or the
            link might be out of date. Let’s get you back to familiar ground.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="btn btn-primary w-full px-6 py-3 sm:w-auto">
                  <LayoutDashboard size={17} aria-hidden="true" />
                  Back to dashboard
                </Link>
                <Link to="/tasks" className="btn btn-secondary w-full px-6 py-3 sm:w-auto">
                  View all tasks
                </Link>
              </>
            ) : (
              <>
                <Link to="/" className="btn btn-primary w-full px-6 py-3 sm:w-auto">
                  <ArrowLeft size={17} aria-hidden="true" />
                  Back to home
                </Link>
                <Link to="/login" className="btn btn-secondary w-full px-6 py-3 sm:w-auto">
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      </main>

      <footer className="relative py-6 text-center text-xs text-muted">
        © {new Date().getFullYear()} TaskFlow. Built for focused work.
      </footer>
    </div>
  );
}
