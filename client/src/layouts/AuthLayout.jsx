import { Outlet } from 'react-router-dom';
import { ChartPie, ListChecks, ShieldCheck } from 'lucide-react';
import Logo from '../components/ui/Logo.jsx';

const HIGHLIGHTS = [
  {
    icon: ListChecks,
    title: 'Capture everything',
    text: 'Tasks, due dates, priorities, and notes in one tidy place.',
  },
  {
    icon: ChartPie,
    title: 'See your progress',
    text: 'A live dashboard turns your tasks into clear, useful insights.',
  },
  {
    icon: ShieldCheck,
    title: 'Private by default',
    text: 'Your workspace is protected, and only you can see your tasks.',
  },
];

/**
 * Split-screen shell for Login and Register. The olive branding panel is
 * hidden on small screens so the form gets the full width.
 */
export default function AuthLayout() {
  const year = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-surface lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <aside className="relative hidden overflow-hidden bg-[#2f3829] text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div
          className="pointer-events-none absolute -top-28 -right-28 h-96 w-96 rounded-full bg-[#657153]/60 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-36 -left-24 h-96 w-96 rounded-full bg-[#879477]/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
          aria-hidden="true"
        />

        <div className="relative">
          <Logo variant="light" to="/" />
        </div>

        <div className="relative max-w-xl py-12">
          <p className="text-[11px] font-bold tracking-[0.22em] text-[#c7d3b9] uppercase">
            Smart task management
          </p>
          <h2 className="mt-4 text-4xl leading-[1.15] font-extrabold tracking-tight xl:text-[44px]">
            Turn plans into progress, one clear step at a time.
          </h2>
          <p className="mt-5 max-w-lg text-[15px] leading-7 text-white/70">
            TaskFlow brings your tasks, deadlines, and progress into one calm
            workspace — so you always know what to do next.
          </p>

          <ul className="mt-9 space-y-4">
            {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-3.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-[#dbe4d0] ring-1 ring-white/10">
                  <Icon size={19} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-white">{title}</p>
                  <p className="mt-0.5 text-sm leading-6 text-white/60">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-white/45">
          © {year} TaskFlow. Built for focused work.
        </p>
      </aside>

      <main className="flex min-h-screen flex-col px-5 py-6 sm:px-8 lg:px-12 lg:py-10 xl:px-16">
        <div className="lg:hidden">
          <Logo to="/" />
        </div>

        <div className="flex flex-1 items-center justify-center py-8 sm:py-10">
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </div>

        <p className="text-center text-xs text-muted-dark lg:hidden">
          © {year} TaskFlow
        </p>
      </main>
    </div>
  );
}
