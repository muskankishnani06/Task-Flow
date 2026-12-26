import { expect, test } from './fixtures.js';
import {
  DEMO_USER,
  dateInput,
  expectStat,
  gotoDashboard,
  loginViaApi,
  registerUser,
} from './helpers.js';

test('dashboard shows real empty states and quick add updates live stats', async ({
  page,
}) => {
  await registerUser(page);
  await gotoDashboard(page);

  await expect(page.getByRole('heading', { level: 2 })).toContainText(
    /Good (morning|afternoon|evening), E2E/,
  );

  // Empty workspace: every number is zero and charts show empty states.
  for (const [label, value] of [
    ['Total tasks', '0'],
    ['Completed', '0'],
    ['In progress', '0'],
    ['Pending', '0'],
    ['Overdue', '0'],
    ['Completion rate', '0%'],
  ]) {
    await expectStat(page, label, value);
  }
  await expect(page.getByText('A quiet week so far')).toBeVisible();
  await expect(page.getByText('No status data yet')).toBeVisible();
  await expect(page.getByText('No tasks yet')).toBeVisible();
  await expect(page.getByText('Nothing coming due')).toBeVisible();
  await expect(page.locator('.recharts-responsive-container')).toHaveCount(0);

  // Quick add modal: Escape closes it.
  await page.getByRole('button', { name: 'Quick add task' }).click();
  let dialog = page.getByRole('dialog', { name: 'Quick add task' });
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  // Cancel closes it.
  await page.getByRole('button', { name: 'Quick add task' }).click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(dialog).toBeHidden();

  // Validation runs before submit.
  await page.getByRole('button', { name: 'Quick add task' }).click();
  await dialog.getByRole('button', { name: 'Add task', exact: true }).click();
  await expect(dialog.getByRole('alert')).toContainText(
    'Please fix the highlighted fields and try again.',
  );
  await expect(dialog.locator('#task-title-error')).toHaveText(
    'Task title is required.',
  );
  await expect(dialog.locator('#task-due-date-error')).toHaveText(
    'Due date is required.',
  );

  // First quick add -> pending task, upcoming deadline, activity chart.
  await dialog.locator('#task-title').fill('Plan team offsite');
  await dialog.locator('#task-due-date').fill(dateInput(2));
  await dialog.getByRole('button', { name: 'Add task', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText('Task added to your workspace.')).toBeVisible();

  await expectStat(page, 'Total tasks', '1');
  await expectStat(page, 'Completed', '0');
  await expectStat(page, 'In progress', '0');
  await expectStat(page, 'Pending', '1');
  await expectStat(page, 'Overdue', '0');
  await expectStat(page, 'Completion rate', '0%');

  const recentSection = page.locator('article').filter({ hasText: 'Recent tasks' });
  await expect(recentSection.getByRole('link', { name: /Plan team offsite/ })).toBeVisible();

  const upcomingSection = page
    .locator('article')
    .filter({ hasText: 'Upcoming deadlines' });
  await expect(upcomingSection.getByText('Plan team offsite')).toBeVisible();

  const statusSection = page.locator('article').filter({ hasText: 'Status breakdown' });
  await expect(statusSection.locator('li').filter({ hasText: 'Todo' })).toContainText(
    '1 · 100%',
  );
  await expect(page.locator('.recharts-responsive-container')).toHaveCount(2);

  // Second quick add with a past due date -> overdue count goes up.
  await page.getByRole('button', { name: 'Quick add task' }).click();
  await expect(dialog).toBeVisible();
  await dialog.locator('#task-title').fill('Pay late invoice');
  await dialog.locator('#task-due-date').fill(dateInput(-2));
  await dialog.getByRole('button', { name: 'Add task', exact: true }).click();
  await expect(dialog).toBeHidden();

  await expectStat(page, 'Total tasks', '2');
  await expectStat(page, 'Pending', '2');
  await expectStat(page, 'Overdue', '1');
  await expectStat(page, 'Completion rate', '0%');

  // Newest task is first in Recent tasks; overdue task is not upcoming.
  await expect(recentSection.locator('ul li').first()).toContainText(
    'Pay late invoice',
  );
  await expect(upcomingSection.getByText('Plan team offsite')).toBeVisible();
  await expect(upcomingSection.getByText('Pay late invoice')).toHaveCount(0);
  await expect(
    page.getByText('You have 1 overdue task that could use some attention.'),
  ).toBeVisible();

  // Refresh pulls the same live data from the API.
  await page.getByRole('button', { name: 'Refresh', exact: true }).click();
  await expectStat(page, 'Total tasks', '2');
  await expectStat(page, 'Overdue', '1');

  // View all tasks destination shows both tasks.
  await page.getByRole('link', { name: 'View all tasks' }).click();
  await expect(page).toHaveURL(/\/tasks$/);
  await expect(page.getByText('2 tasks', { exact: true }).first()).toBeVisible();
  await expect(page.locator('article.card-surface')).toHaveCount(2);
});

test('seeded demo account shows accurate live stats, charts, lists, and navigation links', async ({
  page,
}) => {
  await loginViaApi(page, DEMO_USER);
  await gotoDashboard(page);

  // Stats calculated from the 28 seeded tasks.
  for (const [label, value] of [
    ['Total tasks', '28'],
    ['Completed', '9'],
    ['In progress', '8'],
    ['Pending', '11'],
    ['Overdue', '2'],
    ['Completion rate', '32%'],
  ]) {
    await expectStat(page, label, value);
  }

  const statusSection = page.locator('article').filter({ hasText: 'Status breakdown' });
  await expect(statusSection.locator('li').filter({ hasText: 'Todo' })).toContainText(
    '11 · 39%',
  );
  await expect(
    statusSection.locator('li').filter({ hasText: 'In Progress' }),
  ).toContainText('8 · 29%');
  await expect(
    statusSection.locator('li').filter({ hasText: 'Completed' }),
  ).toContainText('9 · 32%');

  await expect(page.locator('.recharts-responsive-container')).toHaveCount(2);
  await expect(page.locator('.recharts-surface').first()).toBeVisible();

  const recentSection = page.locator('article').filter({ hasText: 'Recent tasks' });
  await expect(recentSection.locator('ul li')).toHaveCount(5);
  await expect(recentSection.locator('ul li').first()).toContainText(
    'Compare travel insurance options',
  );

  const upcomingSection = page
    .locator('article')
    .filter({ hasText: 'Upcoming deadlines' });
  await expect(upcomingSection.locator('ul li').first()).toBeVisible();

  // Refresh keeps the same numbers.
  await page.getByRole('button', { name: 'Refresh', exact: true }).click();
  await expectStat(page, 'Total tasks', '28');

  // Links from the dashboard land on the correctly filtered pages.
  await page
    .getByRole('link', { name: 'View all', exact: true })
    .click();
  await expect(page).toHaveURL(/\/tasks$/);
  await expect(page.getByRole('heading', { level: 2, name: 'All Tasks' })).toBeVisible();
  await expect(page.getByText('28 tasks', { exact: true }).first()).toBeVisible();

  await page
    .locator('#app-sidebar')
    .getByRole('link', { name: 'Dashboard', exact: true })
    .click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.getByRole('link', { name: 'See upcoming' }).click();
  await expect(page).toHaveURL(/\/tasks\?due=upcoming&sort=dueSoonest$/);
  await expect(
    page.getByRole('heading', { level: 2, name: 'Upcoming' }),
  ).toBeVisible();
  await expect(page.locator('#sort-tasks')).toHaveValue('dueSoonest');
  await expect(page.locator('#filter-due')).toHaveValue('upcoming');
  await expect(page.getByText('17 tasks', { exact: true }).first()).toBeVisible();
  await expect(
    page.getByText('Showing 1–9 of 17 tasks', { exact: false }),
  ).toBeVisible();
});
