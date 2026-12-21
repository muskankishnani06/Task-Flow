import { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

/**
 * Password field with a leading lock icon and an accessible show/hide toggle.
 * Used on login, registration, and both profile password forms.
 */
export default function PasswordInput({
  id,
  name,
  value,
  onChange,
  placeholder = 'Enter your password',
  autoComplete = 'current-password',
  error = '',
  errorId = `${id}-error`,
  ...inputProps
}) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <Lock
        size={17}
        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
      <input
        {...inputProps}
        id={id}
        name={name}
        type={isVisible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`input-field pr-11 pl-10 ${error ? 'input-error' : ''}`}
      />
      <button
        type="button"
        onClick={() => setIsVisible((current) => !current)}
        aria-label={isVisible ? 'Hide password' : 'Show password'}
        aria-pressed={isVisible}
        className="absolute top-1/2 right-1.5 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-muted transition hover:bg-surface hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        {isVisible ? (
          <EyeOff size={17} aria-hidden="true" />
        ) : (
          <Eye size={17} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
