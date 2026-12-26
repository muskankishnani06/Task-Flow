/**
 * Seed script for local testing and demos.
 *
 *   npm run seed            (from server/)
 *   node server/scripts/seed.js
 *
 * It creates (or resets) a single demo account and replaces that account's
 * tasks. Other users in the database are never touched. Due dates are
 * relative to the day you run it, so overdue / due today / upcoming filters
 * and the dashboard charts always have meaningful data.
 *
 * Override the defaults with SEED_NAME, SEED_EMAIL, and SEED_PASSWORD.
 * Pass --json to print only a machine-readable summary (used by E2E tests).
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import env from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import Task from '../models/Task.js';
import User from '../models/User.js';

export const DEFAULT_DEMO_USER = Object.freeze({
  name: 'Demo User',
  email: 'demo@taskflow.local',
  password: 'DemoPass123',
});

/**
 * Sample tasks. dueInDays is relative to today's local calendar day and
 * createdDaysAgo is relative to today (0 = today, 6 = six days ago).
 */
export const SAMPLE_TASKS = Object.freeze([
  {
    title: 'Submit quarterly budget report',
    description:
      'Consolidate department figures, add the variance notes, and send the final PDF to finance.',
    category: 'Work',
    priority: 'High',
    status: 'Todo',
    dueInDays: -4,
    createdDaysAgo: 6,
  },
  {
    title: 'Renew domain and hosting plan',
    description:
      'Compare the renewal quote with the current plan and confirm auto-renew is enabled.',
    category: 'Work',
    priority: 'Medium',
    status: 'Todo',
    dueInDays: -2,
    createdDaysAgo: 6,
  },
  {
    title: 'Pay electricity bill',
    description: 'Settle the monthly bill and save a copy of the receipt in the archive folder.',
    category: 'Personal',
    priority: 'High',
    status: 'Completed',
    dueInDays: -3,
    createdDaysAgo: 6,
  },
  {
    title: 'Archive last quarter receipts',
    description: 'Scan paper receipts, rename them by month, and upload everything to the shared drive.',
    category: 'Work',
    priority: 'Low',
    status: 'Completed',
    dueInDays: -5,
    createdDaysAgo: 5,
  },
  {
    title: 'Book annual health checkup',
    description: 'Call the clinic to schedule the yearly checkup and ask about fasting instructions.',
    category: 'Personal',
    priority: 'Medium',
    status: 'In Progress',
    dueInDays: 0,
    createdDaysAgo: 5,
  },
  {
    title: 'Reply to client feedback email',
    description: 'Address the three questions from the latest client email and confirm next steps.',
    category: 'Work',
    priority: 'High',
    status: 'In Progress',
    dueInDays: 0,
    createdDaysAgo: 5,
  },
  {
    title: 'Order printer paper and folders',
    description: 'Restock A4 paper, two packs of folders, and spare ink for the office printer.',
    category: 'Shopping',
    priority: 'Low',
    status: 'Completed',
    dueInDays: 1,
    createdDaysAgo: 4,
  },
  {
    title: 'Prepare slides for client presentation',
    description:
      'Finish the narrative arc, add the latest metrics, and rehearse the opening five minutes.',
    category: 'Work',
    priority: 'High',
    status: 'In Progress',
    dueInDays: 2,
    createdDaysAgo: 4,
  },
  {
    title: 'Review chapter notes for exam',
    description: 'Rewrite the key formulas from chapters four and five, then attempt the practice questions.',
    category: 'Study',
    priority: 'Medium',
    status: 'Todo',
    dueInDays: 4,
    createdDaysAgo: 4,
  },
  {
    title: 'Plan weekend hiking trip',
    description: 'Pick a trail, check the weather, and share the meeting point with the group.',
    category: 'Personal',
    priority: 'Medium',
    status: 'Todo',
    dueInDays: 3,
    createdDaysAgo: 3,
  },
  {
    title: 'Buy groceries for the week',
    description: 'Fruit, oats, coffee, pasta, and vegetables for three dinners.',
    category: 'Shopping',
    priority: 'Medium',
    status: 'Completed',
    dueInDays: 0,
    createdDaysAgo: 3,
  },
  {
    title: 'Update portfolio project list',
    description: 'Add the two recent builds, refresh screenshots, and tidy the project descriptions.',
    category: 'Work',
    priority: 'Low',
    status: 'Todo',
    dueInDays: 6,
    createdDaysAgo: 3,
  },
  {
    title: 'Practice 20 minutes of Spanish',
    description: 'Review the travel phrases deck and finish one short listening exercise.',
    category: 'Study',
    priority: 'Low',
    status: 'In Progress',
    dueInDays: 1,
    createdDaysAgo: 2,
  },
  {
    title: 'Schedule dentist appointment',
    description: 'Pick a morning slot for the six-month cleaning and add it to the calendar.',
    category: 'Personal',
    priority: 'Medium',
    status: 'Todo',
    dueInDays: 7,
    createdDaysAgo: 2,
  },
  {
    title: 'Draft monthly newsletter outline',
    description: 'Outline the main story, two product updates, and a short note from the team.',
    category: 'Work',
    priority: 'Medium',
    status: 'In Progress',
    dueInDays: 5,
    createdDaysAgo: 2,
  },
  {
    title: 'Replace desk lamp bulb',
    description: 'Pick up a warm LED bulb from the hardware shop and recycle the old one.',
    category: 'Shopping',
    priority: 'Low',
    status: 'Completed',
    dueInDays: 2,
    createdDaysAgo: 2,
  },
  {
    title: 'Summarize research paper findings',
    description: 'Write a one-page summary of the methodology and highlight the two most useful findings.',
    category: 'Study',
    priority: 'High',
    status: 'In Progress',
    dueInDays: 3,
    createdDaysAgo: 1,
  },
  {
    title: 'Call internet provider about speed',
    description: 'Ask about the evening slowdown and request a line check or plan upgrade options.',
    category: 'Personal',
    priority: 'High',
    status: 'Todo',
    dueInDays: 1,
    createdDaysAgo: 1,
  },
  {
    title: 'Back up laptop to external drive',
    description: 'Run a full backup of documents and photos, then verify the archive opens.',
    category: 'Personal',
    priority: 'Medium',
    status: 'Completed',
    dueInDays: -1,
    createdDaysAgo: 1,
  },
  {
    title: 'Organize downloads folder',
    description: 'Sort loose PDFs into project folders and delete duplicate installers.',
    category: 'Personal',
    priority: 'Low',
    status: 'Todo',
    dueInDays: 10,
    createdDaysAgo: 1,
  },
  {
    title: 'Prepare team standup notes',
    description: 'List completed work, current blockers, and anything the team should review today.',
    category: 'Work',
    priority: 'Medium',
    status: 'Completed',
    dueInDays: 0,
    createdDaysAgo: 1,
  },
  {
    title: 'Compare travel insurance options',
    description: 'Check medical cover, baggage limits, and cancellation terms for the shortlist.',
    category: 'Personal',
    priority: 'Medium',
    status: 'Todo',
    dueInDays: 12,
    createdDaysAgo: 0,
  },
  {
    title: 'Read two chapters of design book',
    description: 'Take short notes on typography and spacing to try in the next project.',
    category: 'Study',
    priority: 'Low',
    status: 'In Progress',
    dueInDays: 14,
    createdDaysAgo: 0,
  },
  {
    title: 'Finalize grocery shopping list',
    description: 'Add the missing breakfast items and check what is already in the pantry.',
    category: 'Shopping',
    priority: 'Low',
    status: 'Todo',
    dueInDays: 9,
    createdDaysAgo: 0,
  },
  {
    title: 'Update emergency contact details',
    description: 'Confirm the phone numbers and email addresses saved with the clinic and school.',
    category: 'Personal',
    priority: 'High',
    status: 'Completed',
    dueInDays: 0,
    createdDaysAgo: 0,
  },
  {
    title: 'Send invoice for consulting work',
    description: 'Attach the timesheet to invoice #1042 and send it to accounts with payment terms.',
    category: 'Work',
    priority: 'High',
    status: 'In Progress',
    dueInDays: 9,
    createdDaysAgo: 0,
  },
  {
    title: 'Practice typing drills',
    description: 'Complete three accuracy rounds and note the keys that still cause mistakes.',
    category: 'Study',
    priority: 'Low',
    status: 'Completed',
    dueInDays: 5,
    createdDaysAgo: 0,
  },
  {
    title: "Plan next month's reading list",
    description: 'Choose two non-fiction books and one lighter novel for the month.',
    category: 'Personal',
    priority: 'Low',
    status: 'Todo',
    dueInDays: 21,
    createdDaysAgo: 0,
  },
]);

