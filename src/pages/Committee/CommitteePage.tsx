import { useState } from 'react';
import { Award, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import type { CommitteeMember } from '../../types/index.ts';

const COMMITTEE_BENEFITS = [
  {
    title: 'Executive Ownership',
    detail: 'Steer national initiatives, university partnerships, and high-visibility community challenges.',
  },
  {
    title: 'Cross-Campus Network',
    detail: 'Collaborate directly with working professionals and student builders across India.',
  },
  {
    title: 'Career Vault Records',
    detail: 'Earn verified appointment letters, completion records, and performance-backed LORs.',
  },
  {
    title: 'Founder’s Office Exposure',
    detail: 'Participate in governance reviews, strategy sprints, and institutional planning.',
  },
];

export function CommitteePage() {
  const { bootstrap, setActiveSection } = useApp();
  const members = bootstrap?.committee || [];

  const tenures = ['All Tenures', ...Array.from(new Set(members.map((m) => m.tenure)))];
  const [selectedTenure, setSelectedTenure] = useState('All Tenures');
  const [selectedMember, setSelectedMember] = useState<CommitteeMember | null>(null);

  const filtered =
    selectedTenure === 'All Tenures'
      ? members
      : members.filter((m) => m.tenure === selectedTenure);

  return (
    <div className="space-y-10">
      <header className="space-y-2 max-w-2xl">
        <p className="text-xs font-medium text-indigo-700 dark:text-sky-400">
          Leadership & Governance
        </p>
        <h1 className="font-display font-bold text-3xl tracking-tight text-slate-900 dark:text-white">
          National Core Committee
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          InteractUp’s governing body recruits high-ownership student leaders and working professionals
          through multi-stage selection challenges to steer nationwide initiatives.
        </p>
      </header>

      {/* Integrity Notice for Placeholder Profiles */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-4 flex items-start gap-3">
        <Info className="h-5 w-5 text-indigo-700 dark:text-sky-400 shrink-0 mt-0.5" />
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          To uphold accuracy, individual member names and photos are not fabricated. Cards marked as{' '}
          <strong>Editable Placeholder</strong> reflect verified committee departments and tracks and
          can be replaced with confirmed office-bearers via the Admin Master Console.
        </p>
      </div>

      {/* Tenure Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {tenures.map((tenure) => (
            <button
              key={tenure}
              type="button"
              onClick={() => setSelectedTenure(tenure)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                selectedTenure === tenure
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {tenure}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setActiveSection('announcements')}
          className="text-xs font-semibold text-indigo-700 dark:text-sky-400 hover:underline"
        >
          View Selection Challenge Updates →
        </button>
      </div>

      {/* Committee Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((member) => (
          <article
            key={member.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-5 space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-start gap-3.5">
                <div className="h-12 w-12 rounded-xl bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 font-display font-bold text-sm flex items-center justify-center shrink-0">
                  {member.avatarInitials}
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-indigo-700 dark:text-sky-400 font-medium truncate">
                    {member.department}
                  </p>
                  <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white leading-snug">
                    {member.name}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{member.role}</p>
                </div>
              </div>

              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <span>{member.tenure}</span>
                {member.isPlaceholder && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Editable Placeholder</span>
                  </>
                )}
              </div>

              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                {member.responsibilities.slice(0, 2).map((r, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-indigo-700 dark:text-sky-400 shrink-0 mt-0.5" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => setSelectedMember(member)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              View Role Dossier
            </button>
          </article>
        ))}
      </div>

      {/* Leadership Structure & Benefits */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 sm:p-8">
        <div className="lg:col-span-5 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-indigo-700 dark:text-sky-400">
            <Award className="h-4 w-4" />
            <span>Why Serve on the Core Committee</span>
          </div>
          <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
            Committee Structure & Benefits
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Selection prioritizes execution reliability, empathy in peer settings, and structured
            problem-solving across multi-stage tasks rather than campus popularity.
          </p>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {COMMITTEE_BENEFITS.map((b) => (
            <div key={b.title} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1">
              <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-white">{b.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{b.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Member Detail Modal */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedMember(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="max-w-lg w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-indigo-700 text-white dark:bg-sky-500 dark:text-slate-950 font-display font-bold flex items-center justify-center">
                  {selectedMember.avatarInitials}
                </div>
                <div>
                  <p className="text-xs text-indigo-700 dark:text-sky-400 font-medium">
                    {selectedMember.department}
                  </p>
                  <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                    {selectedMember.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedMember.role} · {selectedMember.tenure}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                aria-label="Close dossier"
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{selectedMember.bio}</p>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-900 dark:text-white">Core Responsibilities</p>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                {selectedMember.responsibilities.map((r, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-indigo-700 dark:text-sky-400 shrink-0" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
