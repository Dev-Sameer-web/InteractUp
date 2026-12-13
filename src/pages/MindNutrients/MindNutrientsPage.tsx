
import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import type { MindNutrientItem } from '../../types/index.ts';

const CATEGORIES = [
  'All',
  'Communication',
  'Leadership',
  'Business & Casing',
  'Creativity & Innovation',
] as const;

export function MindNutrientsPage() {
  const {
    bootstrap,
    loadingBootstrap,
    bootstrapError,
    refreshBootstrap,
  } = useApp();

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedItem, setSelectedItem] =
    useState<MindNutrientItem | null>(null);

  const items = bootstrap?.mindNutrients ?? [];

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items.filter((item) => {
      const matchesCategory =
        activeCategory === 'All' ||
        item.category === activeCategory;

      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.summary.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [items, search, activeCategory]);

  if (loadingBootstrap) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="h-10 w-10 rounded-full border-4 border-blue-500 border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-sm text-slate-500">
            Loading Mind Nutrients...
          </p>
        </div>
      </div>
    );
  }

  if (bootstrapError) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h2 className="text-lg font-semibold text-red-700">
            Unable to load Mind Nutrients
          </h2>
          <p className="mt-2 text-sm text-red-600">
            {bootstrapError}
          </p>
          <button
            onClick={() => void refreshBootstrap()}
            className="mt-5 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">
      <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-indigo-950 via-blue-900 to-slate-900 p-7 md:p-10 text-white">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium tracking-wide">
            INTERACTUP LEARNING LIBRARY
          </span>

          <h1 className="mt-5 text-3xl md:text-4xl font-bold tracking-tight">
            Mind Nutrients
          </h1>

          <p className="mt-3 max-w-xl text-sm md:text-base leading-7 text-blue-100">
            Build the skills that matter. Explore practical learning
            resources, develop new perspectives, and strengthen your
            personal and professional abilities.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3">
              <p className="text-2xl font-bold">{items.length}</p>
              <p className="text-xs text-blue-100">Learning resources</p>
            </div>

            <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3">
              <p className="text-2xl font-bold">
                {new Set(items.map((item) => item.category)).size}
              </p>
              <p className="text-xs text-blue-100">Skill categories</p>
            </div>
          </div>
        </div>

        <div className="absolute -right-16 -bottom-24 h-72 w-72 rounded-full border-35 border-white/5" />
        <div className="absolute right-20 -top-20 h-52 w-52 rounded-full bg-blue-400/10 blur-3xl" />
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Explore the library
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Find resources and learning sessions that interest you.
          </p>
        </div>

        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search resources..."
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                activeCategory === category
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
          <div className="text-4xl">📚</div>
          <h3 className="mt-3 font-semibold text-slate-800 dark:text-white">
            No resources found
          </h3>
          <p className="mt-2 text-sm text-slate-500">
            {items.length === 0
              ? 'There are currently no learning resources available.'
              : 'Try changing your search or selecting another category.'}
          </p>
          <button
            onClick={() => {
              setSearch('');
              setActiveCategory('All');
            }}
            className="mt-4 text-sm font-semibold text-blue-600 hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                  {item.category}
                </span>
                <span className="text-xs text-slate-500">
                  {item.duration}
                </span>
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">
                {item.title}
              </h3>

              <p className="mt-3 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
                {item.summary}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                <span className="text-xs font-medium text-slate-500">
                  {item.format}
                </span>

                <button
                  onClick={() => setSelectedItem(item)}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  Explore →
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="nutrient-title"
            className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl dark:bg-slate-900"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                  {selectedItem.category}
                </span>
                <h2
                  id="nutrient-title"
                  className="mt-2 text-2xl font-bold text-slate-900 dark:text-white"
                >
                  {selectedItem.title}
                </h2>
              </div>

              <button
                onClick={() => setSelectedItem(null)}
                aria-label="Close"
                className="rounded-full px-3 py-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {selectedItem.format}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {selectedItem.duration}
              </span>
            </div>

            <p className="mt-6 text-sm leading-7 text-slate-600 dark:text-slate-300">
              {selectedItem.summary}
            </p>

            <h3 className="mt-7 font-bold text-slate-900 dark:text-white">
              Key Takeaways
            </h3>

            <ul className="mt-3 space-y-3">
              {selectedItem.keyTakeaways.map((takeaway, index) => (
                <li
                  key={`${selectedItem.id}-${index}`}
                  className="flex gap-3 text-sm leading-6 text-slate-600 dark:text-slate-300"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                    {index + 1}
                  </span>
                  {takeaway}
                </li>
              ))}
            </ul>

            <button
              onClick={() => setSelectedItem(null)}
              className="mt-8 w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}