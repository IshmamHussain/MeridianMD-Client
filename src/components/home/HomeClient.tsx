'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Baby,
  BadgeCheck,
  Bone,
  Brain,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  HeartPulse,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Video,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { SpecialistCard } from '@/components/specialists/SpecialistCard';
import { apiFetch } from '@/lib/api';
import type { Department, Doctor, ReviewItem } from '@/lib/types';

const DEPT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  HeartPulse,
  Brain,
  Baby,
  Sparkles,
  Bone,
  Stethoscope,
};

const QUICK_SYMPTOMS = [
  'Intermittent chest tightness',
  'Recurring migraine headaches',
  'Childhood fever & cough',
  'Dry winter skin rash',
];

const WORKFLOW_STEPS = [
  {
    title: 'Find Your Specialist',
    description:
      'Filter verified clinicians by medical department, city, fee range, or ask CareSync AI Health Assistant to match your symptoms.',
    icon: Search,
  },
  {
    title: 'Pick a Guaranteed Slot',
    description:
      'Choose an In-Person clinic visit or HD Online Video consultation. Atomic slot locks guarantee zero double-bookings.',
    icon: CalendarCheck,
  },
  {
    title: 'Instant Payment Verification',
    description:
      'Complete checkout through SSLCommerz Sandbox with immediate booking confirmation and a downloadable PDF consultation invoice.',
    icon: CreditCard,
  },
  {
    title: 'Get Consultation & Digital Rx',
    description:
      'Meet your doctor on time, receive a signed digital prescription with consultation notes, and track follow-ups in one portal.',
    icon: Video,
  },
];

interface PublicMetrics {
  totalConsultations: number;
  verifiedSpecialists: number;
  departmentsCount: number;
  satisfactionRate: number;
  averageRating: number;
}