const endOfLocalDay = (base, offsetDays) =>
  new Date(
    base.getFullYear(),
    base.getMonth(),
    base.getDate() + offsetDays,
    23,
    59,
    59,
    999,
  );

const startOfLocalDay = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

/**
 * Places sample tasks across the last seven calendar days so the dashboard's
 * weekly activity chart shows realistic variation right away.
 */
const createdAtFor = (now, daysAgo, slot) => {
  if (daysAgo === 0) {
    const elapsedToday = Math.max(0, now.getTime() - startOfLocalDay(now).getTime());
    const minutesBack = slot * 11;
    const safeBack = Math.min(minutesBack * 60 * 1000, Math.max(0, elapsedToday - 500));
    return new Date(now.getTime() - safeBack);
  }

  const date = startOfLocalDay(now);
  date.setDate(date.getDate() - daysAgo);
  date.setHours(8 + ((slot * 2) % 10), (slot * 13) % 60, 0, 0);
  return date;
};

export function summarizeSampleData(tasks = SAMPLE_TASKS) {
  const completed = tasks.filter((task) => task.status === 'Completed').length;
  const pending = tasks.filter((task) => task.status === 'Todo').length;
  const inProgress = tasks.filter((task) => task.status === 'In Progress').length;
  const overdue = tasks.filter(
    (task) => task.status !== 'Completed' && task.dueInDays < 0,
  ).length;
  const total = tasks.length;

  return {
    total,
    completed,
    pending,
    inProgress,
    overdue,
    completionRate: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}

export async function seedDemoData({ quiet = false } = {}) {
  const name = (process.env.SEED_NAME || DEFAULT_DEMO_USER.name).trim();
  const email = (process.env.SEED_EMAIL || DEFAULT_DEMO_USER.email).trim().toLowerCase();
  const password = process.env.SEED_PASSWORD || DEFAULT_DEMO_USER.password;

  await connectDB(env.mongoUri, { quiet });

  try {
    const now = new Date();

    // Reset the demo account's credentials and profile.
    let user = await User.findOne({ email }).select('+password');

    if (user) {
      user.name = name;
      user.password = password;
      await user.save();
    } else {
      user = await User.create({ name, email, password });
    }

    // Replace only this user's tasks.
    await Task.deleteMany({ user: user._id });

    const slotByDay = new Map();

    for (const sample of SAMPLE_TASKS) {
      const slot = (slotByDay.get(sample.createdDaysAgo) || 0) + 1;
      slotByDay.set(sample.createdDaysAgo, slot);

      const createdAt = createdAtFor(now, sample.createdDaysAgo, slot);
      const task = await Task.create({
        title: sample.title,
        description: sample.description,
        category: sample.category,
        priority: sample.priority,
        status: sample.status,
        dueDate: endOfLocalDay(now, sample.dueInDays),
        user: user._id,
      });

      // Task.create() stamps createdAt/updatedAt with "now"; rewrite them so
      // the weekly activity chart and "newest first" sorting show a spread.
      await Task.collection.updateOne(
        { _id: task._id },
        { $set: { createdAt, updatedAt: createdAt } },
      );
    }

    const stats = summarizeSampleData();

    return {
      name,
      email,
      ...stats,
      weeklyTotal: stats.total,
      pagesAtNinePerPage: Math.ceil(stats.total / 9),
    };
  } finally {
    await disconnectDB();
  }
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const jsonOnly = process.argv.includes('--json');

  seedDemoData({ quiet: jsonOnly })
    .then((summary) => {
      if (jsonOnly) {
        console.log(JSON.stringify(summary));
        return;
      }

      console.log(`Demo account ready: ${summary.email}`);
      console.log(`Password: ${process.env.SEED_PASSWORD || DEFAULT_DEMO_USER.password}`);
      console.log('');
      console.log(`Name: ${summary.name}`);
      console.log(`Tasks: ${summary.total} (${summary.pagesAtNinePerPage} pages at 9 per page)`);
      console.log(
        `Stats: ${summary.pending} todo, ${summary.inProgress} in progress, ${summary.completed} completed, ${summary.overdue} overdue (${summary.completionRate}% complete)`,
      );
      console.log('');
      console.log('Run `npm run dev` in client/ and sign in with the demo account above.');
    })
    .catch((error) => {
      console.error('Failed to seed sample data:', error.message);
      process.exitCode = 1;
    });
}
