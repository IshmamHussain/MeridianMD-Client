'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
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
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Heart,
  MapPin,
  Search,
  Sparkles,
  Star,
  Stethoscope,
  Video,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { SpecialistCard } from '@/components/specialists/SpecialistCard';
import { WavyCoastDivider } from '@/components/ui/StatusBadge';
import { apiFetch } from '@/lib/api';
import type { Department, Doctor, ReviewItem } from '@/lib/types';

const DEPT_THEMES: Record<
  string,
  {
    bg: string;
    border: string;
    badgeBg: string;
    arrowBg: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  cardiology: {
    bg: 'bg-[#fde5df] dark:bg-[#381f1b]',
    border: 'border-[#f49d8d] dark:border-[#7b3a30]',
    badgeBg: 'bg-[#ff705d] text-[#2c2e2a]',
    arrowBg: 'bg-[#ff705d] text-[#2c2e2a]',
    icon: Heart,
  },
  pediatrics: {
    bg: 'bg-[#fdf7d2] dark:bg-[#312d16]',
    border: 'border-[#e7cf42] dark:border-[#6e6220]',
    badgeBg: 'bg-[#f5e211] text-[#2c2e2a]',
    arrowBg: 'bg-[#f5e211] text-[#2c2e2a]',
    icon: Baby,
  },
  dermatology: {
    bg: 'bg-[#e3f2df] dark:bg-[#1f3322]',
    border: 'border-[#8ac88c] dark:border-[#3c6e41]',
    badgeBg: 'bg-[#68b96a] text-[#1a261b]',
    arrowBg: 'bg-[#68b96a] text-[#1a261b]',
    icon: Sparkles,
  },
  neurology: {
    bg: 'bg-[#dff0fb] dark:bg-[#172b3a]',
    border: 'border-[#7ec0eb] dark:border-[#2e6288]',
    badgeBg: 'bg-[#4fa6e3] text-[#14202b]',
    arrowBg: 'bg-[#4fa6e3] text-[#14202b]',
    icon: Brain,
  },
  orthopedics: {
    bg: 'bg-[#f5e6fd] dark:bg-[#2e2036]',
    border: 'border-[#d89ef5] dark:border-[#694080]',
    badgeBg: 'bg-[#ebc1ff] text-[#2c2e2a]',
    arrowBg: 'bg-[#ebc1ff] text-[#2c2e2a]',
    icon: Bone,
  },
  'general-medicine': {
    bg: 'bg-[#ece6d5] dark:bg-[#232922]',
    border: 'border-[#c5bea8] dark:border-[#495547]',
    badgeBg: 'bg-[#8ed462] text-[#1c261c]',
    arrowBg: 'bg-[#8ed462] text-[#1c261c]',
    icon: Stethoscope,
  },
};

const WORKFLOW_STEPS = [
  {
    title: 'Find Your Specialist',
    description:
      'Filter BMDC-verified clinicians by department, city, fee range, or ask MeridianMD AI Health Triage to guide you.',
    icon: Search,
    bg: 'bg-[#fdf7d2] dark:bg-[#2c2814]',
    chip: 'bg-[#f5e211] text-[#2c2e2a]',
  },
  {
    title: 'Pick a Guaranteed Slot',
    description:
      'Reserve an In-Person clinic visit or HD Video room. Atomic slot locking guarantees zero double-bookings.',
    icon: CalendarCheck,
    bg: 'bg-[#e3f2df] dark:bg-[#1d3020]',
    chip: 'bg-[#68b96a] text-[#141a15]',
  },
  {
    title: 'Instant Payment Verification',
    description:
      'Complete checkout through Stripe Checkout with immediate booking confirmation and a downloadable PDF invoice.',
    icon: CreditCard,
    bg: 'bg-[#fde5df] dark:bg-[#331e1a]',
    chip: 'bg-[#ff705d] text-white',
  },
  {
    title: 'Consult & Digital Rx',
    description:
      'Meet your doctor on time, receive a signed digital prescription with clinical notes, and download anytime.',
    icon: Video,
    bg: 'bg-[#dff0fb] dark:bg-[#172836]',
    chip: 'bg-[#4fa6e3] text-[#14202b]',
  },
];

export interface PublicMetrics {
  totalConsultations: number;
  verifiedSpecialists: number;
  departmentsCount: number;
  satisfactionRate: number;
  averageRating: number;
}

export interface HomeInitialData {
  featuredDoctors: Doctor[];
  departments: Department[];
  cities: string[];
  metrics: PublicMetrics;
  testimonials: ReviewItem[];
}

