import { expect, test } from './fixtures.js';
import {
  createManyTasksViaApi,
  endOfLocalDayIso,
  registerUser,
} from './helpers.js';

test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
});

async function expectNoHorizontalOverflow(page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow, 'page should not overflow horizontally').toBeLessThanOrEqual(1);
}

test('mobile landing page menu opens, navigates, and closes without horizontal overflow', async ({
  page,
}) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { level: 1, name: /Turn a busy mind/ }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);

  // Desktop navigation is hidden on small screens.
  await expect(
    page.getByRole('navigation', { name: 'Landing page sections' }),
  ).toBeHidden();

  const openButton = page.getByRole('button', { name: 'Open menu' });
  await expect(openButton).toHaveAttribute('aria-expanded', 'false');
  await openButton.click();
  await expect(
    page.getByRole('button', { name: 'Close menu' }),
  ).toHaveAttribute('aria-expanded', 'true');

  const mobileMenu = page.locator('#landing-mobile-menu');
  await expect(mobileMenu).toBeVisible();

  // Anchor link closes the menu and scrolls to Features.
  await mobileMenu.getByRole('link', { name: 'Features', exact: true }).click();
  await expect(page).toHaveURL(/#features$/);
  await expect(mobileMenu).toHaveCount(0);

  // Reopen and use the Sign in link.
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page
    .locator('#landing-mobile-menu')
    .getByRole('link', { name: 'Sign in', exact: true })
    .click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(
    page.getByRole('heading', { name: 'Sign in to TaskFlow' }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test('mobile drawer opens, closes with Escape/button, and navigates through the app', async ({
  page,
}) => {
  await registerUser(page);
  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { level: 2 })).toContainText(
    /Good (morning|afternoon|evening), E2E/,
  );
  await expectNoHorizontalOverflow(page);

  const sidebar = page.locator('#app-sidebar');
  const openButton = page.getByRole('button', { name: 'Open navigation' });
  await expect(sidebar).toBeHidden();
  await expect(openButton).toHaveAttribute('aria-expanded', 'false');

  // Open, then Escape closes the drawer.
  await openButton.click();
  await expect(openButton).toHaveAttribute('aria-expanded', 'true');
  await expect(sidebar).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(sidebar).toBeHidden();
  await expect(openButton).toHaveAttribute('aria-expanded', 'false');

  // Open, then the close button closes the drawer.
  await openButton.click();
  await expect(sidebar).toBeVisible();
  await sidebar.getByRole('button', { name: 'Close navigation' }).click();
  await expect(sidebar).toBeHidden();

  // Open, then a navigation link routes and closes the drawer automatically.
  await openButton.click();
  await sidebar.getByRole('link', { name: 'My Tasks', exact: true }).click();
  await expect(page).toHaveURL(/\/tasks\?scope=active$/);
  await expect(sidebar).toBeHidden();
  await expect(
    page.getByRole('heading', { level: 2, name: 'My Tasks' }),
  ).toBeVisible();

  // Mobile navbar shortcut creates a task.
  await page.getByRole('link', { name: 'Create new task' }).click();
  await expect(page).toHaveURL(/\/tasks\/new$/);
  await expect(
    page.getByRole('heading', { level: 2, name: 'Create a task' }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);

  // Key pages fit a phone viewport without page-level horizontal scrolling.
  for (const [path, heading] of [
    ['/dashboard', /Good (morning|afternoon|evening), E2E/],
    ['/tasks', /All Tasks/],
    ['/tasks/new', /Create a task/],
    ['/profile', /^Profile$/],
  ]) {
    await page.goto(path);
    await expect(
      page.getByRole('heading', { level: 2, name: heading }),
    ).toBeVisible();
    await expectNoHorizontalOverflow(page);
  }
});

test('mobile task list shows working pagination controls', async ({ page }) => {
  await registerUser(page);
  await createManyTasksViaApi(page, 12, (index) => ({
    category: index % 2 === 0 ? 'Work' : 'Personal',
    dueDate: endOfLocalDayIso(index),
  }));

  await page.goto('/tasks');
  const nav = page.getByRole('navigation', { name: 'Task list pagination' });
  await expect(nav).toBeVisible();
  await expect(
    nav.getByText('Showing 1–9 of 12 tasks', { exact: false }),
  ).toBeVisible();
  await expect(page.locator('article.card-surface')).toHaveCount(9);
  await expectNoHorizontalOverflow(page);

  await nav.getByRole('button', { name: 'Next page' }).click();
  await expect(page).toHaveURL(/\/tasks\?page=2$/);
  await expect(
    nav.getByText('Showing 10–12 of 12 tasks', { exact: false }),
  ).toBeVisible();
  await expect(page.locator('article.card-surface')).toHaveCount(3);
  await expect(
    nav.getByRole('button', { name: 'Go to page 2' }),
  ).toHaveAttribute('aria-current', 'page');
});
