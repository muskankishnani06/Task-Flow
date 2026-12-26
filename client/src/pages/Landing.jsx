import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarClock,
  ChartNoAxesColumn,
  Check,
  CheckCircle2,
  Circle,
  Clock3,
  Filter,
  Flag,
  ListChecks,
  LockKeyhole,
  Search,
  SlidersHorizontal,
  Sparkles,
  Target,
} from 'lucide-react';
import LandingNavbar from '../components/landing/LandingNavbar.jsx';
import LandingFooter from '../components/landing/LandingFooter.jsx';
import CtaSection from '../components/landing/CtaSection.jsx';
import useAuth from '../hooks/useAuth.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';

const FEATURES = [
  {
    icon: ListChecks,
    title: 'One tidy place for every task',
    description:
      'Capture what needs doing, add a short note, and set a category so your list stays clear instead of cluttered.',
  },
  {
    icon: Search,
    title: 'Find anything in seconds',
    description:
      'Search by title, then narrow things down by status, priority, category, or when it is due.',
  },
  {
    icon: CalendarClock,
    title: 'Never miss what matters',
    description:
      'See overdue work and upcoming deadlines at a glance, and sort by due date whenever plans change.',
  },
  {
    icon: ChartNoAxesColumn,
    title: 'Progress you can actually see',
    description:
      'Your dashboard updates live as you work, with completion rate, status breakdown, and a seven-day activity chart.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Today’s plan, one click away',
    description:
      'Jump straight to active tasks, completed work, or the week ahead with ready-made views in the sidebar.',
  },
  {
    icon: LockKeyhole,
    title: 'A private workspace by default',
    description:
      'Your tasks belong to your account and only you. Sign-in is protected with a secure, httpOnly session cookie.',
  },
];

const STEPS = [
  {
    number: '01',
    icon: ListChecks,
    title: 'Capture your tasks',
    text: 'Add what you need to do with a title, due date, priority, and category. It takes a few seconds.',
  },
  {
    number: '02',
    icon: Target,
    title: 'Move work forward',
    text: 'Search, filter, and update status as you go — from To do, to In progress, to done.',
  },
  {
    number: '03',
    icon: ChartNoAxesColumn,
    title: 'Watch your progress add up',
    text: 'Open your dashboard to see what is complete, what needs attention, and how consistent you have been.',
  },
];

// Illustrative product preview shown in the hero. This is static artwork for
// the marketing page, not live account data.
const PREVIEW_TASKS = [
  {
    title: 'Outline the client presentation',
    category: 'Work',
    due: 'Today',
    priority: 'High',
    status: 'In Progress',
    icon: Clock3,
    dot: 'bg-[#c48a3f]',
    statusClass: 'badge-progress',
  },
  {
    title: 'Book the dentist appointment',
    category: 'Personal',
    due: 'Tomorrow',
    priority: 'Medium',
    status: 'Todo',
    icon: Circle,
    dot: 'bg-[#6f8fa3]',
    statusClass: 'badge-todo',
  },
  {
    title: 'Review chapter notes for exam',
    category: 'Study',
    due: 'Dec 19',
    priority: 'Medium',
    status: 'Todo',
    icon: Circle,
    dot: 'bg-[#c48a3f]',
    statusClass: 'badge-todo',
  },
  {
    title: 'Order printer paper and folders',
    category: 'Shopping',
    due: 'Dec 17',
    priority: 'Low',
    status: 'Completed',
    icon: CheckCircle2,
    dot: 'bg-[#6f8fa3]',
    statusClass: 'badge-completed',
  },
];