export function HomeClient({ initialData }: { initialData?: HomeInitialData }) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [cityQuery, setCityQuery] = useState('');
  const [featuredDoctors, setFeaturedDoctors] = useState<Doctor[]>(initialData?.featuredDoctors || []);
  const [departments, setDepartments] = useState<Department[]>(initialData?.departments || []);
  const [cities, setCities] = useState<string[]>(initialData?.cities || []);
  const [metrics, setMetrics] = useState<PublicMetrics>(
    initialData?.metrics || {
      totalConsultations: 10428,
      verifiedSpecialists: 8,
      departmentsCount: 6,
      satisfactionRate: 98.4,
      averageRating: 4.9,
    }
  );
  const [testimonials, setTestimonials] = useState<ReviewItem[]>(initialData?.testimonials || []);
  const [activeSlide, setActiveSlide] = useState(0);
  const hasServerSeed = Boolean(initialData && (initialData.featuredDoctors.length > 0 || initialData.departments.length > 0));
  const [loading, setLoading] = useState(!hasServerSeed);

  useEffect(() => {
    if (hasServerSeed) return;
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
        // graceful fallback
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [hasServerSeed]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (cityQuery.trim()) params.set('city', cityQuery.trim());
    router.push(`/specialists${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const slideCount = Math.max(1, testimonials.length);
  const currentTestimonial = testimonials[activeSlide % slideCount];

  // Order departments so Cardiology, Pediatrics, Dermatology, Neurology lead cleanly like the approved comp
  const orderedDepartments = [...departments].sort((a, b) => {
    const order = ['cardiology', 'pediatrics', 'dermatology', 'neurology', 'orthopedics', 'general-medicine'];
    const ia = order.indexOf(a.slug);
    const ib = order.indexOf(b.slug);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      {/* First-Viewport Botanical Sanctuary Wrapper (Coastline Lobes sit seamlessly behind Navbar + Hero) */}
      <div className="relative overflow-hidden">
        {/* Sweeping Top-Right Botanical Green Headland */}
        <svg
          viewBox="0 0 760 660"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-4 z-0 hidden h-[640px] w-[54%] max-w-[780px] text-[#68b96a] dark:text-[#2a542d] lg:block"
          preserveAspectRatio="none"
        >
          <path
            d="M230 0H760V560C670 615 545 645 435 612C330 580 265 510 190 480C85 438 18 355 58 245C88 162 195 145 228 72C242 40 236 16 230 0Z"
            fill="currentColor"
          />
        </svg>

        {/* Bottom-Left Pond Blue Corner Coastline Lobe */}
        <svg
          viewBox="0 0 240 220"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 -left-10 z-0 hidden h-48 w-44 text-[#4fa6e3] dark:text-[#245980] md:block"
        >
          <path
            d="M0 18C52 24 84 62 114 106C146 152 196 172 220 220H0V18Z"
            fill="currentColor"
          />
        </svg>

        {/* Bottom-Right Coral Corner Coastline Lobe */}
        <svg
          viewBox="0 0 240 220"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 -right-8 z-0 hidden h-48 w-44 text-[#ff705d] dark:text-[#7c352c] md:block"
        >
          <path
            d="M240 30C188 46 154 96 112 138C76 174 42 190 22 220H240V30Z"
            fill="currentColor"
          />
        </svg>

        <Navbar overlay />

        {/* Hero Section */}
        <section className="relative z-10 mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6 lg:px-8 lg:pb-14 lg:pt-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
            {/* Left Copy & Capsule Controls */}
            <motion.div
              initial={{ opacity: 0.01, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <h1 className="font-display text-5xl font-extrabold leading-[0.96] tracking-[-0.045em] text-[var(--color-ink)] sm:text-6xl lg:text-[4.25rem]">
                Specialist care that feels human.
              </h1>
              <p className="mt-5 max-w-lg text-base font-medium leading-relaxed text-[var(--color-muted)] sm:text-lg">
                Same-day Video or Clinic slots with verified doctors
              </p>

              {/* Paired Organic Capsule Inputs + Sun Yellow & Coral Capsule CTAs */}
              <form onSubmit={handleHeroSearch} className="mt-7 max-w-xl space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Specialty Search"
                      aria-label="Specialty Search"
                      className="cs-input w-full rounded-full py-3.5 pl-11 pr-4 text-sm font-medium placeholder:text-[var(--color-muted)]"
                    />
                  </div>

                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
                    <select
                      value={cityQuery}
                      onChange={(e) => setCityQuery(e.target.value)}
                      aria-label="Select City"
                      className="cs-input w-full appearance-none rounded-full py-3.5 pl-11 pr-10 text-sm font-medium"
                    >
                      <option value="">All Cities</option>
                      {(cities.length ? cities : ['Dhaka', 'Chattogram', 'Sylhet']).map((c) => (
                        <option key={c} value={c} className="bg-[var(--color-surface)] text-[var(--color-ink)]">
                          {c}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="submit"
                    className="cs-pill-sun group inline-flex items-center gap-3 py-2 pl-6 pr-2 text-sm font-bold shadow-xs"
                  >
                    Book a Specialist
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2c2e2a] text-[#faf7ee] transition-transform duration-300 group-hover:translate-x-1">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </button>

                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-muted)]">
                    <BadgeCheck className="h-4 w-4 text-[#68b96a]" />
                    BMDC-verified doctors • Instant slot lock
                  </span>
                </div>
              </form>
            </motion.div>

            {/* Right Organic Pebble Consultation Plate */}
            <motion.div
              initial={{ opacity: 0.01, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex justify-center lg:col-span-6 lg:justify-end"
            >
              {/* Inline SVG organic pebble clipPath matching the approved Botanical Care Sanctuary comp */}
              <svg width="0" height="0" className="absolute" aria-hidden="true">
                <defs>
                  <clipPath id="meridian-hero-pebble" clipPathUnits="objectBoundingBox">
                    <path d="M 0.52,0.03 C 0.78,0.01 0.98,0.22 0.99,0.50 C 1.00,0.77 0.81,0.97 0.54,0.98 C 0.28,0.99 0.04,0.86 0.02,0.56 C -0.01,0.27 0.22,0.05 0.52,0.03 Z" />
                  </clipPath>
                </defs>
              </svg>

              <div className="relative w-full max-w-[540px]">
                {/* Mobile green backing lobe */}
                <div className="absolute -inset-4 rounded-[46%_54%_48%_52%/44%_50%_50%_56%] bg-[#68b96a] dark:bg-[#2a542d] lg:hidden" />

                <div
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[#ece6d5] dark:bg-[#1f2921]"
                  style={{ clipPath: 'url(#meridian-hero-pebble)' }}
                >
                  <Image
                    src="/images/hero-consultation.png"
                    alt="MeridianMD specialist consulting warmly with a patient"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 540px"
                    className="object-cover object-center"
                  />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Dynamic Section 2 (Anchored at the Fold): Browse by Department */}
          <div className="mt-14 lg:mt-16">
            <WavyCoastDivider label="Browse by Department" />

            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(orderedDepartments.length ? orderedDepartments.slice(0, 4) : []).map((dept) => {
                const theme = DEPT_THEMES[dept.slug] || DEPT_THEMES['general-medicine'];
                const IconComp = theme.icon;
                return (
                  <Link
                    key={dept.slug}
                    href={`/specialists?department=${encodeURIComponent(dept.name)}`}
                    className={`group flex items-center justify-between gap-3 rounded-[22px] border px-4 py-3.5 transition-all duration-300 hover:-translate-y-1 ${theme.bg} ${theme.border}`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${theme.badgeBg}`}>
                        <IconComp className="h-5 w-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-display text-sm font-bold text-[var(--color-ink)]">
                          {dept.name}
                        </span>
                        <span className="tabular-mono block text-[11px] text-[var(--color-muted)]">
                          {dept.doctorCount} verified • {dept.minFee > 0 ? `৳${dept.minFee}` : 'Open'}
                        </span>
                      </span>
                    </span>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-transform duration-300 group-hover:translate-x-0.5 ${theme.arrowBg}`}
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                );
              })}
            </div>

            {orderedDepartments.length > 4 && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:mx-auto lg:max-w-2xl">
                {orderedDepartments.slice(4).map((dept) => {
                  const theme = DEPT_THEMES[dept.slug] || DEPT_THEMES['general-medicine'];
                  const IconComp = theme.icon;
                  return (
                    <Link
                      key={dept.slug}
                      href={`/specialists?department=${encodeURIComponent(dept.name)}`}
                      className={`group flex items-center justify-between gap-3 rounded-[22px] border px-4 py-3.5 transition-all duration-300 hover:-translate-y-1 ${theme.bg} ${theme.border}`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${theme.badgeBg}`}>
                          <IconComp className="h-5 w-5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-display text-sm font-bold text-[var(--color-ink)]">
                            {dept.name}
                          </span>
                          <span className="tabular-mono block text-[11px] text-[var(--color-muted)]">
                            {dept.doctorCount} verified • {dept.minFee > 0 ? `৳${dept.minFee}` : 'Open'}
                          </span>
                        </span>
                      </span>
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-transform duration-300 group-hover:translate-x-0.5 ${theme.arrowBg}`}
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      <main>
        {/* Dynamic Section 1: Featured Medical Specialists */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-3xl font-extrabold text-[var(--color-ink)] sm:text-4xl">
                Featured Medical Specialists
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[var(--color-muted)] sm:text-base">
                Top-rated BMDC-verified physicians fetched live from MeridianMD, with transparent BDT fees and collision-proof slots.
              </p>
            </div>
            <Link
              href="/specialists"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--color-ink)] px-5 py-2 text-xs font-bold text-[var(--color-ink)] transition-colors hover:bg-[var(--color-ink)] hover:text-[var(--color-canvas)]"
            >
              View All Specialists
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="cs-surface h-64 animate-pulse rounded-[26px]" />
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

        {/* Extra Section 1: How MeridianMD Works (4-Step Workflow) */}
        <section id="how-it-works" className="scroll-mt-20 border-y border-[var(--color-border)] bg-[var(--color-surface)]/70 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <WavyCoastDivider label="How MeridianMD Works" />
            <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-[var(--color-muted)] sm:text-base">
              Four effortless steps from symptom triage to confirmed specialist booking and signed digital prescriptions.
            </p>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_STEPS.map((step, idx) => {
                const StepIcon = step.icon;
                return (
                  <div
                    key={step.title}
                    className={`flex flex-col justify-between rounded-[26px] border border-[var(--color-border)] p-6 ${step.bg}`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className={`flex h-11 w-11 items-center justify-center rounded-full ${step.chip}`}>
                          <StepIcon className="h-5 w-5" />
                        </span>
                        <span className="tabular-mono text-xs font-bold text-[var(--color-muted)]">
                          Step {idx + 1}
                        </span>
                      </div>
                      <h3 className="mt-5 font-display text-lg font-bold text-[var(--color-ink)]">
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
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-[34px] border border-[var(--color-border)] bg-[#232822] text-[#f3efe4] dark:bg-[#111712]">
            <div className="grid divide-y divide-white/10 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
              <div className="p-8 sm:p-10 lg:col-span-5">
                <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                  Trusted by patients &amp; verified clinicians
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#c6ccc1]">
                  Every specialist is license-verified by MeridianMD Administrators before opening consultation slots.
                </p>

                <dl className="mt-8 grid grid-cols-2 gap-6">
                  <div>
                    <dt className="text-xs text-[#aeb6a9]">Consultations Completed</dt>
                    <dd className="tabular-mono mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                      {metrics.totalConsultations.toLocaleString()}+
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#aeb6a9]">Patient Satisfaction</dt>
                    <dd className="tabular-mono mt-1 text-2xl font-extrabold text-[#8ed462] sm:text-3xl">
                      {metrics.satisfactionRate}%
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#aeb6a9]">Verified Specialists</dt>
                    <dd className="tabular-mono mt-1 text-2xl font-extrabold text-[#f5e211] sm:text-3xl">
                      {metrics.verifiedSpecialists}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#aeb6a9]">Average Rating</dt>
                    <dd className="tabular-mono mt-1 text-2xl font-extrabold text-[#ff705d] sm:text-3xl">
                      {metrics.averageRating} / 5
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-7">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#8ed462]">
                      <BadgeCheck className="h-4 w-4" />
                      Verified Patient Feedback
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveSlide((prev) => (prev - 1 + slideCount) % slideCount)}
                        aria-label="Previous testimonial"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/6 text-white hover:bg-white/15"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveSlide((prev) => (prev + 1) % slideCount)}
                        aria-label="Next testimonial"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/6 text-white hover:bg-white/15"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {currentTestimonial ? (
                    <div className="mt-6">
                      <div className="flex items-center gap-1 text-[#f5e211]">
                        {Array.from({ length: currentTestimonial.rating }).map((_, idx) => (
                          <Star key={idx} className="h-4 w-4 fill-current" />
                        ))}
                      </div>
                      <blockquote className="mt-4 font-display text-xl font-semibold leading-relaxed text-white sm:text-2xl">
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
                          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#68b96a] text-sm font-bold text-[#141a15]">
                            {currentTestimonial.patientName.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                        <div>
                          <p className="text-sm font-bold text-white">{currentTestimonial.patientName}</p>
                          <p className="text-xs text-[#c6ccc1]">
                            Consulted {currentTestimonial.doctorName} • {currentTestimonial.department}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-8 text-sm text-[#c6ccc1]">Loading verified patient reviews...</p>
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
                          i === activeSlide % slideCount ? 'w-8 bg-[#f5e211]' : 'w-2 bg-white/25 hover:bg-white/45'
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
