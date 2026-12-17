import React from 'react';
import Link from 'next/link';
import { ArrowLeft, XCircle } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function PaymentFailPage() {
  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <Navbar />
      <main className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="cs-surface rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
            <XCircle className="h-9 w-9" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-[var(--color-ink)]">
            Payment Verification Failed
          </h1>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            Your payment could not be completed. No charge was finalized, and you can retry checkout anytime from your Patient Dashboard.
          </p>
          <div className="mt-7 flex justify-center gap-3">
            <Link
              href="/dashboard/patient"
              className="cs-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              Retry from Dashboard
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
