'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';

const TRUST_HIGHLIGHTS = [
  'Instant access to upcoming Video & In-Clinic appointments',
  'Download verified Stripe PDF invoices & signed digital prescriptions',
  'Role-specific workspaces for Patients, Specialists, and Admins',
];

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

  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="cs-surface grid overflow-hidden rounded-[32px] lg:grid-cols-12">
          {/* Left Botanical Sanctuary Visual Column */}
          <div className="relative flex flex-col justify-between overflow-hidden bg-[#68b96a] p-8 text-[#1a261b] dark:bg-[#1c3320] dark:text-[#f3efe4] lg:col-span-5 lg:p-10">
            <svg
              viewBox="0 0 260 220"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 -right-10 h-44 w-44 text-[#f5e211]/35 dark:text-[#8ed462]/15"
            >
              <path
                d="M260 36C205 22 152 60 112 108C74 152 38 184 0 220H260V36Z"
                fill="currentColor"
              />
            </svg>

            <div className="relative z-10">
              <h1 className="font-display text-3xl font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-4xl">
                Care that picks up where you left off.
              </h1>
              <p className="mt-3.5 text-sm font-medium leading-relaxed text-[#1a261b]/85 dark:text-[#d2ddd0]">
                Sign in to manage consultations, download prescriptions, or coordinate your clinical schedule.
              </p>
            </div>

            <div className="relative z-10 mt-7 overflow-hidden rounded-[26px] border border-[#1a261b]/15 bg-[#f5f1e4] shadow-sm dark:border-white/15">
              <div className="relative aspect-[16/10] w-full">
                <Image
                  src="/images/hero-consultation.png"
                  alt="MeridianMD specialist consultation"
                  fill
                  sizes="(max-width: 1024px) 100vw, 380px"
                  className="object-cover object-center"
                />
              </div>
            </div>

            <ul className="relative z-10 mt-6 space-y-2.5 text-xs font-semibold text-[#1a261b] dark:text-[#e6ede4]">
              {TRUST_HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1a261b] dark:text-[#8ed462]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Form Column */}
          <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-7 lg:p-12">
            <h2 className="font-display text-2xl font-extrabold text-[var(--color-ink)] sm:text-3xl">
              Sign in to MeridianMD
            </h2>
            <p className="mt-1.5 text-sm text-[var(--color-muted)]">
              Enter your account credentials or continue with Google.
            </p>

            <button
              type="button"
              onClick={() => loginWithGoogle('/dashboard')}
              className="mt-6 flex w-full items-center justify-center gap-3 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface-elevated)] px-5 py-3 text-sm font-semibold text-[var(--color-ink)] transition-colors hover:bg-[var(--color-canvas-deep)]"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
            </button>

            <div className="my-6 flex items-center gap-3 text-xs font-medium text-[var(--color-muted)]">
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
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="cs-input w-full rounded-full py-3 pl-11 pr-4 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="cs-input w-full rounded-full py-3 pl-11 pr-11 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="cs-pill-sun group mt-2 flex w-full items-center justify-between py-2 pl-6 pr-2 text-sm font-bold shadow-xs disabled:opacity-50"
              >
                <span>{submitting ? 'Signing in...' : 'Sign In to Portal'}</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2c2e2a] text-[#faf7ee] transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-[var(--color-muted)]">
              New to MeridianMD?{' '}
              <Link href="/register" className="font-bold text-[var(--color-pine)] hover:underline">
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
