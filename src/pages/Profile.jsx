import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  Check,
  LoaderCircle,
  Lock,
  Mail,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PasswordInput from '../components/ui/PasswordInput.jsx';
import useAuth from '../hooks/useAuth.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { getApiError, getFieldErrors } from '../services/api.js';
import { userService } from '../services/userService.js';
import { formatDate, getInitials } from '../utils/formatters.js';
import {
  hasErrors,
  validatePasswordForm,
  validateProfileForm,
} from '../utils/validators.js';

const EMPTY_PASSWORDS = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

/**
 * Profile page: a summary of the signed-in account, an editable display name
 * (email stays read-only), and a change-password form. Both forms call the
 * real API and show server-side field errors inline.
 */
export default function Profile() {
  useDocumentTitle('Profile');
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(user);
  const [name, setName] = useState(user?.name || '');
  const [nameErrors, setNameErrors] = useState({});
  const [nameFormError, setNameFormError] = useState('');
  const [isSavingName, setIsSavingName] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const hasEditedNameRef = useRef(false);

  const [passwords, setPasswords] = useState(EMPTY_PASSWORDS);
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordFormError, setPasswordFormError] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  // Pull the freshest profile from the API when the page opens. The auth
  // context already has the user, so if this fails we simply keep showing it.
  useEffect(() => {
    let isActive = true;

    const loadProfile = async () => {
      try {
        const response = await userService.getProfile();

        if (!isActive) {
          return;
        }

        const freshUser = response.data.user;

        setProfile(freshUser);
        updateUser(freshUser);

        if (!hasEditedNameRef.current) {
          setName(freshUser.name);
        }
      } catch {
        // Keep the user from AuthContext; nothing else to do here.
      } finally {
        if (isActive) {
          setIsLoadingProfile(false);
        }
      }
    };

    loadProfile();

    return () => {
      isActive = false;
    };
  }, [updateUser]);

  const trimmedName = name.trim();
  const isNameUnchanged = trimmedName === (profile?.name || '');

  const handleNameChange = (event) => {
    hasEditedNameRef.current = true;
    setName(event.target.value);
    setNameErrors((current) => {
      if (!current.name) {
        return current;
      }

      const next = { ...current };
      delete next.name;
      return next;
    });
    setNameFormError('');
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validateProfileForm({ name });

    if (hasErrors(validationErrors)) {
      setNameErrors(validationErrors);
      setNameFormError('');
      return;
    }

    if (isNameUnchanged) {
      return;
    }

    setIsSavingName(true);
    setNameErrors({});
    setNameFormError('');

    try {
      const response = await userService.updateProfile({ name: trimmedName });
      const updatedUser = response.data.user;

      setProfile(updatedUser);
      setName(updatedUser.name);
      updateUser(updatedUser);
      hasEditedNameRef.current = false;
      toast.success('Profile updated successfully.');
    } catch (error) {
      setNameErrors(getFieldErrors(error));
      setNameFormError(getApiError(error).message);
    } finally {
      setIsSavingName(false);
    }
  };

  const handlePasswordChange = (event) => {
    const { name: field, value } = event.target;

    setPasswords((current) => ({ ...current, [field]: value }));
    setPasswordErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const next = { ...current };
      delete next[field];
      return next;
    });
    setPasswordFormError('');
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validatePasswordForm(passwords);

    if (hasErrors(validationErrors)) {
      setPasswordErrors(validationErrors);
      setPasswordFormError('');
      return;
    }

    setIsSavingPassword(true);
    setPasswordErrors({});
    setPasswordFormError('');

    try {
      await userService.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
        confirmPassword: passwords.confirmPassword,
      });

      setPasswords(EMPTY_PASSWORDS);
      toast.success('Password changed successfully. You are still signed in.');
    } catch (error) {
      setPasswordErrors(getFieldErrors(error));
      setPasswordFormError(getApiError(error).message);
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <section>
        <p className="eyebrow">Account</p>
        <h2 className="page-title mt-2">Profile</h2>
        <p className="page-subtitle">
          Manage how your name appears across TaskFlow and keep your account
          password up to date.
        </p>
      </section>

      {/* Profile summary ------------------------------------------------- */}
      <section className="relative overflow-hidden rounded-2xl bg-[#35402d] p-6 text-white shadow-float sm:p-8">
        <div
          className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-[#879477]/30 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-[#657153]/50 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-center">
            <span
              className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl bg-white/10 text-2xl font-extrabold tracking-tight text-white ring-1 ring-white/15"
              aria-hidden="true"
            >
              {getInitials(profile?.name || '')}
            </span>

            <div className="min-w-0">
              <p className="text-[11px] font-bold tracking-[0.18em] text-[#c7d3b9] uppercase">
                Your workspace
              </p>
              <h3 className="mt-1.5 text-2xl font-extrabold tracking-tight break-words sm:text-[28px]">
                {profile?.name || 'TaskFlow member'}
              </h3>
              <p className="mt-1.5 flex items-center gap-1.5 text-sm text-white/70">
                <Mail size={15} className="shrink-0" aria-hidden="true" />
                <span className="break-all">{profile?.email || ''}</span>
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-white/55">
                <CalendarDays size={14} aria-hidden="true" />
                {isLoadingProfile
                  ? 'Syncing your latest profile...'
                  : `Member since ${formatDate(profile?.createdAt)}`}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold text-[#dbe4d0] ring-1 ring-white/10">
              <ShieldCheck size={14} aria-hidden="true" />
              Private workspace
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold text-[#dbe4d0] ring-1 ring-white/10">
              <Lock size={13} aria-hidden="true" />
              Secure session
            </span>
          </div>
        </div>
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-2">
        {/* Personal information ----------------------------------------- */}
        <section className="card-surface min-w-0 p-5 sm:p-6">
          <div className="flex items-center gap-3 border-b border-line pb-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary-dark">
              <UserRound size={20} aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-extrabold tracking-tight text-ink">
                Personal information
              </h3>
              <p className="mt-0.5 text-sm text-muted-dark">
                Your name and sign-in email.
              </p>
            </div>
          </div>

          <form onSubmit={handleProfileSubmit} noValidate className="mt-5 space-y-5">
            {nameFormError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm leading-6 font-medium text-danger-dark"
              >
                <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span>{nameFormError}</span>
              </div>
            )}

            <div>
              <label htmlFor="profile-name" className="form-label">
                Full name
              </label>
              <div className="relative">
                <UserRound
                  size={17}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  id="profile-name"
                  name="name"
                  type="text"
                  value={name}
                  onChange={handleNameChange}
                  maxLength={60}
                  autoComplete="name"
                  placeholder="Your full name"
                  aria-invalid={Boolean(nameErrors.name)}
                  aria-describedby={
                    nameErrors.name ? 'profile-name-error' : 'profile-name-hint'
                  }
                  className={`input-field pl-10 ${
                    nameErrors.name ? 'input-error' : ''
                  }`}
                />
              </div>
              {nameErrors.name ? (
                <span id="profile-name-error" className="form-error">
                  {nameErrors.name}
                </span>
              ) : (
                <span id="profile-name-hint" className="form-hint">
                  This name appears in your sidebar and greeting.
                </span>
              )}
            </div>

            <div>
              <label htmlFor="profile-email" className="form-label">
                Email address
              </label>
              <div className="relative">
                <Mail
                  size={17}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  id="profile-email"
                  name="email"
                  type="email"
                  value={profile?.email || ''}
                  readOnly
                  disabled
                  aria-describedby="profile-email-hint"
                  className="input-field cursor-not-allowed pl-10"
                />
              </div>
              <span id="profile-email-hint" className="form-hint">
                Your email is your sign-in ID and cannot be changed here.
              </span>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-muted-dark">
                {isNameUnchanged
                  ? 'No unsaved changes.'
                  : 'Save to update your name everywhere in TaskFlow.'}
              </p>
              <button
                type="submit"
                disabled={isSavingName || isNameUnchanged}
                className="btn btn-primary shrink-0 sm:min-w-40"
              >
                {isSavingName ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Check size={17} strokeWidth={2.6} aria-hidden="true" />
                    Save changes
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Change password ---------------------------------------------- */}
        <section className="card-surface min-w-0 p-5 sm:p-6">
          <div className="flex items-center gap-3 border-b border-line pb-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary-dark">
              <Lock size={19} aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-extrabold tracking-tight text-ink">
                Change password
              </h3>
              <p className="mt-0.5 text-sm text-muted-dark">
                Confirm your current password, then choose a new one.
              </p>
            </div>
          </div>

          <form
            onSubmit={handlePasswordSubmit}
            noValidate
            className="mt-5 space-y-4"
          >
            {passwordFormError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm leading-6 font-medium text-danger-dark"
              >
                <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span>{passwordFormError}</span>
              </div>
            )}

            <div>
              <label htmlFor="current-password" className="form-label">
                Current password
              </label>
              <PasswordInput
                id="current-password"
                name="currentPassword"
                value={passwords.currentPassword}
                onChange={handlePasswordChange}
                placeholder="Enter your current password"
                autoComplete="current-password"
                error={passwordErrors.currentPassword}
                errorId="current-password-error"
              />
              {passwordErrors.currentPassword && (
                <span id="current-password-error" className="form-error">
                  {passwordErrors.currentPassword}
                </span>
              )}
            </div>

            <div>
              <label htmlFor="new-password" className="form-label">
                New password
              </label>
              <PasswordInput
                id="new-password"
                name="newPassword"
                value={passwords.newPassword}
                onChange={handlePasswordChange}
                placeholder="Choose a new password"
                autoComplete="new-password"
                error={passwordErrors.newPassword}
                errorId="new-password-error"
              />
              {passwordErrors.newPassword ? (
                <span id="new-password-error" className="form-error">
                  {passwordErrors.newPassword}
                </span>
              ) : (
                <span className="form-hint">
                  8–72 characters with at least one letter and one number.
                </span>
              )}
            </div>

            <div>
              <label htmlFor="confirm-new-password" className="form-label">
                Confirm new password
              </label>
              <PasswordInput
                id="confirm-new-password"
                name="confirmPassword"
                value={passwords.confirmPassword}
                onChange={handlePasswordChange}
                placeholder="Re-enter your new password"
                autoComplete="new-password"
                error={passwordErrors.confirmPassword}
                errorId="confirm-new-password-error"
              />
              {passwordErrors.confirmPassword && (
                <span id="confirm-new-password-error" className="form-error">
                  {passwordErrors.confirmPassword}
                </span>
              )}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-muted-dark">
                You will stay signed in after changing your password.
              </p>
              <button
                type="submit"
                disabled={isSavingPassword}
                className="btn btn-primary shrink-0 sm:min-w-44"
              >
                {isSavingPassword ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
                    Updating...
                  </>
                ) : (
                  <>
                    <ShieldCheck size={17} aria-hidden="true" />
                    Update password
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
