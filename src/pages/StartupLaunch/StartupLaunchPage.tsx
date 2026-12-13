
import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import type { StartupOpportunity } from '../../types/index.ts';

type OpportunityFilter =
  | 'All'
  | 'Check-in'
  | 'Co-Founder Match'
  | 'Challenge'
  | 'Resource';

export function StartupLaunchPage() {
  const {
    bootstrap,
    loadingBootstrap,
    bootstrapError,
    refreshBootstrap,
  } = useApp();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<OpportunityFilter>('All');
  const [selected, setSelected] = useState<StartupOpportunity | null>(null);

  const opportunities = bootstrap?.startupOpportunities ?? [];

  const filteredOpportunities = useMemo(() => {
    const query = search.trim().toLowerCase();

    return opportunities.filter((item) => {
      const matchesFilter = filter === 'All' || item.type === filter;

      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.summary.toLowerCase().includes(query) ||
        item.stage.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [opportunities, search, filter]);

  const filters: OpportunityFilter[] = [
    'All',
    'Check-in',
    'Co-Founder Match',
    'Challenge',
    'Resource',
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-white/10 bg-linear-to-br from-indigo-600/20 to-cyan-500/10 p-6 md:p-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-cyan-400">
          Startup Launchpad
        </p>

        <h1 className="mt-2 text-3xl font-bold text-white md:text-4xl">
          Turn your ideas into action.
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-300">
          Discover startup opportunities, connect with potential co-founders,
          and explore challenges and resources that can help you move forward.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
            <p className="text-2xl font-bold text-white">
              {opportunities.length}
            </p>
            <p className="text-xs text-gray-400">Available opportunities</p>
          </div>

          <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
            <p className="text-2xl font-bold text-white">
              {opportunities.filter((item) => item.type === 'Challenge').length}
            </p>
            <p className="text-xs text-gray-400">Challenges</p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-white">
            Explore opportunities
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            Find an opportunity that matches your interests.
          </p>
        </div>

        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search opportunities..."
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-cyan-500"
        />

        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-full px-4 py-2 text-sm transition ${
                filter === item
                  ? 'bg-cyan-500 text-black'
                  : 'border border-white/10 bg-white/5 text-gray-300 hover:bg-white/10'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {loadingBootstrap && (
          <p className="py-8 text-center text-sm text-gray-400">
            Loading opportunities...
          </p>
        )}

        {bootstrapError && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4">
            <p className="text-sm text-red-300">{bootstrapError}</p>
            <button
              type="button"
              onClick={() => void refreshBootstrap()}
              className="mt-3 text-sm font-semibold text-cyan-400"
            >
              Try again
            </button>
          </div>
        )}

        {!loadingBootstrap && filteredOpportunities.length === 0 && (
          <div className="rounded-xl border border-white/10 bg-white/5 p-8 text-center">
            <h3 className="font-semibold text-white">
              No opportunities found
            </h3>
            <p className="mt-2 text-sm text-gray-400">
              Try another search or select a different category.
            </p>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {filteredOpportunities.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-cyan-500/40"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
                  {item.type}
                </span>
                <span className="text-xs text-gray-400">{item.stage}</span>
              </div>

              <h3 className="mt-4 text-lg font-bold text-white">
                {item.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-400">
                {item.summary}
              </p>

              <button
                type="button"
                onClick={() => setSelected(item)}
                className="mt-5 rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-black transition hover:bg-cyan-400"
              >
                {item.actionText || 'View details'}
              </button>
            </article>
          ))}
        </div>
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="opportunity-title"
            className="w-full max-w-lg rounded-2xl border border-white/10 bg-gray-900 p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-cyan-400">
                  {selected.type}
                </span>
                <h2
                  id="opportunity-title"
                  className="mt-2 text-2xl font-bold text-white"
                >
                  {selected.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close details"
                className="rounded-lg px-3 py-1 text-xl text-gray-400 hover:bg-white/10 hover:text-white"
              >
                ×
              </button>
            </div>

            <p className="mt-4 text-sm leading-7 text-gray-300">
              {selected.summary}
            </p>

            <div className="mt-5 rounded-xl bg-white/5 p-4">
              <p className="text-xs text-gray-400">Current stage</p>
              <p className="mt-1 font-semibold text-white">
                {selected.stage}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelected(null)}
              className="mt-6 w-full rounded-xl bg-cyan-500 px-4 py-3 text-sm font-semibold text-black hover:bg-cyan-400"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default StartupLaunchPage;