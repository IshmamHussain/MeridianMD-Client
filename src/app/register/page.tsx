'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, Eye, EyeOff, Image as ImageIcon, Lock, Mail, Stethoscope, User } from 'lucide-react';
import { toast } from 'sonner';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
  const router = useRouter();
  const { registerWithEmail, loginWithGoogle, getDashboardPath } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'user' | 'operator'>('user');
  const [image, setImage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const hasMinLen = password.length >= 6;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const passwordValid = hasMinLen && hasUpper && hasLower;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordValid) {
      toast.error('Password must be at least 6 characters with at least one uppercase and one lowercase letter.');
      return;
    }

    setSubmitting(true);
    try {
      const createdUser = await registerWithEmail({
        name,
        email,
        password,
        role,
        image,
      });
      toast.success(
        role === 'operator'
          ? 'Specialist account created! Complete your clinical profile in the Operator Dashboard.'
          : 'Welcome to MeridianMD! Your patient portal is ready.'
      );
      router.push(getDashboardPath(createdUser.role));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="cs-surface grid overflow-hidden rounded-3xl lg:grid-cols-12">
          <div className="flex flex-col justify-between bg-[#232822] p-8 text-white dark:bg-[#171d18] lg:col-span-5 lg:p-10">
            <div>
              <h1 className="font-display text-3xl font-bold leading-tight">
                Create your MeridianMD account
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#bdd6d1]">
                Register as a Patient to book verified specialists and access AI triage, or join as a Doctor/Clinic Operator to manage your schedule and digital prescriptions.
              </p>
            </div>

            <div className="mt-8 space-y-3 text-xs text-[#c7ddd9]">
              <div className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8ed462]" />
                <span>Atomic slot collision prevention guarantees your consultation time</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8ed462]" />
                <span>Downloadable PDF consultation invoices and signed digital prescriptions</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8ed462]" />
                <span>Private routes persist authentication seamlessly across reloads</span>
              </div>
            </div>
          </div>

          <div className="p-8 sm:p-10 lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-[var(--color-ink)]">Account Registration</h2>
            <p className="mt-1 text-sm text-[var(--color-muted)]">Choose your role and complete your profile details.</p>

            {/* Role Selection */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('user')}
                className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                  role === 'user'
                    ? 'border-[var(--color-pine)] bg-[var(--color-pine-soft)] text-[var(--color-ink)]'
                    : 'border-[var(--color-border)] bg-[var(--color-surface-elevated)] text-[var(--color-muted)]'
                }`}
              >
                <User className="h-5 w-5 shrink-0 text-[var(--color-pine)]" />
                <div>
                  <span className="block text-sm font-bold text-[var(--color-ink)]">Patient</span>
                  <span className="block text-[11px] text-[var(--color-muted)]">Book consultations</span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setRole('operator')}
                className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                  role === 'operator'
                    ? 'border-[var(--color-pine)] bg-[var(--color-pine-soft)] text-[var(--color-ink)]'
                    : 'border-[var(--color-border)] bg-[var(--color-surface-elevated)] text-[var(--color-muted)]'
                }`}
              >
                <Stethoscope className="h-5 w-5 shrink-0 text-[var(--color-copper)]" />
                <div>
                  <span className="block text-sm font-bold text-[var(--color-ink)]">Doctor / Clinic</span>
                  <span className="block text-[11px] text-[var(--color-muted)]">Manage slots &amp; queue</span>
                </div>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="reg-name" className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]">
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={role === 'operator' ? 'Dr. Sadia Rahman' : 'Nadia Islam'}
                  className="cs-input w-full rounded-xl px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="reg-email" className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
                  <input
                    id="reg-email"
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
                <label htmlFor="reg-image" className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]">
                  Profile Image URL <span className="font-normal text-[var(--color-muted)]">(optional)</span>
                </label>
                <div className="relative">
                  <ImageIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
                  <input
                    id="reg-image"
                    type="url"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="https://i.ibb.co/... or photo URL"
                    className="cs-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-password" className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 chars, 1 uppercase, 1 lowercase"
                    className="cs-input w-full rounded-xl py-2.5 pl-10 pr-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap gap-3 text-[11px]">
                  <span className={hasMinLen ? 'font-semibold text-emerald-600 dark:text-emerald-400' : 'text-[var(--color-muted)]'}>
                    • 6+ characters
                  </span>
                  <span className={hasUpper ? 'font-semibold text-emerald-600 dark:text-emerald-400' : 'text-[var(--color-muted)]'}>
                    • 1 uppercase letter
                  </span>
                  <span className={hasLower ? 'font-semibold text-emerald-600 dark:text-emerald-400' : 'text-[var(--color-muted)]'}>
                    • 1 lowercase letter
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="cs-btn-primary w-full rounded-xl py-3 text-sm font-semibold disabled:opacity-50"
              >
                {submitting ? 'Creating account...' : `Create ${role === 'operator' ? 'Specialist' : 'Patient'} Account`}
              </button>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs text-[var(--color-muted)]">
              <span className="h-px flex-1 bg-[var(--color-border)]" />
              or continue with Google
              <span className="h-px flex-1 bg-[var(--color-border)]" />
            </div>

            <button
              type="button"
              onClick={() => loginWithGoogle('/dashboard')}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] py-2.5 text-sm font-semibold text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)]"
            >
              Sign up with Google
            </button>

            <p className="mt-5 text-center text-sm text-[var(--color-muted)]">
              Already have an account?{' '}
              <Link href="/login" className="font-semibold text-[var(--color-pine)] hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
