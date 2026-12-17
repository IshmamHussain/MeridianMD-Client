'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Camera, Heart, Loader2, Save, User } from 'lucide-react';
import { toast } from 'sonner';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { SpecialistCard } from '@/components/specialists/SpecialistCard';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';
import type { Doctor } from '@/lib/types';

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, refreshSession, getDashboardPath } = useAuth();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [image, setImage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedDoctors, setSavedDoctors] = useState<Doctor[]>([]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setPhone(user.phone || '');
    setBio(user.bio || '');
    setImage(user.image || '');

    apiFetch<{ doctors: Doctor[] }>('/api/profile/saved-doctors')
      .then((res) => setSavedDoctors(res.doctors || []))
      .catch(() => {});
  }, [user]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Please choose an image smaller than 5MB.');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await apiFetch<{ success: boolean; url: string }>('/api/upload/image', {
        method: 'POST',
        body: formData,
      });
      setImage(res.url);
      toast.success('Avatar uploaded via ImgBB! Click Save Profile to apply.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'ImgBB avatar upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name, phone, bio, image }),
      });
      await refreshSession();
      toast.success('Your MeridianMD profile has been updated.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[var(--color-canvas)]">
        <Navbar />
        <div className="mx-auto max-w-4xl px-4 py-20 text-center text-sm text-[var(--color-muted)]">
          Restoring your MeridianMD session...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-border)] pb-6">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-[var(--color-ink)]">My Profile</h1>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Manage your personal contact information, clinical bio, and ImgBB-hosted avatar.
            </p>
          </div>
          <Link
            href={getDashboardPath(user.role)}
            className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)]"
          >
            Back to Dashboard
          </Link>
        </div>

        <form onSubmit={handleSave} className="cs-surface mt-8 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-canvas-deep)]">
              {image ? (
                <img src={image} alt={name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[var(--color-pine)]">
                  <User className="h-10 w-10" />
                </div>
              )}
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">{user.name}</h2>
              <p className="text-xs text-[var(--color-muted)]">{user.email} • Role: {user.role}</p>
              <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--color-ink)] hover:border-[var(--color-pine)]">
                {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5 text-[var(--color-pine)]" />}
                {uploading ? 'Uploading to ImgBB...' : 'Upload Avatar via ImgBB'}
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" disabled={uploading} />
              </label>
            </div>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="p-name" className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]">
                Full Name
              </label>
              <input
                id="p-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="cs-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="p-phone" className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]">
                Phone Number
              </label>
              <input
                id="p-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 17..."
                className="cs-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="p-img-url" className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]">
                Avatar Image URL (auto-filled after ImgBB upload)
              </label>
              <input
                id="p-img-url"
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://i.ibb.co/..."
                className="cs-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="p-bio" className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]">
                Personal Bio / Health Notes
              </label>
              <textarea
                id="p-bio"
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Brief bio, emergency contact, or care preferences..."
                className="cs-input w-full rounded-xl p-3.5 text-sm"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="cs-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>

        {/* Saved Specialists Wishlist Preview */}
        {savedDoctors.length > 0 && (
          <section className="mt-12">
            <div className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-rose-500" />
              <h2 className="font-display text-2xl font-bold text-[var(--color-ink)]">
                Saved Specialists ({savedDoctors.length})
              </h2>
            </div>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {savedDoctors.map((doc) => (
                <SpecialistCard key={doc.id} doctor={doc} />
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
