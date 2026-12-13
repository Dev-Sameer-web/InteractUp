import {
  Award,
  Bell,
  BookOpen,
  Compass,
  Flame,
  Home,
  Image as ImageIcon,
  Layers,
  Lock,
  LogIn,
  LogOut,
  Mic,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Rocket,
  ShieldCheck,
  Sun,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import type { NavSectionId } from '../../types/index.ts';

interface SidebarProps {
  compact: boolean;
  onToggleCompact: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const OFFICIAL_NAV_ITEMS: Array<{
  id: NavSectionId;
  label: string;
  icon: typeof Home;
}> = [
  { id: 'home', label: 'Home Lounge', icon: Home },
  { id: 'immersion', label: 'Immersion', icon: Compass },
  { id: 'speak-booth', label: 'Speak Booth', icon: Mic },
  { id: 'gallery', label: 'Event Gallery', icon: ImageIcon },
  { id: 'streak-arena', label: 'Streak Arena', icon: Flame },
  { id: 'circle-matches', label: 'Circle Matches', icon: Users },
  { id: 'announcements', label: 'Announcements', icon: Bell },
  { id: 'committee', label: 'National Core Committee', icon: Award },
  { id: 'startup-launch', label: 'Startup Launch', icon: Rocket },
  { id: 'mind-nutrients', label: 'Mind Nutrients', icon: BookOpen },
  { id: 'impact', label: 'Impact & Brand', icon: Layers },
];

export function Sidebar({ compact, onToggleCompact, mobileOpen, onCloseMobile }: SidebarProps) {
  const {
    activeSection,
    setActiveSection,
    theme,
    toggleTheme,
    user,
    logout,
    openLoginModal,
    bootstrap,
    readAnnouncements,
  } = useApp();

  const unreadCount = (bootstrap?.announcements || []).filter((a) => !readAnnouncements.has(a.id)).length;

  const handleSelect = (id: NavSectionId) => {
    setActiveSection(id);
    onCloseMobile();
  };

  const navContent = (isMobileDrawer: boolean) => {
    const isCompact = !isMobileDrawer && compact;

    return (
      <div className="flex h-full flex-col bg-white dark:bg-[#0B1120] border-r border-slate-200 dark:border-slate-800/90 transition-colors duration-200">
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-2 px-4 h-16 border-b border-slate-200 dark:border-slate-800/90 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('home')}
            className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded-lg"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-700 text-white font-display font-bold text-base dark:bg-sky-500 dark:text-slate-950">
              IU
            </span>
            {!isCompact && (
              <span className="font-display font-bold text-lg tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                InteractUp
              </span>
            )}
          </button>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCompact}
              aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'}
              title={compact ? 'Expand sidebar' : 'Compact sidebar'}
              className="hidden lg:flex p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              {compact ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
          )}
        </div>

        {/* Main 11 Official Sections */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-1" aria-label="Primary Navigation">
          {OFFICIAL_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                title={isCompact ? item.label : undefined}
                className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                  active
                    ? 'bg-indigo-50 text-indigo-800 dark:bg-sky-500/15 dark:text-sky-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!isCompact && <span className="truncate flex-1 text-left">{item.label}</span>}
                {!isCompact && item.id === 'announcements' && unreadCount > 0 && (
                  <span className="text-xs font-mono tabular-nums text-indigo-700 dark:text-sky-400">
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}

          {/* Authenticated Portals */}
          {user && (
            <div className="pt-3 mt-3 border-t border-slate-200 dark:border-slate-800/90 space-y-1">
              <button
                type="button"
                onClick={() => handleSelect('member-portal')}
                title={isCompact ? 'Member Portal' : undefined}
                className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  activeSection === 'member-portal'
                    ? 'bg-indigo-50 text-indigo-800 dark:bg-sky-500/15 dark:text-sky-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                }`}
              >
                <UserCheck className="h-4 w-4 shrink-0" />
                {!isCompact && <span className="truncate flex-1 text-left">Member Portal</span>}
              </button>

              {user.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => handleSelect('admin-console')}
                  title={isCompact ? 'Admin Master Console' : undefined}
                  className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    activeSection === 'admin-console'
                      ? 'bg-indigo-50 text-indigo-800 dark:bg-sky-500/15 dark:text-sky-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  {!isCompact && <span className="truncate flex-1 text-left">Admin Console</span>}
                </button>
              )}
            </div>
          )}
        </nav>

        {/* Bottom Controls: Theme Switcher + Team Login / Account */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800/90 space-y-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Daylight Mode' : 'Switch to Midnight Neon'}
            className="w-full flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 transition-colors"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 shrink-0 text-amber-400" /> : <Moon className="h-4 w-4 shrink-0" />}
            {!isCompact && (
              <span className="truncate flex-1 text-left">
                {theme === 'dark' ? 'Theme: Midnight Neon' : 'Theme: Daylight'}
              </span>
            )}
          </button>

          {user ? (
            <div className="space-y-1.5">
              {!isCompact && (
                <div className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">{user.name}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {user.role === 'admin' ? 'Administrator' : user.isDemo ? 'Demo Member' : 'Member'}
                  </p>
                </div>
              )}
              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 transition-colors"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                {!isCompact && <span>Sign Out</span>}
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => {
                  openLoginModal('member');
                  onCloseMobile();
                }}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 px-3 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <LogIn className="h-4 w-4 shrink-0" />
                {!isCompact && <span>Team Login</span>}
              </button>
              {!isCompact && (
                <button
                  type="button"
                  onClick={() => {
                    openLoginModal('admin');
                    onCloseMobile();
                  }}
                  className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                  <span>Admin Access</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-30 transition-all duration-200 ${
          compact ? 'w-[72px]' : 'w-[260px]'
        }`}
      >
        {navContent(false)}
      </aside>

      {/* Mobile Slide-Out Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[280px] max-w-[85vw] h-full shadow-2xl">
            {navContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
