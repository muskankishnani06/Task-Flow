import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, LoaderCircle, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import PasswordInput from '../components/ui/PasswordInput.jsx';
import { getApiError, getFieldErrors } from '../services/api.js';
import { getRedirectTarget } from '../utils/redirect.js';
import { hasErrors, validateLoginForm } from '../utils/validators.js';

/** Email + password sign-in form. Redirects to the page the user came from. */
export default function Login() {
  useDocumentTitle('Sign in');
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [values, setValues] = useState({ email: '', password: '' });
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

    const validationErrors = validateLoginForm(values);

    if (hasErrors(validationErrors)) {
      setErrors(validationErrors);
      setFormError('');
      return;
    }

    setIsSubmitting(true);
    setErrors({});
    setFormError('');

    try {
      const user = await login({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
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
      <p className="eyebrow">Welcome back</p>
      <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-ink sm:text-[34px]">
        Sign in to TaskFlow
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-dark">
        Pick up right where you left off. Your tasks are waiting.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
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
          <label htmlFor="login-email" className="form-label">
            Email address
          </label>
          <div className="relative">
            <Mail
              size={17}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="login-email"
              name="email"
              type="email"
              value={values.email}
              onChange={handleChange}
              placeholder="you@example.com"
              autoComplete="email"
              autoFocus
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
              className={`input-field pl-10 ${errors.email ? 'input-error' : ''}`}
            />
          </div>
          {errors.email && (
            <span id="login-email-error" className="form-error">
              {errors.email}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="login-password" className="form-label">
            Password
          </label>
          <PasswordInput
            id="login-password"
            name="password"
            value={values.password}
            onChange={handleChange}
            placeholder="Enter your password"
            autoComplete="current-password"
            error={errors.password}
            errorId="login-password-error"
          />
          {errors.password && (
            <span id="login-password-error" className="form-error">
              {errors.password}
            </span>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn btn-primary w-full py-3 text-[15px]"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
              Signing in...
            </>
          ) : (
            <>
              Sign in
              <ArrowRight size={17} aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-dark">
        New to TaskFlow?{' '}
        <Link
          to="/register"
          state={location.state}
          className="font-bold text-primary-dark underline-offset-4 transition hover:text-primary hover:underline"
        >
          Create a free account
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
