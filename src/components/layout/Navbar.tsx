'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  CalendarClock,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sparkles,
  Sun,
  UserCog,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { CareSyncLogo } from '@/components/ui/StatusBadge';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/specialists', label: 'Find Specialists' },
  { href: '/clinics', label: 'Clinics & Departments' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/ai-assistant', label: 'AI Health Assistant', highlight: true },
];

function roleBadgeLabel(role: string) {
  if (role === 'admin') return 'Admin';
  if (role === 'operator') return 'Specialist';
  return 'Patient';
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout, getDashboardPath } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleLogout = async () => {
    setDropdownOpen(false);
    setMenuOpen(false);
    await logout();
    router.push('/');
  };

  const dashboardHref = getDashboardPath(user?.role);
  const scheduleHref =
    user?.role === 'operator'
      ? '/dashboard/operator?tab=queue'
      : user?.role === 'admin'
        ? '/dashboard/admin?tab=doctors'
        : '/dashboard/patient?tab=appointments';

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 ${
        scrolled
          ? 'border-b border-[var(--color-border)] bg-[var(--color-surface)]/92 backdrop-blur-md'
          : 'border-b border-transparent bg-[var(--color-canvas)]/88 backdrop-blur-xs'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0 focus-visible:rounded-xl">
          <CareSyncLogo />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[var(--color-pine-soft)] text-[var(--color-pine)] font-semibold'
                    : 'text-[var(--color-muted)] hover:bg-[var(--color-canvas-deep)] hover:text-[var(--color-ink)]'
                }`}
              >
                {link.highlight && <Sparkles className="h-3.5 w-3.5 text-[var(--color-copper)]" />}
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] transition-colors hover:bg-[var(--color-canvas-deep)]"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to daylight mode' : 'Switch to night mode'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-[var(--color-copper)]" /> : <Moon className="h-4 w-4" />}
          </button>

          {loading ? (
            <div className="h-10 w-28 animate-pulse rounded-xl bg-[var(--color-canvas-deep)]" />
          ) : !user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/login"
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-sm font-semibold text-[var(--color-ink)] transition-colors hover:bg-[var(--color-canvas-deep)]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="cs-btn-primary rounded-xl px-4 py-2 text-sm font-semibold shadow-xs"
              >
                Register
              </Link>
            </div>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex items-center gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-1.5 pl-1.5 pr-3 transition-colors hover:border-[var(--color-border-strong)]"
                aria-expanded={dropdownOpen}
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name}
                    className="h-8 w-8 rounded-lg object-cover"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-pine)] text-xs font-bold text-white dark:bg-[#2dd4bf] dark:text-[#071917]">
                    {user.name?.slice(0, 2).toUpperCase() || 'CS'}
                  </span>
                )}
                <span className="hidden text-left sm:block">
                  <span className="block max-w-[120px] truncate text-xs font-semibold text-[var(--color-ink)]">
                    {user.name}
                  </span>
                  <span className="inline-block rounded bg-[var(--color-pine-soft)] px-1.5 py-0.2 text-[10px] font-semibold text-[var(--color-pine)]">
                    {roleBadgeLabel(user.role)}
                  </span>
                </span>
                <ChevronDown className="h-4 w-4 text-[var(--color-muted)]" />
              </button>

              {dropdownOpen && (
                <div className="cs-surface absolute right-0 mt-2 w-60 rounded-2xl p-2 shadow-xl">
                  <div className="border-b border-[var(--color-border)] px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-[var(--color-ink)]">{user.name}</p>
                    <p className="truncate text-xs text-[var(--color-muted)]">{user.email}</p>
                  </div>
                  <div className="mt-1 space-y-0.5">
                    <Link
                      href={dashboardHref}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)]"
                    >
                      <LayoutDashboard className="h-4 w-4 text-[var(--color-pine)]" />
                      {roleBadgeLabel(user.role)} Dashboard
                    </Link>
                    <Link
                      href={scheduleHref}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)]"
                    >
                      <CalendarClock className="h-4 w-4 text-[var(--color-copper)]" />
                      {user.role === 'operator' ? 'Schedule Queue' : 'My Appointments'}
                    </Link>
                    <Link
                      href="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)]"
                    >
                      <UserCog className="h-4 w-4 text-[var(--color-muted)]" />
                      Profile Settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-[var(--color-danger)] hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] lg:hidden"
            aria-label="Toggle mobile menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 pb-5 pt-3 lg:hidden">
          <nav className="space-y-1">
            {NAV_LINKS.map((link) => {
              const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    active
                      ? 'bg-[var(--color-pine-soft)] text-[var(--color-pine)] font-semibold'
                      : 'text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)]'
                  }`}
                >
                  {link.highlight && <Sparkles className="h-4 w-4 text-[var(--color-copper)]" />}
                  {link.label}
                </Link>
              );
            })}
          </nav>
          {!user && (
            <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[var(--color-border)] pt-4">
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl border border-[var(--color-border)] py-2.5 text-center text-sm font-semibold text-[var(--color-ink)]"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="cs-btn-primary rounded-xl py-2.5 text-center text-sm font-semibold"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
