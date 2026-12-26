import { expect, test } from './fixtures.js';
import {
  logoutThroughUi,
  registerUser,
} from './helpers.js';

test('profile shows account details, validates the name, and saves changes everywhere', async ({
  page,
}) => {
  const user = await registerUser(page, { name: 'Profile Person' });

  await page.goto('/profile');
  await expect(
    page.getByRole('heading', { level: 2, name: 'Profile' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 3, name: 'Profile Person' }),
  ).toBeVisible();

  const nameInput = page.locator('#profile-name');
  const emailInput = page.locator('#profile-email');
  const saveButton = page.getByRole('button', {
    name: 'Save changes',
    exact: true,
  });

  await expect(nameInput).toHaveValue('Profile Person');
  await expect(emailInput).toHaveValue(user.email);
  await expect(emailInput).toBeDisabled();
  await expect(emailInput).toHaveAttribute('readonly', '');
  await expect(page.getByText('Member since')).toBeVisible();
  await expect(saveButton).toBeDisabled();

  // Empty and too-short names are rejected client-side.
  await nameInput.fill('');
  await expect(
    page.getByText('Save to update your name everywhere in TaskFlow.'),
  ).toBeVisible();
  await saveButton.click();
  await expect(page.locator('#profile-name-error')).toHaveText(
    'Full name is required.',
  );

  await nameInput.fill('A');
  await saveButton.click();
  await expect(page.locator('#profile-name-error')).toHaveText(
    'Full name must be between 2 and 60 characters.',
  );

  // Valid name saves and updates the summary, sidebar, and navbar.
  await nameInput.fill('Renamed Person');
  await saveButton.click();
  await expect(page.getByText('Profile updated successfully.')).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 3, name: 'Renamed Person' }),
  ).toBeVisible();
  await expect(saveButton).toBeDisabled();

  const sidebar = page.locator('#app-sidebar');
  await expect(
    sidebar.getByText('Renamed Person', { exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open profile' })).toContainText(
    'Renamed Person',
  );

  // Reload fetches the saved profile from the API.
  await page.reload();
  await expect(nameInput).toHaveValue('Renamed Person');
  await expect(
    page.getByRole('heading', { level: 3, name: 'Renamed Person' }),
  ).toBeVisible();

  // The new name is used by the dashboard greeting.
  await sidebar.getByRole('link', { name: 'Dashboard', exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole('heading', { level: 2 })).toContainText(
    ', Renamed',
  );

  // It also persists across a logout/login round trip.
  await logoutThroughUi(page);
  await page.locator('#login-email').fill(user.email);
  await page.locator('#login-password').fill(user.password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole('heading', { level: 2 })).toContainText(
    ', Renamed',
  );
});

test('password form validates input, rejects a wrong current password, and changes the login password', async ({
  page,
}) => {
  const user = await registerUser(page, { name: 'Password Person' });

  await page.goto('/profile');
  await expect(
    page.getByRole('heading', { level: 2, name: 'Profile' }),
  ).toBeVisible();

  const currentPassword = page.locator('#current-password');
  const newPassword = page.locator('#new-password');
  const confirmPassword = page.locator('#confirm-new-password');
  const updateButton = page.getByRole('button', {
    name: 'Update password',
    exact: true,
  });

  // Empty submit.
  await updateButton.click();
  await expect(page.locator('#current-password-error')).toHaveText(
    'Current password is required.',
  );
  await expect(page.locator('#new-password-error')).toHaveText(
    'New password is required.',
  );
  await expect(page.locator('#confirm-new-password-error')).toHaveText(
    'Please confirm your new password.',
  );

  // Visibility toggle on the new-password field.
  await expect(newPassword).toHaveAttribute('type', 'password');
  await newPassword
    .locator('..')
    .getByRole('button', { name: 'Show password', exact: true })
    .click();
  await expect(newPassword).toHaveAttribute('type', 'text');
  await newPassword
    .locator('..')
    .getByRole('button', { name: 'Hide password', exact: true })
    .click();
  await expect(newPassword).toHaveAttribute('type', 'password');

  // New password cannot match the current one.
  await currentPassword.fill(user.password);
  await newPassword.fill(user.password);
  await confirmPassword.fill(user.password);
  await updateButton.click();
  await expect(page.locator('#new-password-error')).toHaveText(
    'New password must be different from your current password.',
  );

  // Confirmation must match.
  await newPassword.fill('NewPass456');
  await confirmPassword.fill('Different789');
  await updateButton.click();
  await expect(page.locator('#confirm-new-password-error')).toHaveText(
    'Passwords do not match.',
  );

  // Wrong current password is rejected by the server.
  await currentPassword.fill('WrongPass123');
  await confirmPassword.fill('NewPass456');
  await updateButton.click();
  await expect(page.getByRole('alert')).toContainText(
    'Current password is incorrect.',
  );
  await expect(page.locator('#current-password-error')).toHaveText(
    'Current password is incorrect.',
  );

  // Correct current password changes the password and keeps the session.
  await currentPassword.fill(user.password);
  await updateButton.click();
  await expect(
    page.getByText('Password changed successfully. You are still signed in.'),
  ).toBeVisible();
  await expect(currentPassword).toHaveValue('');
  await expect(newPassword).toHaveValue('');
  await expect(confirmPassword).toHaveValue('');
  await expect(page).toHaveURL(/\/profile$/);

  // Old password no longer works; the new one does.
  await logoutThroughUi(page);

  await page.locator('#login-email').fill(user.email);
  await page.locator('#login-password').fill(user.password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText(
    'Invalid email or password.',
  );
  await expect(page).toHaveURL(/\/login$/);

  await page.locator('#login-password').fill('NewPass456');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole('heading', { level: 2 })).toContainText(
    ', Password',
  );
});
