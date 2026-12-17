'use client';

import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { toast } from 'sonner';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { apiFetch } from '@/lib/api';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState<'Standard' | 'Urgent'>('Standard');
  const [submitting, setSubmitting] = useState(false);
  const [ticketRef, setTicketRef] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch<{ success: boolean; ticketRef: string; message: string }>('/api/contact', {
        method: 'POST',
        auth: false,
        body: JSON.stringify({ name, email, subject, message, priority }),
      });
      setTicketRef(res.ticketRef);
      toast.success(res.message);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to submit support ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="border-b border-[var(--color-border)] pb-8">
          <h1 className="font-display text-3xl font-extrabold text-[var(--color-ink)] sm:text-4xl">
            Contact &amp; Patient Support
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-muted)] sm:text-base">
            Reach our clinical coordination desk for appointment help, SSLCommerz billing inquiries, or clinic onboarding.
          </p>
        </div>

        {/* Emergency & Support Hotlines */}
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-rose-300 bg-rose-50 p-5 text-rose-950 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
            <div className="flex items-center gap-2 font-display text-sm font-bold">
              <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
              Emergency Medical Helpline
            </div>
            <p className="tabular-mono mt-2 text-xl font-extrabold">999 / +880 9612-999111</p>
            <p className="mt-1 text-xs opacity-85">24/7 emergency ambulance &amp; critical triage dispatch</p>
          </div>

          <div className="cs-surface rounded-2xl p-5">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-[var(--color-ink)]">
              <Phone className="h-4 w-4 text-[var(--color-pine)]" />
              Patient Care Hotline
            </div>
            <p className="tabular-mono mt-2 text-xl font-extrabold text-[var(--color-pine)]">+880 9612-800900</p>
            <p className="mt-1 flex items-center gap-1 text-xs text-[var(--color-muted)]">
              <Clock className="h-3.5 w-3.5" /> Daily 08:00 AM – 11:00 PM (BST)
            </p>
          </div>

          <div className="cs-surface rounded-2xl p-5">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-[var(--color-ink)]">
              <Mail className="h-4 w-4 text-[var(--color-copper)]" />
              Clinical Operations Desk
            </div>
            <p className="mt-2 text-base font-bold text-[var(--color-ink)]">care@meridianmd.health</p>
            <p className="mt-1 text-xs text-[var(--color-muted)]">Doctor verification, receipts &amp; partner clinics</p>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Support Ticket Form */}
          <section className="cs-surface rounded-3xl p-6 sm:p-8 lg:col-span-6">
            <h2 className="font-display text-2xl font-bold text-[var(--color-ink)]">Submit a Support Ticket</h2>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Tickets are logged directly to our support queue with a unique tracking ID.
            </p>

            {ticketRef && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-xs text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-bold">Support ticket logged: <span className="tabular-mono">{ticketRef}</span></p>
                  <p className="mt-0.5">Our team will reply to your email shortly.</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="c-name" className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                    Full Name
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="cs-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="c-email" className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                    Email Address
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="cs-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="c-subject" className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                    Subject
                  </label>
                  <input
                    id="c-subject"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Appointment rescheduling, receipt query, etc."
                    className="cs-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="c-priority" className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                    Priority
                  </label>
                  <select
                    id="c-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as 'Standard' | 'Urgent')}
                    className="cs-input w-full rounded-xl px-3 py-2.5 text-sm"
                  >
                    <option value="Standard">Standard</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="c-message" className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                  Message
                </label>
                <textarea
                  id="c-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your booking reference or details so we can help quickly..."
                  className="cs-input w-full rounded-xl p-3.5 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="cs-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Submitting Ticket...' : 'Send Support Ticket'}
              </button>
            </form>
          </section>

          {/* Interactive Clinic Location Map */}
          <section className="cs-surface flex flex-col overflow-hidden rounded-3xl lg:col-span-6">
            <div className="border-b border-[var(--color-border)] p-6">
              <div className="flex items-center gap-2 text-[var(--color-pine)]">
                <MapPin className="h-5 w-5" />
                <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">
                  MeridianMD Flagship Hub — Gulshan-2, Dhaka
                </h2>
              </div>
              <p className="mt-1 text-xs text-[var(--color-muted)]">
                House 42, Road 71, Gulshan-2, Dhaka 1212 • Interactive OpenStreetMap view
              </p>
            </div>
            <div className="relative min-h-[380px] flex-1 bg-[var(--color-canvas-deep)]">
              <iframe
                title="MeridianMD Dhaka Clinic Location Map"
                src="https://www.openstreetmap.org/export/embed.html?bbox=90.4025%2C23.7845%2C90.4285%2C23.8025&layer=mapnik&marker=23.7937%2C90.4152"
                className="h-full min-h-[380px] w-full border-0"
                loading="lazy"
              />
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
