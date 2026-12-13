
import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Sidebar } from './Sidebar';

type NavSectionId =
  | 'home'
  | 'immersion'
  | 'speak-booth'
  | 'gallery'
  | 'streak-arena'
  | 'circle-matches'
  | 'announcements'
  | 'committee'
  | 'startup-launch'
  | 'mind-nutrients'
  | 'impact'
  | 'member-portal'
  | 'admin-console';

const SECTION_LABELS: Record<NavSectionId, string> = {
  home: 'Home Lounge',
  immersion: 'University Immersion',
  'speak-booth': 'Speak Booth',
  gallery: 'Event Gallery',
  'streak-arena': 'Streak Arena',
  'circle-matches': 'Circle Matches',
  announcements: 'Announcements',
  committee: 'National Core Committee',
  'startup-launch': 'Startup Launch',
  'mind-nutrients': 'Mind Nutrients',
  impact: 'Impact & Brand',
  'member-portal': 'Member Portal',
  'admin-console': 'Admin Master Console',
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const [compact, setCompact] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { activeSection, setActiveSection, user, openLoginModal } = useApp();

  // Safely resolve the active section label.
  const activeSectionLabel =
    SECTION_LABELS[activeSection as keyof typeof SECTION_LABELS] ??
    'Home Lounge';

  const primaryAction = () => {
    if (user) {
      if (user.role === 'admin' && activeSection !== 'admin-console') {
        return (
          <button
            type="button"
            onClick={() => setActiveSection('admin-console')}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-700 hover:bg-indigo-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 transition-colors whitespace-nowrap shrink-0"
          >
            Admin Console
          </button>
        );
      }

      return (
        <button
          type="button"
          onClick={() => setActiveSection('member-portal')}
          className="px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-700 hover:bg-indigo-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 transition-colors whitespace-nowrap shrink-0"
        >
          Member Portal
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => openLoginModal('member')}
        className="px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-700 hover:bg-indigo-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 transition-colors whitespace-nowrap shrink-0"
      >
        Team Login
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#070B14] dark:text-slate-100 transition-colors duration-200">
      <Sidebar
        compact={compact}
        onToggleCompact={() => setCompact((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div
        className={`min-h-screen flex flex-col transition-all duration-200 ${
          compact ? 'lg:pl-18' : 'lg:pl-65'
        }`}
      >
        <header className="sticky top-0 z-20 h-14 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800/90 px-4 sm:px-8 flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>

            <span className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 whitespace-nowrap truncate">
              {activeSectionLabel}
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-600 dark:text-slate-400">
            <button
              type="button"
              onClick={() => setActiveSection('immersion')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Immersion
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('speak-booth')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Speak Booth
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('circle-matches')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Find Circle
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('committee')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Committee
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            {primaryAction()}
          </div>
        </header>

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 py-8">
          {children}
        </main>
      </div>
    </div>
  );
}