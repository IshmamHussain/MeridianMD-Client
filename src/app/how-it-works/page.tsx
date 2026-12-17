import React from 'react';
import Link from 'next/link';
import { ArrowRight, CalendarCheck, CreditCard, FileText, Search, ShieldCheck, Sparkles, Video } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

const STEPS = [
  {
    title: 'Discover or Triage with AI',
    body: 'Browse verified specialists by department, city, and fee range—or describe your symptoms to MeridianMD AI Health Assistant to receive structured department recommendations and live specialist matches.',
    icon: Sparkles,
  },
  {
    title: 'Reserve a Collision-Proof Slot',
    body: 'Every doctor publishes exact 30-minute consultation windows for In-Person clinic visits or Online HD Video rooms. Our backend verifies atomic availability so confirmed times are never double-booked.',
    icon: CalendarCheck,
  },
  {
    title: 'Verify Payment via SSLCommerz',
    body: 'Complete secure sandbox or live payment through SSLCommerz with instant booking confirmation, real-time status tracking, and a downloadable PDF consultation invoice.',
    icon: CreditCard,
  },
  {
    title: 'Consult & Download Digital Rx',
    body: 'Meet your specialist in-clinic or online. After your visit, your doctor updates consultation status and issues a signed digital prescription and downloadable consultation notes straight to your portal.',
    icon: FileText,
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h1 className="font-display text-3xl font-extrabold text-[var(--color-ink)] sm:text-5xl">
            How MeridianMD Works
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--color-muted)]">
            A structured, transparent clinical booking workflow engineered for patients, verified specialists, and healthcare administrators.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="cs-surface rounded-3xl p-7">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-pine-soft)] text-[var(--color-pine)]">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="tabular-mono rounded-full border border-[var(--color-border)] px-3 py-1 text-xs font-bold text-[var(--color-muted)]">
                    Step {i + 1}
                  </span>
                </div>
                <h2 className="mt-5 font-display text-xl font-bold text-[var(--color-ink)]">{step.title}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-muted)]">{step.body}</p>
              </div>
            );
          })}
        </div>

        <section className="mt-12 grid gap-6 rounded-3xl border border-[var(--color-border)] bg-[#232822] p-8 text-white dark:bg-[#171d18] lg:grid-cols-3">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-[#8ed462]" />
            <div>
              <h3 className="font-display text-base font-bold">License-Verified Clinicians</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#bdd6d1]">
                Admin reviewers inspect every doctor’s BMDC registration and certificates before unlocking public listings.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Video className="mt-1 h-5 w-5 shrink-0 text-[#f5e211]" />
            <div>
              <h3 className="font-display text-base font-bold">Hybrid Clinic + Telehealth</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#bdd6d1]">
                Switch seamlessly between online video consultations and physical clinic slots at MeridianMD Partner centers.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Search className="mt-1 h-5 w-5 shrink-0 text-[#8ed462]" />
            <div>
              <h3 className="font-display text-base font-bold">Ready to Book?</h3>
              <div className="mt-2 flex gap-2">
                <Link
                  href="/specialists"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#fcfbf8] px-4 py-2 text-xs font-bold text-[#232822]"
                >
                  Find Doctors <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/ai-assistant"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 px-4 py-2 text-xs font-semibold text-white"
                >
                  AI Triage
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
