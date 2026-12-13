import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck, UserCheck, X } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { api } from '../../services/api.ts';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../../services/firebase.ts';

export function TeamLoginModal() {
  const {
    loginModalOpen,
    closeLoginModal,
    loginModalTab,
    setSession,
    setActiveSection,
    pushToast,
  } = useApp();

  const [tab, setTab] = useState<'member' | 'register' | 'admin'>(loginModalTab);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [collegeOrOrg, setCollegeOrOrg] = useState('');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [adminStatus, setAdminStatus] = useState<{
    configured: boolean;
    source: 'env' | 'claimed' | 'unclaimed';
    adminEmail?: string;
  } | null>(null);

  useEffect(() => {
    setTab(loginModalTab);
    setError(null);
    setPassword('');
  }, [loginModalTab, loginModalOpen]);

  useEffect(() => {
    if (!loginModalOpen || tab !== 'admin') return;
    api
      .getAdminStatus()
      .then(setAdminStatus)
      .catch(() => setAdminStatus(null));
  }, [loginModalOpen, tab]);

  if (!loginModalOpen) return null;

  const startMemberSession = async (firebaseUser: {
    getIdToken: (forceRefresh?: boolean) => Promise<string>;
  }) => {
    const firebaseIdToken = await firebaseUser.getIdToken(true);
    const session = await api.createFirebaseSession(firebaseIdToken);

    setSession(session.token, session.user);
    closeLoginModal();
    setActiveSection('member-portal');
    return session;
  };

  const handleDemoMember = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.loginDemoMember();
      setSession(res.token, res.user);
      closeLoginModal();
      setActiveSection('member-portal');
      pushToast({
        title: 'Demo Member Session Active',
        description: 'Signed in as Aarav Mehta (Demo). Note: demo mode is for preview only.',
        variant: 'info',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start demo session');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (tab === 'member') {
        const credential = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
        const session = await startMemberSession(credential.user);

        pushToast({
          title: `Welcome back, ${session.user.name}`,
          variant: 'success',
        });
      } else if (tab === 'register') {
        const cleanName = name.trim();
        const credential = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );

        await updateProfile(credential.user, {
          displayName: cleanName,
        });

        const session = await startMemberSession(credential.user);

        pushToast({
          title: 'Member account created',
          description: `Welcome to InteractUp, ${session.user.name}.`,
          variant: 'success',
        });
      } else {
        // Admin authentication remains on the existing server-side system.
        if (adminStatus && !adminStatus.configured) {
          const res = await api.setupAdmin({
            email: email.trim(),
            name: name.trim() || 'InteractUp Administrator',
            passcode: password,
          });
          setSession(res.token, res.user);
          closeLoginModal();
          setActiveSection('admin-console');
          pushToast({
            title: 'Administrator Access Claimed',
            description: 'First-run admin credentials securely stored on server.',
            variant: 'success',
          });
        } else {
          const res = await api.loginAdmin({
            email: email.trim(),
            passcode: password,
          });
          setSession(res.token, res.user);
          closeLoginModal();
          setActiveSection('admin-console');
          pushToast({
            title: 'Signed in to Admin Master Console',
            variant: 'success',
          });
        }
      }
    } catch (err) {
      const firebaseError = err as { code?: string; message?: string };
      const firebaseMessages: Record<string, string> = {
        'auth/invalid-credential': 'Incorrect email or password.',
        'auth/user-not-found': 'No account was found with this email.',
        'auth/wrong-password': 'Incorrect password.',
        'auth/email-already-in-use': 'An account with this email already exists. Please sign in.',
        'auth/weak-password': 'Choose a stronger password (at least 6 characters).',
        'auth/invalid-email': 'Enter a valid email address.',
        'auth/too-many-requests': 'Too many attempts. Please wait and try again later.',
        'auth/network-request-failed': 'Network error. Check your internet connection.',
      };

      setError(
        (firebaseError.code && firebaseMessages[firebaseError.code]) ||
          (err instanceof Error ? err.message : 'Authentication failed'),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={closeLoginModal}
      role="dialog"
      aria-modal="true"
      aria-label="Team Login"
    >
      <div
        className="max-w-md w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 sm:p-7 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-indigo-700 dark:text-sky-400">InteractUp Access</p>
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white mt-0.5">
              Team & Member Login
            </h2>
          </div>
          <button
            type="button"
            onClick={closeLoginModal}
            aria-label="Close login modal"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              setTab('member');
              setError(null);
            }}
            className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'member'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setError(null);
            }}
            className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'register'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Join
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('admin');
              setError(null);
            }}
            className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'admin'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Admin
          </button>
        </div>

        {tab === 'member' && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 p-3.5 space-y-2.5">
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                Demo Authentication Mode
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Preview the Member Portal & Career Vault instantly. Demo sessions are not production-authenticated.
              </p>
            </div>
            <button
              type="button"
              disabled={loading}
              onClick={() => void handleDemoMember()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-indigo-200 dark:border-sky-800 bg-indigo-50 dark:bg-sky-950/40 hover:bg-indigo-100 dark:hover:bg-sky-900/50 py-2 text-xs font-semibold text-indigo-800 dark:text-sky-300 transition-colors"
            >
              <UserCheck className="h-4 w-4" />
              <span>Enter Demo Member Portal</span>
            </button>
          </div>
        )}

        {tab === 'admin' && adminStatus && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 p-3.5 text-xs text-slate-600 dark:text-slate-300 space-y-1">
            {adminStatus.configured ? (
              <p>
                <strong className="text-slate-900 dark:text-white">Server-Verified Admin Login:</strong>{' '}
                {adminStatus.source === 'env'
                  ? 'Passcode configured via server environment secret.'
                  : `Claimed by ${adminStatus.adminEmail}. Enter your administrator email and passcode.`}
              </p>
            ) : (
              <p>
                <strong className="text-slate-900 dark:text-white">First-Run Admin Setup:</strong> No
                administrator passcode is set yet. Claim your initial admin credentials below (minimum
                8-character passcode, hashed on the server).
              </p>
            )}
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {(tab === 'register' || (tab === 'admin' && adminStatus && !adminStatus.configured)) && (
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {tab === 'admin' ? 'Administrator Email' : 'Email Address *'}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={tab === 'admin' ? 'admin@interactup.in' : 'you@college.edu'}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          {tab === 'register' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  College / Org
                </label>
                <input
                  type="text"
                  value={collegeOrOrg}
                  onChange={(e) => setCollegeOrOrg(e.target.value)}
                  placeholder="University"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="New Delhi"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {tab === 'admin' ? 'Administrator Passcode *' : 'Password *'}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={tab === 'admin' ? 8 : 6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  tab === 'admin' && adminStatus && !adminStatus.configured
                    ? 'Min. 8 characters'
                    : '••••••••'
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-3 pr-10 py-2 text-sm text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 dark:bg-sky-500 dark:hover:bg-sky-400 disabled:opacity-50 py-2.5 text-sm font-semibold text-white dark:text-slate-950 transition-colors"
          >
            {tab === 'admin' ? <ShieldCheck className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
            <span>
              {loading
                ? 'Verifying...'
                : tab === 'member'
                  ? 'Sign In'
                  : tab === 'register'
                    ? 'Create Member Account'
                    : adminStatus && !adminStatus.configured
                      ? 'Claim Admin Access'
                      : 'Sign In as Administrator'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