export function HomeClient() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [cityQuery, setCityQuery] = useState('');
  const [featuredDoctors, setFeaturedDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [metrics, setMetrics] = useState<PublicMetrics>({
    totalConsultations: 10428,
    verifiedSpecialists: 8,
    departmentsCount: 6,
    satisfactionRate: 98.4,
    averageRating: 4.9,
  });
  const [testimonials, setTestimonials] = useState<ReviewItem[]>([]);
  const [activeSlide, setActiveSlide] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [docRes, deptRes, cityRes, pubRes] = await Promise.all([
          apiFetch<{ doctors: Doctor[] }>('/api/doctors?featured=true&limit=6', { auth: false }),
          apiFetch<{ departments: Department[] }>('/api/doctors/departments', { auth: false }),
          apiFetch<{ cities: string[] }>('/api/doctors/cities', { auth: false }),
          apiFetch<{ metrics: PublicMetrics; testimonials: ReviewItem[] }>('/api/analytics/public', { auth: false }),
        ]);
        if (!mounted) return;
        setFeaturedDoctors(docRes.doctors || []);
        setDepartments(deptRes.departments || []);
        setCities(cityRes.cities || []);
        if (pubRes.metrics) setMetrics(pubRes.metrics);
        if (pubRes.testimonials) setTestimonials(pubRes.testimonials);
      } catch {
        // graceful silent fallback to defaults
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (cityQuery.trim()) params.set('city', cityQuery.trim());
    router.push(`/specialists${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const leadDoctor = featuredDoctors[0];
  const slideCount = Math.max(1, testimonials.length);
  const currentTestimonial = testimonials[activeSlide % slideCount];

  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <Navbar />

      <main>
        {/* Architectural Clinical Sanctuary Hero */}
        <section className="relative overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-canvas)]">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-18">
            <motion.div
              initial={{ opacity: 0.01, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7"
            >
              <h1 className="font-display text-4xl font-extrabold leading-[1.06] text-[var(--color-ink)] sm:text-5xl lg:text-[3.5rem]">
                Specialist care, scheduled with certainty.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--color-muted)] sm:text-lg">
                Connect with BMDC-verified physicians across Cardiology, Neurology, Pediatrics, Dermatology, Orthopedics, and Internal Medicine. Book locked in-person or video slots—or start with AI symptom triage.
              </p>

              {/* Quick Specialist Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="cs-surface mt-8 flex flex-col gap-2 rounded-2xl p-2 sm:flex-row sm:items-center"
              >
                <div className="flex flex-1 items-center gap-2.5 px-3 py-2">
                  <Search className="h-4 w-4 shrink-0 text-[var(--color-pine)]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search specialty, condition, or doctor name..."
                    className="w-full bg-transparent text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline-none"
                    aria-label="Search specialty or doctor"
                  />
                </div>
                <div className="hidden h-7 w-px bg-[var(--color-border)] sm:block" />
                <div className="flex items-center gap-2 px-3 py-2 sm:w-44">
                  <MapPin className="h-4 w-4 shrink-0 text-[var(--color-copper)]" />
                  <select
                    value={cityQuery}
                    onChange={(e) => setCityQuery(e.target.value)}
                    aria-label="Filter by city"
                    className="w-full bg-transparent text-sm text-[var(--color-ink)] focus:outline-none"
                  >
                    <option value="">All Cities</option>
                    {(cities.length ? cities : ['Dhaka', 'Chattogram', 'Sylhet']).map((c) => (
                      <option key={c} value={c} className="bg-[var(--color-surface)] text-[var(--color-ink)]">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="cs-btn-primary inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
                >
                  Find Doctors
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              {/* Quick AI Triage Symptom Prompts */}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-muted)]">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--color-copper)]" />
                  Try AI triage:
                </span>
                {QUICK_SYMPTOMS.map((symptom) => (
                  <Link
                    key={symptom}
                    href={`/ai-assistant?q=${encodeURIComponent(symptom)}`}
                    className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-xs font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-pine)] hover:text-[var(--color-pine)]"
                  >
                    {symptom}
                  </Link>
                ))}
              </div>
            </motion.div>

            {/* Right Architectural Plate */}
            <motion.div
              initial={{ opacity: 0.01, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5"
            >
              <div className="relative overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[#0e3f3b] shadow-xl">
                <img
                  src="https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=1080&q=85"
                  alt="CareSync clinical specialist consultation"
                  className="h-[400px] w-full object-cover object-center sm:h-[440px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#092825]/92 via-[#092825]/35 to-transparent" />

                {/* Bottom Anchored Live Availability Strip */}
                <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-[#0e3f3b]/92 p-4 text-white backdrop-blur-md">
                  {leadDoctor ? (
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <img
                          src={leadDoctor.image}
                          alt={leadDoctor.name}
                          className="h-12 w-12 shrink-0 rounded-xl border border-white/25 object-cover object-top"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-emerald-400" />
                            <span className="text-[11px] font-medium text-emerald-200">
                              Verified Specialist • Slots Open
                            </span>
                          </div>
                          <p className="truncate font-display text-sm font-bold">{leadDoctor.name}</p>
                          <p className="truncate text-xs text-[#bdd6d1]">
                            {leadDoctor.department} • {leadDoctor.clinicName}
                          </p>
                        </div>
                      </div>
                      <Link
                        href={`/specialists/${leadDoctor.id}`}
                        className="shrink-0 rounded-xl bg-[#fcfbf8] px-3.5 py-2 text-xs font-bold text-[#0e3f3b] transition-colors hover:bg-[#e6f0ee]"
                      >
                        Book
                      </Link>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-xs text-[#d6e7e4]">
                      <span className="inline-flex items-center gap-2 font-medium">
                        <ShieldCheck className="h-4 w-4 text-emerald-300" />
                        100% BMDC-verified clinicians &amp; atomic slot guarantees
                      </span>
                      <Link href="/specialists" className="font-bold text-white underline">
                        Browse
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Dynamic Section 1: Featured Medical Specialists */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-3xl font-bold text-[var(--color-ink)] sm:text-4xl">
                Featured Medical Specialists
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[var(--color-muted)] sm:text-base">
                Top-rated verified doctors fetched live from CareSync, with transparent fees and real-time consultation slots.
              </p>
            </div>
            <Link
              href="/specialists"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-pine)] hover:underline"
            >
              View all specialists
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="cs-surface h-64 animate-pulse rounded-2xl p-5" />
              ))}
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredDoctors.map((doctor) => (
                <SpecialistCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          )}
        </section>

        {/* Dynamic Section 2: Browse by Department / Specialty */}
        <section className="border-y border-[var(--color-border)] bg-[var(--color-canvas-deep)]/60 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-3xl font-bold text-[var(--color-ink)] sm:text-4xl">
                  Browse by Department
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[var(--color-muted)] sm:text-base">
                  Select a clinical specialty to compare verified consultants, fees, and earliest video or clinic openings.
                </p>
              </div>
              <Link
                href="/clinics"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-pine)] hover:underline"
              >
                Explore clinics &amp; departments
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {departments.map((dept) => {
                const IconComp = DEPT_ICONS[dept.icon] || Stethoscope;
                return (
                  <Link
                    key={dept.slug}
                    href={`/specialists?department=${encodeURIComponent(dept.name)}`}
                    className="cs-surface cs-surface-hover group flex flex-col justify-between rounded-2xl p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-pine-soft)] text-[var(--color-pine)]">
                          <IconComp className="h-5 w-5" />
                        </span>
                        <span className="tabular-mono rounded-full border border-[var(--color-border)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-muted)]">
                          {dept.doctorCount} {dept.doctorCount === 1 ? 'doctor' : 'doctors'}
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-lg font-bold text-[var(--color-ink)] group-hover:text-[var(--color-pine)]">
                        {dept.name}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-muted)]">
                        {dept.tagline}
                      </p>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-[var(--color-border)] pt-3.5 text-xs">
                      <span className="tabular-mono font-semibold text-[var(--color-ink)]">
                        {dept.minFee > 0 ? `From ৳${dept.minFee.toLocaleString()}` : 'Slots opening soon'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[var(--color-pine)]">
                        Browse
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Extra Section 1: How CareSync Works (4-Step Workflow) */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-4">
              <h2 className="font-display text-3xl font-bold text-[var(--color-ink)] sm:text-4xl">
                How CareSync Works
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted)] sm:text-base">
                Four transparent steps from initial symptom check to confirmed specialist care and digital prescription delivery.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/ai-assistant"
                  className="cs-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
                >
                  <Sparkles className="h-4 w-4" />
                  Ask AI Assistant
                </Link>
                <Link
                  href="/how-it-works"
                  className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)]"
                >
                  Full Care Guide
                </Link>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
              {WORKFLOW_STEPS.map((step, idx) => {
                const StepIcon = step.icon;
                return (
                  <div key={step.title} className="cs-surface flex flex-col justify-between rounded-2xl p-6">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-copper-soft)] text-[var(--color-copper)]">
                          <StepIcon className="h-5 w-5" />
                        </span>
                        <span className="tabular-mono text-xs font-bold text-[var(--color-muted)]">
                          Step {idx + 1}
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-lg font-bold text-[var(--color-ink)]">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Extra Section 2: Trust Metrics & Patient Feedback Slider */}
        <section className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[#0e3f3b] text-[#fcfbf8] dark:bg-[#0e1d1b]">
            <div className="grid divide-y divide-white/12 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
              {/* Trust Metrics */}
              <div className="p-8 sm:p-10 lg:col-span-5">
                <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                  Trusted Clinical Standards
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#bdd6d1]">
                  Every clinician on CareSync passes BMDC license verification before publishing availability slots.
                </p>

                <dl className="mt-8 grid grid-cols-2 gap-6">
                  <div>
                    <dt className="text-xs text-[#a5c5bf]">Consultations Completed</dt>
                    <dd className="tabular-mono mt-1 text-2xl font-bold text-white sm:text-3xl">
                      {metrics.totalConsultations.toLocaleString()}+
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#a5c5bf]">Patient Satisfaction</dt>
                    <dd className="tabular-mono mt-1 text-2xl font-bold text-[#2dd4bf] sm:text-3xl">
                      {metrics.satisfactionRate}%
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#a5c5bf]">Verified Specialists</dt>
                    <dd className="tabular-mono mt-1 text-2xl font-bold text-white sm:text-3xl">
                      {metrics.verifiedSpecialists}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#a5c5bf]">Average Rating</dt>
                    <dd className="tabular-mono mt-1 text-2xl font-bold text-[#eda060] sm:text-3xl">
                      {metrics.averageRating} / 5
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Patient Feedback Testimonial Slider */}
              <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-7">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#eda060]">
                      <BadgeCheck className="h-4 w-4" />
                      Verified Patient Feedback
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveSlide((prev) => (prev - 1 + slideCount) % slideCount)}
                        aria-label="Previous testimonial"
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white hover:bg-white/15"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveSlide((prev) => (prev + 1) % slideCount)}
                        aria-label="Next testimonial"
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white hover:bg-white/15"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {currentTestimonial ? (
                    <div className="mt-6">
                      <div className="flex items-center gap-1 text-amber-400">
                        {Array.from({ length: currentTestimonial.rating }).map((_, idx) => (
                          <Star key={idx} className="h-4 w-4 fill-current" />
                        ))}
                      </div>
                      <blockquote className="mt-4 font-display text-xl font-medium leading-relaxed text-white sm:text-2xl">
                        &ldquo;{currentTestimonial.comment}&rdquo;
                      </blockquote>
                      <div className="mt-6 flex items-center gap-3">
                        {currentTestimonial.patientImage ? (
                          <img
                            src={currentTestimonial.patientImage}
                            alt={currentTestimonial.patientName}
                            className="h-11 w-11 rounded-full border border-white/25 object-cover"
                          />
                        ) : (
                          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-sm font-bold text-white">
                            {currentTestimonial.patientName.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                        <div>
                          <p className="text-sm font-semibold text-white">{currentTestimonial.patientName}</p>
                          <p className="text-xs text-[#a9cbc5]">
                            Consulted {currentTestimonial.doctorName} • {currentTestimonial.department}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-8 text-sm text-[#bdd6d1]">Loading verified patient reviews...</p>
                  )}
                </div>

                {testimonials.length > 1 && (
                  <div className="mt-8 flex items-center gap-2">
                    {testimonials.map((t, i) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveSlide(i)}
                        aria-label={`View testimonial ${i + 1}`}
                        className={`h-2 rounded-full transition-all ${
                          i === activeSlide % slideCount ? 'w-7 bg-[#2dd4bf]' : 'w-2 bg-white/25 hover:bg-white/45'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
