'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, CreditCard, Lock, ShieldCheck, Smartphone, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Navbar } from '@/components/layout/Navbar';
import { apiFetch } from '@/lib/api';
import type { Appointment, PaymentRecord } from '@/lib/types';

function SandboxGatewayInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tranId = searchParams.get('tran_id') || '';

  const [payment, setPayment] = useState<PaymentRecord | null>(null);
  const [appointment, setAppointment] = useState<Partial<Appointment> | null>(null);
  const [method, setMethod] = useState('bKash-SSLCommerz');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!tranId) return;
    apiFetch<{ payment: PaymentRecord; appointment: Partial<Appointment> }>(
      `/api/payments/transaction/${encodeURIComponent(tranId)}`
    )
      .then((res) => {
        setPayment(res.payment);
        setAppointment(res.appointment);
      })
      .catch(() => {});
  }, [tranId]);

  const triggerOutcome = async (outcome: 'success' | 'fail' | 'cancel') => {
    if (!tranId || busy) return;
    setBusy(true);
    try {
      const res = await apiFetch<{ success: boolean; redirectUrl: string }>(
        `/api/payments/sslcommerz/${outcome}?response=json`,
        {
          method: 'POST',
          headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tran_id: tranId,
            card_type: method,
          }),
        }
      );
      router.push(res.redirectUrl || `/payment/${outcome}?tran_id=${encodeURIComponent(tranId)}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Payment callback failed.');
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <div className="cs-surface overflow-hidden rounded-3xl">
        <div className="bg-[#232822] p-6 text-white dark:bg-[#171d18]">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 font-display text-lg font-bold">
              <ShieldCheck className="h-5 w-5 text-[#8ed462]" />
              SSLCommerz Sandbox Gateway
            </span>
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold">TEST MODE</span>
          </div>
          <p className="mt-2 text-xs text-[#bdd6d1]">
            Transaction Ref: <span className="tabular-mono font-semibold text-white">{tranId || 'Pending'}</span>
          </p>
        </div>

        <div className="p-6 sm:p-8">
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--color-muted)]">Specialist</span>
              <span className="font-semibold text-[var(--color-ink)]">
                {appointment?.doctorName || payment?.doctorName || 'MeridianMD Consultation'}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-[var(--color-muted)]">Schedule</span>
              <span className="tabular-mono text-xs font-medium text-[var(--color-ink)]">
                {appointment?.date} • {appointment?.timeSlot}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-[var(--color-border)] pt-3">
              <span className="text-sm font-semibold text-[var(--color-ink)]">Payable Amount</span>
              <span className="tabular-mono text-xl font-extrabold text-[var(--color-pine)]">
                ৳{Number(payment?.amount || appointment?.fee || 0).toLocaleString()} BDT
              </span>
            </div>
          </div>

          <div className="mt-6">
            <p className="text-xs font-semibold text-[var(--color-ink)]">Select Sandbox Payment Channel</p>
            <div className="mt-2.5 grid grid-cols-3 gap-2.5">
              {[
                { id: 'bKash-SSLCommerz', label: 'bKash', icon: Smartphone },
                { id: 'VISA-SSLCommerz', label: 'Visa Card', icon: CreditCard },
                { id: 'MasterCard-SSLCommerz', label: 'MasterCard', icon: CreditCard },
              ].map((ch) => {
                const Icon = ch.icon;
                const active = method === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setMethod(ch.id)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[var(--color-pine)] bg-[var(--color-pine-soft)] text-[var(--color-pine)]'
                        : 'border-[var(--color-border)] bg-[var(--color-surface-elevated)] text-[var(--color-muted)]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {ch.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-7 space-y-2.5">
            <button
              type="button"
              disabled={busy}
              onClick={() => triggerOutcome('success')}
              className="cs-btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              {busy ? 'Verifying Transaction...' : 'Authorize Sandbox Payment (Success)'}
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => triggerOutcome('fail')}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 py-2.5 text-xs font-semibold text-rose-800 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
              >
                <XCircle className="h-3.5 w-3.5" />
                Simulate Failed
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => triggerOutcome('cancel')}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-2.5 text-xs font-semibold text-[var(--color-muted)] hover:text-[var(--color-ink)]"
              >
                Cancel Checkout
              </button>
            </div>
          </div>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-[var(--color-muted)]">
            <Lock className="h-3 w-3" />
            Protected by MeridianMD SSLCommerz Callback Verification
          </p>
        </div>
      </div>
    </main>
  );
}

export default function SandboxGatewayPage() {
  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <Navbar />
      <Suspense fallback={<div className="py-20 text-center text-sm text-[var(--color-muted)]">Loading gateway...</div>}>
        <SandboxGatewayInner />
      </Suspense>
    </div>
  );
}
