const TONES = {
  primary: 'bg-primary-soft text-primary-dark',
  success: 'bg-[#eaf0e3] text-[#4c6039]',
  neutral: 'bg-[#eef0ea] text-[#5d6459]',
  info: 'bg-[#edf2f5] text-[#48677b]',
  danger: 'bg-danger-soft text-danger-dark',
  warm: 'bg-[#fbf1e2] text-[#8a5d23]',
};

/**
 * One statistic on the dashboard: label, large value, helper line, and an
 * icon in a softly tinted square. All numbers come from the API.
 */
export default function DashboardCard({
  label,
  value,
  helper,
  icon: Icon,
  tone = 'primary',
}) {
  return (
    <article className="card-surface group relative overflow-hidden p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-float">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] leading-5 font-semibold text-muted-dark">
          {label}
        </p>
        {Icon && (
          <span
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl transition duration-200 group-hover:scale-105 ${TONES[tone] || TONES.primary}`}
          >
            <Icon size={20} strokeWidth={2.2} aria-hidden="true" />
          </span>
        )}
      </div>

      <p className="mt-3 text-[30px] leading-none font-extrabold tracking-tight text-ink">
        {value}
      </p>
      <p className="mt-2.5 text-xs leading-5 text-muted-dark">{helper}</p>
    </article>
  );
}
