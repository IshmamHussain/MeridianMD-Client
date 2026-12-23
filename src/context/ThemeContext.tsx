'use client';

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

type Theme = 'light' | 'dark';

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: (e?: React.MouseEvent<HTMLElement>) => void;
  setTheme: (next: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const STORAGE_KEY = 'caresync-theme';

function launchGlassLensRing(x: number, y: number, endRadius: number, toDark: boolean) {
  const ring = document.createElement('div');
  ring.className = 'theme-glass-lens';
  const size = Math.ceil(endRadius * 2);
  ring.style.width = `${size}px`;
  ring.style.height = `${size}px`;
  ring.style.left = `${x - endRadius}px`;
  ring.style.top = `${y - endRadius}px`;
  ring.style.setProperty(
    '--lens-edge',
    toDark ? 'rgba(142, 212, 98, 0.42)' : 'rgba(245, 226, 17, 0.52)'
  );
  ring.style.setProperty(
    '--lens-glow',
    toDark ? 'rgba(104, 185, 106, 0.14)' : 'rgba(255, 253, 247, 0.28)'
  );
  document.body.appendChild(ring);

  const anim = ring.animate(
    [
      { transform: 'scale(0.01)', opacity: 0.9 },
      { transform: 'scale(0.55)', opacity: 0.65, offset: 0.45 },
      { transform: 'scale(1.04)', opacity: 0 },
    ],
    {
      duration: 500,
      easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
      fill: 'forwards',
    }
  );
  anim.onfinish = () => ring.remove();
  anim.oncancel = () => ring.remove();
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('light');
  const transitionActiveRef = useRef(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY) as Theme | null;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initial: Theme = stored === 'dark' || stored === 'light' ? stored : prefersDark ? 'dark' : 'light';
    setThemeState(initial);
    document.documentElement.classList.toggle('dark', initial === 'dark');
  }, []);

  const applyTheme = (next: Theme) => {
    window.localStorage.setItem(STORAGE_KEY, next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    setThemeState(next);
  };

  const setTheme = (next: Theme) => {
    applyTheme(next);
  };

  const toggleTheme = (e?: React.MouseEvent<HTMLElement>) => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion || transitionActiveRef.current) {
      applyTheme(next);
      return;
    }

    const rect = e?.currentTarget?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 48;
    const y = rect ? rect.top + rect.height / 2 : 36;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => {
        ready: Promise<void>;
        finished: Promise<void>;
      };
    };

    if (typeof doc.startViewTransition === 'function') {
      transitionActiveRef.current = true;
      const transition = doc.startViewTransition(() => {
        flushSync(() => {
          applyTheme(next);
        });
      });

      transition.ready
        .then(() => {
          launchGlassLensRing(x, y, endRadius, next === 'dark');
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 480,
              easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        })
        .catch(() => {});

      transition.finished.finally(() => {
        transitionActiveRef.current = false;
      });
    } else {
      document.documentElement.classList.add('theme-smooth-fallback');
      applyTheme(next);
      window.setTimeout(() => {
        document.documentElement.classList.remove('theme-smooth-fallback');
      }, 280);
    }
  };

  return <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
