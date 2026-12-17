import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Ban } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function PaymentCancelPage() {
  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <Navbar />
      <main className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="cs-surface rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
            <Ban className="h-9 w-9" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-[var(--color-ink)]">
            Payment Cancelled
          </h1>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            You cancelled the SSLCommerz checkout session. Your appointment remains Pending until paid or cancelled.
          </p>
          <div className="mt-7 flex justify-center gap-3">
            <Link
              href="/dashboard/patient"
              className="cs-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              View My Appointments
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
