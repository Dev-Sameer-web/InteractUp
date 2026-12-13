import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { ResilientImage } from '../../components/common/ResilientImage.tsx';
import type { GalleryItem } from '../../types/index.ts';

const CATEGORIES = ['All', 'Talks', 'Battles', 'Videos', 'Workshops'] as const;

export function GalleryPage() {
  const { bootstrap } = useApp();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [query, setQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);

  const items = bootstrap?.gallery || [];

  const filtered = items.filter((item) => {
    const matchesCat = category === 'All' || item.category === category;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q || item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  useEffect(() => {
    if (!selectedItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedItem(null);
      if (e.key === 'ArrowRight' && filtered.length > 1) {
        const idx = filtered.findIndex((i) => i.id === selectedItem.id);
        setSelectedItem(filtered[(idx + 1) % filtered.length]);
      }
      if (e.key === 'ArrowLeft' && filtered.length > 1) {
        const idx = filtered.findIndex((i) => i.id === selectedItem.id);
        setSelectedItem(filtered[(idx - 1 + filtered.length) % filtered.length]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedItem, filtered]);

  return (
    <div className="space-y-8">
      <header className="space-y-2 max-w-2xl">
        <p className="text-xs font-medium text-indigo-700 dark:text-sky-400">Visual Archive</p>
        <h1 className="font-display font-bold text-3xl tracking-tight text-slate-900 dark:text-white">
          Event Gallery
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Explore InteractUp’s talks, strategy battles, workshops, and Speak Booth formats. Visual
          cards below are editorial illustrations representing verified program formats; verified event
          photography can be uploaded through the Admin Console.
        </p>
      </header>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search talks, battles, workshops..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-sky-400"
          />
        </div>
      </div>

      {/* Gallery Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-12 text-center space-y-2">
          <p className="font-display font-semibold text-base text-slate-900 dark:text-white">
            No matching gallery items
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Try switching categories or clearing your search query.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedItem(item)}
              className="group text-left rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] hover:border-indigo-300 dark:hover:border-sky-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <div className="aspect-4/3 bg-slate-100 dark:bg-slate-900 overflow-hidden">
                <ResilientImage
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  fallbackTitle={item.title}
                />
              </div>
              <div className="p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{item.dateLabel}</span>
                </div>
                <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                  {item.title}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedItem(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.title}
        >
          <div
            className="max-w-3xl w-full rounded-2xl overflow-hidden bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-16/10 bg-slate-900">
              <ResilientImage
                src={selectedItem.image}
                alt={selectedItem.title}
                className="w-full h-full object-cover"
                fallbackTitle={selectedItem.title}
              />
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Close preview"
                className="absolute top-3 right-3 p-2 rounded-lg bg-slate-950/70 text-white hover:bg-slate-950"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{selectedItem.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedItem.dateLabel}</span>
                </div>
                <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white">
                  {selectedItem.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">{selectedItem.description}</p>
              </div>

              {filtered.length > 1 && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const idx = filtered.findIndex((i) => i.id === selectedItem.id);
                      setSelectedItem(filtered[(idx - 1 + filtered.length) % filtered.length]);
                    }}
                    aria-label="Previous image"
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const idx = filtered.findIndex((i) => i.id === selectedItem.id);
                      setSelectedItem(filtered[(idx + 1) % filtered.length]);
                    }}
                    aria-label="Next image"
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
