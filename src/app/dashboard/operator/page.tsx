'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  FileText,
  Pencil,
  Plus,
  Stethoscope,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { apiFetch } from '@/lib/api';
import { downloadPrescriptionPdf } from '@/lib/pdf';
import type { Appointment, Doctor, PrescriptionMedication, SlotItem } from '@/lib/types';

interface OperatorAnalytics {
  summary: {
    totalRevenue: number;
    totalAppointments: number;
    completedAppointments: number;
    confirmedAppointments: number;
    pendingAppointments: number;
    cancelledAppointments: number;
    averageRating: number;
    totalReviews: number;
  };
  monthlyVolume: { month: string; appointments: number; revenue: number; completed: number }[];
  modeBreakdown: { mode: string; count: number; revenue: number }[];
}

function OperatorDashboardInner() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'analytics');

  const [doctorProfile, setDoctorProfile] = useState<Doctor | null>(null);
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [analytics, setAnalytics] = useState<OperatorAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  // Create Slot form
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const [slotDate, setSlotDate] = useState(tomorrow);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('10:30');
  const [slotFee, setSlotFee] = useState('1500');
  const [slotMode, setSlotMode] = useState<'In-Person' | 'Online'>('Online');
  const [slotNote, setSlotNote] = useState('');
  const [slotBusy, setSlotBusy] = useState(false);
  const [editingSlotId, setEditingSlotId] = useState<string | null>(null);
  const [deleteSlotTarget, setDeleteSlotTarget] = useState<SlotItem | null>(null);

  // Prescription Modal state
  const [rxTarget, setRxTarget] = useState<Appointment | null>(null);
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [meds, setMeds] = useState<PrescriptionMedication[]>([
    { name: '', dosage: '1 tablet', frequency: 'Twice daily', duration: '7 days', instructions: 'After meals' },
  ]);
  const [rxBusy, setRxBusy] = useState(false);

  // Specialist Profile form
  const [profForm, setProfForm] = useState({
    department: 'Cardiology',
    specialtyTitle: '',
    clinicName: '',
    city: 'Dhaka',
    address: '',
    consultationFee: '1500',
    experienceYears: '5',
    qualifications: '',
    licenseNumber: '',
    licenseDocumentUrl: '',
    bio: '',
  });
  const [profBusy, setProfBusy] = useState(false);
  const [uploadingLicense, setUploadingLicense] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [profRes, slotsRes, apptsRes, analyticsRes] = await Promise.all([
        apiFetch<{ doctor: Doctor | null }>('/api/doctors/me/profile'),
        apiFetch<{ slots: SlotItem[] }>('/api/slots/mine'),
        apiFetch<{ appointments: Appointment[] }>('/api/appointments'),
        apiFetch<OperatorAnalytics & { success: boolean }>('/api/analytics/operator'),
      ]);

      setDoctorProfile(profRes.doctor);
      if (profRes.doctor) {
        setSlotFee(String(profRes.doctor.consultationFee || 1500));
        setProfForm({
          department: profRes.doctor.department,
          specialtyTitle: profRes.doctor.specialtyTitle,
          clinicName: profRes.doctor.clinicName,
          city: profRes.doctor.city,
          address: profRes.doctor.address,
          consultationFee: String(profRes.doctor.consultationFee),
          experienceYears: String(profRes.doctor.experienceYears),
          qualifications: profRes.doctor.qualifications,
          licenseNumber: profRes.doctor.licenseNumber,
          licenseDocumentUrl: profRes.doctor.licenseDocumentUrl || '',
          bio: profRes.doctor.bio,
        });
      }
      setSlots(slotsRes.slots || []);
      setAppointments(apptsRes.appointments || []);
      setAnalytics(analyticsRes);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to load specialist workspace.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const resetSlotForm = () => {
    setEditingSlotId(null);
    setSlotDate(tomorrow);
    setStartTime('10:00');
    setEndTime('10:30');
    setSlotFee(String(doctorProfile?.consultationFee || 1500));
    setSlotMode('Online');
    setSlotNote('');
  };

  const handleStartEditSlot = (slot: SlotItem) => {
    setEditingSlotId(slot.id);
    setSlotDate(slot.date);
    setStartTime(slot.startTime);
    setEndTime(slot.endTime);
    setSlotFee(String(slot.fee));
    setSlotMode(slot.mode);
    setSlotNote(slot.locationNote || '');
  };

  const handleCreateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setSlotBusy(true);
    try {
      const payload = {
        date: slotDate,
        startTime,
        endTime,
        fee: Number(slotFee),
        mode: slotMode,
        locationNote: slotNote,
      };
      if (editingSlotId) {
        const res = await apiFetch<{ slot: SlotItem; message: string }>(`/api/slots/${editingSlotId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        setSlots((prev) =>
          prev
            .map((s) => (s.id === editingSlotId ? res.slot : s))
            .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))
        );
        toast.success(res.message);
        resetSlotForm();
      } else {
        const res = await apiFetch<{ slot: SlotItem; message: string }>('/api/slots', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setSlots((prev) =>
          [...prev, res.slot].sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))
        );
        toast.success(res.message);
        setSlotNote('');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : editingSlotId ? 'Could not update slot.' : 'Could not publish slot.');
    } finally {
      setSlotBusy(false);
    }
  };

  const handleDeleteSlot = async () => {
    if (!deleteSlotTarget) return;
    try {
      await apiFetch(`/api/slots/${deleteSlotTarget.id}`, { method: 'DELETE' });
      setSlots((prev) => prev.filter((s) => s.id !== deleteSlotTarget.id));
      toast.success('Consultation slot removed.');
      setDeleteSlotTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not remove slot.');
    }
  };

  const handleUpdateStatus = async (apptId: string, status: Appointment['status'], attended?: boolean) => {
    const prevList = appointments;
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === apptId
          ? { ...a, status, ...(typeof attended === 'boolean' ? { attended } : {}) }
          : a
      )
    );
    try {
      const res = await apiFetch<{ appointment: Appointment; message: string }>(`/api/appointments/${apptId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, ...(typeof attended === 'boolean' ? { attended } : {}) }),
      });
      setAppointments((prev) => prev.map((a) => (a.id === apptId ? res.appointment : a)));
      toast.success(res.message);
    } catch (err) {
      setAppointments(prevList);
      toast.error(err instanceof Error ? err.message : 'Unable to update appointment status.');
    }
  };

  const handleIssuePrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rxTarget) return;
    const validMeds = meds.filter((m) => m.name.trim());
    if (!diagnosis.trim() || validMeds.length === 0) {
      toast.error('Please enter a diagnosis and at least one medication.');
      return;
    }

    setRxBusy(true);
    try {
      const res = await apiFetch<{ appointment: Appointment; message: string }>(
        `/api/appointments/${rxTarget.id}/prescription`,
        {
          method: 'POST',
          body: JSON.stringify({
            diagnosis: diagnosis.trim(),
            medications: validMeds,
            consultationNotes: notes.trim(),
            followUpDate,
          }),
        }
      );
      setAppointments((prev) => prev.map((a) => (a.id === rxTarget.id ? res.appointment : a)));
      toast.success(res.message);
      setRxTarget(null);
      setDiagnosis('');
      setNotes('');
      setFollowUpDate('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to issue prescription.');
    } finally {
      setRxBusy(false);
    }
  };

  const handleUploadLicense = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLicense(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await apiFetch<{ url: string }>('/api/upload/image', { method: 'POST', body: fd });
      setProfForm((p) => ({ ...p, licenseDocumentUrl: res.url }));
      toast.success('Medical license uploaded via ImgBB!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingLicense(false);
    }
  };

  const handleSaveDoctorProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfBusy(true);
    try {
      const res = await apiFetch<{ doctor: Doctor; message: string }>('/api/doctors/me/profile', {
        method: 'PUT',
        body: JSON.stringify({
          ...profForm,
          consultationFee: Number(profForm.consultationFee),
          experienceYears: Number(profForm.experienceYears),
        }),
      });
      setDoctorProfile(res.doctor);
      toast.success(res.message);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save clinical profile.');
    } finally {
      setProfBusy(false);
    }
  };

  const activeQueueCount = appointments.filter((a) => ['Pending', 'Confirmed', 'In-Progress'].includes(a.status)).length;

  return (
    <DashboardShell
      allowedRoles={['operator', 'admin']}
      title="Specialist Operator Workbench"
      subtitle={
        doctorProfile
          ? `${doctorProfile.name} • ${doctorProfile.department} • ${doctorProfile.clinicName}`
          : 'Complete your clinical profile to start publishing availability slots.'
      }
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'analytics', label: 'Analytics & Earnings', icon: BarChart3 },
        { id: 'queue', label: 'My Patients Queue', icon: ClipboardList, badge: activeQueueCount },
        { id: 'slots', label: 'Manage Schedule & Slots', icon: CalendarClock },
        { id: 'profile', label: 'Clinical Profile & License', icon: Stethoscope },
      ]}
    >
      {!loading && !doctorProfile && (
        <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
          Your specialist profile is not configured yet. Complete the <strong>Clinical Profile &amp; License</strong> tab so MeridianMD Admin can verify your account and unlock slot publishing.
        </div>
      )}

      {/* Analytics & Earnings Tab (Challenge 1 Aggregation) */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="cs-surface rounded-2xl p-5">
              <p className="text-xs text-[var(--color-muted)]">Total Revenue (Paid)</p>
              <p className="tabular-mono mt-1.5 text-2xl font-extrabold text-[var(--color-pine)]">
                ৳{(analytics?.summary.totalRevenue || 0).toLocaleString()}
              </p>
            </div>
            <div className="cs-surface rounded-2xl p-5">
              <p className="text-xs text-[var(--color-muted)]">Total Appointments</p>
              <p className="tabular-mono mt-1.5 text-2xl font-extrabold text-[var(--color-ink)]">
                {analytics?.summary.totalAppointments || 0}
              </p>
            </div>
            <div className="cs-surface rounded-2xl p-5">
              <p className="text-xs text-[var(--color-muted)]">Completed Consultations</p>
              <p className="tabular-mono mt-1.5 text-2xl font-extrabold text-[var(--color-ink)]">
                {analytics?.summary.completedAppointments || 0}
              </p>
            </div>
            <div className="cs-surface rounded-2xl p-5">
              <p className="text-xs text-[var(--color-muted)]">Patient Feedback Score</p>
              <p className="tabular-mono mt-1.5 text-2xl font-extrabold text-[var(--color-copper)]">
                {(analytics?.summary.averageRating || 0).toFixed(2)} / 5
              </p>
            </div>
          </div>

          <div className="cs-surface rounded-3xl p-6">
            <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">
              Monthly Revenue &amp; Consultation Volume (MongoDB Aggregation)
            </h2>
            <p className="mt-1 text-xs text-[var(--color-muted)]">
              Computed live from <code className="tabular-mono">GET /api/analytics/operator</code> using <code className="tabular-mono">$match → $group → $project</code>.
            </p>
            <div className="mt-6 h-72 w-full">
              {analytics && analytics.monthlyVolume.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.monthlyVolume}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" strokeOpacity={0.5} />
                    <XAxis dataKey="month" tick={{ fill: 'var(--color-muted)', fontSize: 12 }} axisLine={{ stroke: 'var(--color-border)' }} tickLine={false} />
                    <YAxis tick={{ fill: 'var(--color-muted)', fontSize: 12 }} axisLine={{ stroke: 'var(--color-border)' }} tickLine={false} />
                    <Tooltip
                      cursor={{ fill: 'rgba(104, 185, 106, 0.12)' }}
                      contentStyle={{
                        backgroundColor: 'var(--color-surface-elevated)',
                        borderColor: 'var(--color-border)',
                        borderRadius: '12px',
                        color: 'var(--color-ink)',
                        fontSize: '12px',
                      }}
                      labelStyle={{ color: 'var(--color-ink)', fontWeight: 700 }}
                      itemStyle={{ color: 'var(--color-ink)' }}
                    />
                    <Bar dataKey="revenue" name="Revenue (BDT)" fill="#68b96a" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="appointments" name="Appointments" fill="#ff705d" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-[var(--color-muted)]">
                  Revenue charts populate as consultations are booked and paid.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* My Patients Queue Tab */}
      {activeTab === 'queue' && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">
            Scheduled Patients Queue ({appointments.length})
          </h2>
          {appointments.length === 0 ? (
            <div className="cs-surface rounded-2xl p-10 text-center text-sm text-[var(--color-muted)]">
              No patient bookings in your queue yet.
            </div>
          ) : (
            appointments.map((appt) => (
              <article key={appt.id} className="cs-surface rounded-2xl p-5">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-bold text-[var(--color-ink)]">{appt.patientName}</h3>
                      <StatusBadge status={appt.status} />
                      <StatusBadge status={appt.paymentStatus} />
                      <StatusBadge status={appt.mode} />
                      {appt.attended && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" /> Attended
                        </span>
                      )}
                    </div>
                    <p className="tabular-mono text-xs text-[var(--color-muted)]">
                      {appt.date} | {appt.timeSlot} | {appt.patientEmail} | {appt.patientPhone || 'No phone'}
                    </p>
                    <p className="text-xs text-[var(--color-ink)]">
                      <strong>Symptoms:</strong> {appt.symptoms}
                    </p>
                    {appt.medicalHistory && (
                      <p className="text-xs text-[var(--color-muted)]">
                        <strong>Medical History:</strong> {appt.medicalHistory}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {(appt.status === 'Pending' || appt.status === 'Confirmed') && (
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(appt.id, 'In-Progress', true)}
                        className="rounded-xl bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-800"
                      >
                        Start Consultation
                      </button>
                    )}
                    {appt.status === 'In-Progress' && (
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(appt.id, 'Completed', true)}
                        className="rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        Mark Completed
                      </button>
                    )}
                    {appt.status !== 'Cancelled' && (
                      <button
                        type="button"
                        onClick={() => {
                          setRxTarget(appt);
                          setDiagnosis(appt.prescription?.diagnosis || '');
                          setNotes(appt.prescription?.consultationNotes || '');
                          setFollowUpDate(appt.prescription?.followUpDate || '');
                          if (appt.prescription?.medications?.length) {
                            setMeds(appt.prescription.medications);
                          }
                        }}
                        className="cs-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        {appt.prescription ? 'Edit Digital Rx' : 'Write Prescription'}
                      </button>
                    )}
                    {appt.prescription && (
                      <button
                        type="button"
                        onClick={() => downloadPrescriptionPdf(appt)}
                        className="rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)]"
                      >
                        Download Rx PDF
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))
          )}
        </section>
      )}

      {/* Manage Schedule & Slots Tab */}
      {activeTab === 'slots' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={handleCreateSlot} className="cs-surface h-fit rounded-3xl p-6 lg:col-span-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">
                  {editingSlotId ? 'Edit Consultation Slot' : 'Publish Consultation Slot'}
                </h2>
                <p className="mt-1 text-xs text-[var(--color-muted)]">
                  Doctor ID, name, and clinic affiliation are automatically injected from your session token. Overlapping times are blocked.
                </p>
              </div>
              {editingSlotId && (
                <button
                  type="button"
                  onClick={resetSlotForm}
                  className="rounded-lg p-1.5 text-[var(--color-muted)] hover:bg-[var(--color-canvas-deep)]"
                  aria-label="Cancel slot edit"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="mt-5 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">Date</label>
                <input
                  type="date"
                  required
                  value={slotDate}
                  onChange={(e) => setSlotDate(e.target.value)}
                  className="cs-input tabular-mono w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">Start Time</label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="cs-input tabular-mono w-full rounded-xl px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">End Time</label>
                  <input
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="cs-input tabular-mono w-full rounded-xl px-3 py-2.5 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">Fee (BDT)</label>
                  <input
                    type="number"
                    min="100"
                    required
                    value={slotFee}
                    onChange={(e) => setSlotFee(e.target.value)}
                    className="cs-input tabular-mono w-full rounded-xl px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">Mode</label>
                  <select
                    value={slotMode}
                    onChange={(e) => setSlotMode(e.target.value as 'In-Person' | 'Online')}
                    className="cs-input w-full rounded-xl px-3 py-2.5 text-sm"
                  >
                    <option value="Online">Online</option>
                    <option value="In-Person">In-Person</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">Room / Clinic Note</label>
                <input
                  type="text"
                  value={slotNote}
                  onChange={(e) => setSlotNote(e.target.value)}
                  placeholder="Room 402 or MeridianMD HD Video"
                  className="cs-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={slotBusy || !doctorProfile}
                  className="cs-btn-primary inline-flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold disabled:opacity-50"
                >
                  {editingSlotId ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  {slotBusy
                    ? editingSlotId
                      ? 'Saving...'
                      : 'Publishing...'
                    : editingSlotId
                      ? 'Save Slot Changes'
                      : 'Add Availability Slot'}
                </button>
                {editingSlotId && (
                  <button
                    type="button"
                    onClick={resetSlotForm}
                    className="rounded-xl border border-[var(--color-border)] px-4 py-3 text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)]"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </form>

          <section className="cs-surface rounded-3xl p-6 lg:col-span-7">
            <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">
              Published Slots ({slots.length})
            </h2>
            <div className="mt-4 max-h-[540px] space-y-2.5 overflow-y-auto pr-1">
              {slots.length === 0 ? (
                <p className="py-10 text-center text-sm text-[var(--color-muted)]">No slots published yet.</p>
              ) : (
                slots.map((slot) => (
                  <div
                    key={slot.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]/55 px-4 py-3"
                  >
                    <div>
                      <p className="tabular-mono text-xs font-bold text-[var(--color-ink)]">
                        {slot.date} • {slot.startTime} – {slot.endTime}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <StatusBadge status={slot.mode} />
                        <span className="tabular-mono text-xs font-semibold text-[var(--color-pine)]">
                          ৳{slot.fee.toLocaleString()}
                        </span>
                        {slot.isBooked && <StatusBadge status="Confirmed" />}
                      </div>
                    </div>
                    {!slot.isBooked && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleStartEditSlot(slot)}
                          className={`rounded-lg p-2 transition-colors ${
                            editingSlotId === slot.id
                              ? 'bg-[var(--color-pine-soft)] text-[var(--color-pine)]'
                              : 'text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)]'
                          }`}
                          aria-label="Edit slot"
                          title="Edit slot"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteSlotTarget(slot)}
                          className="rounded-lg p-2 text-[var(--color-danger)] hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          aria-label="Delete slot"
                          title="Delete slot"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      {/* Clinical Profile & License Tab */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveDoctorProfile} className="cs-surface rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">Specialist Credentials &amp; License</h2>
              <p className="text-xs text-[var(--color-muted)]">
                Submitted details and medical license scans are reviewed by MeridianMD Administrators.
              </p>
            </div>
            {doctorProfile && <StatusBadge status={doctorProfile.verificationStatus} />}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">Department</label>
              <select
                value={profForm.department}
                onChange={(e) => setProfForm((p) => ({ ...p, department: e.target.value }))}
                className="cs-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              >
                {['Cardiology', 'Neurology', 'Pediatrics', 'Dermatology', 'Orthopedics', 'General Medicine'].map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">Specialty Title</label>
              <input
                type="text"
                required
                value={profForm.specialtyTitle}
                onChange={(e) => setProfForm((p) => ({ ...p, specialtyTitle: e.target.value }))}
                placeholder="Consultant Cardiologist"
                className="cs-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">Clinic / Hospital Affiliation</label>
              <input
                type="text"
                required
                value={profForm.clinicName}
                onChange={(e) => setProfForm((p) => ({ ...p, clinicName: e.target.value }))}
                className="cs-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">City</label>
              <input
                type="text"
                required
                value={profForm.city}
                onChange={(e) => setProfForm((p) => ({ ...p, city: e.target.value }))}
                className="cs-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">Clinic Address</label>
              <input
                type="text"
                required
                value={profForm.address}
                onChange={(e) => setProfForm((p) => ({ ...p, address: e.target.value }))}
                className="cs-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">Default Fee (BDT)</label>
              <input
                type="number"
                required
                min="100"
                value={profForm.consultationFee}
                onChange={(e) => setProfForm((p) => ({ ...p, consultationFee: e.target.value }))}
                className="cs-input tabular-mono w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">Experience (Years)</label>
              <input
                type="number"
                required
                min="0"
                value={profForm.experienceYears}
                onChange={(e) => setProfForm((p) => ({ ...p, experienceYears: e.target.value }))}
                className="cs-input tabular-mono w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">Qualifications</label>
              <input
                type="text"
                required
                value={profForm.qualifications}
                onChange={(e) => setProfForm((p) => ({ ...p, qualifications: e.target.value }))}
                placeholder="MBBS, MD, FCPS"
                className="cs-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">BMDC / Medical License Number</label>
              <input
                type="text"
                required
                value={profForm.licenseNumber}
                onChange={(e) => setProfForm((p) => ({ ...p, licenseNumber: e.target.value }))}
                placeholder="BMDC-A-54321"
                className="cs-input tabular-mono w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">Medical License Certificate Document</label>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="url"
                  value={profForm.licenseDocumentUrl}
                  onChange={(e) => setProfForm((p) => ({ ...p, licenseDocumentUrl: e.target.value }))}
                  placeholder="https://i.ibb.co/..."
                  className="cs-input flex-1 rounded-xl px-3.5 py-2.5 text-sm"
                />
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-3.5 py-2.5 text-xs font-semibold text-[var(--color-ink)]">
                  <Upload className="h-3.5 w-3.5 text-[var(--color-pine)]" />
                  {uploadingLicense ? 'Uploading...' : 'Upload Scan'}
                  <input type="file" accept="image/*" onChange={handleUploadLicense} className="hidden" />
                </label>
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">Clinical Biography</label>
              <textarea
                rows={4}
                required
                value={profForm.bio}
                onChange={(e) => setProfForm((p) => ({ ...p, bio: e.target.value }))}
                className="cs-input w-full rounded-xl p-3.5 text-sm"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={profBusy}
              className="cs-btn-primary rounded-xl px-6 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              {profBusy ? 'Saving...' : 'Save & Submit Credentials'}
            </button>
          </div>
        </form>
      )}

      <ConfirmDialog
        open={Boolean(deleteSlotTarget)}
        title="Remove Availability Slot?"
        description={
          deleteSlotTarget
            ? `Remove ${deleteSlotTarget.date} (${deleteSlotTarget.startTime}–${deleteSlotTarget.endTime}) from your public booking schedule?`
            : ''
        }
        confirmLabel="Remove Slot"
        variant="danger"
        onConfirm={handleDeleteSlot}
        onCancel={() => setDeleteSlotTarget(null)}
      />

      {/* Digital Prescription Builder Modal */}
      {rxTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/55 p-4 backdrop-blur-xs">
          <form onSubmit={handleIssuePrescription} className="cs-surface my-8 w-full max-w-2xl rounded-3xl p-6 sm:p-7">
            <h3 className="font-display text-xl font-bold text-[var(--color-ink)]">
              Digital Prescription — {rxTarget.patientName}
            </h3>
            <p className="mt-1 text-xs text-[var(--color-muted)]">
              Booking Ref: {rxTarget.bookingRef} • {rxTarget.date} ({rxTarget.mode})
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">Clinical Diagnosis *</label>
                <input
                  type="text"
                  required
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="e.g., Episodic Migraine without Aura"
                  className="cs-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-xs font-semibold text-[var(--color-ink)]">Medications *</label>
                  <button
                    type="button"
                    onClick={() =>
                      setMeds((prev) => [
                        ...prev,
                        { name: '', dosage: '1 tablet', frequency: 'Once daily', duration: '14 days', instructions: '' },
                      ])
                    }
                    className="text-xs font-semibold text-[var(--color-pine)] hover:underline"
                  >
                    + Add Medication
                  </button>
                </div>
                <div className="space-y-2.5">
                  {meds.map((med, idx) => (
                    <div key={idx} className="grid gap-2 rounded-xl border border-[var(--color-border)] p-3 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        placeholder="Medicine & strength (e.g., Amlodipine 5mg)"
                        value={med.name}
                        onChange={(e) =>
                          setMeds((prev) => prev.map((m, i) => (i === idx ? { ...m, name: e.target.value } : m)))
                        }
                        className="cs-input rounded-lg px-3 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Dosage (e.g., 1 tablet)"
                        value={med.dosage}
                        onChange={(e) =>
                          setMeds((prev) => prev.map((m, i) => (i === idx ? { ...m, dosage: e.target.value } : m)))
                        }
                        className="cs-input rounded-lg px-3 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Frequency (e.g., Once daily)"
                        value={med.frequency}
                        onChange={(e) =>
                          setMeds((prev) => prev.map((m, i) => (i === idx ? { ...m, frequency: e.target.value } : m)))
                        }
                        className="cs-input rounded-lg px-3 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Duration (e.g., 30 days)"
                        value={med.duration}
                        onChange={(e) =>
                          setMeds((prev) => prev.map((m, i) => (i === idx ? { ...m, duration: e.target.value } : m)))
                        }
                        className="cs-input rounded-lg px-3 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">Follow-Up Date</label>
                  <input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="cs-input tabular-mono w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">Consultation &amp; Lifestyle Notes</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Recommended diagnostics, dietary advice, or red-flag instructions..."
                  className="cs-input w-full rounded-xl p-3 text-sm"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setRxTarget(null)}
                className="rounded-xl border border-[var(--color-border)] px-4 py-2 text-xs font-semibold text-[var(--color-ink)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={rxBusy}
                className="cs-btn-primary rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-50"
              >
                {rxBusy ? 'Issuing Rx...' : 'Issue Digital Prescription'}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardShell>
  );
}

export default function OperatorDashboardPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-[var(--color-muted)]">Loading specialist workspace...</div>}>
      <OperatorDashboardInner />
    </Suspense>
  );
}
