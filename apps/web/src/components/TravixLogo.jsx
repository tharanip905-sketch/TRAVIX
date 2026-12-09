import React from 'react';

export function TravixLogo({ compact = false, showTagline = true }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl travix-icon-3d">
        <svg
          viewBox="0 0 48 48"
          className="h-7 w-7"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="travixGrad" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00D4FF" />
              <stop offset="100%" stopColor="#006B91" />
            </linearGradient>
          </defs>
          <path
            d="M24 4L41 13.5V34.5L24 44L7 34.5V13.5L24 4Z"
            stroke="url(#travixGrad)"
            strokeWidth="2.5"
            fill="rgba(0, 212, 255, 0.09)"
          />
          <path
            d="M15 17H33M24 17V34M24 11L28 15H20L24 11Z"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="34" r="2.2" fill="#00D4FF" />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-display text-xl font-bold tracking-[0.14em] text-white dark:text-white light-mode-text">
              TRAVIX
            </span>
            <span className="rounded-full border border-[#00D4FF]/40 bg-[#00D4FF]/15 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#00D4FF]">
              PRO
            </span>
          </div>
          {showTagline && (
            <p className="truncate text-[10px] font-medium tracking-[0.18em] text-[var(--travix-muted)]">
              CONVERT • CALCULATE • NAVIGATE
            </p>
          )}
        </div>
      )}
    </div>
  );
}
