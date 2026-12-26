import { expect, test } from './fixtures.js';
import {
  confirmDeleteInModal,
  createManyTasksViaApi,
  createTaskViaApi,
  dateInput,
  endOfLocalDayIso,
  fillTaskForm,
  registerUser,
  loginViaApi,
  DEMO_USER,
} from './helpers.js';

const cardTitles = (page) => page.locator('article.card-surface h3');

async function clearFilters(page) {
  await page.getByRole('button', { name: 'Clear filters' }).first().click();
  await expect(page).toHaveURL(/\/tasks$/);
  await expect(page.getByRole('button', { name: 'Clear filters' })).toHaveCount(0);
}

test('create, read, update, and delete a task through the UI with validation and both views', async ({
  page,
}) => {
  await registerUser(page);

  await page.goto('/tasks');
  await expect(
    page.getByRole('heading', { level: 2, name: 'All Tasks' }),
  ).toBeVisible();
  await expect(
    page.getByText('Your task list is ready for its first item'),
  ).toBeVisible();
  await expect(page.getByText('0 tasks', { exact: true }).first()).toBeVisible();

  // Empty state CTA -> create page.
  await page.getByRole('link', { name: 'Create your first task' }).click();
  await expect(page).toHaveURL(/\/tasks\/new$/);
  await expect(
    page.getByRole('heading', { level: 2, name: 'Create a task' }),
  ).toBeVisible();

  // Form defaults match the documented behavior.
  await expect(page.locator('#task-category')).toHaveValue('Personal');
  await expect(page.locator('#task-priority')).toHaveValue('Medium');
  await expect(page.locator('#task-status')).toHaveValue('Todo');

  // Cancel returns to the list.
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page).toHaveURL(/\/tasks$/);

  // Sidebar shortcut opens the create page again.
  await page
    .locator('#app-sidebar')
    .getByRole('link', { name: 'New Task', exact: true })
    .click();
  await expect(page).toHaveURL(/\/tasks\/new$/);

  // Client-side validation.
  const createButton = page.getByRole('button', {
    name: 'Create task',
    exact: true,
  });
  await createButton.click();
  await expect(page.locator('#task-title-error')).toHaveText(
    'Task title is required.',
  );
  await expect(page.locator('#task-due-date-error')).toHaveText(
    'Due date is required.',
  );
  await expect(page.getByRole('alert')).toContainText(
    'Please fix the highlighted fields and try again.',
  );

  await page.locator('#task-title').fill('A');
  await page.locator('#task-due-date').fill(dateInput(5));
  await createButton.click();
  await expect(page.locator('#task-title-error')).toHaveText(
    'Task title must be between 2 and 100 characters.',
  );

  // Valid submission navigates to the new task's details page.
  await fillTaskForm(page, {
    title: 'Prepare launch checklist',
    description: 'Confirm pricing page, email draft, and support macros.',
    category: 'Work',
    priority: 'High',
    status: 'Todo',
    dueDate: dateInput(5),
  });
  await createButton.click();

  await expect(page).toHaveURL(/\/tasks\/[a-f0-9]{24}$/);
  await expect(page.getByText('Task created successfully.')).toBeVisible();

  const taskUrl = page.url();
  const detailCard = page.locator('main article').first();
  await expect(
    page.getByRole('heading', {
      level: 2,
      name: 'Prepare launch checklist',
    }),
  ).toBeVisible();
  for (const text of [
    'Todo',
    'High',
    'Work',
    'Confirm pricing page, email draft, and support macros.',
  ]) {
    await expect(detailCard).toContainText(text);
  }

  // Quick status: Todo -> In Progress -> Completed.
  await expect(page.getByRole('button', { name: /^Todo/ })).toBeDisabled();
  await page.getByRole('button', { name: /^In Progress/ }).click();
  await expect(page.getByText('Status updated to In Progress.')).toBeVisible();
  await expect(page.getByRole('button', { name: /^In Progress/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(detailCard).toContainText('In Progress');

  await page.getByRole('button', { name: /^Completed/ }).click();
  await expect(page.getByText('Status updated to Completed.')).toBeVisible();
  await expect(page.getByRole('button', { name: /^Completed/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(detailCard).toContainText('Completed');

  // Edit page cancel leaves the task unchanged.
  await page.getByRole('link', { name: 'Edit task', exact: true }).click();
  await expect(page).toHaveURL(/\/edit$/);
  await expect(
    page.getByRole('heading', { level: 2, name: 'Edit task' }),
  ).toBeVisible();
  await expect(page.locator('#task-title')).toHaveValue(
    'Prepare launch checklist',
  );
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page).toHaveURL(taskUrl);
  await expect(detailCard).toContainText('Completed');

  // Edit and save.
  await page.getByRole('link', { name: 'Edit task', exact: true }).click();
  await expect(page.locator('#task-title')).toHaveValue(
    'Prepare launch checklist',
  );
  await fillTaskForm(page, {
    title: 'Prepare launch checklist v2',
    description: 'Updated notes for the launch review.',
    category: 'Study',
    priority: 'Low',
    status: 'In Progress',
    dueDate: dateInput(7),
  });
  await page
    .getByRole('button', { name: 'Save changes', exact: true })
    .click();

  await expect(page).toHaveURL(taskUrl);
  await expect(page.getByText('Task updated successfully.')).toBeVisible();
  await expect(
    page.getByRole('heading', {
      level: 2,
      name: 'Prepare launch checklist v2',
    }),
  ).toBeVisible();
  for (const text of [
    'In Progress',
    'Low',
    'Study',
    'Updated notes for the launch review.',
  ]) {
    await expect(detailCard).toContainText(text);
  }

  // Back to the list: card view shows the updated task and count.
  await page
    .getByRole('link', { name: 'Back to tasks', exact: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/tasks$/);
  await expect(page.getByText('1 task', { exact: true }).first()).toBeVisible();
  const card = page.locator('article.card-surface');
  await expect(card).toHaveCount(1);
  await expect(card).toContainText('Prepare launch checklist v2');
  await expect(card).toContainText('In Progress');
  await expect(card).toContainText('Low');
  await expect(card).toContainText('Study');

  // Card edit shortcut opens the edit page.
  await page
    .getByRole('link', { name: 'Edit Prepare launch checklist v2' })
    .click();
  await expect(page).toHaveURL(/\/edit$/);
  await expect(page.locator('#task-title')).toHaveValue(
    'Prepare launch checklist v2',
  );
  await page.getByRole('link', { name: 'Back to task details' }).click();
  await expect(page).toHaveURL(taskUrl);
  await page.getByRole('link', { name: 'Back to tasks', exact: true }).first().click();
  await expect(page).toHaveURL(/\/tasks$/);

  // Table view toggle persists across a reload.
  await page.getByRole('button', { name: 'Table view', exact: true }).click();
  const table = page.locator('table');
  await expect(table).toBeVisible();
  await expect(table.locator('tbody tr')).toHaveCount(1);
  await expect(table.locator('tbody tr')).toContainText(
    'Prepare launch checklist v2',
  );
  await expect
    .poll(() =>
      page.evaluate(() => window.localStorage.getItem('taskflow:view-mode')),
    )
    .toBe('table');

  await page.reload();
  await expect(page.locator('table')).toBeVisible();
  await expect(page.locator('table tbody tr')).toHaveCount(1);

  // Delete: cancel keeps the task, confirm removes it.
  await page
    .getByRole('button', { name: 'Delete Prepare launch checklist v2' })
    .click();
  const dialog = page.getByRole('dialog', { name: 'Delete task?' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('Prepare launch checklist v2');
  await expect(dialog).toContainText('This action cannot be undone.');
  await confirmDeleteInModal(page, { cancel: true });
  await expect(page.locator('table tbody tr')).toHaveCount(1);

  await page
    .getByRole('button', { name: 'Delete Prepare launch checklist v2' })
    .click();
  await expect(dialog).toBeVisible();
  await confirmDeleteInModal(page);
  await expect(page.getByText(/was deleted\./)).toBeVisible();
  await expect(page.getByText('0 tasks', { exact: true }).first()).toBeVisible();
  await expect(
    page.getByText('Your task list is ready for its first item'),
  ).toBeVisible();

  // View mode preference is still table next time we reload.
  await page.getByRole('link', { name: 'Create your first task' }).click();
  await expect(page).toHaveURL(/\/tasks\/new$/);
});

test('delete from the task details page can be cancelled or confirmed', async ({
  page,
}) => {
  await registerUser(page);
  const task = await createTaskViaApi(page, {
    title: 'Delete from details',
    dueDate: endOfLocalDayIso(4),
  });

  await page.goto(`/tasks/${task._id}`);
  await expect(
    page.getByRole('heading', { level: 2, name: 'Delete from details' }),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await confirmDeleteInModal(page, { cancel: true });
  await expect(page).toHaveURL(new RegExp(`/tasks/${task._id}$`));

  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Delete task?' })).toContainText(
    'Delete from details',
  );
  await confirmDeleteInModal(page);

  await expect(page).toHaveURL(/\/tasks$/);
  await expect(page.getByText(/was deleted\./)).toBeVisible();
  await expect(
    page.getByText('Your task list is ready for its first item'),
  ).toBeVisible();
});

test('search, filters, sorting, URL sync, browser history, and clear filters work together', async ({
  page,
}) => {
  await registerUser(page);

  // Seeded in this order so "newest first" starts with the last task.
  await createTaskViaApi(page, {
    title: 'Write quarterly report',
    category: 'Work',
    priority: 'High',
    status: 'Todo',
    dueDate: endOfLocalDayIso(2),
  });
  await createTaskViaApi(page, {
    title: 'Buy groceries',
    category: 'Shopping',
    priority: 'Medium',
    status: 'Completed',
    dueDate: endOfLocalDayIso(-1),
  });
  await createTaskViaApi(page, {
    title: 'Study algebra notes',
    category: 'Study',
    priority: 'Low',
    status: 'In Progress',
    dueDate: endOfLocalDayIso(10),
  });
  await createTaskViaApi(page, {
    title: 'Overdue tax form',
    category: 'Personal',
    priority: 'High',
    status: 'Todo',
    dueDate: endOfLocalDayIso(-3),
  });
  await createTaskViaApi(page, {
    title: 'Due today call bank',
    category: 'Personal',
    priority: 'Medium',
    status: 'Todo',
    dueDate: endOfLocalDayIso(0),
  });

  await page.goto('/tasks');
  await expect(page.getByText('5 tasks', { exact: true }).first()).toBeVisible();
  await expect(cardTitles(page)).toHaveCount(5);
  await expect(cardTitles(page).first()).toHaveText('Due today call bank');

  // Search is debounced into the URL and matches titles case-insensitively.
  const searchInput = page.locator('#task-search');
  await searchInput.fill('report');
  await expect(page).toHaveURL(/[?&]search=report/);
  await expect(cardTitles(page)).toHaveCount(1);
  await expect(cardTitles(page).first()).toHaveText('Write quarterly report');
  await expect(page.getByText('1 task', { exact: true }).first()).toBeVisible();

  // Escape clears the search box and restores the full list.
  await searchInput.press('Escape');
  await expect(searchInput).toHaveValue('');
  await expect(page).toHaveURL(/\/tasks$/);
  await expect(cardTitles(page)).toHaveCount(5);

  // No matches -> friendly empty state + clear filters.
  await searchInput.fill('zzz-no-match');
  await expect(page).toHaveURL(/[?&]search=zzz-no-match/);
  await expect(
    page.getByText('No tasks match these filters'),
  ).toBeVisible();
  await expect(cardTitles(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'Clear filters' }).last().click();
  await expect(page).toHaveURL(/\/tasks$/);
  await expect(cardTitles(page)).toHaveCount(5);

  // Individual dropdown filters.
  await page.locator('#filter-status').selectOption('In Progress');
  await expect(page).toHaveURL(/status=In(\+|%20)Progress/);
  await expect(cardTitles(page)).toHaveCount(1);
  await expect(cardTitles(page).first()).toHaveText('Study algebra notes');
  await clearFilters(page);
  await expect(cardTitles(page)).toHaveCount(5);

  await page.locator('#filter-priority').selectOption('High');
  await expect(page).toHaveURL(/priority=High/);
  await expect(cardTitles(page)).toHaveCount(2);
  await expect(cardTitles(page)).toHaveText([
    'Overdue tax form',
    'Write quarterly report',
  ]);
  await clearFilters(page);

  await page.locator('#filter-category').selectOption('Study');
  await expect(page).toHaveURL(/category=Study/);
  await expect(cardTitles(page)).toHaveCount(1);
  await expect(cardTitles(page).first()).toHaveText('Study algebra notes');
  await clearFilters(page);

  await page.locator('#filter-due').selectOption('overdue');
  await expect(page).toHaveURL(/due=overdue/);
  await expect(cardTitles(page)).toHaveCount(1);
  await expect(cardTitles(page).first()).toHaveText('Overdue tax form');
  await clearFilters(page);

  await page.locator('#filter-due').selectOption('today');
  await expect(page).toHaveURL(/due=today/);
  await expect(cardTitles(page)).toHaveCount(1);
  await expect(cardTitles(page).first()).toHaveText('Due today call bank');
  await clearFilters(page);

  await page.locator('#filter-due').selectOption('upcoming');
  await expect(page).toHaveURL(/due=upcoming/);
  await expect(cardTitles(page)).toHaveCount(3);
  for (const title of [
    'Due today call bank',
    'Study algebra notes',
    'Write quarterly report',
  ]) {
    await expect(page.getByRole('heading', { level: 3, name: title })).toBeVisible();
  }
  await clearFilters(page);

  // Completed status also updates the page heading.
  await page.locator('#filter-status').selectOption('Completed');
  await expect(page).toHaveURL(/status=Completed/);
  await expect(
    page.getByRole('heading', { level: 2, name: 'Completed' }),
  ).toBeVisible();
  await expect(cardTitles(page)).toHaveCount(1);
  await expect(cardTitles(page).first()).toHaveText('Buy groceries');
  await clearFilters(page);
  await expect(
    page.getByRole('heading', { level: 2, name: 'All Tasks' }),
  ).toBeVisible();

  // Combined filter + search.
  await searchInput.fill('report');
  await expect(page).toHaveURL(/[?&]search=report/);
  await page.locator('#filter-status').selectOption('Todo');
  await page.locator('#filter-priority').selectOption('High');
  await expect(page).toHaveURL(/search=report/);
  await expect(page).toHaveURL(/status=Todo/);
  await expect(page).toHaveURL(/priority=High/);
  await expect(cardTitles(page)).toHaveCount(1);
  await expect(cardTitles(page).first()).toHaveText('Write quarterly report');
  await page.getByRole('button', { name: 'Clear filters' }).first().click();
  await expect(page).toHaveURL(/\/tasks$/);
  await expect(searchInput).toHaveValue('');
  await expect(cardTitles(page)).toHaveCount(5);

  // Sorting options and default sort removal.
  const sortSelect = page.locator('#sort-tasks');
  await sortSelect.selectOption('oldest');
  await expect(page).toHaveURL(/sort=oldest/);
  await expect(cardTitles(page).first()).toHaveText('Write quarterly report');

  await sortSelect.selectOption('dueSoonest');
  await expect(page).toHaveURL(/sort=dueSoonest/);
  await expect(cardTitles(page).first()).toHaveText('Overdue tax form');

  await sortSelect.selectOption('dueLatest');
  await expect(page).toHaveURL(/sort=dueLatest/);
  await expect(cardTitles(page).first()).toHaveText('Study algebra notes');

  await sortSelect.selectOption('newest');
  await expect(page).not.toHaveURL(/sort=/);
  await expect(cardTitles(page).first()).toHaveText('Due today call bank');

  // URL state is readable from a deep link and keeps the search box in sync.
  await page.goto('/tasks?search=quarterly');
  await expect(page.locator('#task-search')).toHaveValue('quarterly');
  await expect(cardTitles(page)).toHaveCount(1);
  await expect(cardTitles(page).first()).toHaveText('Write quarterly report');

  // Filter changes push history entries and Back/Forward restore them.
  await page.goto('/tasks');
  await page.locator('#filter-status').selectOption('In Progress');
  await expect(page).toHaveURL(/status=In(\+|%20)Progress/);
  await expect(cardTitles(page)).toHaveCount(1);
  await expect(page.locator('#filter-status')).toHaveValue('In Progress');

  await page.goBack();
  await expect(page).toHaveURL(/\/tasks$/);
  await expect(page.locator('#filter-status')).toHaveValue('');
  await expect(cardTitles(page)).toHaveCount(5);

  await page.goForward();
  await expect(page).toHaveURL(/status=In(\+|%20)Progress/);
  await expect(page.locator('#filter-status')).toHaveValue('In Progress');
  await expect(cardTitles(page)).toHaveCount(1);
  await expect(cardTitles(page).first()).toHaveText('Study algebra notes');
});

test('sidebar presets apply the right filters, headings, counts, and active state', async ({
  page,
}) => {
  await loginViaApi(page, DEMO_USER);
  await page.goto('/tasks');

  const sidebar = page.locator('#app-sidebar');
  await expect(
    page.getByRole('heading', { level: 2, name: 'All Tasks' }),
  ).toBeVisible();
  await expect(page.getByText('28 tasks', { exact: true }).first()).toBeVisible();
  await expect(sidebar.getByRole('link', { name: 'All Tasks' })).toHaveAttribute(
    'aria-current',
    'page',
  );

  await sidebar.getByRole('link', { name: 'My Tasks' }).click();
  await expect(page).toHaveURL(/\/tasks\?scope=active$/);
  await expect(
    page.getByRole('heading', { level: 2, name: 'My Tasks' }),
  ).toBeVisible();
  await expect(page.getByText('19 tasks', { exact: true }).first()).toBeVisible();
  await expect(
    page.getByText('Showing 1–9 of 19 tasks', { exact: false }),
  ).toBeVisible();
  await expect(sidebar.getByRole('link', { name: 'My Tasks' })).toHaveAttribute(
    'aria-current',
    'page',
  );

  // Removing the active filter chip returns to all tasks.
  await page
    .getByRole('button', { name: 'Remove active tasks filter' })
    .click();
  await expect(page).toHaveURL(/\/tasks$/);
  await expect(
    page.getByRole('heading', { level: 2, name: 'All Tasks' }),
  ).toBeVisible();
  await expect(page.getByText('28 tasks', { exact: true }).first()).toBeVisible();

  await sidebar.getByRole('link', { name: 'Completed' }).click();
  await expect(page).toHaveURL(/\/tasks\?status=Completed$/);
  await expect(
    page.getByRole('heading', { level: 2, name: 'Completed' }),
  ).toBeVisible();
  await expect(page.getByText('9 tasks', { exact: true }).first()).toBeVisible();
  await expect(cardTitles(page)).toHaveCount(9);
  await expect(
    page.getByRole('navigation', { name: 'Task list pagination' }),
  ).toHaveCount(0);
  await expect(sidebar.getByRole('link', { name: 'Completed' })).toHaveAttribute(
    'aria-current',
    'page',
  );

  await sidebar.getByRole('link', { name: 'Upcoming' }).click();
  await expect(page).toHaveURL(/\/tasks\?due=upcoming&sort=dueSoonest$/);
  await expect(
    page.getByRole('heading', { level: 2, name: 'Upcoming' }),
  ).toBeVisible();
  await expect(page.getByText('17 tasks', { exact: true }).first()).toBeVisible();
  await expect(page.locator('#filter-due')).toHaveValue('upcoming');
  await expect(page.locator('#sort-tasks')).toHaveValue('dueSoonest');
  await expect(sidebar.getByRole('link', { name: 'Upcoming' })).toHaveAttribute(
    'aria-current',
    'page',
  );

  await sidebar.getByRole('link', { name: 'All Tasks' }).click();
  await expect(page).toHaveURL(/\/tasks$/);
  await expect(page.getByText('28 tasks', { exact: true }).first()).toBeVisible();
  await expect(
    page.getByText('Showing 1–9 of 28 tasks', { exact: false }),
  ).toBeVisible();
});

test('task list pagination works with navigation, filters, deep links, and deleting the final page', async ({
  page,
}) => {
  await registerUser(page);

  // 21 tasks -> 9 per page -> pages of 9, 9, and 3. Every third is Completed.
  await createManyTasksViaApi(page, 21, (index) => ({
    category: 'Work',
    priority: index % 2 === 0 ? 'High' : 'Medium',
    status: index % 3 === 0 ? 'Completed' : 'Todo',
    dueDate: endOfLocalDayIso(index),
  }));

  await page.goto('/tasks');
  const nav = page.getByRole('navigation', { name: 'Task list pagination' });

  await expect(page.getByText('21 tasks', { exact: true }).first()).toBeVisible();
  await expect(cardTitles(page)).toHaveCount(9);
  await expect(cardTitles(page).first()).toHaveText('Task 21');
  await expect(nav).toBeVisible();
  await expect(page.getByText('Showing 1–9 of 21 tasks', { exact: false })).toBeVisible();
  await expect(nav.getByRole('button', { name: 'Previous page' })).toBeDisabled();
  await expect(nav.getByRole('button', { name: 'Next page' })).toBeEnabled();
  await expect(nav.getByRole('button', { name: 'Go to page 1' })).toHaveAttribute(
    'aria-current',
    'page',
  );

  // Next page.
  await nav.getByRole('button', { name: 'Next page' }).click();
  await expect(page).toHaveURL(/\/tasks\?page=2$/);
  await expect(page.getByText('Showing 10–18 of 21 tasks', { exact: false })).toBeVisible();
  await expect(cardTitles(page)).toHaveCount(9);
  await expect(cardTitles(page).first()).toHaveText('Task 12');
  await expect(nav.getByRole('button', { name: 'Go to page 2' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(nav.getByRole('button', { name: 'Previous page' })).toBeEnabled();
  await expect(nav.getByRole('button', { name: 'Next page' })).toBeEnabled();

  // Last page via numbered button.
  await nav.getByRole('button', { name: 'Go to page 3' }).click();
  await expect(page).toHaveURL(/\/tasks\?page=3$/);
  await expect(page.getByText('Showing 19–21 of 21 tasks', { exact: false })).toBeVisible();
  await expect(cardTitles(page)).toHaveCount(3);
  await expect(cardTitles(page)).toHaveText(['Task 03', 'Task 02', 'Task 01']);
  await expect(nav.getByRole('button', { name: 'Next page' })).toBeDisabled();
  await expect(nav.getByRole('button', { name: 'Previous page' })).toBeEnabled();

  // Reload keeps the page; browser Back returns to page 2.
  await page.reload();
  await expect(page).toHaveURL(/\/tasks\?page=3$/);
  await expect(cardTitles(page)).toHaveCount(3);

  await page.goBack();
  await expect(page).toHaveURL(/\/tasks\?page=2$/);
  await expect(page.getByText('Showing 10–18 of 21 tasks', { exact: false })).toBeVisible();
  await expect(cardTitles(page)).toHaveCount(9);

  // Changing a filter while on page 3 resets to page 1.
  await page.goto('/tasks?page=3');
  await expect(cardTitles(page)).toHaveCount(3);
  await page.locator('#filter-category').selectOption('Work');
  await expect(page).toHaveURL(/\/tasks\?category=Work$/);
  await expect(page.getByText('Showing 1–9 of 21 tasks', { exact: false })).toBeVisible();
  await expect(cardTitles(page)).toHaveCount(9);
  await expect(nav.getByRole('button', { name: 'Go to page 1' })).toHaveAttribute(
    'aria-current',
    'page',
  );

  // Filtered totals drive pagination metadata.
  await page.locator('#filter-status').selectOption('Completed');
  await expect(page.getByText('7 tasks', { exact: true }).first()).toBeVisible();
  await expect(cardTitles(page)).toHaveCount(7);
  await expect(nav).toHaveCount(0);

  await clearFilters(page);
  await expect(page.getByText('Showing 1–9 of 21 tasks', { exact: false })).toBeVisible();

  // Out-of-range page steps back to the last valid page; invalid page falls back to 1.
  await page.goto('/tasks?page=99');
  await expect(page).toHaveURL(/\/tasks\?page=3$/);
  await expect(page.getByText('Showing 19–21 of 21 tasks', { exact: false })).toBeVisible();
  await expect(cardTitles(page)).toHaveText(['Task 03', 'Task 02', 'Task 01']);

  await page.goto('/tasks?page=abc');
  await expect(page.getByText('Showing 1–9 of 21 tasks', { exact: false })).toBeVisible();
  await expect(cardTitles(page)).toHaveCount(9);

  // Delete all three tasks on the final page: page 2 fills, then the empty
  // final page automatically steps back to page 2.
  await page.goto('/tasks?page=3');
  await expect(cardTitles(page)).toHaveCount(3);

  await page
    .getByRole('button', { name: 'Delete Task 03', exact: true })
    .click();
  await confirmDeleteInModal(page);
  await expect(cardTitles(page)).toHaveCount(2);

  await page
    .getByRole('button', { name: 'Delete Task 02', exact: true })
    .click();
  await confirmDeleteInModal(page);
  await expect(cardTitles(page)).toHaveCount(1);

  await page
    .getByRole('button', { name: 'Delete Task 01', exact: true })
    .click();
  await confirmDeleteInModal(page);

  await expect(page).toHaveURL(/\/tasks\?page=2$/);
  await expect(page.getByText('18 tasks', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('Showing 10–18 of 18 tasks', { exact: false })).toBeVisible();
  await expect(cardTitles(page)).toHaveCount(9);
  await expect(cardTitles(page).first()).toHaveText('Task 12');
  await expect(cardTitles(page).last()).toHaveText('Task 04');
});
