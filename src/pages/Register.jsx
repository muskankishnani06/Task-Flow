import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  LoaderCircle,
  Mail,
  UserRound,
} from 'lucide-react';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import PasswordInput from '../components/ui/PasswordInput.jsx';
import { getApiError, getFieldErrors } from '../services/api.js';
import { getRedirectTarget } from '../utils/redirect.js';
import { hasErrors, validateRegisterForm } from '../utils/validators.js';

const INITIAL_VALUES = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
};

/** Account creation form. A successful registration signs the user in. */
export default function Register() {
  useDocumentTitle('Create account');
  const navigate = useNavigate();
  const location = useLocation();
  const { register } = useAuth();
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectTarget = getRedirectTarget(location.state?.from);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) {
        return current;
      }

      const next = { ...current };
      delete next[name];
      return next;
    });
    setFormError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validateRegisterForm(values);

    if (hasErrors(validationErrors)) {
      setErrors(validationErrors);
      setFormError('');
      return;
    }

    setIsSubmitting(true);
    setErrors({});
    setFormError('');

    try {
      const user = await register({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        confirmPassword: values.confirmPassword,
      });

      toast.success(`Welcome to TaskFlow, ${user.name.split(' ')[0]}!`);
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      setErrors(getFieldErrors(error));
      setFormError(getApiError(error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <p className="eyebrow">Get started free</p>
      <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-ink sm:text-[34px]">
        Create your account
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-dark">
        Set up your private workspace in under a minute.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm leading-6 font-medium text-danger-dark"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <div>
          <label htmlFor="register-name" className="form-label">
            Full name
          </label>
          <div className="relative">
            <UserRound
              size={17}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="register-name"
              name="name"
              type="text"
              value={values.name}
              onChange={handleChange}
              placeholder="e.g. Alex Morgan"
              autoComplete="name"
              maxLength={60}
              autoFocus
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'register-name-error' : undefined}
              className={`input-field pl-10 ${errors.name ? 'input-error' : ''}`}
            />
          </div>
          {errors.name && (
            <span id="register-name-error" className="form-error">
              {errors.name}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="register-email" className="form-label">
            Email address
          </label>
          <div className="relative">
            <Mail
              size={17}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="register-email"
              name="email"
              type="email"
              value={values.email}
              onChange={handleChange}
              placeholder="you@example.com"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'register-email-error' : undefined}
              className={`input-field pl-10 ${errors.email ? 'input-error' : ''}`}
            />
          </div>
          {errors.email && (
            <span id="register-email-error" className="form-error">
              {errors.email}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="register-password" className="form-label">
            Password
          </label>
          <PasswordInput
            id="register-password"
            name="password"
            value={values.password}
            onChange={handleChange}
            placeholder="Create a strong password"
            autoComplete="new-password"
            error={errors.password}
            errorId="register-password-error"
          />
          {errors.password ? (
            <span id="register-password-error" className="form-error">
              {errors.password}
            </span>
          ) : (
            <span className="form-hint">
              8–72 characters with at least one letter and one number.
            </span>
          )}
        </div>

        <div>
          <label htmlFor="register-confirm-password" className="form-label">
            Confirm password
          </label>
          <PasswordInput
            id="register-confirm-password"
            name="confirmPassword"
            value={values.confirmPassword}
            onChange={handleChange}
            placeholder="Re-enter your password"
            autoComplete="new-password"
            error={errors.confirmPassword}
            errorId="register-confirm-password-error"
          />
          {errors.confirmPassword && (
            <span id="register-confirm-password-error" className="form-error">
              {errors.confirmPassword}
            </span>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn btn-primary mt-2 w-full py-3 text-[15px]"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
              Creating your account...
            </>
          ) : (
            <>
              Create free account
              <ArrowRight size={17} aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-dark">
        Already have an account?{' '}
        <Link
          to="/login"
          state={location.state}
          className="font-bold text-primary-dark underline-offset-4 transition hover:text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>

      <p className="mt-4 text-center text-xs text-muted">
        <Link to="/" className="transition hover:text-ink">
          ← Back to home
        </Link>
      </p>
    </div>
  );
}
