import { expect, test } from './fixtures.js';
import {
  DEFAULT_PASSWORD,
  DEMO_USER,
  loginThroughUi,
  loginViaApi,
  logoutThroughUi,
  registerUser,
  uniqueEmail,
} from './helpers.js';

test('landing page renders marketing content and links to the auth pages', async ({
  page,
}) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/TaskFlow/);
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: /Turn a busy mind into clear progress/,
    }),
  ).toBeVisible();
  await expect(page.getByText('Smart task management, made simple')).toBeVisible();

  // Feature and how-it-works sections plus anchor navigation.
  await expect(
    page.getByRole('heading', { name: 'Less juggling. More finishing.' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', {
      name: 'One tidy place for every task',
    }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', {
      name: 'A simple rhythm for getting things done.',
    }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', {
      name: 'Give your goals a clear place to live.',
    }),
  ).toBeVisible();

  const header = page.locator('header').first();
  await header.getByRole('link', { name: 'Features', exact: true }).click();
  await expect(page).toHaveURL(/#features$/);
  await header.getByRole('link', { name: 'How it works', exact: true }).click();
  await expect(page).toHaveURL(/#how-it-works$/);

  // Hero CTA -> register.
  await page.getByRole('link', { name: 'Start for free' }).first().click();
  await expect(page).toHaveURL(/\/register$/);
  await expect(
    page.getByRole('heading', { name: 'Create your account' }),
  ).toBeVisible();

  // Back to landing, then hero CTA -> login.
  await page.getByRole('link', { name: /Back to home/ }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole('link', { name: 'Sign in to your account' }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(
    page.getByRole('heading', { name: 'Sign in to TaskFlow' }),
  ).toBeVisible();

  // Login page link -> register, and final CTA link -> register.
  await page.getByRole('link', { name: 'Create a free account' }).click();
  await expect(page).toHaveURL(/\/register$/);
  await page.getByRole('link', { name: /Back to home/ }).click();
  await page.getByRole('link', { name: 'Create your free account' }).click();
  await expect(page).toHaveURL(/\/register$/);
});

test('login validates input, toggles password visibility, rejects bad credentials, and signs out cleanly', async ({
  page,
}) => {
  await page.goto('/login');
  const emailInput = page.locator('#login-email');
  const passwordInput = page.locator('#login-password');
  const submit = page.getByRole('button', { name: 'Sign in', exact: true });

  // Empty submit.
  await submit.click();
  await expect(page.locator('#login-email-error')).toHaveText(
    'Email is required.',
  );
  await expect(page.locator('#login-password-error')).toHaveText(
    'Password is required.',
  );

  // Malformed email.
  await emailInput.fill('not-an-email');
  await passwordInput.fill('anything');
  await submit.click();
  await expect(page.locator('#login-email-error')).toHaveText(
    'Please enter a valid email address.',
  );

  // Password visibility toggle.
  const passwordWrapper = passwordInput.locator('..');
  await expect(passwordInput).toHaveAttribute('type', 'password');
  await passwordWrapper
    .getByRole('button', { name: 'Show password', exact: true })
    .click();
  await expect(passwordInput).toHaveAttribute('type', 'text');
  await passwordWrapper
    .getByRole('button', { name: 'Hide password', exact: true })
    .click();
  await expect(passwordInput).toHaveAttribute('type', 'password');

  // Wrong password -> server error alert.
  await emailInput.fill(DEMO_USER.email);
  await passwordInput.fill('WrongPass123');
  await submit.click();
  await expect(page.getByRole('alert')).toContainText(
    'Invalid email or password.',
  );
  await expect(page).toHaveURL(/\/login$/);

  // Correct credentials -> dashboard.
  await passwordInput.fill(DEMO_USER.password);
  await submit.click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole('heading', { level: 2 })).toContainText(
    /Good (morning|afternoon|evening), Demo/,
  );
  const sidebar = page.locator('#app-sidebar');
  await expect(sidebar.getByText('Demo User', { exact: true })).toBeVisible();
  await expect(sidebar.getByText(DEMO_USER.email, { exact: true })).toBeVisible();

  // Logout clears the session and protects private routes again.
  await logoutThroughUi(page);
  await expect(
    page.getByRole('heading', { name: 'Sign in to TaskFlow' }),
  ).toBeVisible();

  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login$/);

  await page.goto('/tasks');
  await expect(page).toHaveURL(/\/login$/);

  // Public-only routes bounce signed-in users back to the app.
  await loginViaApi(page);
  await page.goto('/');
  await page.goto('/login');
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto('/register');
  await expect(page).toHaveURL(/\/dashboard$/);
});

test('protected routes return users to the original page and query after login', async ({
  page,
}) => {
  await page.goto('/tasks?scope=active&priority=High');
  await expect(page).toHaveURL(/\/login$/);

  await loginThroughUi(page, DEMO_USER, {
    expectRedirect: /\/tasks\?scope=active&priority=High$/,
  });

  await expect(
    page.getByRole('heading', { level: 2, name: 'My Tasks' }),
  ).toBeVisible();
  await expect(page.locator('#filter-priority')).toHaveValue('High');
  await expect(
    page.locator('#app-sidebar').getByRole('link', { name: 'My Tasks' }),
  ).toHaveAttribute('aria-current', 'page');

  // Query parameters survive an unrelated sign-out/sign-in round trip too.
  await logoutThroughUi(page);
  await page.goto('/tasks?status=Completed');
  await expect(page).toHaveURL(/\/login$/);

  await page
    .getByRole('link', { name: 'Create a free account' })
    .click();
  await expect(page).toHaveURL(/\/register$/);
  await expect(
    page.getByRole('heading', { name: 'Create your account' }),
  ).toBeVisible();
});

