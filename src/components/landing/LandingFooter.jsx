import { Link } from 'react-router-dom';
import Logo from '../ui/Logo.jsx';
import useAuth from '../../hooks/useAuth.js';

/** Footer with section anchors and account links that match the session state. */
export default function LandingFooter() {
  const year = new Date().getFullYear();
  const { isAuthenticated } = useAuth();

  const workspaceLinks = isAuthenticated
    ? [
        { label: 'Dashboard', to: '/dashboard' },
        { label: 'All Tasks', to: '/tasks' },
        { label: 'Profile', to: '/profile' },
      ]
    : [
        { label: 'Sign in', to: '/login' },
        { label: 'Create account', to: '/register' },
      ];

  return (
    <footer className="bg-[#2a3324] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_0.8fr_0.8fr] lg:px-8">
        <div>
          <Logo variant="light" to="/" />
          <p className="mt-4 max-w-sm text-sm leading-6 text-white/60">
            A calm, focused workspace for planning your tasks, tracking your
            progress, and finishing what matters.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold tracking-[0.16em] text-[#c7d3b9] uppercase">
            Product
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-white/65">
            <li>
              <a href="#features" className="transition hover:text-white">
                Features
              </a>
            </li>
            <li>
              <a href="#how-it-works" className="transition hover:text-white">
                How it works
              </a>
            </li>
            <li>
              <a href="#top" className="transition hover:text-white">
                Back to top
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold tracking-[0.16em] text-[#c7d3b9] uppercase">
            Workspace
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-white/65">
            {workspaceLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="transition hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {year} TaskFlow. All rights reserved.</p>
          <p>Built with React, Express, and MongoDB.</p>
        </div>
      </div>
    </footer>
  );
}
