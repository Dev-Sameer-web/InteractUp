import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, type AuthUser } from '../services/api.ts';
import type { NavSectionId, PublicBootstrapData } from '../types/index.ts';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info';
}

interface AppContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  bootstrap: PublicBootstrapData | null;
  loadingBootstrap: boolean;
  bootstrapError: string | null;
  refreshBootstrap: () => Promise<void>;
  activeSection: NavSectionId;
  setActiveSection: (section: NavSectionId) => void;
  user: AuthUser | null;
  authToken: string | null;
  setSession: (token: string, user: AuthUser) => void;
  logout: () => void;
  loginModalOpen: boolean;
  openLoginModal: (initialTab?: 'member' | 'admin') => void;
  closeLoginModal: () => void;
  loginModalTab: 'member' | 'admin';
  readAnnouncements: Set<string>;
  markAnnouncementRead: (id: string) => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const SECTION_ROUTES: Record<NavSectionId, string> = {
  home: '/',
  immersion: '/immersion',
  'speak-booth': '/speak-booth',
  gallery: '/gallery',
  'streak-arena': '/streak-arena',
  'circle-matches': '/circle-matches',
  announcements: '/announcements',
  committee: '/committee',
  'startup-launch': '/startup-launch',
  'mind-nutrients': '/mind-nutrients',
  impact: '/impact',
  'member-portal': '/member-portal',
  'admin-console': '/admin-console',
};

export function pathToSection(pathname: string): NavSectionId {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const entry = Object.entries(SECTION_ROUTES).find(([, route]) => route === normalized);
  return (entry?.[0] as NavSectionId) || 'home';
}

export function sectionToPath(section: NavSectionId): string {
  return SECTION_ROUTES[section] || '/';
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('interactup-theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return 'light';
  });

  const [bootstrap, setBootstrap] = useState<PublicBootstrapData | null>(null);
  const [loadingBootstrap, setLoadingBootstrap] = useState(true);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);
  const [activeSection, setActiveSectionState] = useState<NavSectionId>(() =>
    pathToSection(window.location.pathname),
  );

  // Security rule: keep Bearer tokens in JS/React memory only (never localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);

  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loginModalTab, setLoginModalTab] = useState<'member' | 'admin'>('member');
  const [readAnnouncements, setReadAnnouncements] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem('interactup-read-announcements');
      if (raw) return new Set(JSON.parse(raw) as string[]);
    } catch {
      // ignore
    }
    return new Set();
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('interactup-theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    const onPopState = () => {
      setActiveSectionState(pathToSection(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const refreshBootstrap = useCallback(async () => {
    setLoadingBootstrap(true);
    setBootstrapError(null);
    try {
      const data = await api.getBootstrap();
      setBootstrap(data);
    } catch (err) {
      setBootstrapError(err instanceof Error ? err.message : 'Unable to load InteractUp data');
    } finally {
      setLoadingBootstrap(false);
    }
  }, []);

  useEffect(() => {
    void refreshBootstrap();
  }, [refreshBootstrap]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const setActiveSection = useCallback((section: NavSectionId) => {
    setActiveSectionState(section);
    const targetPath = sectionToPath(section);
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast],
  );

  const setSession = useCallback((token: string, nextUser: AuthUser) => {
    setAuthToken(token);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    setAuthToken(null);
    setUser(null);
    if (activeSection === 'member-portal' || activeSection === 'admin-console') {
      setActiveSection('home');
    }
    pushToast({ title: 'Signed out', description: 'Your session has been cleared.', variant: 'info' });
  }, [activeSection, pushToast, setActiveSection]);

  const openLoginModal = useCallback((initialTab: 'member' | 'admin' = 'member') => {
    setLoginModalTab(initialTab);
    setLoginModalOpen(true);
  }, []);

  const closeLoginModal = useCallback(() => {
    setLoginModalOpen(false);
  }, []);

  const markAnnouncementRead = useCallback((id: string) => {
    setReadAnnouncements((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      try {
        localStorage.setItem('interactup-read-announcements', JSON.stringify([...next]));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        bootstrap,
        loadingBootstrap,
        bootstrapError,
        refreshBootstrap,
        activeSection,
        setActiveSection,
        user,
        authToken,
        setSession,
        logout,
        loginModalOpen,
        openLoginModal,
        closeLoginModal,
        loginModalTab,
        readAnnouncements,
        markAnnouncementRead,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
