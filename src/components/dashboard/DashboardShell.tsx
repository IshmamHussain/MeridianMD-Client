'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Home, LogOut, Menu, Moon, Sun, UserCog, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { CareSyncLogo } from '@/components/ui/StatusBadge';
import type { UserRole } from '@/lib/types';

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface DashboardShellProps {
  allowedRoles: UserRole[];
  title: string;
  subtitle: string;
  navItems: DashboardNavItem[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  children: React.ReactNode;
}

export function DashboardShell({
  allowedRoles,
  title,
  subtitle,
  navItems,
  activeTab,
  onTabChange,
  children,
}: DashboardShellProps) {
  const router = useRouter();
  const { user, loading, logout, getDashboardPath } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (!allowedRoles.includes(user.role)) {
      router.replace(getDashboardPath(user.role));
    }
  }, [loading, user, allowedRoles, router, getDashboardPath]);

  if (loading || !user || !allowedRoles.includes(user.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-canvas)]">
        <div className="cs-surface rounded-2xl px-6 py-4 text-sm font-medium text-[var(--color-muted)]">
          Verifying CareSync session...
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0e3f3b] text-[#eef5f3] dark:bg-[#081211]">
      <div>
        <div className="flex items-center justify-between border-b border-white/12 px-5 py-5">
          <Link href="/" className="[&_span]:!text-white [&_span+span]:!text-[#a9cbc5]">
            <CareSyncLogo />
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="rounded-lg p-1 text-white/75 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-white/12 px-5 py-4">
          <div className="flex items-center gap-3">
            {user.image ? (
              <img src={user.image} alt={user.name} className="h-10 w-10 rounded-xl border border-white/20 object-cover" />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-sm font-bold text-white">
                {user.name.slice(0, 2).toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{user.name}</p>
              <p className="truncate text-[11px] uppercase tracking-wider text-[#2dd4bf]">
                {user.role === 'operator' ? 'Specialist Portal' : user.role === 'admin' ? 'Admin Control' : 'Patient Portal'}
              </p>
            </div>
          </div>
        </div>

        <nav className="space-y-1 p-3" aria-label="Dashboard sections">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onTabChange(item.id);
                  setDrawerOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                  active
                    ? 'bg-white/15 text-white ring-1 ring-[#eda060]/60'
                    : 'text-[#bdd6d1] hover:bg-white/8 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${active ? 'text-[#2dd4bf]' : 'text-[#9abcb5]'}`} />
                  {item.label}
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="tabular-mono rounded-full bg-[#eda060] px-2 py-0.5 text-[10px] font-bold text-[#0c1d1b]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-1 border-t border-white/12 p-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-[#bdd6d1] hover:bg-white/8 hover:text-white"
        >
          <Home className="h-4 w-4" />
          Return to Site
        </Link>
        <Link
          href="/profile"
          className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-[#bdd6d1] hover:bg-white/8 hover:text-white"
        >
          <UserCog className="h-4 w-4" />
          Profile Settings
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-left text-xs font-medium text-rose-300 hover:bg-rose-950/40"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--color-canvas)]">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-68 shrink-0 border-r border-[var(--color-border)] lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 shrink-0">{sidebarContent}</div>
          <div className="flex-1 bg-black/50 backdrop-blur-xs" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      {/* Main Operate Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[var(--color-border)] bg-[var(--color-surface)]/92 px-4 py-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-border)] text-[var(--color-ink)] lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-xl font-extrabold text-[var(--color-ink)] sm:text-2xl">{title}</h1>
              <p className="text-xs text-[var(--color-muted)]">{subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)]"
              aria-label="Toggle color theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-[var(--color-copper)]" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              href="/specialists"
              className="hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)] sm:inline-block"
            >
              Find Specialists
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
