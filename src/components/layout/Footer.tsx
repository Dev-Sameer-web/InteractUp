import { ExternalLink } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';

export function Footer() {
  const { setActiveSection } = useApp();

  return (
    <footer className="mt-16 border-t border-slate-200 dark:border-slate-800/90 pt-10 pb-8 text-sm text-slate-600 dark:text-slate-400">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-700 text-white font-display font-bold text-sm dark:bg-sky-500 dark:text-slate-950">
              IU
            </span>
            <span className="font-display font-bold text-base text-slate-900 dark:text-white">
              InteractUp
            </span>
          </div>
          <p className="max-w-md leading-relaxed">
            A pro-bono national-level NGO and youth leadership community driven by working professionals
            and student builders. Learn. Connect. Create Impact.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-500">
            Official reference: interactup.in · Community-led chapters across India
          </p>
        </div>

        <div className="space-y-2.5">
          <h3 className="font-display font-semibold text-xs uppercase tracking-wider text-slate-900 dark:text-slate-200">
            Ecosystem
          </h3>
          <ul className="space-y-2 text-xs">
            <li>
              <button
                type="button"
                onClick={() => setActiveSection('immersion')}
                className="hover:text-indigo-700 dark:hover:text-sky-400 transition-colors"
              >
                University Immersion
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setActiveSection('speak-booth')}
                className="hover:text-indigo-700 dark:hover:text-sky-400 transition-colors"
              >
                30-Second Speak Booth
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setActiveSection('mind-nutrients')}
                className="hover:text-indigo-700 dark:hover:text-sky-400 transition-colors"
              >
                Mind Nutrients Library
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setActiveSection('committee')}
                className="hover:text-indigo-700 dark:hover:text-sky-400 transition-colors"
              >
                National Core Committee
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h3 className="font-display font-semibold text-xs uppercase tracking-wider text-slate-900 dark:text-slate-200">
            Official Channels
          </h3>
          <ul className="space-y-2 text-xs">
            <li>
              <a
                href="https://www.interactup.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-indigo-700 dark:hover:text-sky-400 transition-colors"
              >
                <span>interactup.in</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </li>
            <li>
              <a
                href="https://www.interactup.in/immersion.html"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-indigo-700 dark:hover:text-sky-400 transition-colors"
              >
                <span>Immersion Official Brief</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setActiveSection('announcements')}
                className="hover:text-indigo-700 dark:hover:text-sky-400 transition-colors"
              >
                Community Updates & Contacts
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-500">
        <p>© {new Date().getFullYear()} InteractUp Community Rebuild Proposal. Verified public facts sourced from interactup.in.</p>
        <p>Built for accessibility, clarity, and youth leadership.</p>
      </div>
    </footer>
  );
}
