import React, { useCallback, useEffect, useState } from 'react';
import { Award, CheckCircle2, FileText, Lock, Shield, User, X } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { api, type MemberDashboardData } from '../../services/api.ts';
import type { CareerVaultDocument, MemberTask } from '../../types/index.ts';

export function MemberPortalPage() {
  const { user, authToken, openLoginModal, pushToast } = useApp();
  const [data, setData] = useState<MemberDashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [vaultFilter, setVaultFilter] = useState<string>('All');
  const [selectedDoc, setSelectedDoc] = useState<CareerVaultDocument | null>(null);

  // Editable Profile state
  const [editingProfile, setEditingProfile] = useState(false);
  const [collegeOrOrg, setCollegeOrOrg] = useState('');
  const [city, setCity] = useState('');
  const [bio, setBio] = useState('');

  const loadDashboard = useCallback(async () => {
    if (!authToken) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.getMemberDashboard(authToken);
      setData(res);
      setCollegeOrOrg(res.profile.collegeOrOrg);
      setCity(res.profile.city);
      setBio(res.profile.bio);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load Member Portal');
    } finally {
      setLoading(false);
    }
  }, [authToken]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (!user || !authToken) {
    return (
      <div className="max-w-lg mx-auto my-12 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-8 text-center space-y-4">
        <Lock className="h-8 w-8 mx-auto text-indigo-700 dark:text-sky-400" />
        <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
          Member Portal Access Required
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Sign in with your member credentials or try the clearly labeled Demo Member account to view
          your tasks, performance history, and protected Career Vault.
        </p>
        <button
          type="button"
          onClick={() => openLoginModal('member')}
          className="rounded-lg bg-indigo-700 hover:bg-indigo-800 dark:bg-sky-500 dark:hover:bg-sky-400 px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-950"
        >
          Open Team Login
        </button>
      </div>
    );
  }

  const handleTaskToggle = async (task: MemberTask) => {
    const nextStatus: MemberTask['status'] =
      task.status === 'Pending'
        ? 'In Progress'
        : task.status === 'In Progress'
          ? 'Completed'
          : 'Pending';

    try {
      await api.updateMemberTaskStatus(authToken, task.id, nextStatus);
      await loadDashboard();
      pushToast({
        title: `Task updated to ${nextStatus}`,
        description: nextStatus === 'Completed' ? `+${task.points} points credited.` : undefined,
        variant: 'success',
      });
    } catch (err) {
      pushToast({
        title: 'Failed to update task',
        description: err instanceof Error ? err.message : 'Error',
        variant: 'error',
      });
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.updateMemberProfile(authToken, { collegeOrOrg, city, bio });
      setEditingProfile(false);
      await loadDashboard();
      pushToast({ title: 'Profile updated', variant: 'success' });
    } catch (err) {
      pushToast({
        title: 'Unable to update profile',
        description: err instanceof Error ? err.message : 'Error',
        variant: 'error',
      });
    }
  };

  if (loading && !data) {
    return (
      <div className="space-y-4">
        <div className="h-28 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse" />
        <div className="h-64 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-6">
        <p className="text-sm text-rose-700 dark:text-rose-300">{error || 'Unable to load portal data.'}</p>
      </div>
    );
  }

  const { profile, tasks, performance, careerVault, logs, leaderboard } = data;
  const vaultTypes = [
    'All',
    'Offer Letter',
    'Completion Certificate',
    'Letter of Recommendation',
    'Alumni Record',
    'Board Share',
  ];
  const visibleVault =
    vaultFilter === 'All' ? careerVault : careerVault.filter((d) => d.type === vaultFilter);

  return (
    <div className="space-y-10">
      {/* Profile Header */}
      <header className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-indigo-700 dark:text-sky-400 font-medium">
            <span>{profile.designation}</span>
            <span aria-hidden="true">·</span>
            <span>{profile.status}</span>
            {profile.isDemo && (
              <>
                <span aria-hidden="true">·</span>
                <span>Demo Session</span>
              </>
            )}
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
            {profile.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {profile.collegeOrOrg} · {profile.city} · Joined {profile.joinedDate}
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl pt-1">{profile.bio}</p>
        </div>

        <button
          type="button"
          onClick={() => setEditingProfile((v) => !v)}
          className="self-start lg:self-center inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          <User className="h-4 w-4" />
          <span>{editingProfile ? 'Cancel Edit' : 'Edit Profile'}</span>
        </button>
      </header>

      {editingProfile && (
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              College / Organization
            </label>
            <input
              type="text"
              value={collegeOrOrg}
              onChange={(e) => setCollegeOrOrg(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">City</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Bio</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              className="rounded-lg bg-indigo-700 hover:bg-indigo-800 dark:bg-sky-500 dark:hover:bg-sky-400 px-4 py-2 text-xs font-semibold text-white dark:text-slate-950"
            >
              Save Profile Changes
            </button>
          </div>
        </form>
      )}

      {/* Performance Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-4 sm:p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Points</p>
          <p className="mt-1 font-display font-bold text-2xl text-slate-900 dark:text-white tabular-nums">
            {profile.points.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-4 sm:p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Current Rating</p>
          <p className="mt-1 font-display font-bold text-2xl text-slate-900 dark:text-white tabular-nums">
            {profile.rating.toFixed(1)} / 5.0
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-4 sm:p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Active Streak</p>
          <p className="mt-1 font-display font-bold text-2xl text-slate-900 dark:text-white tabular-nums">
            {profile.streakDays} Days
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-4 sm:p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Demerits Recorded</p>
          <p className="mt-1 font-display font-bold text-2xl text-slate-900 dark:text-white tabular-nums">
            {profile.demeritsCount}
          </p>
        </div>
      </section>

      {/* Tasks & Performance History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              Assigned Tasks
            </h2>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {tasks.filter((t) => t.status === 'Completed').length} / {tasks.length} Completed
            </span>
          </div>

          {tasks.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
              No tasks currently assigned to your profile.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {tasks.map((task) => (
                <div key={task.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      <span>Due {task.dueDate}</span>
                      <span aria-hidden="true">·</span>
                      <span>+{task.points} pts</span>
                    </div>
                    <p className="font-semibold text-sm text-slate-900 dark:text-white">{task.title}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{task.description}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleTaskToggle(task)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      task.status === 'Completed'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                        : task.status === 'In Progress'
                          ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                          : 'bg-indigo-700 text-white dark:bg-sky-500 dark:text-slate-950'
                    }`}
                  >
                    {task.status === 'Completed' && <CheckCircle2 className="h-3.5 w-3.5" />}
                    <span>{task.status}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Appreciations, Demerits & Performance */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-4">
          <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
            Appreciations & Performance Log
          </h2>
          {performance.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">No performance entries recorded yet.</p>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {performance.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-1"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-indigo-700 dark:text-sky-400">{entry.type}</span>
                    <span className="font-mono text-slate-500 tabular-nums">{entry.createdAt}</span>
                  </div>
                  <p className="font-semibold text-sm text-slate-900 dark:text-white">{entry.title}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{entry.detail}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Issued by {entry.issuedBy}
                    {typeof entry.deltaPoints === 'number' && ` · ${entry.deltaPoints > 0 ? '+' : ''}${entry.deltaPoints} pts`}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* CAREER VAULT (Access Controlled) */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-700 dark:text-sky-400">
              <Shield className="h-4 w-4" />
              <span>Access-Controlled Document Repository</span>
            </div>
            <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
              Career Vault
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Only records owned by your account or explicitly marked for Board & Alumni sharing are
              returned by the server.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {vaultTypes.map((vt) => (
              <button
                key={vt}
                type="button"
                onClick={() => setVaultFilter(vt)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  vaultFilter === vt
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {vt}
              </button>
            ))}
          </div>
        </div>

        {visibleVault.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
            No documents available in this category for your account.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleVault.map((doc) => (
              <div
                key={doc.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{doc.type}</span>
                    <span className="font-mono tabular-nums">{doc.referenceCode}</span>
                  </div>
                  <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                    {doc.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{doc.summary}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">{doc.visibility}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedDoc(doc)}
                    className="inline-flex items-center gap-1 font-semibold text-indigo-700 dark:text-sky-400 hover:underline"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Inspect Record</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Leaderboard & Member Activity Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-indigo-700 dark:text-sky-400" />
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              Member Leaderboard
            </h2>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {leaderboard.map((row, idx) => (
              <div key={row.id} className="py-2.5 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-900 dark:text-white">
                  <span className="font-mono text-slate-400 mr-2">#{idx + 1}</span>
                  {row.name}
                </span>
                <span className="font-mono tabular-nums text-indigo-700 dark:text-sky-400 font-semibold">
                  {row.points} pts · {row.rating.toFixed(1)}★
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-4">
          <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
            Member Activity Logs
          </h2>
          {logs.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">No recent activity logs.</p>
          ) : (
            <div className="space-y-2.5 max-h-60 overflow-y-auto">
              {logs.map((l) => (
                <div key={l.id} className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-700 dark:text-slate-300 truncate">
                    {l.action} — {l.target}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400 shrink-0 tabular-nums">
                    {l.timestamp.slice(0, 10)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Career Vault Document Modal */}
      {selectedDoc && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedDoc(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="max-w-lg w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-mono text-indigo-700 dark:text-sky-400">
                  {selectedDoc.type} · {selectedDoc.referenceCode}
                </p>
                <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white mt-1">
                  {selectedDoc.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDoc(null)}
                aria-label="Close"
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 space-y-2 text-xs">
              <p>
                <strong>Issued To:</strong> {profile.name}
              </p>
              <p>
                <strong>Issuer:</strong> {selectedDoc.issuer}
              </p>
              <p>
                <strong>Issued Date:</strong> {selectedDoc.issuedDate}
              </p>
              <p>
                <strong>Access Level:</strong> {selectedDoc.visibility}
              </p>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{selectedDoc.summary}</p>
          </div>
        </div>
      )}
    </div>
  );
}
