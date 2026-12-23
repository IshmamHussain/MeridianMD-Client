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
  { href: '/#how-it-works', label: 'How It Works' },
  { href: '/ai-assistant', label: 'AI Health Assistant' },
];

function roleBadgeLabel(role: string) {
  if (role === 'admin') return 'Admin';
  if (role === 'operator') return 'Specialist';
  return 'Patient';
}

export function Navbar({ overlay = false }: { overlay?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout, getDashboardPath } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (overlay) return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [overlay]);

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
        ? '/dashboard/admin?tab=bookings'
        : '/dashboard/patient?tab=appointments';

  return (
    <header
      className={
        overlay
          ? `relative z-40 border-b transition-colors duration-200 ${
              menuOpen
                ? 'border-[var(--color-border)] bg-[var(--color-canvas)]'
                : 'border-transparent bg-transparent'
            }`
          : `sticky top-0 z-40 border-b transition-all duration-200 ${
              scrolled
                ? 'border-[var(--color-border)] bg-[var(--color-canvas)]/94 backdrop-blur-md'
                : 'border-[var(--color-border)]/70 bg-[var(--color-canvas)]/90 backdrop-blur-xs'
            }`
      }
    >
      <div className="mx-auto flex h-[78px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0 focus-visible:rounded-full">
          <CareSyncLogo />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[var(--color-surface-elevated)] font-semibold text-[var(--color-ink)] ring-1 ring-[var(--color-border)]'
                    : 'text-[var(--color-ink)]/80 hover:bg-[var(--color-surface)]/70 hover:text-[var(--color-ink)]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={(e) => toggleTheme(e)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#2c2e2a]/25 bg-[var(--color-surface)]/85 text-[var(--color-ink)] backdrop-blur-xs transition-transform duration-150 hover:bg-[var(--color-surface-elevated)] active:scale-92 dark:border-[var(--color-border)]"
            aria-label={theme === 'dark' ? 'Switch to daylight mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Daylight mode' : 'Dark mode'}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-[#f5e211] transition-transform duration-300" />
            ) : (
              <Moon className="h-4 w-4 transition-transform duration-300" />
            )}
          </button>

          {loading ? (
            <div className="h-10 w-28 animate-pulse rounded-full bg-[var(--color-canvas-deep)]" />
          ) : !user ? (
            <div className="hidden items-center gap-2.5 sm:flex">
              <Link
                href="/login"
                className="rounded-full border border-[#2c2e2a] bg-transparent px-5 py-2 text-sm font-semibold text-[#2c2e2a] transition-colors hover:bg-[#2c2e2a]/10 dark:border-[var(--color-ink)] dark:text-[var(--color-ink)] dark:hover:bg-white/10"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-[#2c2e2a] px-5 py-2 text-sm font-semibold text-[#faf7ee] transition-transform hover:-translate-y-0.5 dark:bg-[#f5e211] dark:text-[#2c2e2a]"
              >
                Register
              </Link>
            </div>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex items-center gap-2.5 rounded-full border border-[#2c2e2a]/25 bg-[var(--color-surface)] py-1 pl-1.5 pr-3.5 transition-colors hover:border-[#2c2e2a]/50 dark:border-[var(--color-border)]"
                aria-expanded={dropdownOpen}
              >
                {user.image ? (
                  <img src={user.image} alt={user.name} className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2c2e2a] text-xs font-bold text-[#faf7ee] dark:bg-[#8ed462] dark:text-[#141a15]">
                    {user.name?.slice(0, 2).toUpperCase() || 'MD'}
                  </span>
                )}
                <span className="hidden text-left sm:block">
                  <span className="block max-w-[120px] truncate text-xs font-bold text-[var(--color-ink)]">
                    {user.name}
                  </span>
                  <span className="inline-block rounded-full bg-[#e3f2df] px-1.5 text-[10px] font-bold text-[#226036] dark:bg-[#1f3322] dark:text-[#8ed462]">
                    {roleBadgeLabel(user.role)}
                  </span>
                </span>
                <ChevronDown className="h-4 w-4 text-[var(--color-muted)]" />
              </button>

              {dropdownOpen && (
                <div className="cs-surface absolute right-0 mt-2 w-60 rounded-3xl p-2 shadow-xl">
                  <div className="border-b border-[var(--color-border)] px-3.5 py-2.5">
                    <p className="truncate text-sm font-bold text-[var(--color-ink)]">{user.name}</p>
                    <p className="truncate text-xs text-[var(--color-muted)]">{user.email}</p>
                  </div>
                  <div className="mt-1 space-y-0.5">
                    <Link
                      href={dashboardHref}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-2xl px-3.5 py-2 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)]"
                    >
                      <LayoutDashboard className="h-4 w-4 text-[var(--color-pine)]" />
                      {roleBadgeLabel(user.role)} Dashboard
                    </Link>
                    <Link
                      href={scheduleHref}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-2xl px-3.5 py-2 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)]"
                    >
                      <CalendarClock className="h-4 w-4 text-[#ff705d]" />
                      {user.role === 'operator'
                        ? 'Schedule Queue'
                        : user.role === 'admin'
                          ? 'All Bookings'
                          : 'My Appointments'}
                    </Link>
                    <Link
                      href="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-2xl px-3.5 py-2 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)]"
                    >
                      <UserCog className="h-4 w-4 text-[var(--color-muted)]" />
                      Profile Settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-2xl px-3.5 py-2 text-left text-sm font-medium text-[var(--color-danger)] hover:bg-rose-50 dark:hover:bg-rose-950/30"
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
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#2c2e2a]/25 bg-[var(--color-surface)] text-[var(--color-ink)] dark:border-[var(--color-border)] lg:hidden"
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
                  className={`block rounded-2xl px-4 py-2.5 text-sm font-medium ${
                    active
                      ? 'bg-[var(--color-pine-soft)] font-semibold text-[var(--color-pine)]'
                      : 'text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)]'
                  }`}
                >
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
                className="rounded-full border border-[var(--color-ink)] py-2.5 text-center text-sm font-semibold text-[var(--color-ink)]"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="cs-btn-primary py-2.5 text-center text-sm font-semibold"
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
