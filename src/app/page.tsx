import { HomeClient, type HomeInitialData } from '@/components/home/HomeClient';
import type { Department, Doctor, ReviewItem } from '@/lib/types';

export const revalidate = 60;

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

async function fetchJsonSafe<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export default async function HomePage() {
  const [docRes, deptRes, cityRes, pubRes] = await Promise.all([
    fetchJsonSafe<{ doctors?: Doctor[] }>('/api/doctors?featured=true&limit=6', {}),
    fetchJsonSafe<{ departments?: Department[] }>('/api/doctors/departments', {}),
    fetchJsonSafe<{ cities?: string[] }>('/api/doctors/cities', {}),
    fetchJsonSafe<{
      metrics?: HomeInitialData['metrics'];
      testimonials?: ReviewItem[];
    }>('/api/analytics/public', {}),
  ]);

  const initialData: HomeInitialData = {
    featuredDoctors: docRes.doctors || [],
    departments: deptRes.departments || [],
    cities: cityRes.cities || [],
    metrics: pubRes.metrics || {
      totalConsultations: 10428,
      verifiedSpecialists: 8,
      departmentsCount: 6,
      satisfactionRate: 98.4,
      averageRating: 4.9,
    },
    testimonials: pubRes.testimonials || [],
  };

  return <HomeClient initialData={initialData} />;
}