test('register validates every field, creates a signed-in account, and rejects duplicate emails', async ({
  page,
}) => {
  const email = uniqueEmail('register');
  const name = 'New Member';
  const password = 'MemberPass123';

  await page.goto('/register');
  const submit = page.getByRole('button', {
    name: 'Create free account',
    exact: true,
  });

  // Empty submit.
  await submit.click();
  await expect(page.locator('#register-name-error')).toHaveText(
    'Full name is required.',
  );
  await expect(page.locator('#register-email-error')).toHaveText(
    'Email is required.',
  );
  await expect(page.locator('#register-password-error')).toHaveText(
    'Password is required.',
  );
  await expect(page.locator('#register-confirm-password-error')).toHaveText(
    'Please confirm your password.',
  );

  // Invalid values.
  await page.locator('#register-name').fill('A');
  await page.locator('#register-email').fill('bad-email');
  await page.locator('#register-password').fill('short');
  await page.locator('#register-confirm-password').fill('different');
  await submit.click();
  await expect(page.locator('#register-name-error')).toHaveText(
    'Full name must be between 2 and 60 characters.',
  );
  await expect(page.locator('#register-email-error')).toHaveText(
    'Please enter a valid email address.',
  );
  await expect(page.locator('#register-password-error')).toHaveText(
    'Use 8–72 characters with at least one letter and one number.',
  );
  await expect(page.locator('#register-confirm-password-error')).toHaveText(
    'Passwords do not match.',
  );

  // Mismatched confirmation with a strong password.
  await page.locator('#register-name').fill(name);
  await page.locator('#register-email').fill(email);
  await page.locator('#register-password').fill(password);
  await page.locator('#register-confirm-password').fill('MemberPass999');
  await submit.click();
  await expect(page.locator('#register-password-error')).toHaveCount(0);
  await expect(page.locator('#register-confirm-password-error')).toHaveText(
    'Passwords do not match.',
  );

  // Valid registration signs the user in and lands on the dashboard.
  await page.locator('#register-confirm-password').fill(password);
  await submit.click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole('heading', { level: 2 })).toContainText(
    /Good (morning|afternoon|evening), New/,
  );
  await expect(
    page.locator('#app-sidebar').getByText(name, { exact: true }),
  ).toBeVisible();
  await expect(
    page.locator('#app-sidebar').getByText(email, { exact: true }),
  ).toBeVisible();

  // Duplicate email is rejected after signing out.
  await logoutThroughUi(page);
  await page.goto('/register');
  await page.locator('#register-name').fill('Someone Else');
  await page.locator('#register-email').fill(email.toUpperCase());
  await page.locator('#register-password').fill(password);
  await page.locator('#register-confirm-password').fill(password);
  await submit.click();

  await expect(page.getByRole('alert')).toContainText(
    'An account with this email already exists.',
  );
  await expect(page.locator('#register-email-error')).toHaveText(
    'An account with this email already exists.',
  );
  await expect(page).toHaveURL(/\/register$/);

  // The original credentials still work.
  await page.goto('/login');
  await loginThroughUi(page, { email, password });
  await expect(page.getByRole('heading', { level: 2 })).toContainText(', New');
});

test('registration preserves the page a user originally requested', async ({
  page,
}) => {
  await page.goto('/profile');
  await expect(page).toHaveURL(/\/login$/);

  await page.getByRole('link', { name: 'Create a free account' }).click();
  await expect(page).toHaveURL(/\/register$/);

  const email = uniqueEmail('redirect');
  await page.locator('#register-name').fill('Redirect User');
  await page.locator('#register-email').fill(email);
  await page.locator('#register-password').fill(DEFAULT_PASSWORD);
  await page.locator('#register-confirm-password').fill(DEFAULT_PASSWORD);
  await page
    .getByRole('button', { name: 'Create free account', exact: true })
    .click();

  await expect(page).toHaveURL(/\/profile$/);
  await expect(
    page.getByRole('heading', { level: 2, name: 'Profile' }),
  ).toBeVisible();
  await expect(page.locator('#profile-email')).toHaveValue(email);
});

test('404 pages work for guests, signed-in users, and missing tasks', async ({
  page,
}) => {
  // Guest 404.
  await page.goto('/definitely-not-a-page');
  await expect(
    page.getByRole('heading', { name: 'This page took a detour.' }),
  ).toBeVisible();
  await page.locator('main').getByRole('link', { name: 'Back to home' }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.goto('/another-missing-page');
  await page.locator('main').getByRole('link', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/login$/);

  // Signed-in 404.
  await registerUser(page);
  await page.goto('/missing-page-for-members');
  await expect(
    page.getByRole('heading', { name: 'This page took a detour.' }),
  ).toBeVisible();
  await page
    .locator('main')
    .getByRole('link', { name: 'Back to dashboard' })
    .click();
  await expect(page).toHaveURL(/\/dashboard$/);

  // Missing task id and malformed task id share the friendly task-not-found state.
  for (const missingPath of [
    '/tasks/507f1f77bcf86cd799439011',
    '/tasks/not-a-valid-id',
    '/tasks/507f1f77bcf86cd799439011/edit',
  ]) {
    await page.goto(missingPath);
    await expect(
      page.getByRole('heading', { name: 'Task not found' }),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Back to tasks' }).first(),
    ).toBeVisible();
  }

  await page.goto('/tasks/507f1f77bcf86cd799439011');
  await page
    .getByRole('link', { name: 'Back to tasks' })
    .last()
    .click();
  await expect(page).toHaveURL(/\/tasks$/);
});
