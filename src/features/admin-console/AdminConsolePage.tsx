import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Bell,
  Calendar,
  ClipboardList,
  Download,
  FileText,
  Lock,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { api, type AdminOverviewData } from '../../services/api.ts';
import type {
  Announcement,
  CareerVaultDocument,
  CommunityEvent,
  PerformanceEntry,
} from '../../types/index.ts';

type AdminTab =
  | 'overview'
  | 'members'
  | 'performance'
  | 'committee'
  | 'tasks'
  | 'events'
  | 'vault'
  | 'system';

const TABS: Array<{ id: AdminTab; label: string; icon: typeof ShieldCheck }> = [
  { id: 'overview', label: 'Overview', icon: ShieldCheck },
  { id: 'members', label: 'Members', icon: Users },
  { id: 'performance', label: 'Points & Ratings', icon: Award },
  { id: 'committee', label: 'Committee', icon: Users },
  { id: 'tasks', label: 'Tasks', icon: ClipboardList },
  { id: 'events', label: 'Events & Feed', icon: Calendar },
  { id: 'vault', label: 'Career Vault', icon: FileText },
  { id: 'system', label: 'System', icon: Settings },
];

export function AdminConsolePage() {
  const { user, authToken, openLoginModal, pushToast, refreshBootstrap } = useApp();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Forms state
  const [newMember, setNewMember] = useState({ name: '', email: '', designation: '', collegeOrOrg: '', city: '' });
  const [perfForm, setPerfForm] = useState<{
    memberId: string;
    type: PerformanceEntry['type'];
    title: string;
    detail: string;
    deltaPoints: number;
    ratingValue: number;
  }>({ memberId: '', type: 'Points', title: '', detail: '', deltaPoints: 50, ratingValue: 4.8 });

  const [committeeForm, setCommitteeForm] = useState({
    name: '',
    role: '',
    department: '',
    tenure: '2026–2027',
    responsibilities: '',
    bio: '',
    isPlaceholder: false,
  });

  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    assigneeId: '',
    dueDate: '2026-12-28',
    points: 100,
  });

  const [eventForm, setEventForm] = useState<{
    title: string;
    category: CommunityEvent['category'];
    status: CommunityEvent['status'];
    dateLabel: string;
    location: string;
    description: string;
  }>({
    title: '',
    category: 'Workshop',
    status: 'Upcoming',
    dateLabel: '',
    location: 'Online',
    description: '',
  });

  const [annForm, setAnnForm] = useState<{
    title: string;
    category: Announcement['category'];
    pinned: boolean;
    summary: string;
    body: string;
  }>({ title: '', category: 'Community', pinned: false, summary: '', body: '' });

  const [vaultForm, setVaultForm] = useState<{
    ownerId: string;
    type: CareerVaultDocument['type'];
    title: string;
    referenceCode: string;
    visibility: CareerVaultDocument['visibility'];
    summary: string;
    issuer: string;
  }>({
    ownerId: '',
    type: 'Completion Certificate',
    title: '',
    referenceCode: '',
    visibility: 'Shared With Member',
    summary: '',
    issuer: 'InteractUp Administration',
  });

  const [newPasscode, setNewPasscode] = useState('');

  const loadAdminData = useCallback(async () => {
    if (!authToken || user?.role !== 'admin') return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.getAdminOverview(authToken);
      setData(res);
      if (res.members.length > 0) {
        setPerfForm((p) => (p.memberId ? p : { ...p, memberId: res.members[0].id }));
        setTaskForm((t) => (t.assigneeId ? t : { ...t, assigneeId: res.members[0].id }));
        setVaultForm((v) => (v.ownerId ? v : { ...v, ownerId: res.members[0].id }));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load Admin Master Console');
    } finally {
      setLoading(false);
    }
  }, [authToken, user?.role]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  if (!user || user.role !== 'admin' || !authToken) {
    return (
      <div className="max-w-lg mx-auto my-12 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-8 text-center space-y-4">
        <Lock className="h-8 w-8 mx-auto text-indigo-700 dark:text-sky-400" />
        <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
          Administrator Authorization Required
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          All Admin Master Console endpoints are enforced by server-side role checks. Sign in with your
          administrator passcode to manage members, points, committee, events, and Career Vault access.
        </p>
        <button
          type="button"
          onClick={() => openLoginModal('admin')}
          className="rounded-lg bg-indigo-700 hover:bg-indigo-800 dark:bg-sky-500 dark:hover:bg-sky-400 px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-950"
        >
          Administrator Sign-In
        </button>
      </div>
    );
  }

  if (loading && !data) {
    return (
      <div className="space-y-4">
        <div className="h-20 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse" />
        <div className="h-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-6">
        <p className="text-sm text-rose-700 dark:text-rose-300">{error || 'Unable to load console.'}</p>
      </div>
    );
  }

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.adminAddMember(authToken, newMember);
      setNewMember({ name: '', email: '', designation: '', collegeOrOrg: '', city: '' });
      await loadAdminData();
      await refreshBootstrap();
      pushToast({ title: 'Member added', variant: 'success' });
    } catch (err) {
      pushToast({ title: 'Error', description: err instanceof Error ? err.message : 'Failed', variant: 'error' });
    }
  };

  const handleAddPerf = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.adminAddPerformance(authToken, perfForm.memberId, {
        type: perfForm.type,
        title: perfForm.title,
        detail: perfForm.detail,
        deltaPoints:
          perfForm.type === 'Points' || perfForm.type === 'Appreciation' || perfForm.type === 'Demerit'
            ? perfForm.deltaPoints
            : undefined,
        ratingValue: perfForm.type === 'Rating' ? perfForm.ratingValue : undefined,
      });
      setPerfForm((p) => ({ ...p, title: '', detail: '' }));
      await loadAdminData();
      await refreshBootstrap();
      pushToast({ title: 'Performance record saved', variant: 'success' });
    } catch (err) {
      pushToast({ title: 'Error', description: err instanceof Error ? err.message : 'Failed', variant: 'error' });
    }
  };

  const handleAddCommittee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.adminAddCommittee(authToken, {
        ...committeeForm,
        responsibilities: committeeForm.responsibilities.split('\n').filter(Boolean),
      });
      setCommitteeForm({
        name: '',
        role: '',
        department: '',
        tenure: '2026–2027',
        responsibilities: '',
        bio: '',
        isPlaceholder: false,
      });
      await loadAdminData();
      await refreshBootstrap();
      pushToast({ title: 'Committee member added', variant: 'success' });
    } catch (err) {
      pushToast({ title: 'Error', description: err instanceof Error ? err.message : 'Failed', variant: 'error' });
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.adminAddTask(authToken, taskForm);
      setTaskForm((t) => ({ ...t, title: '', description: '' }));
      await loadAdminData();
      pushToast({ title: 'Task assigned', variant: 'success' });
    } catch (err) {
      pushToast({ title: 'Error', description: err instanceof Error ? err.message : 'Failed', variant: 'error' });
    }
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.adminAddEvent(authToken, eventForm);
      setEventForm({
        title: '',
        category: 'Workshop',
        status: 'Upcoming',
        dateLabel: '',
        location: 'Online',
        description: '',
      });
      await loadAdminData();
      await refreshBootstrap();
      pushToast({ title: 'Event published', variant: 'success' });
    } catch (err) {
      pushToast({ title: 'Error', description: err instanceof Error ? err.message : 'Failed', variant: 'error' });
    }
  };

  const handleAddAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.adminAddAnnouncement(authToken, annForm);
      setAnnForm({ title: '', category: 'Community', pinned: false, summary: '', body: '' });
      await loadAdminData();
      await refreshBootstrap();
      pushToast({ title: 'Announcement posted', variant: 'success' });
    } catch (err) {
      pushToast({ title: 'Error', description: err instanceof Error ? err.message : 'Failed', variant: 'error' });
    }
  };

  const handleAddVaultDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.adminAddVaultDoc(authToken, vaultForm);
      setVaultForm((v) => ({ ...v, title: '', referenceCode: '', summary: '' }));
      await loadAdminData();
      pushToast({ title: 'Career Vault document issued', variant: 'success' });
    } catch (err) {
      pushToast({ title: 'Error', description: err instanceof Error ? err.message : 'Failed', variant: 'error' });
    }
  };

  const handleExport = async () => {
    try {
      const payload = await api.adminExportRecords(authToken);
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `interactup-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      pushToast({ title: 'Export downloaded', variant: 'success' });
    } catch (err) {
      pushToast({ title: 'Export failed', description: err instanceof Error ? err.message : 'Error', variant: 'error' });
    }
  };

  const handlePasscodeUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.adminUpdatePasscode(authToken, newPasscode);
      setNewPasscode('');
      pushToast({ title: 'Administrator passcode rotated', variant: 'success' });
    } catch (err) {
      pushToast({ title: 'Update failed', description: err instanceof Error ? err.message : 'Error', variant: 'error' });
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-indigo-700 dark:text-sky-400">
            Protected Role-Based Governance
          </p>
          <h1 className="font-display font-bold text-3xl tracking-tight text-slate-900 dark:text-white">
            Admin Master Console
          </h1>
        </div>
        <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
          Signed in: {user.email}
        </span>
      </header>

      {/* Console Tab Bar */}
      <nav className="flex items-center gap-1 overflow-x-auto p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>

      {/* A. OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Members', value: data.members.length },
              { label: 'Active Tasks', value: data.tasks.filter((t) => t.status !== 'Completed').length },
              { label: 'Career Vault Docs', value: data.careerVault.length },
              { label: 'Immersion Enquiries', value: data.immersionEnquiries.length },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-5">
                <p className="text-xs text-slate-500 dark:text-slate-400">{kpi.label}</p>
                <p className="mt-1 font-display font-bold text-3xl text-slate-900 dark:text-white tabular-nums">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-3">
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                Recent Audit Logs
              </h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto">
                {data.auditLogs.slice(0, 12).map((log) => (
                  <div key={log.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-700 dark:text-slate-200 truncate">
                      <strong>{log.action}</strong> · {log.target}
                    </span>
                    <span className="font-mono text-slate-400 shrink-0 tabular-nums">
                      {log.timestamp.slice(0, 10)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-3">
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                Immersion Enquiries
              </h2>
              {data.immersionEnquiries.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">No institutional enquiries received yet.</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto">
                  {data.immersionEnquiries.map((enq) => (
                    <div key={enq.id} className="py-2.5 text-xs space-y-0.5">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {enq.institutionName} ({enq.cohortSize} students · {enq.durationDays}d)
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">
                        {enq.contactName} · {enq.email} · Est. ₹{enq.estimatedTotalInr.toLocaleString('en-IN')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* B. MEMBER MANAGEMENT */}
      {activeTab === 'members' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddMember}
            className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-3 self-start"
          >
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">Add Member</h2>
            <input
              type="text"
              required
              placeholder="Full Name *"
              value={newMember.name}
              onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <input
              type="email"
              required
              placeholder="Email Address *"
              value={newMember.email}
              onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="Designation / Track"
              value={newMember.designation}
              onChange={(e) => setNewMember({ ...newMember, designation: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="College / Organization"
              value={newMember.collegeOrOrg}
              onChange={(e) => setNewMember({ ...newMember, collegeOrOrg: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="City"
              value={newMember.city}
              onChange={(e) => setNewMember({ ...newMember, city: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 dark:bg-sky-500 dark:hover:bg-sky-400 py-2 text-xs font-semibold text-white dark:text-slate-950"
            >
              <Plus className="h-4 w-4" />
              <span>Create Member</span>
            </button>
          </form>

          <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 overflow-x-auto">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white mb-4">
              Member Roster
            </h2>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2 pr-3">Name & Email</th>
                  <th className="py-2 pr-3">Track</th>
                  <th className="py-2 pr-3 text-right">Points</th>
                  <th className="py-2 pr-3 text-right">Rating</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.members.map((m) => (
                  <tr key={m.id}>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-slate-900 dark:text-white">{m.name}</p>
                      <p className="text-slate-500">{m.email}</p>
                    </td>
                    <td className="py-3 pr-3 text-slate-600 dark:text-slate-300">{m.designation}</td>
                    <td className="py-3 pr-3 text-right font-mono tabular-nums">{m.points}</td>
                    <td className="py-3 pr-3 text-right font-mono tabular-nums">{m.rating.toFixed(1)}</td>
                    <td className="py-3">
                      <select
                        value={m.status}
                        onChange={async (e) => {
                          await api.adminUpdateMember(authToken, m.id, {
                            status: e.target.value as 'Active' | 'Probation' | 'Alumni',
                          });
                          await loadAdminData();
                          pushToast({ title: `Updated ${m.name} status`, variant: 'success' });
                        }}
                        className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs"
                      >
                        <option value="Active">Active</option>
                        <option value="Probation">Probation</option>
                        <option value="Alumni">Alumni</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* C. POINTS, APPRECIATIONS, DEMERITS & RATINGS */}
      {activeTab === 'performance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddPerf}
            className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-3 self-start"
          >
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              Record Points / Demerit / Rating
            </h2>
            <select
              value={perfForm.memberId}
              onChange={(e) => setPerfForm({ ...perfForm, memberId: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            >
              {data.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <select
              value={perfForm.type}
              onChange={(e) =>
                setPerfForm({ ...perfForm, type: e.target.value as PerformanceEntry['type'] })
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            >
              <option value="Points">Award Points</option>
              <option value="Appreciation">Record Appreciation</option>
              <option value="Demerit">Add Demerit</option>
              <option value="Warning">Issue Warning</option>
              <option value="Rating">Update Rating (1–5)</option>
            </select>
            <input
              type="text"
              required
              placeholder="Title / Reason *"
              value={perfForm.title}
              onChange={(e) => setPerfForm({ ...perfForm, title: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              placeholder="Notes / context"
              value={perfForm.detail}
              onChange={(e) => setPerfForm({ ...perfForm, detail: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            {perfForm.type === 'Rating' ? (
              <input
                type="number"
                step="0.1"
                min="1"
                max="5"
                value={perfForm.ratingValue}
                onChange={(e) => setPerfForm({ ...perfForm, ratingValue: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
              />
            ) : (
              (perfForm.type === 'Points' || perfForm.type === 'Appreciation' || perfForm.type === 'Demerit') && (
                <input
                  type="number"
                  value={perfForm.deltaPoints}
                  onChange={(e) => setPerfForm({ ...perfForm, deltaPoints: Number(e.target.value) })}
                  placeholder="Points delta (e.g. 100 or -50)"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                />
              )
            )}
            <button
              type="submit"
              className="w-full rounded-lg bg-indigo-700 hover:bg-indigo-800 dark:bg-sky-500 dark:hover:bg-sky-400 py-2 text-xs font-semibold text-white dark:text-slate-950"
            >
              Save Performance Record
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-3">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              Performance Ledger
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-96 overflow-y-auto">
              {data.performance.map((p) => (
                <div key={p.id} className="py-3 text-xs space-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-indigo-700 dark:text-sky-400">{p.type}</span>
                    <span className="font-mono text-slate-400 tabular-nums">{p.createdAt}</span>
                  </div>
                  <p className="font-semibold text-slate-900 dark:text-white">{p.title}</p>
                  <p className="text-slate-600 dark:text-slate-400">{p.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* D. COMMITTEE MANAGEMENT */}
      {activeTab === 'committee' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddCommittee}
            className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-3 self-start"
          >
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              Add Committee Member
            </h2>
            <input
              type="text"
              required
              placeholder="Name *"
              value={committeeForm.name}
              onChange={(e) => setCommitteeForm({ ...committeeForm, name: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder="Role *"
              value={committeeForm.role}
              onChange={(e) => setCommitteeForm({ ...committeeForm, role: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder="Department *"
              value={committeeForm.department}
              onChange={(e) => setCommitteeForm({ ...committeeForm, department: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder="Tenure (e.g. 2026–2027) *"
              value={committeeForm.tenure}
              onChange={(e) => setCommitteeForm({ ...committeeForm, tenure: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              placeholder="Responsibilities (one per line)"
              value={committeeForm.responsibilities}
              onChange={(e) => setCommitteeForm({ ...committeeForm, responsibilities: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-indigo-700 hover:bg-indigo-800 dark:bg-sky-500 dark:hover:bg-sky-400 py-2 text-xs font-semibold text-white dark:text-slate-950"
            >
              Add to Committee
            </button>
          </form>

          <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-3">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              Committee Directory Entries
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.committee.map((c) => (
                <div key={c.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{c.name}</p>
                    <p className="text-slate-500">
                      {c.role} · {c.department} · {c.tenure}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.adminDeleteCommittee(authToken, c.id);
                      await loadAdminData();
                      await refreshBootstrap();
                      pushToast({ title: 'Removed entry', variant: 'info' });
                    }}
                    aria-label={`Remove ${c.name}`}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* E. TASK MANAGEMENT */}
      {activeTab === 'tasks' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddTask}
            className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-3 self-start"
          >
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">Assign Task</h2>
            <input
              type="text"
              required
              placeholder="Task Title *"
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <select
              value={taskForm.assigneeId}
              onChange={(e) => setTaskForm({ ...taskForm, assigneeId: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            >
              {data.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              required
              value={taskForm.dueDate}
              onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <input
              type="number"
              min="10"
              value={taskForm.points}
              onChange={(e) => setTaskForm({ ...taskForm, points: Number(e.target.value) })}
              placeholder="Points"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              placeholder="Task description"
              value={taskForm.description}
              onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-indigo-700 hover:bg-indigo-800 dark:bg-sky-500 dark:hover:bg-sky-400 py-2 text-xs font-semibold text-white dark:text-slate-950"
            >
              Create & Assign Task
            </button>
          </form>

          <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-3">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">All Member Tasks</h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.tasks.map((t) => {
                const assignee = data.members.find((m) => m.id === t.assigneeId)?.name || t.assigneeId;
                return (
                  <div key={t.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{t.title}</p>
                      <p className="text-slate-500 font-mono tabular-nums">
                        {assignee} · Due {t.dueDate} · +{t.points} pts
                      </p>
                    </div>
                    <select
                      value={t.status}
                      onChange={async (e) => {
                        await api.adminUpdateTask(authToken, t.id, {
                          status: e.target.value as 'Pending' | 'In Progress' | 'Completed',
                        });
                        await loadAdminData();
                        pushToast({ title: 'Task updated', variant: 'success' });
                      }}
                      className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* F. EVENTS & ANNOUNCEMENTS */}
      {activeTab === 'events' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleAddEvent}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-3"
          >
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">Publish Event</h2>
            <input
              type="text"
              required
              placeholder="Event Title *"
              value={eventForm.title}
              onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={eventForm.category}
                onChange={(e) =>
                  setEventForm({ ...eventForm, category: e.target.value as CommunityEvent['category'] })
                }
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
              >
                <option>Workshop</option>
                <option>Competition</option>
                <option>Hackathon</option>
                <option>Immersion</option>
                <option>Speaking</option>
              </select>
              <select
                value={eventForm.status}
                onChange={(e) =>
                  setEventForm({ ...eventForm, status: e.target.value as CommunityEvent['status'] })
                }
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
              >
                <option>Upcoming</option>
                <option>Ongoing</option>
                <option>Past</option>
              </select>
            </div>
            <input
              type="text"
              required
              placeholder="Date / Cadence Label *"
              value={eventForm.dateLabel}
              onChange={(e) => setEventForm({ ...eventForm, dateLabel: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="Location"
              value={eventForm.location}
              onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              placeholder="Description"
              value={eventForm.description}
              onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-indigo-700 hover:bg-indigo-800 dark:bg-sky-500 dark:hover:bg-sky-400 py-2 text-xs font-semibold text-white dark:text-slate-950"
            >
              Add Event
            </button>
          </form>

          <form
            onSubmit={handleAddAnnouncement}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-3"
          >
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-indigo-700 dark:text-sky-400" />
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                Post Announcement
              </h2>
            </div>
            <input
              type="text"
              required
              placeholder="Headline *"
              value={annForm.title}
              onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <div className="flex items-center justify-between gap-3">
              <select
                value={annForm.category}
                onChange={(e) =>
                  setAnnForm({ ...annForm, category: e.target.value as Announcement['category'] })
                }
                className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
              >
                <option>Community</option>
                <option>Opportunity</option>
                <option>Event</option>
                <option>Applications</option>
                <option>Operations</option>
              </select>
              <label className="inline-flex items-center gap-1.5 text-xs">
                <input
                  type="checkbox"
                  checked={annForm.pinned}
                  onChange={(e) => setAnnForm({ ...annForm, pinned: e.target.checked })}
                />
                <span>Pin to top</span>
              </label>
            </div>
            <input
              type="text"
              required
              placeholder="Short summary *"
              value={annForm.summary}
              onChange={(e) => setAnnForm({ ...annForm, summary: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              placeholder="Full announcement details"
              value={annForm.body}
              onChange={(e) => setAnnForm({ ...annForm, body: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-indigo-700 hover:bg-indigo-800 dark:bg-sky-500 dark:hover:bg-sky-400 py-2 text-xs font-semibold text-white dark:text-slate-950"
            >
              Publish Announcement
            </button>
          </form>
        </div>
      )}

      {/* G. CAREER VAULT CONFIGURATION */}
      {activeTab === 'vault' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddVaultDoc}
            className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-3 self-start"
          >
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              Issue Vault Document
            </h2>
            <select
              value={vaultForm.ownerId}
              onChange={(e) => setVaultForm({ ...vaultForm, ownerId: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            >
              {data.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <select
              value={vaultForm.type}
              onChange={(e) =>
                setVaultForm({ ...vaultForm, type: e.target.value as CareerVaultDocument['type'] })
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            >
              <option>Offer Letter</option>
              <option>Completion Certificate</option>
              <option>Letter of Recommendation</option>
              <option>Alumni Record</option>
              <option>Board Share</option>
            </select>
            <input
              type="text"
              required
              placeholder="Document Title *"
              value={vaultForm.title}
              onChange={(e) => setVaultForm({ ...vaultForm, title: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <select
              value={vaultForm.visibility}
              onChange={(e) =>
                setVaultForm({
                  ...vaultForm,
                  visibility: e.target.value as CareerVaultDocument['visibility'],
                })
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            >
              <option value="Owner Only">Owner Only</option>
              <option value="Shared With Member">Shared With Member</option>
              <option value="Board & Alumni">Board & Alumni</option>
            </select>
            <textarea
              rows={2}
              placeholder="Document summary"
              value={vaultForm.summary}
              onChange={(e) => setVaultForm({ ...vaultForm, summary: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-indigo-700 hover:bg-indigo-800 dark:bg-sky-500 dark:hover:bg-sky-400 py-2 text-xs font-semibold text-white dark:text-slate-950"
            >
              Issue Record
            </button>
          </form>

          <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-3">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              Vault Visibility & Access Control
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.careerVault.map((doc) => {
                const owner = data.members.find((m) => m.id === doc.ownerId)?.name || doc.ownerId;
                return (
                  <div key={doc.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {doc.title} <span className="font-mono text-slate-400">({doc.referenceCode})</span>
                      </p>
                      <p className="text-slate-500">
                        {doc.type} · Owner: {owner}
                      </p>
                    </div>
                    <select
                      value={doc.visibility}
                      onChange={async (e) => {
                        await api.adminUpdateVaultDoc(authToken, doc.id, {
                          visibility: e.target.value as CareerVaultDocument['visibility'],
                        });
                        await loadAdminData();
                        pushToast({ title: 'Visibility updated', variant: 'success' });
                      }}
                      className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs"
                    >
                      <option value="Owner Only">Owner Only</option>
                      <option value="Shared With Member">Shared With Member</option>
                      <option value="Board & Alumni">Board & Alumni</option>
                    </select>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* H. SYSTEM MANAGEMENT */}
      {activeTab === 'system' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              Data Sync & Record Export
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Last server persistence sync:{' '}
              <span className="font-mono tabular-nums">{data.lastSyncedAt}</span>
            </p>
            <button
              type="button"
              onClick={() => void handleExport()}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 dark:bg-sky-500 dark:hover:bg-sky-400 px-4 py-2.5 text-xs font-semibold text-white dark:text-slate-950"
            >
              <Download className="h-4 w-4" />
              <span>Export Full JSON Backup</span>
            </button>
          </div>

          <form
            onSubmit={handlePasscodeUpdate}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-4"
          >
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              Administrator Passcode Control
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Credential source:{' '}
              <strong>
                {data.adminConfigSource === 'env'
                  ? 'Environment Variable (ADMIN_PASSCODE)'
                  : 'Server-Hashed Claimed Passcode'}
              </strong>
            </p>
            {data.adminConfigSource === 'env' ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Passcode is managed via server Secrets (`ADMIN_PASSCODE`). Update it in your hosting
                environment variables.
              </p>
            ) : (
              <>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPasscode}
                  onChange={(e) => setNewPasscode(e.target.value)}
                  placeholder="New passcode (min. 8 characters)"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Rotate Claimed Passcode
                </button>
              </>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
