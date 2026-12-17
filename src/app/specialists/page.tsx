'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight, Filter, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { SpecialistCard } from '@/components/specialists/SpecialistCard';
import { apiFetch } from '@/lib/api';
import type { Department, Doctor } from '@/lib/types';

function SpecialistsCatalogInner() {
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [department, setDepartment] = useState(searchParams.get('department') || 'all');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [mode, setMode] = useState(searchParams.get('mode') || '');
  const [minFee, setMinFee] = useState('');
  const [maxFee, setMaxFee] = useState('');
  const [sort, setSort] = useState('rating_desc');
  const [page, setPage] = useState(1);

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 6, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<{ departments: Department[] }>('/api/doctors/departments', { auth: false }),
      apiFetch<{ cities: string[] }>('/api/doctors/cities', { auth: false }),
    ])
      .then(([deptRes, cityRes]) => {
        setDepartments(deptRes.departments || []);
        setCities(cityRes.cities || []);
      })
      .catch(() => {});
  }, []);

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (department && department !== 'all') params.set('department', department);
      if (city.trim()) params.set('location', city.trim());
      if (mode) params.set('mode', mode);
      if (minFee) params.set('minFee', minFee);
      if (maxFee) params.set('maxFee', maxFee);
      params.set('sort', sort);
      params.set('page', String(page));
      params.set('limit', '6');

      const data = await apiFetch<{
        doctors: Doctor[];
        pagination: { total: number; page: number; limit: number; totalPages: number };
      }>(`/api/doctors?${params.toString()}`, { auth: false });

      setDoctors(data.doctors || []);
      setPagination(data.pagination || { total: 0, page: 1, limit: 6, totalPages: 1 });
    } catch {
      setDoctors([]);
    } finally {
      setLoading(false);
    }
  }, [search, department, city, mode, minFee, maxFee, sort, page]);

  useEffect(() => {
    const timer = setTimeout(fetchDoctors, 180);
    return () => clearTimeout(timer);
  }, [fetchDoctors]);

  const resetFilters = () => {
    setSearch('');
    setDepartment('all');
    setCity('');
    setMode('');
    setMinFee('');
    setMaxFee('');
    setSort('rating_desc');
    setPage(1);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-8 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[var(--color-ink)] sm:text-4xl">
            Find Medical Specialists
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-muted)] sm:text-base">
            Filter BMDC-verified specialists by department, city, consultation fee, and consultation mode with live server-side pagination.
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-[var(--color-muted)]">
          <SlidersHorizontal className="h-4 w-4 text-[var(--color-pine)]" />
          <span className="tabular-mono font-semibold text-[var(--color-ink)]">{pagination.total}</span>
          <span>verified specialists available</span>
        </div>
      </div>

      {/* Compound Multi-Field Filter Bar */}
      <section className="cs-surface mt-8 rounded-2xl p-5" aria-label="Specialist search filters">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Doctor name, clinic, or condition..."
              className="cs-input w-full rounded-xl py-2.5 pl-10 pr-3 text-sm"
            />
          </div>

          <div className="lg:col-span-2">
            <select
              value={department}
              onChange={(e) => {
                setDepartment(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by department"
              className="cs-input w-full rounded-xl px-3 py-2.5 text-sm"
            >
              <option value="all">All Departments</option>
              {departments.map((d) => (
                <option key={d.slug} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by location"
              className="cs-input w-full rounded-xl px-3 py-2.5 text-sm"
            >
              <option value="">All Locations</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2 lg:col-span-2">
            <input
              type="number"
              min="0"
              placeholder="Min ৳"
              value={minFee}
              onChange={(e) => {
                setMinFee(e.target.value);
                setPage(1);
              }}
              className="cs-input tabular-mono w-full rounded-xl px-3 py-2.5 text-sm"
              aria-label="Minimum consultation fee"
            />
            <input
              type="number"
              min="0"
              placeholder="Max ৳"
              value={maxFee}
              onChange={(e) => {
                setMaxFee(e.target.value);
                setPage(1);
              }}
              className="cs-input tabular-mono w-full rounded-xl px-3 py-2.5 text-sm"
              aria-label="Maximum consultation fee"
            />
          </div>

          <div className="lg:col-span-2">
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort specialists"
              className="cs-input w-full rounded-xl px-3 py-2.5 text-sm"
            >
              <option value="rating_desc">Top Rated</option>
              <option value="fee_asc">Fee: Low to High</option>
              <option value="fee_desc">Fee: High to Low</option>
              <option value="experience_desc">Most Experienced</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-muted)]">
              <Filter className="h-3.5 w-3.5" /> Mode:
            </span>
            {['', 'Online', 'In-Person'].map((m) => (
              <button
                key={m || 'all'}
                type="button"
                onClick={() => {
                  setMode(m);
                  setPage(1);
                }}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                  mode === m
                    ? 'bg-[var(--color-pine)] text-white dark:bg-[#2dd4bf] dark:text-[#071917]'
                    : 'border border-[var(--color-border)] bg-[var(--color-surface-elevated)] text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                {m || 'All Modes'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-copper)] hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        </div>
      </section>

      {/* Results Grid */}
      {loading ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="cs-surface h-64 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : doctors.length === 0 ? (
        <div className="cs-surface mt-10 rounded-3xl p-12 text-center">
          <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">No matching specialists found</h2>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            Try widening your fee range, clearing the city filter, or resetting filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="cs-btn-primary mt-5 rounded-xl px-5 py-2.5 text-sm font-semibold"
          >
            Show All Specialists
          </button>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => (
              <SpecialistCard key={doctor.id} doctor={doctor} />
            ))}
          </div>

          {/* Server-Side Pagination Controls */}
          <div className="mt-10 flex items-center justify-between border-t border-[var(--color-border)] pt-6">
            <p className="text-xs text-[var(--color-muted)]">
              Page <span className="tabular-mono font-semibold text-[var(--color-ink)]">{pagination.page}</span> of{' '}
              <span className="tabular-mono font-semibold text-[var(--color-ink)]">{pagination.totalPages}</span>
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)] disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </main>
  );
}

export default function SpecialistsPage() {
  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <Navbar />
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16 text-sm text-[var(--color-muted)]">Loading specialists...</div>}>
        <SpecialistsCatalogInner />
      </Suspense>
      <Footer />
    </div>
  );
}
