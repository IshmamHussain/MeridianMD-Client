import React from 'react';

const STATUS_STYLES: Record<string, string> = {
  Pending: 'bg-[#fdf7d2] text-[#5e4d04] border-[#ebd968] dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60',
  Confirmed: 'bg-[#e3f2df] text-[#1d542f] border-[#a8d8a8] dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60',
  'In-Progress': 'bg-[#dff0fb] text-[#174e78] border-[#99cef0] dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/60',
  Completed: 'bg-[#e3f2df] text-[#1d542f] border-[#68b96a] dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60',
  Cancelled: 'bg-[#fde5df] text-[#9b2c22] border-[#f6b1a5] dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60',
  Paid: 'bg-[#e3f2df] text-[#1d542f] border-[#68b96a] dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60',
  Unpaid: 'bg-[#ece6d5] text-[#4d4a40] border-[#d3cbb6] dark:bg-stone-800/70 dark:text-stone-300 dark:border-stone-700',
  Failed: 'bg-[#fde5df] text-[#9b2c22] border-[#f6b1a5] dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60',
  Approved: 'bg-[#e3f2df] text-[#1d542f] border-[#68b96a] dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60',
  Rejected: 'bg-[#fde5df] text-[#9b2c22] border-[#f6b1a5] dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60',
  Online: 'bg-[#dff0fb] text-[#174e78] border-[#99cef0] dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/60',
  'In-Person': 'bg-[#fde8e3] text-[#8d3326] border-[#f4b3a6] dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800/60',
};

export function StatusBadge({ status, className = '' }: { status: string; className?: string }) {
  const tone =
    STATUS_STYLES[status] ||
    'bg-[#ece6d5] text-[#2c2e2a] border-[#d3cbb6] dark:bg-stone-800 dark:text-stone-200 dark:border-stone-700';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight ${tone} ${className}`}
    >
      {status}
    </span>
  );
}

export function CareSyncLogo({ compact = false, inverted = false }: { compact?: boolean; inverted?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      {/* Botanical cross-leaf emblem matching the approved MeridianMD comp */}
      <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" fill="none" aria-hidden="true">
        <path
          d="M14 4.5C14 3.4 14.9 2.5 16 2.5H20C21.1 2.5 22 3.4 22 4.5V14H31.5C32.6 14 33.5 14.9 33.5 16V20C33.5 21.1 32.6 22 31.5 22H22V31.5C22 32.6 21.1 33.5 20 33.5H16C14.9 33.5 14 32.6 14 31.5V22H4.5C3.4 22 2.5 21.1 2.5 20V16C2.5 14.9 3.4 14 4.5 14H14V4.5Z"
          fill="#68B96A"
        />
        <path
          d="M22.5 13.5C17.2 13.5 13.8 17.1 13.5 22.5C18.9 22.2 22.5 18.8 22.5 13.5Z"
          fill={inverted ? '#1E2620' : '#F5F1E4'}
        />
        <path
          d="M14.5 21.5L21 15"
          stroke="#68B96A"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
      {!compact && (
        <span
          className={`font-display text-xl font-extrabold tracking-tight ${
            inverted ? 'text-[#f5f1e4]' : 'text-[var(--color-ink)]'
          }`}
        >
          MeridianMD
        </span>
      )}
    </span>
  );
}

export function WavyCoastDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center gap-5">
      <svg viewBox="0 0 260 12" className="hidden h-3 w-48 shrink-0 text-[#68b96a] sm:block md:w-64" fill="none" aria-hidden="true">
        <path
          d="M2 6C16 1 28 11 44 6C60 1 72 11 88 6C104 1 116 11 132 6C148 1 160 11 176 6C192 1 204 11 220 6C236 1 246 11 258 6"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
      <h2 className="shrink-0 font-display text-xl font-bold text-[var(--color-ink)] sm:text-2xl">
        {label}
      </h2>
      <svg viewBox="0 0 260 12" className="hidden h-3 w-48 shrink-0 text-[#68b96a] sm:block md:w-64" fill="none" aria-hidden="true">
        <path
          d="M2 6C16 1 28 11 44 6C60 1 72 11 88 6C104 1 116 11 132 6C148 1 160 11 176 6C192 1 204 11 220 6C236 1 246 11 258 6"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
