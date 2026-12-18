import { Link } from 'react-router-dom';

/** CLAWD BOXING wordmark: a mascot head in a red glove-shaped badge + stacked type. */
export function Logo({ size = 40 }: { size?: number }) {
  return (
    <Link to="/" aria-label="CLAWD BOXING home" style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
        <rect x="2" y="2" width="60" height="60" rx="14" fill="#0b0b0b" stroke="#e3251f" strokeWidth="3" />
        <path d="M23 21c-2-6-6-9-11-9M41 21c2-6 6-9 11-9" stroke="#e3251f" strokeWidth="4" strokeLinecap="round" fill="none" />
        <circle cx="32" cy="37" r="16" fill="#e3251f" />
        <circle cx="26" cy="36" r="3.8" fill="#050505" />
        <circle cx="38.5" cy="34" r="3.8" fill="#050505" />
      </svg>
      <span style={{ fontFamily: 'var(--display)', lineHeight: 0.85, fontSize: size * 0.42, textTransform: 'uppercase' }}>
        Clawd<br />
        <span style={{ color: 'var(--red)' }}>Boxing</span>
      </span>
    </Link>
  );
}
