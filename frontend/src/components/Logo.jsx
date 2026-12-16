export default function Logo({ compact = false, showTagline = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-md"
        style={{
          background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
          boxShadow: '0 6px 16px color-mix(in srgb, var(--accent-primary) 28%, transparent)',
        }}
      >
        <svg
          className="h-5 w-5 text-white"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 11l3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
      </div>

      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className="font-display text-lg font-extrabold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            TASK<span style={{ color: 'var(--accent-primary)' }}>FLOW</span>
          </span>
          {showTagline && (
            <span
              className="mt-0.5 text-[10px] font-medium tracking-wide"
              style={{ color: 'var(--text-secondary)' }}
            >
              Plan Smarter. Work Better.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
