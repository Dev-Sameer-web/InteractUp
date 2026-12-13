import { useMemo, useState } from 'react';
import { CheckCircle2, Search, UserPlus, X } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import type { CirclePeer } from '../../types/index.ts';

const SKILL_OPTIONS = [
  'Public Speaking',
  'Market Sizing',
  'Full-Stack Web',
  'Unit Economics',
  'Brand Storytelling',
  'Facilitation',
  'MVP Prototyping',
];

const GOAL_OPTIONS = [
  'Conquer stage fear',
  'Find MBA/CA co-founder',
  'Practice Mind Nutrients',
  'Join STRAT-X team',
  'Host Wellness Circles',
  'Lead AdMack simulation',
];

const COLLAB_OPTIONS = [
  'Case Competitions',
  'Startup Co-Building',
  'Peer Speaking',
  'Mind Nutrients',
  'Wellness Circles',
  'Creative Campaigns',
];

export function CircleMatchesPage() {
  const { bootstrap, pushToast } = useApp();
  const [selectedSkills, setSelectedSkills] = useState<string[]>(['Public Speaking']);
  const [selectedGoals, setSelectedGoals] = useState<string[]>(['Conquer stage fear']);
  const [selectedCollab, setSelectedCollab] = useState<string[]>(['Peer Speaking']);
  const [searchQuery, setSearchQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState('All');
  const [connectPeer, setConnectPeer] = useState<CirclePeer | null>(null);
  const [introMessage, setIntroMessage] = useState('');
  const [sentIds, setSentIds] = useState<string[]>([]);

  const peers = bootstrap?.circlePeers || [];
  const tracks = ['All', ...Array.from(new Set(peers.map((p) => p.track)))];

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const rankedPeers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return peers
      .filter((p) => {
        const matchesTrack = trackFilter === 'All' || p.track === trackFilter;
        const matchesQuery =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.track.toLowerCase().includes(q) ||
          p.skills.some((s) => s.toLowerCase().includes(q));
        return matchesTrack && matchesQuery;
      })
      .map((p) => {
        const overlapCount =
          p.skills.filter((s) => selectedSkills.includes(s)).length +
          p.goals.filter((g) => selectedGoals.includes(g)).length +
          p.collaborationAreas.filter((c) => selectedCollab.includes(c)).length;
        return { peer: p, overlapCount };
      })
      .sort((a, b) => b.overlapCount - a.overlapCount);
  }, [peers, searchQuery, trackFilter, selectedSkills, selectedGoals, selectedCollab]);

  const handleSendIntro = () => {
    if (!connectPeer) return;
    setSentIds((prev) => [...prev, connectPeer.id]);
    pushToast({
      title: `Demo introduction sent to ${connectPeer.name}`,
      description: 'In production, this notifies the peer via their opted-in circle channel.',
      variant: 'success',
    });
    setConnectPeer(null);
    setIntroMessage('');
  };

  return (
    <div className="space-y-10">
      <header className="space-y-2 max-w-2xl">
        <p className="text-xs font-medium text-indigo-700 dark:text-sky-400">
          Peer Networking & Collaboration
        </p>
        <h1 className="font-display font-bold text-3xl tracking-tight text-slate-900 dark:text-white">
          Circle Matches
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Select your skills, goals, and collaboration preferences to rank compatible peers across
          InteractUp. Profiles below are clearly labeled demo profiles; no private contact data is
          exposed.
        </p>
      </header>

      {/* Interest & Preference Quiz */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
            Your Collaboration Quiz
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Click options to re-rank peer matches live
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">01. Skills You Bring</p>
            <div className="flex flex-wrap gap-1.5">
              {SKILL_OPTIONS.map((skill) => {
                const active = selectedSkills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleItem(selectedSkills, setSelectedSkills, skill)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-indigo-700 text-white border-indigo-700 dark:bg-sky-500 dark:text-slate-950 dark:border-sky-500'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">02. Active Goals</p>
            <div className="flex flex-wrap gap-1.5">
              {GOAL_OPTIONS.map((goal) => {
                const active = selectedGoals.includes(goal);
                return (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => toggleItem(selectedGoals, setSelectedGoals, goal)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-indigo-700 text-white border-indigo-700 dark:bg-sky-500 dark:text-slate-950 dark:border-sky-500'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {goal}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">03. Preferred Collaboration</p>
            <div className="flex flex-wrap gap-1.5">
              {COLLAB_OPTIONS.map((collab) => {
                const active = selectedCollab.includes(collab);
                return (
                  <button
                    key={collab}
                    type="button"
                    onClick={() => toggleItem(selectedCollab, setSelectedCollab, collab)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-indigo-700 text-white border-indigo-700 dark:bg-sky-500 dark:text-slate-950 dark:border-sky-500'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {collab}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Directory Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {tracks.map((tr) => (
            <button
              key={tr}
              type="button"
              onClick={() => setTrackFilter(tr)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                trackFilter === tr
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {tr}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search demo peers or skills..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-sky-400"
          />
        </div>
      </div>

      {/* Matched Peer Directory */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {rankedPeers.map(({ peer, overlapCount }) => {
          const connected = sentIds.includes(peer.id);
          return (
            <article
              key={peer.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-5 space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-indigo-700 dark:text-sky-400 font-medium">{peer.track}</p>
                    <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white mt-0.5">
                      {peer.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{peer.collegeOrOrg}</p>
                  </div>
                  <span className="font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                    {overlapCount} shared
                  </span>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{peer.bio}</p>

                <div className="space-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <p>
                    <strong className="text-slate-700 dark:text-slate-200">Skills:</strong> {peer.skills.join(' · ')}
                  </p>
                  <p>
                    <strong className="text-slate-700 dark:text-slate-200">Focus:</strong>{' '}
                    {peer.collaborationAreas.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Demo Profile</span>
                <button
                  type="button"
                  disabled={connected}
                  onClick={() => setConnectPeer(peer)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    connected
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'bg-indigo-700 hover:bg-indigo-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950'
                  }`}
                >
                  {connected ? <CheckCircle2 className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
                  <span>{connected ? 'Intro Sent' : 'Request Intro'}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Intro Modal */}
      {connectPeer && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setConnectPeer(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="max-w-md w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                Send Circle Intro (Demo)
              </h3>
              <button
                type="button"
                onClick={() => setConnectPeer(null)}
                aria-label="Close"
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Introduce yourself to <strong>{connectPeer.name}</strong> around shared collaboration areas:{' '}
              {connectPeer.collaborationAreas.join(', ')}.
            </p>
            <textarea
              rows={3}
              value={introMessage}
              onChange={(e) => setIntroMessage(e.target.value)}
              placeholder="Hi! I noticed we share an interest in speaking and case competitions..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-sm text-slate-900 dark:text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConnectPeer(null)}
                className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSendIntro}
                className="px-4 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-xs font-semibold text-white dark:text-slate-950"
              >
                Send Demo Intro
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
