export function Ring({ percent, label, size = 140 }: { percent: number; label?: string; size?: number }) {
  const r = 52, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={`${label ?? "progress"} ${percent}%`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--ring-track)" strokeWidth="12" />
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--brand)" strokeWidth="12" strokeLinecap="round"
        strokeDasharray={`${(c * percent) / 100} ${c}`} transform="rotate(-90 60 60)" />
      <text x="60" y="62" textAnchor="middle" fontSize="22" fontWeight="700" fill="currentColor">{percent}%</text>
      {label && <text x="60" y="80" textAnchor="middle" fontSize="9" fill="var(--muted)">{label}</text>}
    </svg>
  );
}
export function Bar({ percent, label }: { percent: number; label?: string }) {
  return (
    <div className="bar" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className="fill" style={{ width: `${percent}%` }} />
    </div>
  );
}
export function Stat({ value, label, tone = "blue" }: { value: string | number; label: string; tone?: string }) {
  return <div className={`stat ${tone}`}><div className="stat-v">{value}</div><div className="stat-l">{label}</div></div>;
}
export function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>{children}
      </div>
    </div>
  );
}
