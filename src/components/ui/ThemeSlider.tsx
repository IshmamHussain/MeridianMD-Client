'use client';

import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

export function ThemeSlider({ compact = false }: { compact?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  const slotSize = compact ? 'h-7 w-7' : 'h-8 w-8';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      onClick={(e) => toggleTheme(e)}
      className={`relative inline-grid shrink-0 cursor-pointer grid-cols-2 items-center rounded-full border p-[3px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ink)] ${
        isDark
          ? 'border-[#3e4e41] bg-[#1e2720]'
          : 'border-[#2c2e2a]/20 bg-[#ebe5d5]/95'
      }`}
    >
      {/* Inner wrapper guarantees thumb and both icon slots share exact pixel coordinates */}
      <span className="relative col-span-2 grid grid-cols-2">
        {/* Sliding Thumb: Left = Dark (Black circle), Right = Light (Yellow circle) */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-0 top-0 rounded-full shadow-xs transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${slotSize} ${
            isDark
              ? 'translate-x-0 bg-[#0d110e] ring-1 ring-white/15'
              : 'translate-x-full bg-[#f5e211]'
          }`}
        />

        {/* Left slot: White Moon */}
        <span className={`relative z-10 flex items-center justify-center ${slotSize}`}>
          <Moon
            className={`h-3.5 w-3.5 transition-colors duration-200 ${
              isDark ? 'fill-white text-white' : 'text-[#5a5f56]'
            }`}
          />
        </span>

        {/* Right slot: Light Sun */}
        <span className={`relative z-10 flex items-center justify-center ${slotSize}`}>
          <Sun
            className={`h-3.5 w-3.5 transition-colors duration-200 ${
              isDark ? 'text-[#a6afa3]' : 'text-[#2c2e2a]'
            }`}
          />
        </span>
      </span>
    </button>
  );
}
