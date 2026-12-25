'use client';

import React, { use, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Globe,
  Heart,
  MapPin,
  ShieldCheck,
  Star,
  Video,
} from 'lucide-react';
import { toast } from 'sonner';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';
import type { Appointment, Doctor, ReviewItem, SlotItem } from '@/lib/types';

function isSlotPastLocal(dateStr: string, startTime: string): boolean {
  const slotDt = new Date(`${dateStr}T${startTime}:00`);
  return !Number.isNaN(slotDt.getTime()) && slotDt.getTime() <= Date.now();
}

export default function SpecialistDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { user, toggleSavedDoctor } = useAuth();

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [symptoms, setSymptoms] = useState('');
  const [medicalHistory, setMedicalHistory] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [bookingBusy, setBookingBusy] = useState(false);

  useEffect(() => {
    if (user?.phone) setPatientPhone(user.phone);
  }, [user?.phone]);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const res = await apiFetch<{ doctor: Doctor; slots: SlotItem[]; reviews: ReviewItem[] }>(
          `/api/doctors/${id}`,
          { auth: false }
        );
        if (!active) return;
        const liveSlots = (res.slots || []).filter((s) => !isSlotPastLocal(s.date, s.startTime));
        setDoctor(res.doctor);
        setSlots(liveSlots);
        setReviews(res.reviews || []);
        const firstAvailable = liveSlots.find((s) => !s.isBooked) || liveSlots[0];
        setSelectedDate(firstAvailable?.date || '');
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Unable to load specialist profile.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  const uniqueDates = useMemo(() => Array.from(new Set(slots.map((s) => s.date))), [slots]);
  const slotsForDate = useMemo(() => slots.filter((s) => s.date === selectedDate), [slots, selectedDate]);
  const selectedSlot = useMemo(() => slots.find((s) => s.id === selectedSlotId) || null, [slots, selectedSlotId]);
  const isSaved = Boolean(doctor && user?.savedDoctors?.includes(doctor.id));

  const handleBookAndPay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.info('Please sign in to reserve and pay for a consultation slot.');
      router.push('/login');
      return;
    }
    if (user.role === 'operator') {
      toast.error('Please sign in with a Patient account to book appointments.');
      return;
    }
    if (!selectedSlot) {
      toast.error('Please select an available time slot first.');
      return;
    }
    if (isSlotPastLocal(selectedSlot.date, selectedSlot.startTime)) {
      toast.error('That consultation time has already passed. Please choose an upcoming slot.');
      return;
    }
    if (symptoms.trim().length < 3) {
      toast.error('Please briefly describe your symptoms or reason for consultation.');
      return;
    }

    setBookingBusy(true);
    try {
      const bookingRes = await apiFetch<{ appointment: Appointment; message: string }>('/api/appointments', {
        method: 'POST',
        body: JSON.stringify({
          slotId: selectedSlot.id,
          symptoms: symptoms.trim(),
          medicalHistory: medicalHistory.trim(),
          patientPhone: patientPhone.trim(),
        }),
      });

      toast.success('Slot reserved! Redirecting to Stripe Checkout...');

      const payRes = await apiFetch<{ gatewayUrl: string; url: string; transactionId: string }>(
        '/api/payments/stripe/create-checkout-session',
        {
          method: 'POST',
          body: JSON.stringify({ appointmentId: bookingRes.appointment.id }),
        }
      );

      if (payRes.url || payRes.gatewayUrl) {
        window.location.href = payRes.url || payRes.gatewayUrl;
      } else {
        router.push('/dashboard/patient');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not complete booking.');
      setBookingBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/specialists"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-muted)] hover:text-[var(--color-pine)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Specialists
        </Link>

        {loading ? (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="cs-surface h-96 animate-pulse rounded-3xl lg:col-span-7" />
            <div className="cs-surface h-96 animate-pulse rounded-3xl lg:col-span-5" />
          </div>
        ) : !doctor ? (
          <div className="cs-surface mt-8 rounded-3xl p-12 text-center">
            <h1 className="font-display text-2xl font-bold text-[var(--color-ink)]">Specialist not found</h1>
            <Link href="/specialists" className="cs-btn-primary mt-5 inline-block rounded-xl px-5 py-2.5 text-sm font-semibold">
              Browse Specialists
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left Clinical Profile */}
            <div className="space-y-6 lg:col-span-7">
              <section className="cs-surface rounded-3xl p-6 sm:p-8">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                  <img
                    src={doctor.image}
                    alt={doctor.name}
                    className="h-28 w-28 shrink-0 rounded-2xl border border-[var(--color-border)] object-cover object-top"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h1 className="font-display text-2xl font-extrabold text-[var(--color-ink)] sm:text-3xl">
                            {doctor.name}
                          </h1>
                          {doctor.isVerified && (
                            <BadgeCheck className="h-6 w-6 text-[var(--color-pine)]" aria-label="Verified Specialist" />
                          )}
                        </div>
                        <p className="mt-1 text-sm font-semibold text-[var(--color-copper)]">
                          {doctor.department} • {doctor.specialtyTitle}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSavedDoctor(doctor.id)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                          isSaved
                            ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                            : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)]'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
                        {isSaved ? 'Saved' : 'Save'}
                      </button>
                    </div>

                    <p className="mt-2 text-sm text-[var(--color-muted)]">{doctor.qualifications}</p>

                    <div className="mt-4 flex flex-wrap gap-3 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--color-pine-soft)] px-2.5 py-1 font-semibold text-[var(--color-pine)]">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span className="tabular-mono">{doctor.licenseNumber}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-2.5 py-1 font-semibold text-[var(--color-ink)]">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                        <span className="tabular-mono">{doctor.averageRating.toFixed(1)}</span> ({doctor.reviewCount} reviews)
                      </span>
                      <span className="tabular-mono rounded-lg border border-[var(--color-border)] px-2.5 py-1 text-[var(--color-muted)]">
                        {doctor.experienceYears} years experience
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 border-t border-[var(--color-border)] pt-6">
                  <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">Clinical Biography</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">{doctor.bio}</p>
                </div>

                <div className="mt-6 grid gap-4 border-t border-[var(--color-border)] pt-6 sm:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-pine)]" />
                    <div>
                      <p className="text-xs font-semibold text-[var(--color-ink)]">{doctor.clinicName}</p>
                      <p className="text-xs text-[var(--color-muted)]">{doctor.address}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-copper)]" />
                    <div>
                      <p className="text-xs font-semibold text-[var(--color-ink)]">Languages &amp; Modes</p>
                      <p className="text-xs text-[var(--color-muted)]">
                        {doctor.languages.join(', ')} • {doctor.consultationModes.join(' & ')}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Verified Patient Reviews */}
              <section className="cs-surface rounded-3xl p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">
                  Verified Patient Reviews ({reviews.length})
                </h2>
                {reviews.length === 0 ? (
                  <p className="mt-3 text-sm text-[var(--color-muted)]">
                    No written reviews yet. Completed MeridianMD patients can submit verified feedback from their dashboard.
                  </p>
                ) : (
                  <div className="mt-5 space-y-4">
                    {reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-canvas)]/50 p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[var(--color-ink)]">{rev.patientName}</span>
                          <span className="flex items-center gap-0.5 text-amber-500">
                            {Array.from({ length: rev.rating }).map((_, idx) => (
                              <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                            ))}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Right Interactive Slot Picker & Booking Checkout */}
            <aside className="cs-surface sticky top-24 rounded-3xl p-6 sm:p-7 lg:col-span-5">
              <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">Book Consultation</h2>
                  <p className="text-xs text-[var(--color-muted)]">Guaranteed non-colliding slot reservation</p>
                </div>
                <div className="text-right">
                  <span className="block text-[11px] text-[var(--color-muted)]">Fee</span>
                  <span className="tabular-mono text-xl font-bold text-[var(--color-pine)]">
                    ৳{(selectedSlot?.fee ?? doctor.consultationFee).toLocaleString()}
                  </span>
                </div>
              </div>

              {uniqueDates.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-5 text-center text-sm text-[var(--color-muted)]">
                  No upcoming consultation slots published yet. Please check back shortly.
                </div>
              ) : (
                <form onSubmit={handleBookAndPay} className="mt-5 space-y-5">
                  {/* Date Selector Strip */}
                  <div>
                    <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink)]">
                      <Calendar className="h-3.5 w-3.5 text-[var(--color-pine)]" />
                      1. Select Date
                    </label>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {uniqueDates.map((d) => {
                        const dt = new Date(`${d}T00:00:00`);
                        const labelDay = dt.toLocaleDateString('en-US', { weekday: 'short' });
                        const labelDate = dt.toLocaleDateString('en-US', { day: '2-digit', month: 'short' });
                        const active = selectedDate === d;
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => {
                              setSelectedDate(d);
                              setSelectedSlotId('');
                            }}
                            className={`shrink-0 rounded-xl border px-3.5 py-2 text-center transition-colors ${
                              active
                                ? 'border-[var(--color-pine)] bg-[var(--color-pine)] text-white dark:bg-[#8ed462] dark:text-[#071917]'
                                : 'border-[var(--color-border)] bg-[var(--color-surface-elevated)] text-[var(--color-ink)] hover:border-[var(--color-pine)]'
                            }`}
                          >
                            <span className="block text-[10px] font-medium opacity-80">{labelDay}</span>
                            <span className="tabular-mono block text-xs font-bold">{labelDate}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Time Slots */}
                  <div>
                    <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink)]">
                      <Clock className="h-3.5 w-3.5 text-[var(--color-copper)]" />
                      2. Select Available Time Slot
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      {slotsForDate.map((slot) => {
                        const isPast = isSlotPastLocal(slot.date, slot.startTime);
                        const unavailable = slot.isBooked || isPast;
                        const selected = selectedSlotId === slot.id && !unavailable;
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            disabled={unavailable}
                            onClick={() => setSelectedSlotId(slot.id)}
                            className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                              unavailable
                                ? 'cursor-not-allowed border-[var(--color-border)] bg-[var(--color-canvas-deep)] opacity-55'
                                : selected
                                  ? 'border-[var(--color-pine)] bg-[var(--color-pine-soft)] ring-1 ring-[var(--color-pine)]'
                                  : 'border-[var(--color-border)] bg-[var(--color-surface-elevated)] hover:border-[var(--color-pine)]'
                            }`}
                          >
                            <span className="tabular-mono text-xs font-bold text-[var(--color-ink)]">
                              {slot.startTime} – {slot.endTime}
                            </span>
                            <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-muted)]">
                              {slot.mode === 'Online' ? (
                                <Video className="h-3 w-3 text-[var(--color-pine)]" />
                              ) : (
                                <MapPin className="h-3 w-3 text-[var(--color-copper)]" />
                              )}
                              {slot.isBooked ? 'Booked' : isPast ? 'Passed' : slot.mode}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Symptom & Clinical Notes */}
                  <div className="space-y-3 border-t border-[var(--color-border)] pt-4">
                    <div>
                      <label htmlFor="symptoms" className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Symptoms / Reason for Visit *
                      </label>
                      <textarea
                        id="symptoms"
                        rows={3}
                        required
                        value={symptoms}
                        onChange={(e) => setSymptoms(e.target.value)}
                        placeholder="Describe your main symptoms, duration, or checkup purpose..."
                        className="cs-input w-full rounded-xl p-3 text-sm"
                      />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="history" className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                          Medical History <span className="font-normal text-[var(--color-muted)]">(optional)</span>
                        </label>
                        <input
                          id="history"
                          type="text"
                          value={medicalHistory}
                          onChange={(e) => setMedicalHistory(e.target.value)}
                          placeholder="Allergies, current meds..."
                          className="cs-input w-full rounded-xl px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="phone" className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                          Contact Phone
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          value={patientPhone}
                          onChange={(e) => setPatientPhone(e.target.value)}
                          placeholder="+880 17..."
                          className="cs-input w-full rounded-xl px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={bookingBusy || !selectedSlot}
                    className="cs-btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold disabled:opacity-50"
                  >
                    <CreditCard className="h-4 w-4" />
                    {bookingBusy
                      ? 'Reserving & Opening Stripe Checkout...'
                      : selectedSlot
                        ? `Confirm & Pay ৳${selectedSlot.fee.toLocaleString()} via Stripe`
                        : 'Select a Time Slot to Continue'}
                  </button>

                  <p className="flex items-center justify-center gap-1.5 text-[11px] text-[var(--color-muted)]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    Atomic double-booking lock &amp; instant PDF receipt upon confirmation
                  </p>
                </form>
              )}
            </aside>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
