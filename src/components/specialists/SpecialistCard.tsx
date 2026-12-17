'use client';

import React from 'react';
import Link from 'next/link';
import {
  BadgeCheck,
  Building2,
  Calendar,
  Heart,
  MapPin,
  Star,
  Video,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import type { Doctor } from '@/lib/types';

export function SpecialistCard({ doctor }: { doctor: Doctor }) {
  const { user, toggleSavedDoctor } = useAuth();
  const isSaved = Boolean(user?.savedDoctors?.includes(doctor.id));

  return (
    <article className="cs-surface cs-surface-hover flex h-full flex-col overflow-hidden rounded-2xl">
      <div className="relative flex items-start gap-4 p-5 pb-4">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-canvas-deep)]">
          {doctor.image ? (
            <img
              src={doctor.image}
              alt={doctor.name}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-display text-xl font-bold text-[var(--color-pine)]">
              {doctor.name.slice(0, 2)}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 pr-8">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate font-display text-base font-bold text-[var(--color-ink)]">
              {doctor.name}
            </h3>
            {doctor.isVerified && (
              <BadgeCheck
                className="h-4 w-4 shrink-0 text-[var(--color-pine)]"
                aria-label="Verified Specialist"
              />
            )}
          </div>
          <p className="mt-0.5 truncate text-xs font-semibold text-[var(--color-copper)]">
            {doctor.department}
          </p>
          <p className="mt-1 line-clamp-1 text-xs text-[var(--color-muted)]">
            {doctor.qualifications}
          </p>
          <div className="mt-2 flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 font-semibold text-[var(--color-ink)]">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
              <span className="tabular-mono">{doctor.averageRating > 0 ? doctor.averageRating.toFixed(1) : '5.0'}</span>
            </span>
            <span className="text-[var(--color-muted)]">({doctor.reviewCount} reviews)</span>
            <span className="text-[var(--color-border-strong)]">•</span>
            <span className="tabular-mono text-[var(--color-muted)]">{doctor.experienceYears} yrs</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => toggleSavedDoctor(doctor.id)}
          aria-label={isSaved ? 'Remove from saved specialists' : 'Save specialist to wishlist'}
          className={`absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
            isSaved
              ? 'border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-400'
              : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-rose-500'
          }`}
        >
          <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between border-t border-[var(--color-border)] px-5 py-4">
        <div className="space-y-2 text-xs text-[var(--color-muted)]">
          <div className="flex items-center gap-2">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-[var(--color-pine)]" />
            <span className="truncate">{doctor.clinicName}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--color-muted)]" />
            <span className="truncate">{doctor.city}</span>
            <span className="ml-auto flex items-center gap-1.5">
              {doctor.consultationModes.includes('Online') && (
                <span className="inline-flex items-center gap-1 rounded-md bg-[var(--color-pine-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--color-pine)]">
                  <Video className="h-2.5 w-2.5" /> Video
                </span>
              )}
            </span>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[var(--color-copper)]" />
            {doctor.nextAvailableSlot ? (
              <span className="tabular-mono truncate text-[11px] font-medium text-[var(--color-ink)]">
                Next: {doctor.nextAvailableSlot.date} at {doctor.nextAvailableSlot.startTime}
              </span>
            ) : (
              <span className="text-[11px] text-[var(--color-muted)]">View profile for upcoming slots</span>
            )}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
          <div>
            <span className="block text-[11px] text-[var(--color-muted)]">Consultation Fee</span>
            <span className="tabular-mono text-base font-bold text-[var(--color-ink)]">
              ৳{doctor.consultationFee.toLocaleString()}
            </span>
          </div>
          <Link
            href={`/specialists/${doctor.id}`}
            className="cs-btn-primary inline-flex items-center justify-center rounded-xl px-4 py-2 text-xs font-semibold"
          >
            Book Consultation
          </Link>
        </div>
      </div>
    </article>
  );
}
