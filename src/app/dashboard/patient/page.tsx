'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  CalendarCheck,
  CreditCard,
  Download,
  FileText,
  Heart,
  Sparkles,
  Star,
  Video,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SpecialistCard } from '@/components/specialists/SpecialistCard';
import { apiFetch } from '@/lib/api';
import { downloadConsultationInvoicePdf, downloadPrescriptionPdf } from '@/lib/pdf';
import type { Appointment, Doctor, PaymentRecord } from '@/lib/types';

function PatientDashboardInner() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'appointments');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [savedDoctors, setSavedDoctors] = useState<Doctor[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loadingData, setLoadingData] = useState(true);

  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [cancelBusy, setCancelBusy] = useState(false);

  const [reviewTarget, setReviewTarget] = useState<Appointment | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewBusy, setReviewBusy] = useState(false);

  const [payingId, setPayingId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [apptRes, payRes, savedRes] = await Promise.all([
        apiFetch<{ appointments: Appointment[] }>('/api/appointments'),
        apiFetch<{ payments: PaymentRecord[] }>('/api/payments/history'),
        apiFetch<{ doctors: Doctor[] }>('/api/profile/saved-doctors'),
      ]);
      setAppointments(apptRes.appointments || []);
      setPayments(payRes.payments || []);
      setSavedDoctors(savedRes.doctors || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to load dashboard data.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handlePayNow = async (appt: Appointment) => {
    setPayingId(appt.id);
    try {
      const res = await apiFetch<{ url?: string; gatewayUrl?: string }>(
        '/api/payments/stripe/create-checkout-session',
        {
          method: 'POST',
          body: JSON.stringify({ appointmentId: appt.id }),
        }
      );
      if (res.url || res.gatewayUrl) {
        window.location.href = (res.url || res.gatewayUrl)!;
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to initialize Stripe checkout.');
      setPayingId(null);
    }
  };

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelBusy(true);
    try {
      const res = await apiFetch<{ appointment: Appointment; message: string }>(
        `/api/appointments/${cancelTarget.id}/cancel`,
        { method: 'PATCH' }
      );
      setAppointments((prev) => prev.map((a) => (a.id === cancelTarget.id ? res.appointment : a)));
      toast.success(res.message);
      setCancelTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not cancel appointment.');
    } finally {
      setCancelBusy(false);
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setReviewBusy(true);
    try {
      await apiFetch(`/api/appointments/${reviewTarget.id}/review`, {
        method: 'POST',
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment }),
      });
      setAppointments((prev) =>
        prev.map((a) => (a.id === reviewTarget.id ? { ...a, hasReview: true } : a))
      );
      toast.success('Review submitted! Thank you for sharing your experience.');
      setReviewTarget(null);
      setReviewComment('');
      setReviewRating(5);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not submit review.');
    } finally {
      setReviewBusy(false);
    }
  };

  const filteredAppointments =
    statusFilter === 'all' ? appointments : appointments.filter((a) => a.status === statusFilter);

  const upcomingCount = appointments.filter((a) => ['Pending', 'Confirmed', 'In-Progress'].includes(a.status)).length;
  const completedCount = appointments.filter((a) => a.status === 'Completed').length;
  const totalPaid = payments.filter((p) => p.status === 'Paid').reduce((acc, p) => acc + p.amount, 0);

  return (
    <DashboardShell
      allowedRoles={['user', 'admin']}
      title="Patient Care Portal"
      subtitle="Track consultations, download PDF receipts & digital prescriptions, and manage saved specialists."
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'appointments', label: 'My Appointments', icon: CalendarCheck, badge: upcomingCount },
        { id: 'payments', label: 'Payment History', icon: CreditCard },
        { id: 'wishlist', label: 'Saved Specialists', icon: Heart, badge: savedDoctors.length },
      ]}
    >
      {/* Top KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="cs-surface rounded-2xl p-5">
          <p className="text-xs font-medium text-[var(--color-muted)]">Upcoming / Active</p>
          <p className="tabular-mono mt-1.5 text-2xl font-extrabold text-[var(--color-ink)]">{upcomingCount}</p>
        </div>
        <div className="cs-surface rounded-2xl p-5">
          <p className="text-xs font-medium text-[var(--color-muted)]">Completed Visits</p>
          <p className="tabular-mono mt-1.5 text-2xl font-extrabold text-[var(--color-pine)]">{completedCount}</p>
        </div>
        <div className="cs-surface rounded-2xl p-5">
          <p className="text-xs font-medium text-[var(--color-muted)]">Total Consultation Spend</p>
          <p className="tabular-mono mt-1.5 text-2xl font-extrabold text-[var(--color-ink)]">
            ৳{totalPaid.toLocaleString()}
          </p>
        </div>
        <div className="cs-surface flex flex-col justify-between rounded-2xl p-5">
          <p className="text-xs font-medium text-[var(--color-muted)]">Need Symptom Guidance?</p>
          <Link
            href="/ai-assistant"
            className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-[var(--color-copper)] hover:underline"
          >
            <Sparkles className="h-4 w-4" />
            Launch AI Triage
          </Link>
        </div>
      </div>

      {/* Appointments Tab */}
      {activeTab === 'appointments' && (
        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {['all', 'Pending', 'Confirmed', 'In-Progress', 'Completed', 'Cancelled'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    statusFilter === st
                      ? 'bg-[var(--color-pine)] text-white dark:bg-[#8ed462] dark:text-[#071917]'
                      : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {st === 'all' ? 'All Bookings' : st}
                </button>
              ))}
            </div>
            <Link href="/specialists" className="cs-btn-primary rounded-xl px-4 py-2 text-xs font-semibold">
              + Book New Consultation
            </Link>
          </div>

          {loadingData ? (
            <div className="mt-6 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="cs-surface h-32 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="cs-surface mt-6 rounded-3xl p-10 text-center">
              <p className="font-display text-lg font-bold text-[var(--color-ink)]">No appointments in this view</p>
              <p className="mt-1 text-sm text-[var(--color-muted)]">
                Browse verified specialists to book your next in-clinic or video consultation.
              </p>
              <Link href="/specialists" className="cs-btn-primary mt-4 inline-block rounded-xl px-5 py-2.5 text-xs font-semibold">
                Find Specialists
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {filteredAppointments.map((appt) => (
                <article key={appt.id} className="cs-surface rounded-2xl p-5 sm:p-6">
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                    <div className="flex items-start gap-4">
                      {appt.doctorImage ? (
                        <img
                          src={appt.doctorImage}
                          alt={appt.doctorName}
                          className="h-14 w-14 shrink-0 rounded-xl border border-[var(--color-border)] object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[var(--color-pine-soft)] font-display font-bold text-[var(--color-pine)]">
                          Dr
                        </div>
                      )}
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display text-base font-bold text-[var(--color-ink)]">
                            {appt.doctorName}
                          </h2>
                          <StatusBadge status={appt.status} />
                          <StatusBadge status={appt.paymentStatus} />
                          <StatusBadge status={appt.mode} />
                        </div>
                        <p className="mt-1 text-xs font-medium text-[var(--color-copper)]">
                          {appt.department} • {appt.clinicName}
                        </p>
                        <p className="tabular-mono mt-1.5 text-xs text-[var(--color-muted)]">
                          {appt.date} | {appt.timeSlot} | Ref: {appt.bookingRef} | Fee: ৳{appt.fee.toLocaleString()}
                        </p>
                        {appt.symptoms && (
                          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[var(--color-muted)]">
                            <strong className="text-[var(--color-ink)]">Symptoms:</strong> {appt.symptoms}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 md:justify-end">
                      {appt.status === 'Pending' && appt.paymentStatus !== 'Paid' && (
                        <button
                          type="button"
                          disabled={payingId === appt.id}
                          onClick={() => handlePayNow(appt)}
                          className="cs-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
                        >
                          <CreditCard className="h-3.5 w-3.5" />
                          {payingId === appt.id ? 'Opening...' : 'Pay via Stripe'}
                        </button>
                      )}

                      {appt.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(appt)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel
                        </button>
                      )}

                      {appt.mode === 'Online' &&
                        appt.meetingLink &&
                        ['Confirmed', 'In-Progress'].includes(appt.status) && (
                          <a
                            href={appt.meetingLink}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                          >
                            <Video className="h-3.5 w-3.5" />
                            Video Room
                          </a>
                        )}

                      {appt.paymentStatus === 'Paid' && (
                        <button
                          type="button"
                          onClick={() => downloadConsultationInvoicePdf(appt)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-3 py-2 text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)]"
                        >
                          <Download className="h-3.5 w-3.5 text-[var(--color-pine)]" />
                          PDF Invoice
                        </button>
                      )}

                      {appt.prescription && (
                        <button
                          type="button"
                          onClick={() => downloadPrescriptionPdf(appt)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-pine)] bg-[var(--color-pine-soft)] px-3 py-2 text-xs font-semibold text-[var(--color-pine)] hover:opacity-90"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Download Rx PDF
                        </button>
                      )}

                      {appt.status === 'Completed' && !appt.hasReview && (
                        <button
                          type="button"
                          onClick={() => setReviewTarget(appt)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                        >
                          <Star className="h-3.5 w-3.5" />
                          Leave Review
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Payment History Tab */}
      {activeTab === 'payments' && (
        <section className="cs-surface mt-8 overflow-hidden rounded-2xl">
          <div className="border-b border-[var(--color-border)] px-6 py-4">
            <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">Payment History</h2>
            <p className="text-xs text-[var(--color-muted)]">Download verified PDF consultation receipts at any time.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--color-border)] bg-[var(--color-canvas)] text-xs text-[var(--color-muted)]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Transaction ID</th>
                  <th className="px-5 py-3 font-semibold">Specialist</th>
                  <th className="px-5 py-3 font-semibold">Channel</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-sm text-[var(--color-muted)]">
                      No payment transactions recorded yet.
                    </td>
                  </tr>
                ) : (
                  payments.map((pay) => {
                    const linkedAppt = appointments.find((a) => a.id === pay.appointmentId) || {
                      bookingRef: pay.bookingRef,
                      doctorName: pay.doctorName,
                      department: pay.department,
                      patientName: pay.patientName,
                      patientEmail: pay.patientEmail,
                      fee: pay.amount,
                      paymentStatus: pay.status,
                      transactionId: pay.transactionId,
                    };
                    return (
                      <tr key={pay.id} className="hover:bg-[var(--color-canvas)]/50">
                        <td className="tabular-mono px-5 py-3.5 text-xs font-semibold text-[var(--color-ink)]">
                          {pay.transactionId}
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[var(--color-ink)]">{pay.doctorName}</p>
                          <p className="text-xs text-[var(--color-muted)]">{pay.department}</p>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-[var(--color-muted)]">
                          {pay.cardType || pay.gateway}
                        </td>
                        <td className="tabular-mono px-5 py-3.5 font-bold text-[var(--color-ink)]">
                          ৳{pay.amount.toLocaleString()}
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status={pay.status} />
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => downloadConsultationInvoicePdf(linkedAppt, pay)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)]"
                          >
                            <Download className="h-3.5 w-3.5 text-[var(--color-pine)]" />
                            PDF
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Saved Specialists Wishlist Tab */}
      {activeTab === 'wishlist' && (
        <section className="mt-8">
          <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">Saved Specialists</h2>
          {savedDoctors.length === 0 ? (
            <div className="cs-surface mt-4 rounded-3xl p-10 text-center">
              <p className="text-sm text-[var(--color-muted)]">
                You haven&apos;t bookmarked any specialists yet. Tap the heart icon on any doctor card to save them here.
              </p>
              <Link href="/specialists" className="cs-btn-primary mt-4 inline-block rounded-xl px-5 py-2.5 text-xs font-semibold">
                Explore Specialists
              </Link>
            </div>
          ) : (
            <div className="mt-5 grid gap-6 md:grid-cols-2">
              {savedDoctors.map((doc) => (
                <SpecialistCard key={doc.id} doctor={doc} />
              ))}
            </div>
          )}
        </section>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Pending Appointment?"
        description={
          cancelTarget
            ? `Cancel your reservation with ${cancelTarget.doctorName} on ${cancelTarget.date} at ${cancelTarget.timeSlot}?`
            : ''
        }
        confirmLabel="Yes, Cancel Appointment"
        variant="danger"
        busy={cancelBusy}
        onConfirm={confirmCancel}
        onCancel={() => setCancelTarget(null)}
      />

      {/* Review Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <form onSubmit={submitReview} className="cs-surface w-full max-w-md rounded-2xl p-6">
            <h3 className="font-display text-lg font-bold text-[var(--color-ink)]">
              Rate Your Consultation with {reviewTarget.doctorName}
            </h3>
            <div className="mt-4 flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className="p-1"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    className={`h-6 w-6 ${
                      star <= reviewRating ? 'fill-amber-400 text-amber-500' : 'text-[var(--color-border-strong)]'
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              rows={4}
              required
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share how your consultation went..."
              className="cs-input mt-4 w-full rounded-xl p-3 text-sm"
            />
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="rounded-xl border border-[var(--color-border)] px-4 py-2 text-xs font-semibold text-[var(--color-ink)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={reviewBusy}
                className="cs-btn-primary rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
              >
                {reviewBusy ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardShell>
  );
}

export default function PatientDashboardPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-[var(--color-muted)]">Loading patient portal...</div>}>
      <PatientDashboardInner />
    </Suspense>
  );
}
