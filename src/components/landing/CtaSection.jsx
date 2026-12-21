import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import useAuth from '../../hooks/useAuth.js';

/** Final conversion banner at the bottom of the landing page. */
export default function CtaSection() {
  const { isAuthenticated } = useAuth();

  return (
    <section className="px-4 pb-20 sm:px-6 sm:pb-24 lg:px-8">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#35402d] px-6 py-14 text-center text-white shadow-float sm:px-12 sm:py-16">
        <div
          className="pointer-events-none absolute -top-24 -left-16 h-72 w-72 rounded-full bg-[#879477]/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-20 -bottom-28 h-80 w-80 rounded-full bg-[#657153]/55 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative">
          <p className="text-[11px] font-bold tracking-[0.22em] text-[#c7d3b9] uppercase">
            Ready when you are
          </p>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
            Give your goals a clear place to live.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-7 text-white/70">
            Start with one task. Before you know it, you will have a calmer
            routine and a clear view of everything you have accomplished.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="btn w-full bg-white px-6 py-3 text-[15px] text-primary-dark hover:bg-primary-soft sm:w-auto"
              >
                Open your dashboard
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="btn w-full bg-white px-6 py-3 text-[15px] text-primary-dark hover:bg-primary-soft sm:w-auto"
                >
                  Create your free account
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link
                  to="/login"
                  className="btn w-full border border-white/20 px-6 py-3 text-[15px] text-white hover:bg-white/10 sm:w-auto"
                >
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
