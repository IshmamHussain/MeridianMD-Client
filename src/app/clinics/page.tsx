'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Building2, MapPin, Stethoscope } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { apiFetch } from '@/lib/api';
import type { Department } from '@/lib/types';

interface ClinicItem {
  name: string;
  city: string;
  address: string;
  departments: string[];
  specialistCount: number;
}

export default function ClinicsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [clinics, setClinics] = useState<ClinicItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<{ departments: Department[] }>('/api/doctors/departments', { auth: false }),
      apiFetch<{ clinics: ClinicItem[] }>('/api/doctors/cities', { auth: false }),
    ])
      .then(([d, c]) => {
        setDepartments(d.departments || []);
        setClinics(c.clinics || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="border-b border-[var(--color-border)] pb-8">
          <h1 className="font-display text-3xl font-extrabold text-[var(--color-ink)] sm:text-4xl">
            Clinics &amp; Medical Departments
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-muted)] sm:text-base">
            Explore accredited specialty departments and partner medical centers integrated with MeridianMD scheduling.
          </p>
        </div>

        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold text-[var(--color-ink)]">Clinical Departments</h2>
          {loading ? (
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="cs-surface h-44 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {departments.map((dept) => (
                <div key={dept.slug} className="cs-surface cs-surface-hover flex flex-col justify-between rounded-2xl p-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-pine-soft)] text-[var(--color-pine)]">
                        <Stethoscope className="h-5 w-5" />
                      </span>
                      <span className="tabular-mono text-xs font-semibold text-[var(--color-muted)]">
                        {dept.doctorCount} verified
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-[var(--color-ink)]">{dept.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">{dept.description}</p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-[var(--color-border)] pt-4 text-xs">
                    <span className="tabular-mono font-semibold text-[var(--color-ink)]">
                      {dept.minFee > 0 ? `From ৳${dept.minFee.toLocaleString()}` : 'Check schedule'}
                    </span>
                    <Link
                      href={`/specialists?department=${encodeURIComponent(dept.name)}`}
                      className="inline-flex items-center gap-1 font-semibold text-[var(--color-pine)] hover:underline"
                    >
                      View doctors <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold text-[var(--color-ink)]">Partner Clinics &amp; Diagnostic Centers</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {clinics.map((clinic) => (
              <div key={clinic.name} className="cs-surface flex flex-col justify-between rounded-2xl p-6">
                <div>
                  <div className="flex items-center gap-2 text-[var(--color-pine)]">
                    <Building2 className="h-5 w-5" />
                    <h3 className="font-display text-lg font-bold text-[var(--color-ink)]">{clinic.name}</h3>
                  </div>
                  <p className="mt-2 flex items-start gap-1.5 text-xs text-[var(--color-muted)]">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-copper)]" />
                    <span>{clinic.address}</span>
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {clinic.departments.map((d) => (
                      <span
                        key={d}
                        className="rounded-lg bg-[var(--color-pine-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-pine)]"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[var(--color-border)] pt-3.5 text-xs">
                  <span className="tabular-mono text-[var(--color-muted)]">
                    {clinic.specialistCount} resident {clinic.specialistCount === 1 ? 'specialist' : 'specialists'}
                  </span>
                  <Link
                    href={`/specialists?city=${encodeURIComponent(clinic.city)}`}
                    className="font-semibold text-[var(--color-pine)] hover:underline"
                  >
                    Explore in {clinic.city}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