/** Public marketing page with hero, features, how-it-works, and CTA. */
export default function Landing() {
  useDocumentTitle('TaskFlow');
  const { isAuthenticated } = useAuth();

  return (
    <div id="top" className="min-h-screen bg-surface">
      <LandingNavbar />

      <main>
        {/* Hero ------------------------------------------------------------ */}
        <section className="relative overflow-hidden">
          <div
            className="pointer-events-none absolute -top-32 right-[-10rem] h-[34rem] w-[34rem] rounded-full bg-primary-soft blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute top-40 -left-48 h-96 w-96 rounded-full bg-[#e9efe2] opacity-70 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pt-14 pb-16 sm:px-6 sm:pt-20 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-12 lg:px-8 lg:pt-24 lg:pb-24">
            <div className="mx-auto max-w-2xl text-center lg:mx-0 lg:text-left">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/80 px-3.5 py-1.5 text-xs font-bold text-primary-dark shadow-[0_2px_10px_rgba(37,43,34,0.04)]">
                <Sparkles size={14} aria-hidden="true" />
                Smart task management, made simple
              </span>

              <h1 className="mt-6 text-4xl leading-[1.08] font-extrabold tracking-tight text-ink sm:text-5xl lg:text-[58px]">
                Turn a busy mind into{' '}
                <span className="relative inline-block text-primary">
                  clear progress.
                  <svg
                    className="absolute -bottom-2 left-0 h-3 w-full text-primary-light/70"
                    viewBox="0 0 240 12"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 8.5C58 2.5 150 2 237 7"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="mx-auto mt-7 max-w-xl text-base leading-7 text-muted-dark sm:text-lg sm:leading-8 lg:mx-0">
                TaskFlow is a calm, focused workspace to capture your tasks,
                plan your week, and see your progress add up — so you spend
                less time organizing and more time doing.
              </p>

              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    className="btn btn-primary w-full px-6 py-3.5 text-[15px] sm:w-auto"
                  >
                    Open your dashboard
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="btn btn-primary w-full px-6 py-3.5 text-[15px] sm:w-auto"
                    >
                      Start for free
                      <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                    <Link
                      to="/login"
                      className="btn btn-secondary w-full px-6 py-3.5 text-[15px] sm:w-auto"
                    >
                      Sign in to your account
                    </Link>
                  </>
                )}
              </div>

              <ul className="mt-7 flex flex-col items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-muted-dark sm:flex-row lg:justify-start">
                {['Free to use', 'No credit card needed', 'Your tasks stay private'].map(
                  (item) => (
                    <li key={item} className="inline-flex items-center gap-1.5">
                      <Check
                        size={15}
                        strokeWidth={2.8}
                        className="text-primary"
                        aria-hidden="true"
                      />
                      {item}
                    </li>
                  ),
                )}
              </ul>
            </div>

            {/* Product preview --------------------------------------------- */}
            <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
              <div
                className="absolute -inset-4 -rotate-2 rounded-[2.2rem] bg-primary/10"
                aria-hidden="true"
              />
              <div className="relative rotate-0 rounded-[1.9rem] border border-white/80 bg-white/80 p-2.5 shadow-float backdrop-blur sm:p-3">
                <div className="overflow-hidden rounded-[1.4rem] border border-line bg-surface">
                  {/* Mock app top bar */}
                  <div className="flex items-center justify-between gap-3 border-b border-line bg-white px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary text-white">
                        <Check size={16} strokeWidth={3} aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-[10px] font-bold tracking-[0.16em] text-muted-dark uppercase">
                          Good morning
                        </p>
                        <p className="text-sm leading-4 font-extrabold text-ink">
                          Your day at a glance
                        </p>
                      </div>
                    </div>
                    <span className="hidden items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-1 text-[10px] font-bold text-primary-dark sm:inline-flex">
                      <Flag size={11} aria-hidden="true" />
                      Weekly focus
                    </span>
                  </div>

                  <div className="space-y-3 p-4 sm:p-5">
                    {/* Tiny summary strip */}
                    <div className="grid grid-cols-3 gap-2.5">
                      {[
                        { label: 'To do', value: '3', tone: 'bg-white', dot: 'bg-[#c7cdbf]' },
                        { label: 'In progress', value: '2', tone: 'bg-white', dot: 'bg-primary-light' },
                        { label: 'Completed', value: '8', tone: 'bg-primary text-white', dot: 'bg-white/50' },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className={`rounded-xl border border-line/80 p-3 ${item.tone}`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${item.dot}`}
                              aria-hidden="true"
                            />
                            <p
                              className={`truncate text-[10px] font-semibold ${
                                item.tone.includes('text-white')
                                  ? 'text-white/75'
                                  : 'text-muted-dark'
                              }`}
                            >
                              {item.label}
                            </p>
                          </div>
                          <p className="mt-1.5 text-xl leading-none font-extrabold">
                            {item.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Sample task rows */}
                    <div className="rounded-2xl border border-line bg-white p-3 shadow-[0_10px_28px_-24px_rgba(37,43,34,0.4)] sm:p-4">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <p className="text-xs font-extrabold tracking-tight text-ink">
                          Today’s tasks
                        </p>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-muted-dark">
                          <Filter size={11} aria-hidden="true" />
                          All priorities
                        </span>
                      </div>

                      <ul className="divide-y divide-line/70">
                        {PREVIEW_TASKS.map((task) => {
                          const StatusIcon = task.icon;

                          return (
                            <li
                              key={task.title}
                              className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
                            >
                              <span
                                className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${
                                  task.status === 'Completed'
                                    ? 'bg-[#eaf0e3] text-[#4c6039]'
                                    : 'bg-surface text-muted-dark'
                                }`}
                              >
                                <StatusIcon size={15} aria-hidden="true" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <p
                                  className={`truncate text-xs font-bold ${
                                    task.status === 'Completed'
                                      ? 'text-muted-dark line-through decoration-muted/50'
                                      : 'text-ink'
                                  }`}
                                >
                                  {task.title}
                                </p>
                                <p className="mt-0.5 flex items-center gap-1.5 text-[10px] font-medium text-muted-dark">
                                  <span>{task.category}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>Due {task.due}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="inline-flex items-center gap-1">
                                    <span
                                      className={`h-1.5 w-1.5 rounded-full ${task.dot}`}
                                      aria-hidden="true"
                                    />
                                    {task.priority}
                                  </span>
                                </p>
                              </div>
                              <span
                                className={`badge hidden sm:inline-flex ${task.statusClass}`}
                              >
                                {task.status}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating accent chip */}
              <div className="absolute -right-2 -bottom-5 hidden items-center gap-2.5 rounded-2xl border border-line bg-white px-3.5 py-3 shadow-float sm:flex lg:-right-5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-soft text-primary-dark">
                  <Target size={18} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-semibold text-muted-dark">
                    Small steps, real momentum
                  </p>
                  <p className="text-xs font-extrabold text-ink">
                    One clear task at a time
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features -------------------------------------------------------- */}
        <section id="features" className="scroll-mt-24 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow">Everything you need</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Less juggling. More finishing.
              </h2>
              <p className="mt-4 text-[15px] leading-7 text-muted-dark">
                TaskFlow keeps planning lightweight and useful, with the tools
                you reach for every day right where you expect them.
              </p>
            </div>

            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <article
                  key={title}
                  className="group rounded-2xl border border-line bg-surface/60 p-6 transition duration-200 hover:-translate-y-1 hover:border-primary/20 hover:bg-white hover:shadow-card"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft text-primary-dark transition duration-200 group-hover:bg-primary group-hover:text-white">
                    <Icon size={22} strokeWidth={2.1} aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-[17px] font-extrabold tracking-tight text-ink">
                    {title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-6 text-muted-dark">
                    {description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* How it works ---------------------------------------------------- */}
        <section
          id="how-it-works"
          className="scroll-mt-24 border-y border-line bg-surface py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
              <div>
                <p className="eyebrow">How it works</p>
                <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                  A simple rhythm for getting things done.
                </h2>
                <p className="mt-4 max-w-md text-[15px] leading-7 text-muted-dark">
                  No complicated setup. No twenty-step workflow. Just a
                  straightforward loop that keeps you moving forward.
                </p>

                <div className="mt-8 rounded-2xl border border-line bg-white p-5 shadow-card">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary-dark">
                      <Target size={19} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-ink">
                        Built around what matters today
                      </p>
                      <p className="mt-0.5 text-xs leading-5 text-muted-dark">
                        Clear priorities, honest progress, and a workspace that
                        stays out of your way.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <ol className="relative space-y-4">
                {STEPS.map(({ number, icon: Icon, title, text }) => (
                  <li
                    key={number}
                    className="flex gap-4 rounded-2xl border border-line bg-white p-5 shadow-[0_16px_36px_-32px_rgba(37,43,34,0.45)] sm:gap-6 sm:p-6"
                  >
                    <div className="flex flex-col items-center">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary text-white shadow-[0_10px_20px_-12px_rgba(101,113,83,0.9)]">
                        <Icon size={21} aria-hidden="true" />
                      </span>
                      <span className="mt-3 text-[11px] font-extrabold tracking-[0.18em] text-primary">
                        {number}
                      </span>
                    </div>
                    <div className="pt-0.5">
                      <h3 className="text-lg font-extrabold tracking-tight text-ink">
                        {title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-6 text-muted-dark">
                        {text}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <CtaSection />
      </main>

      <LandingFooter />
    </div>
  );
}
