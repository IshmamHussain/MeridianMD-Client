'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, Stethoscope, User } from 'lucide-react';
import { toast } from 'sonner';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { loginWithEmail, loginWithGoogle, getDashboardPath } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const signedInUser = await loginWithEmail(email, password);
      toast.success(`Welcome back, ${signedInUser.name}!`);
      router.push(getDashboardPath(signedInUser.role));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPass: string, label: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    toast.info(`Loaded ${label} demo credentials.`);
  };

  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="cs-surface grid overflow-hidden rounded-3xl lg:grid-cols-12">
          <div className="flex flex-col justify-between bg-[#232822] p-8 text-white dark:bg-[#171d18] lg:col-span-5 lg:p-10">
            <div>
              <h1 className="font-display text-3xl font-bold leading-tight">
                Sign in to MeridianMD
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#bdd6d1]">
                Access your appointments, SSLCommerz receipts, digital prescriptions, specialist schedule slots, or platform analytics.
              </p>
            </div>

            <div className="mt-8 space-y-3 rounded-2xl border border-white/15 bg-white/6 p-4">
              <p className="text-xs font-semibold text-[#f5e211]">Quick Demo Accounts</p>
              <div className="grid gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo('patient@caresync.com', 'Patient@1234', 'Patient')}
                  className="flex items-center justify-between rounded-xl border border-white/12 bg-white/6 px-3 py-2 text-left text-xs hover:bg-white/12"
                >
                  <span className="inline-flex items-center gap-2 font-semibold">
                    <User className="h-3.5 w-3.5 text-[#8ed462]" /> Patient Demo
                  </span>
                  <span className="tabular-mono text-[#bdd6d1]">patient@caresync.com</span>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('doctor@caresync.com', 'Doctor@1234', 'Specialist / Operator')}
                  className="flex items-center justify-between rounded-xl border border-white/12 bg-white/6 px-3 py-2 text-left text-xs hover:bg-white/12"
                >
                  <span className="inline-flex items-center gap-2 font-semibold">
                    <Stethoscope className="h-3.5 w-3.5 text-[#f5e211]" /> Doctor Demo
                  </span>
                  <span className="tabular-mono text-[#bdd6d1]">doctor@caresync.com</span>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('admin@caresync.com', 'Admin@1234', 'Admin')}
                  className="flex items-center justify-between rounded-xl border border-white/12 bg-white/6 px-3 py-2 text-left text-xs hover:bg-white/12"
                >
                  <span className="inline-flex items-center gap-2 font-semibold">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" /> Admin Demo
                  </span>
                  <span className="tabular-mono text-[#bdd6d1]">admin@caresync.com</span>
                </button>
              </div>
            </div>
          </div>

          <div className="p-8 sm:p-10 lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-[var(--color-ink)]">Welcome back</h2>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Enter your credentials or continue with Google OAuth.
            </p>

            <button
              type="button"
              onClick={() => loginWithGoogle('/dashboard')}
              className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-4 py-2.5 text-sm font-semibold text-[var(--color-ink)] transition-colors hover:bg-[var(--color-canvas-deep)]"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
            </button>

            <div className="my-6 flex items-center gap-3 text-xs text-[var(--color-muted)]">
              <span className="h-px flex-1 bg-[var(--color-border)]" />
              or sign in with email
              <span className="h-px flex-1 bg-[var(--color-border)]" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="cs-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="cs-input w-full rounded-xl py-2.5 pl-10 pr-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="cs-btn-primary w-full rounded-xl py-3 text-sm font-semibold disabled:opacity-50"
              >
                {submitting ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[var(--color-muted)]">
              New to MeridianMD?{' '}
              <Link href="/register" className="font-semibold text-[var(--color-pine)] hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
