import { ChevronDown } from 'lucide-react';

/**
 * Reusable labeled select used for task filters and sorting.
 * `onChange` receives the chosen string value (not the DOM event).
 */
export default function FilterDropdown({
  id,
  label,
  value,
  onChange,
  options,
  className = '',
}) {
  return (
    <div className={`min-w-0 ${className}`}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[11px] font-bold tracking-[0.12em] text-muted-dark uppercase"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="input-field cursor-pointer appearance-none py-2.5 pr-9 text-sm font-semibold"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
