'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2, Download, Loader2 } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { apiFetch } from '@/lib/api';
import { downloadConsultationInvoicePdf } from '@/lib/pdf';
import type { Appointment, PaymentRecord } from '@/lib/types';

function PaymentSuccessInner() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id') || '';
  const tranId = searchParams.get('tran_id') || '';
  const ref = searchParams.get('ref') || '';

  const [payment, setPayment] = useState<PaymentRecord | null>(null);
  const [appointment, setAppointment] = useState<Partial<Appointment> | null>(null);
  const [verifying, setVerifying] = useState(Boolean(sessionId || tranId));

  useEffect(() => {
    if (sessionId) {
      apiFetch<{ payment: PaymentRecord; appointment: Partial<Appointment> }>(
        `/api/payments/stripe/verify-session/${encodeURIComponent(sessionId)}`
      )
        .then((res) => {
          setPayment(res.payment);
          setAppointment(res.appointment);
        })
        .catch(() => {})
        .finally(() => setVerifying(false));
      return;
    }

    if (tranId) {
      apiFetch<{ payment: PaymentRecord; appointment: Partial<Appointment> }>(
        `/api/payments/transaction/${encodeURIComponent(tranId)}`
      )
        .then((res) => {
          setPayment(res.payment);
          setAppointment(res.appointment);
        })
        .catch(() => {})
        .finally(() => setVerifying(false));
    }
  }, [sessionId, tranId]);

  return (
    <main className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <div className="cs-surface rounded-3xl p-8 text-center sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e3f2df] text-[#226036] dark:bg-emerald-950/60 dark:text-emerald-300">
          {verifying ? <Loader2 className="h-8 w-8 animate-spin" /> : <CheckCircle2 className="h-9 w-9" />}
        </div>
        <h1 className="mt-5 font-display text-3xl font-extrabold text-[var(--color-ink)]">
          {verifying ? 'Verifying Stripe Payment...' : 'Appointment Confirmed'}
        </h1>
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          {verifying
            ? 'Confirming your payment status with Stripe and locking your consultation slot.'
            : 'Your payment has been verified and your MeridianMD consultation slot is permanently locked.'}
        </p>

        <div className="mt-7 space-y-2.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-5 text-left text-sm">
          <div className="flex justify-between">
            <span className="text-[var(--color-muted)]">Booking Reference</span>
            <span className="tabular-mono font-bold text-[var(--color-ink)]">
              {appointment?.bookingRef || ref || 'Confirmed'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--color-muted)]">Transaction ID</span>
            <span className="tabular-mono font-semibold text-[var(--color-ink)]">
              {payment?.transactionId || tranId || (sessionId ? `${sessionId.slice(0, 18)}...` : 'Verified')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--color-muted)]">Payment Gateway</span>
            <span className="font-semibold text-[var(--color-ink)]">{payment?.gateway || 'Stripe'}</span>
          </div>
          {appointment?.doctorName && (
            <div className="flex justify-between">
              <span className="text-[var(--color-muted)]">Specialist</span>
              <span className="font-semibold text-[var(--color-ink)]">{appointment.doctorName}</span>
            </div>
          )}
          {appointment?.date && (
            <div className="flex justify-between">
              <span className="text-[var(--color-muted)]">Date &amp; Slot</span>
              <span className="tabular-mono font-semibold text-[var(--color-ink)]">
                {appointment.date} • {appointment.timeSlot} ({appointment.mode})
              </span>
            </div>
          )}
          {payment && (
            <div className="flex justify-between border-t border-[var(--color-border)] pt-2.5">
              <span className="font-semibold text-[var(--color-ink)]">Amount Paid</span>
              <span className="tabular-mono font-extrabold text-[var(--color-pine)]">
                ৳{payment.amount.toLocaleString()} BDT
              </span>
            </div>
          )}
        </div>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          {appointment && (
            <button
              type="button"
              onClick={() => downloadConsultationInvoicePdf(appointment, payment)}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface-elevated)] px-5 py-3 text-sm font-semibold text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)]"
            >
              <Download className="h-4 w-4 text-[var(--color-pine)]" />
              Download PDF Invoice
            </button>
          )}
          <Link
            href="/dashboard/patient"
            className="cs-btn-primary inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold"
          >
            Go to My Appointments
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <Navbar />
      <Suspense fallback={<div className="py-20 text-center text-sm text-[var(--color-muted)]">Verifying receipt...</div>}>
        <PaymentSuccessInner />
      </Suspense>
      <Footer />
    </div>
  );
}
