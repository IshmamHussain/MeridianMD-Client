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
  BadgeCheck,
  BarChart3,
  CalendarCheck,
  CreditCard,
  Download,
  Eye,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { apiFetch } from '@/lib/api';
import { downloadConsultationInvoicePdf } from '@/lib/pdf';
import type { Appointment, Department, Doctor, PaymentRecord, UserRole } from '@/lib/types';

interface AdminAnalytics {
  overview: {
    totalRevenue: number;
    paidTransactions: number;
    totalUsers: number;
    patientsCount: number;
    operatorsCount: number;
    adminsCount: number;
    totalDoctors: number;
    verifiedDoctors: number;
    pendingVerification: number;
    activeAppointments: number;
    totalAppointments: number;
  };
  monthlyRevenue: { month: string; revenue: number; bookings: number }[];
  topSpecialties: { department: string; bookings: number; revenue: number }[];
}

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  isSuspended: boolean;
}

function AdminDashboardInner() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'overview');

  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [bookings, setBookings] = useState<Appointment[]>([]);
  const [transactions, setTransactions] = useState<PaymentRecord[]>([]);
  const [inspectDoctor, setInspectDoctor] = useState<Doctor | null>(null);

  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptTagline, setNewDeptTagline] = useState('');
  const [bookingFilter, setBookingFilter] = useState('all');
  const [txFilter, setTxFilter] = useState('all');

  const loadAll = useCallback(async () => {
    try {
      const [anaRes, docRes, usrRes, depRes, bookRes, txRes] = await Promise.all([
        apiFetch<AdminAnalytics & { success: boolean }>('/api/analytics/admin'),
        apiFetch<{ doctors: Doctor[] }>('/api/admin/doctors'),
        apiFetch<{ users: AdminUserRow[] }>('/api/admin/users'),
        apiFetch<{ departments: Department[] }>('/api/admin/departments'),
        apiFetch<{ appointments: Appointment[] }>('/api/appointments'),
        apiFetch<{ transactions: PaymentRecord[] }>('/api/admin/transactions'),
      ]);
      setAnalytics(anaRes);
      setDoctors(docRes.doctors || []);
      setUsers(usrRes.users || []);
      setDepartments(depRes.departments || []);
      setBookings(bookRes.appointments || []);
      setTransactions(txRes.transactions || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to load admin control center.');
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleVerifyDoctor = async (
    doctorId: string,
    payload: { verificationStatus?: 'Approved' | 'Rejected' | 'Pending'; isVerified?: boolean; featured?: boolean }
  ) => {
    const prevDocs = doctors;
    const prevInspect = inspectDoctor;
    setDoctors((prev) => prev.map((d) => (d.id === doctorId ? { ...d, ...payload } : d)));
    if (inspectDoctor?.id === doctorId) {
      setInspectDoctor((prev) => (prev ? { ...prev, ...payload } : null));
    }
    try {
      const res = await apiFetch<{ doctor: Partial<Doctor>; message: string }>(
        `/api/admin/doctors/${doctorId}/verify`,
        { method: 'PATCH', body: JSON.stringify(payload) }
      );
      setDoctors((prev) => prev.map((d) => (d.id === doctorId ? { ...d, ...res.doctor } : d)));
      if (inspectDoctor?.id === doctorId) {
        setInspectDoctor((prev) => (prev ? { ...prev, ...res.doctor } : null));
      }
      toast.success(res.message);
    } catch (err) {
      setDoctors(prevDocs);
      setInspectDoctor(prevInspect);
      toast.error(err instanceof Error ? err.message : 'Verification update failed.');
    }
  };

  const handleSuspendDoctor = async (doctorId: string, isSuspended: boolean) => {
    const prevDocs = doctors;
    setDoctors((prev) => prev.map((d) => (d.id === doctorId ? { ...d, isSuspended } : d)));
    try {
      const res = await apiFetch<{ message: string }>(`/api/admin/doctors/${doctorId}/suspend`, {
        method: 'PATCH',
        body: JSON.stringify({ isSuspended }),
      });
      toast.success(res.message);
    } catch (err) {
      setDoctors(prevDocs);
      toast.error(err instanceof Error ? err.message : 'Suspension update failed.');
    }
  };

  const handleUpdateUserRole = async (userId: string, updates: { role?: UserRole; isSuspended?: boolean }) => {
    const prevUsers = users;
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, ...updates } : u)));
    try {
      const res = await apiFetch<{ message: string }>(`/api/admin/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      toast.success(res.message);
    } catch (err) {
      setUsers(prevUsers);
      toast.error(err instanceof Error ? err.message : 'Could not update user.');
    }
  };

  const handleAddDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeptName.trim()) return;
    try {
      const res = await apiFetch<{ department: Department; message: string }>('/api/admin/departments', {
        method: 'POST',
        body: JSON.stringify({ name: newDeptName, tagline: newDeptTagline }),
      });
      setDepartments((prev) => [...prev, res.department]);
      setNewDeptName('');
      setNewDeptTagline('');
      toast.success(res.message);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not add department.');
    }
  };

  const handleDeleteDepartment = async (deptId: string) => {
    try {
      await apiFetch(`/api/admin/departments/${deptId}`, { method: 'DELETE' });
      setDepartments((prev) => prev.filter((d) => d.id !== deptId));
      toast.success('Department removed.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not remove department.');
    }
  };

  const handleAdminCancelBooking = async (apptId: string) => {
    const prevBookings = bookings;
    setBookings((prev) => prev.map((b) => (b.id === apptId ? { ...b, status: 'Cancelled' } : b)));
    try {
      const res = await apiFetch<{ appointment: Appointment; message: string }>(`/api/appointments/${apptId}/cancel`, {
        method: 'PATCH',
      });
      setBookings((prev) => prev.map((b) => (b.id === apptId ? res.appointment : b)));
      toast.success(res.message);
    } catch (err) {
      setBookings(prevBookings);
      toast.error(err instanceof Error ? err.message : 'Could not cancel booking.');
    }
  };

  const pendingDoctorsCount = doctors.filter((d) => d.verificationStatus === 'Pending').length;
  const filteredBookings =
    bookingFilter === 'all' ? bookings : bookings.filter((b) => b.status === bookingFilter);
  const filteredTx = txFilter === 'all' ? transactions : transactions.filter((t) => t.status === txFilter);

  return (
    <DashboardShell
      allowedRoles={['admin']}
      title="MeridianMD Admin Control Center"
      subtitle="Verify specialist medical licenses, manage departments & user roles, oversee bookings, and audit platform revenue."
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'overview', label: 'Global Analytics', icon: BarChart3 },
        { id: 'doctors', label: 'Doctor Verification', icon: ShieldCheck, badge: pendingDoctorsCount },
        { id: 'bookings', label: 'All Bookings', icon: CalendarCheck, badge: bookings.length },
        { id: 'users', label: 'Users & Departments', icon: Users },
        { id: 'transactions', label: 'Transaction Audit', icon: CreditCard },
      ]}
    >
      {/* Overview Analytics Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="cs-surface rounded-2xl p-5">
              <p className="text-xs text-[var(--color-muted)]">Total Platform Revenue</p>
              <p className="tabular-mono mt-1.5 text-2xl font-extrabold text-[var(--color-pine)]">
                ৳{(analytics?.overview.totalRevenue || 0).toLocaleString()}
              </p>
            </div>
            <div className="cs-surface rounded-2xl p-5">
              <p className="text-xs text-[var(--color-muted)]">Registered Users</p>
              <p className="tabular-mono mt-1.5 text-2xl font-extrabold text-[var(--color-ink)]">
                {analytics?.overview.totalUsers || 0}
              </p>
              <p className="mt-1 text-[11px] text-[var(--color-muted)]">
                {analytics?.overview.patientsCount || 0} patients • {analytics?.overview.operatorsCount || 0} specialists
              </p>
            </div>
            <div className="cs-surface rounded-2xl p-5">
              <p className="text-xs text-[var(--color-muted)]">Active Appointments</p>
              <p className="tabular-mono mt-1.5 text-2xl font-extrabold text-[var(--color-ink)]">
                {analytics?.overview.activeAppointments || 0}
              </p>
              <p className="mt-1 text-[11px] text-[var(--color-muted)]">
                of {analytics?.overview.totalAppointments || 0} total bookings
              </p>
            </div>
            <div className="cs-surface rounded-2xl p-5">
              <p className="text-xs text-[var(--color-muted)]">Doctor Verification</p>
              <p className="tabular-mono mt-1.5 text-2xl font-extrabold text-[var(--color-copper)]">
                {analytics?.overview.pendingVerification || 0} pending
              </p>
              <p className="mt-1 text-[11px] text-[var(--color-muted)]">
                {analytics?.overview.verifiedDoctors || 0} verified active
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="cs-surface rounded-3xl p-6">
              <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">Monthly Revenue Trend (BDT)</h2>
              <div className="mt-5 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics?.monthlyRevenue || []}>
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
                      itemStyle={{ color: 'var(--color-pine)' }}
                    />
                    <Bar dataKey="revenue" name="Revenue (BDT)" fill="#68b96a" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="cs-surface rounded-3xl p-6">
              <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">Top Specialties by Bookings</h2>
              <div className="mt-5 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics?.topSpecialties || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" strokeOpacity={0.5} />
                    <XAxis dataKey="department" tick={{ fill: 'var(--color-muted)', fontSize: 11 }} axisLine={{ stroke: 'var(--color-border)' }} tickLine={false} />
                    <YAxis tick={{ fill: 'var(--color-muted)', fontSize: 12 }} axisLine={{ stroke: 'var(--color-border)' }} tickLine={false} />
                    <Tooltip
                      cursor={{ fill: 'rgba(255, 112, 93, 0.12)' }}
                      contentStyle={{
                        backgroundColor: 'var(--color-surface-elevated)',
                        borderColor: 'var(--color-border)',
                        borderRadius: '12px',
                        color: 'var(--color-ink)',
                        fontSize: '12px',
                      }}
                      labelStyle={{ color: 'var(--color-ink)', fontWeight: 700 }}
                      itemStyle={{ color: '#ff705d' }}
                    />
                    <Bar dataKey="bookings" name="Bookings" fill="#ff705d" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Doctor Verification & Management Tab */}
      {activeTab === 'doctors' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">
              Specialist Verification &amp; Moderation ({doctors.length})
            </h2>
          </div>

          <div className="space-y-3.5">
            {doctors.map((doc) => (
              <article key={doc.id} className="cs-surface rounded-2xl p-5">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div className="flex items-start gap-4">
                    <img
                      src={doc.image || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=200&q=80'}
                      alt={doc.name}
                      className="h-14 w-14 shrink-0 rounded-xl border border-[var(--color-border)] object-cover object-top"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-base font-bold text-[var(--color-ink)]">{doc.name}</h3>
                        {doc.isVerified && <BadgeCheck className="h-4 w-4 text-[var(--color-pine)]" />}
                        <StatusBadge status={doc.verificationStatus} />
                        {doc.isSuspended && (
                          <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
                            Suspended
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-[var(--color-copper)]">
                        {doc.department} • {doc.clinicName} ({doc.city})
                      </p>
                      <p className="tabular-mono mt-1 text-xs text-[var(--color-muted)]">
                        License: {doc.licenseNumber} • {doc.qualifications} • ৳{doc.consultationFee}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setInspectDoctor(doc)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-3 py-2 text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Inspect License
                    </button>
                    {doc.verificationStatus !== 'Approved' && (
                      <button
                        type="button"
                        onClick={() => handleVerifyDoctor(doc.id, { verificationStatus: 'Approved', isVerified: true })}
                        className="rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        Approve
                      </button>
                    )}
                    {doc.verificationStatus !== 'Rejected' && (
                      <button
                        type="button"
                        onClick={() => handleVerifyDoctor(doc.id, { verificationStatus: 'Rejected', isVerified: false })}
                        className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
                      >
                        Reject
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleVerifyDoctor(doc.id, { isVerified: !doc.isVerified })}
                      className="rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-ink)]"
                    >
                      {doc.isVerified ? 'Remove Badge' : 'Verify Badge'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSuspendDoctor(doc.id, !doc.isSuspended)}
                      className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                        doc.isSuspended
                          ? 'bg-[var(--color-pine)] text-white'
                          : 'border border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                      }`}
                    >
                      {doc.isSuspended ? 'Reactivate' : 'Suspend'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Users & Departments Tab */}
      {activeTab === 'users' && (
        <div className="space-y-8">
          <section className="cs-surface overflow-hidden rounded-3xl">
            <div className="border-b border-[var(--color-border)] px-6 py-4">
              <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">Platform Users &amp; Role Management</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--color-border)] bg-[var(--color-canvas)] text-xs text-[var(--color-muted)]">
                  <tr>
                    <th className="px-5 py-3 font-semibold">User</th>
                    <th className="px-5 py-3 font-semibold">Role</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-5 py-3">
                        <p className="font-semibold text-[var(--color-ink)]">{u.name}</p>
                        <p className="text-xs text-[var(--color-muted)]">{u.email}</p>
                      </td>
                      <td className="px-5 py-3">
                        <select
                          value={u.role}
                          onChange={(e) => handleUpdateUserRole(u.id, { role: e.target.value as UserRole })}
                          className="cs-input rounded-lg px-2.5 py-1 text-xs font-semibold"
                        >
                          <option value="user">Patient (user)</option>
                          <option value="operator">Specialist (operator)</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={u.isSuspended ? 'Cancelled' : 'Approved'} />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleUpdateUserRole(u.id, { isSuspended: !u.isSuspended })}
                          className="rounded-lg border border-[var(--color-border)] px-3 py-1 text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-canvas-deep)]"
                        >
                          {u.isSuspended ? 'Reactivate' : 'Suspend'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="cs-surface rounded-3xl p-6">
            <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">Manage Medical Departments</h2>
            <form onSubmit={handleAddDepartment} className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                required
                value={newDeptName}
                onChange={(e) => setNewDeptName(e.target.value)}
                placeholder="New department name (e.g., Psychiatry)"
                className="cs-input flex-1 rounded-xl px-3.5 py-2 text-sm"
              />
              <input
                type="text"
                value={newDeptTagline}
                onChange={(e) => setNewDeptTagline(e.target.value)}
                placeholder="Short tagline"
                className="cs-input flex-1 rounded-xl px-3.5 py-2 text-sm"
              />
              <button
                type="submit"
                className="cs-btn-primary inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
              >
                <Plus className="h-4 w-4" /> Add Department
              </button>
            </form>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {departments.map((dept) => (
                <div
                  key={dept.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]/50 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-sm font-bold text-[var(--color-ink)]">
                      <Stethoscope className="h-3.5 w-3.5 text-[var(--color-pine)]" />
                      {dept.name}
                    </p>
                    <p className="truncate text-xs text-[var(--color-muted)]">{dept.tagline}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteDepartment(dept.id)}
                    className="ml-2 rounded-lg p-1.5 text-[var(--color-danger)] hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    aria-label={`Delete ${dept.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* All System Bookings Tab */}
      {activeTab === 'bookings' && (
        <section className="cs-surface overflow-hidden rounded-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] px-6 py-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">
                All System Bookings ({filteredBookings.length})
              </h2>
              <p className="text-xs text-[var(--color-muted)]">
                Platform-wide consultation schedule across every verified specialist and patient.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['all', 'Pending', 'Confirmed', 'In-Progress', 'Completed', 'Cancelled'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setBookingFilter(s)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                    bookingFilter === s
                      ? 'bg-[var(--color-pine)] text-white dark:bg-[#8ed462] dark:text-[#071917]'
                      : 'border border-[var(--color-border)] text-[var(--color-muted)]'
                  }`}
                >
                  {s === 'all' ? 'All' : s}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--color-border)] bg-[var(--color-canvas)] text-xs text-[var(--color-muted)]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Ref &amp; Schedule</th>
                  <th className="px-5 py-3 font-semibold">Patient</th>
                  <th className="px-5 py-3 font-semibold">Specialist</th>
                  <th className="px-5 py-3 font-semibold">Fee</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {filteredBookings.map((b) => (
                  <tr key={b.id}>
                    <td className="px-5 py-3">
                      <p className="tabular-mono text-xs font-bold text-[var(--color-ink)]">{b.bookingRef}</p>
                      <p className="tabular-mono text-xs text-[var(--color-muted)]">
                        {b.date} • {b.timeSlot}
                      </p>
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-[var(--color-ink)]">{b.patientName}</p>
                      <p className="text-xs text-[var(--color-muted)]">{b.patientEmail}</p>
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-[var(--color-ink)]">{b.doctorName}</p>
                      <p className="text-xs text-[var(--color-muted)]">
                        {b.department} • {b.mode}
                      </p>
                    </td>
                    <td className="tabular-mono px-5 py-3 font-bold text-[var(--color-ink)]">
                      ৳{b.fee.toLocaleString()}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap gap-1">
                        <StatusBadge status={b.status} />
                        <StatusBadge status={b.paymentStatus} />
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right">
                      {!['Completed', 'Cancelled'].includes(b.status) ? (
                        <button
                          type="button"
                          onClick={() => handleAdminCancelBooking(b.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-800 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Cancel
                        </button>
                      ) : (
                        <span className="text-xs text-[var(--color-muted)]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Transaction Audit Tab */}
      {activeTab === 'transactions' && (
        <section className="cs-surface overflow-hidden rounded-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] px-6 py-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">Payment Transaction Audit</h2>
              <p className="text-xs text-[var(--color-muted)]">Real-time ledger of all platform consultation payments.</p>
            </div>
            <div className="flex gap-1.5">
              {['all', 'Paid', 'Unpaid', 'Failed', 'Cancelled'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setTxFilter(s)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                    txFilter === s
                      ? 'bg-[var(--color-pine)] text-white dark:bg-[#8ed462] dark:text-[#071917]'
                      : 'border border-[var(--color-border)] text-[var(--color-muted)]'
                  }`}
                >
                  {s === 'all' ? 'All' : s}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--color-border)] bg-[var(--color-canvas)] text-xs text-[var(--color-muted)]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Transaction ID</th>
                  <th className="px-5 py-3 font-semibold">Patient</th>
                  <th className="px-5 py-3 font-semibold">Specialist</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Export</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {filteredTx.map((tx) => (
                  <tr key={tx.id}>
                    <td className="tabular-mono px-5 py-3 text-xs font-semibold text-[var(--color-ink)]">
                      {tx.transactionId}
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-[var(--color-ink)]">{tx.patientName}</p>
                      <p className="text-xs text-[var(--color-muted)]">{tx.patientEmail}</p>
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-[var(--color-ink)]">{tx.doctorName}</p>
                      <p className="text-xs text-[var(--color-muted)]">{tx.department}</p>
                    </td>
                    <td className="tabular-mono px-5 py-3 font-bold text-[var(--color-ink)]">
                      ৳{tx.amount.toLocaleString()}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={tx.status} />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => downloadConsultationInvoicePdf({ bookingRef: tx.bookingRef }, tx)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-2.5 py-1 text-xs font-semibold text-[var(--color-ink)]"
                      >
                        <Download className="h-3.5 w-3.5" /> PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* License Document Inspection Modal */}
      {inspectDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="cs-surface w-full max-w-2xl overflow-hidden rounded-3xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-4">
              <div>
                <h3 className="font-display text-lg font-bold text-[var(--color-ink)]">
                  License Inspection — {inspectDoctor.name}
                </h3>
                <p className="tabular-mono text-xs text-[var(--color-muted)]">
                  Registration: {inspectDoctor.licenseNumber} • {inspectDoctor.qualifications}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectDoctor(null)}
                className="rounded-lg p-1.5 text-[var(--color-muted)] hover:bg-[var(--color-canvas-deep)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
              {inspectDoctor.licenseDocumentUrl ? (
                <img
                  src={inspectDoctor.licenseDocumentUrl}
                  alt={`Medical license for ${inspectDoctor.name}`}
                  className="max-h-72 w-full rounded-2xl border border-[var(--color-border)] object-cover"
                />
              ) : (
                <div className="flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                  <ShieldAlert className="h-4 w-4" />
                  No license scan uploaded yet.
                </div>
              )}
              <div className="mt-4 grid gap-2 text-xs text-[var(--color-muted)] sm:grid-cols-2">
                <p><strong className="text-[var(--color-ink)]">Department:</strong> {inspectDoctor.department}</p>
                <p><strong className="text-[var(--color-ink)]">Clinic:</strong> {inspectDoctor.clinicName}</p>
                <p><strong className="text-[var(--color-ink)]">Experience:</strong> {inspectDoctor.experienceYears} years</p>
                <p><strong className="text-[var(--color-ink)]">Status:</strong> {inspectDoctor.verificationStatus}</p>
              </div>
              <div className="mt-6 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => handleVerifyDoctor(inspectDoctor.id, { verificationStatus: 'Rejected', isVerified: false })}
                  className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-950/80"
                >
                  Reject Application
                </button>
                <button
                  type="button"
                  onClick={() => handleVerifyDoctor(inspectDoctor.id, { verificationStatus: 'Approved', isVerified: true })}
                  className="cs-btn-primary rounded-xl px-5 py-2 text-xs font-semibold"
                >
                  Approve &amp; Verify Specialist
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-[var(--color-muted)]">Loading admin console...</div>}>
      <AdminDashboardInner />
    </Suspense>
  );
}
