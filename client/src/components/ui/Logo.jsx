import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';

const TEXT_STYLES = {
  dark: { brand: 'text-ink', accent: 'text-primary' },
  light: { brand: 'text-white', accent: 'text-[#c7d3b9]' },
};

/**
 * The TaskFlow wordmark. Pass variant="light" when placing it on a dark
 * olive surface such as the auth panel or footer.
 */
export default function Logo({
  to = '/',
  variant = 'dark',
  className = '',
  onClick,
}) {
  const styles = TEXT_STYLES[variant] || TEXT_STYLES.dark;

  return (
    <Link
      to={to}
      onClick={onClick}
      aria-label="TaskFlow home"
      className={`inline-flex items-center gap-2.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-light ${className}`}
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-primary text-white shadow-[0_10px_20px_-10px_rgba(101,113,83,0.9)]">
        <Check size={21} strokeWidth={3} aria-hidden="true" />
      </span>
      <span
        className={`text-[21px] leading-none font-extrabold tracking-tight ${styles.brand}`}
      >
        Task<span className={styles.accent}>Flow</span>
      </span>
    </Link>
  );
}
