import React from 'react';
import Link from 'next/link';
import { Award, Building2, CheckCircle2, HeartHandshake, ShieldCheck, Stethoscope } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

const ADVISORY_TEAM = [
  {
    name: 'Prof. Dr. Shahriar Mahmud',
    role: 'Chair of Clinical Governance',
    credentials: 'MBBS, FCPS (Medicine), FRCP (Edinburgh)',
    image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=480&q=80',
  },
  {
    name: 'Dr. Tasneem Akhter',
    role: 'Director of Telehealth Safety & AI Ethics',
    credentials: 'MBBS, MPH (Johns Hopkins), Clinical Informatics',
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=480&q=80',
  },
  {
    name: 'Dr. Ashraful Alam',
    role: 'Head of Diagnostics & Partner Clinics',
    credentials: 'MBBS, MD (Cardiology), Hospital Operations',
    image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=480&q=80',
  },
];

const PARTNER_CENTERS = [
  { name: 'Gulshan Cardiac Sanctuary', city: 'Dhaka', focus: 'Cardiology & Preventive Diagnostics' },
  { name: 'Banani Neuro & Spine Center', city: 'Dhaka', focus: 'Neurology & Headache Clinic' },
  { name: 'Dhanmondi Child Wellness Pavilion', city: 'Dhaka', focus: 'Pediatrics & Immunizations' },
  { name: 'Chattogram Bay Skin Institute', city: 'Chattogram', focus: 'Dermatology & Cardiology' },
  { name: 'Uttara Mobility & Spine Clinic', city: 'Dhaka', focus: 'Orthopedics & Sports Rehab' },
  { name: 'Sylhet Meridian Medical Center', city: 'Sylhet', focus: 'Internal Medicine & Diagnostics' },
];

const CLINICAL_STANDARDS = [
  '100% BMDC medical license and qualification verification by MeridianMD Admin before listing activation.',
  'Atomic slot-locking architecture ensuring confirmed patient appointments are never double-booked.',
  'Transparent upfront consultation fees in BDT with verifiable SSLCommerz receipts and PDF invoices.',
  'Responsible AI triage guardrails that always surface emergency warnings and never replace a physician.',
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <section className="grid gap-10 border-b border-[var(--color-border)] pb-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <h1 className="font-display text-3xl font-extrabold text-[var(--color-ink)] sm:text-5xl">
              Bringing clinical clarity and human calm to digital healthcare.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--color-muted)]">
              MeridianMD was founded to remove the friction, uncertainty, and overcrowded waiting rooms between patients and specialized medical care. By uniting verified clinicians, transparent schedules, secure payments, and responsible AI triage, we make specialist medicine predictable and accessible.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
            <div className="cs-surface rounded-2xl p-6">
              <HeartHandshake className="h-6 w-6 text-[var(--color-pine)]" />
              <h2 className="mt-3 font-display text-lg font-bold text-[var(--color-ink)]">Our Mission</h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--color-muted)]">
                Deliver guaranteed, transparent specialist consultations across both physical clinics and secure video telehealth.
              </p>
            </div>
            <div className="cs-surface rounded-2xl p-6">
              <Award className="h-6 w-6 text-[var(--color-copper)]" />
              <h2 className="mt-3 font-display text-lg font-bold text-[var(--color-ink)]">Our Vision</h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--color-muted)]">
                Become South Asia’s most trusted clinical operating layer where every patient’s history, booking, and prescription stays seamlessly connected.
              </p>
            </div>
          </div>
        </section>

        {/* Healthcare Advisory Team */}
        <section className="py-14">
          <h2 className="font-display text-2xl font-bold text-[var(--color-ink)] sm:text-3xl">
            Healthcare Advisory Board
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-muted)]">
            Experienced physicians guiding MeridianMD’s credentialing, triage safety protocols, and prescription standards.
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {ADVISORY_TEAM.map((member) => (
              <div key={member.name} className="cs-surface overflow-hidden rounded-2xl">
                <img src={member.image} alt={member.name} className="h-60 w-full object-cover object-top" />
                <div className="p-5">
                  <h3 className="font-display text-lg font-bold text-[var(--color-ink)]">{member.name}</h3>
                  <p className="mt-0.5 text-xs font-semibold text-[var(--color-copper)]">{member.role}</p>
                  <p className="mt-2 text-xs text-[var(--color-muted)]">{member.credentials}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Core Clinical Standards & Partner Medical Centers */}
        <section className="grid gap-8 lg:grid-cols-12">
          <div className="cs-surface rounded-3xl p-7 lg:col-span-6">
            <div className="flex items-center gap-2 text-[var(--color-pine)]">
              <ShieldCheck className="h-5 w-5" />
              <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">Core Clinical Standards</h2>
            </div>
            <ul className="mt-5 space-y-3.5">
              {CLINICAL_STANDARDS.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--color-muted)]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-pine)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-4 border-t border-[var(--color-border)]">
              <Link href="/specialists" className="cs-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold">
                <Stethoscope className="h-4 w-4" />
                Meet Our Verified Specialists
              </Link>
            </div>
          </div>

          <div className="cs-surface rounded-3xl p-7 lg:col-span-6">
            <div className="flex items-center gap-2 text-[var(--color-copper)]">
              <Building2 className="h-5 w-5" />
              <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">Partner Medical Centers</h2>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {PARTNER_CENTERS.map((center) => (
                <div key={center.name} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]/60 p-3.5">
                  <p className="text-sm font-bold text-[var(--color-ink)]">{center.name}</p>
                  <p className="mt-0.5 text-xs font-medium text-[var(--color-pine)]">{center.city}</p>
                  <p className="mt-1 text-[11px] text-[var(--color-muted)]">{center.focus}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
