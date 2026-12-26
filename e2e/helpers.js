import { expect } from '@playwright/test';

export const DEMO_USER = Object.freeze({
  name: 'Demo User',
  email: 'demo@taskflow.local',
  password: 'DemoPass123',
});

export const DEFAULT_PASSWORD = 'TestPass123';

let counter = 0;

export function uniqueEmail(prefix = 'user') {
  counter += 1;
  const stamp = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 7);
  return `${prefix}.${stamp}.${counter}.${random}@taskflow.local`;
}

/** Local calendar date formatted for an <input type="date">. */
export function dateInput(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** ISO timestamp at the end of a local calendar day, matching the UI's dates. */
export function endOfLocalDayIso(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  date.setHours(23, 59, 59, 999);
  return date.toISOString();
}

export async function registerUser(page, overrides = {}) {
  const user = {
    name: 'E2E Tester',
    email: uniqueEmail('e2e'),
    password: DEFAULT_PASSWORD,
    ...overrides,
  };

  const response = await page.request.post('/api/auth/register', {
    data: { ...user, confirmPassword: user.password },
  });

  expect(response.status(), `register ${user.email}`).toBe(201);
  const body = await response.json();

  return { ...user, id: body.data.user._id };
}

export async function loginViaApi(page, credentials = DEMO_USER) {
  const response = await page.request.post('/api/auth/login', {
    data: { email: credentials.email, password: credentials.password },
  });

  expect(response.status(), `login ${credentials.email}`).toBe(200);
  const body = await response.json();
  return body.data.user;
}

export async function logoutViaApi(page) {
  const response = await page.request.post('/api/auth/logout');
  expect(response.status()).toBe(200);
}

export async function loginThroughUi(
  page,
  { email, password },
  { expectRedirect = /\/dashboard$/ } = {},
) {
  await page.locator('#login-email').fill(email);
  await page.locator('#login-password').fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();

  if (expectRedirect) {
    await expect(page).toHaveURL(expectRedirect);
  }
}

export async function logoutThroughUi(page) {
  await page.getByRole('button', { name: 'Logout', exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
}

export async function createTaskViaApi(page, overrides = {}) {
  const payload = {
    title: `API task ${Date.now()}`,
    description: 'Created by the E2E test setup.',
    category: 'Personal',
    priority: 'Medium',
    status: 'Todo',
    dueDate: endOfLocalDayIso(3),
    ...overrides,
  };

  const response = await page.request.post('/api/tasks', { data: payload });
  expect(response.status(), `create task ${payload.title}`).toBe(201);
  const body = await response.json();
  return body.data.task;
}

export async function createManyTasksViaApi(page, count, makeOverrides) {
  const tasks = [];

  for (let index = 1; index <= count; index += 1) {
    const overrides =
      (typeof makeOverrides === 'function' ? makeOverrides(index) : {}) || {};
    const title = overrides.title || `Task ${String(index).padStart(2, '0')}`;
    tasks.push(await createTaskViaApi(page, { ...overrides, title }));
  }

  return tasks;
}

export async function gotoDashboard(page) {
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/dashboard$/);
}

/** Opens the task form on /tasks/new, fills it, and waits for the details page. */
export async function fillTaskForm(page, values) {
  if (values.title !== undefined) {
    await page.locator('#task-title').fill(values.title);
  }
  if (values.description !== undefined) {
    await page.locator('#task-description').fill(values.description);
  }
  if (values.category !== undefined) {
    await page.locator('#task-category').selectOption(values.category);
  }
  if (values.priority !== undefined) {
    await page.locator('#task-priority').selectOption(values.priority);
  }
  if (values.status !== undefined) {
    await page.locator('#task-status').selectOption(values.status);
  }
  if (values.dueDate !== undefined) {
    await page.locator('#task-due-date').fill(values.dueDate);
  }
}

export async function confirmDeleteInModal(page, { cancel = false } = {}) {
  const dialog = page.getByRole('dialog', { name: 'Delete task?' });
  await expect(dialog).toBeVisible();

  if (cancel) {
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  } else {
    await dialog
      .getByRole('button', { name: 'Delete task', exact: true })
      .click();
  }

  await expect(dialog).toBeHidden();
}

export const statCard = (page, label) => {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return page
    .locator('section[aria-label="Task statistics"] article')
    .filter({
      has: page.locator('p', { hasText: new RegExp(`^${escaped}$`) }),
    });
};

export async function expectStat(page, label, value) {
  const card = statCard(page, label);
  await expect(card).toBeVisible();
  await expect(card.locator('p').nth(1)).toHaveText(String(value));
}
