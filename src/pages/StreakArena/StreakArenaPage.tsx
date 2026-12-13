
import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { api } from '../../services/api.ts';

const CHALLENGES = [
  {
    title: 'Learn Something New',
    description: 'Spend 15 minutes learning a skill that can help your future.',
    category: 'Learning',
    icon: '📚',
  },
  {
    title: 'Share an Idea',
    description: 'Share one useful idea with your classmates or teammates.',
    category: 'Creativity',
    icon: '💡',
  },
  {
    title: 'Build Your Network',
    description: 'Connect with someone who shares your interests.',
    category: 'Networking',
    icon: '🤝',
  },
  {
    title: 'Reflect and Improve',
    description: 'Write down one thing you learned and one thing to improve.',
    category: 'Personal Growth',
    icon: '🎯',
  },
];

export function StreakArenaPage() {
  const {
    user,
    authToken,
    setSession,
    openLoginModal,
    pushToast,
  } = useApp();

  const [selectedChallenge, setSelectedChallenge] = useState(
    CHALLENGES[0].title,
  );
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [checkedIn, setCheckedIn] = useState(false);
  const [streakDays, setStreakDays] = useState(0);
  const [points, setPoints] = useState(0);

  const handleCheckIn = async () => {
    if (!user || !authToken) {
      openLoginModal('member');
      return;
    }

    if (user.role !== 'member') {
      pushToast({
        title: 'Member account required',
        description: 'Sign in with a member account to use Streak Arena.',
        variant: 'error',
      });
      return;
    }

    if (checkedIn) {
      pushToast({
        title: 'Already checked in',
        description: 'You have already completed your check-in in this session.',
        variant: 'info',
      });
      return;
    }

    setIsCheckingIn(true);

    try {
      const result = await api.checkInStreak(
        authToken,
        selectedChallenge,
      );

      setStreakDays(result.profile.streakDays);
      setPoints(result.profile.points);

      setSession(authToken, {
        ...user,
      });

      setCheckedIn(true);

      pushToast({
        title: 'Daily check-in completed!',
        description: 'You earned 50 points. Keep building your streak!',
        variant: 'success',
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to complete your check-in.';

      pushToast({
        title: 'Check-in unsuccessful',
        description: message,
        variant: 'error',
      });

      if (message.toLowerCase().includes('already completed')) {
        setCheckedIn(true);
      }
    } finally {
      setIsCheckingIn(false);
    }
  };

  return (
    <div className="space-y-7 pb-10">
      <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-orange-950 via-orange-800 to-amber-600 p-7 text-white md:p-10">
        <div className="relative z-10 max-w-2xl">
          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wider">
            INTERACTUP DAILY CHALLENGE
          </span>

          <h1 className="mt-5 text-3xl font-bold md:text-4xl">
            Streak Arena 🔥
          </h1>

          <p className="mt-3 text-sm leading-7 text-orange-100 md:text-base">
            Small actions create big progress. Complete a daily challenge,
            earn points, and build a consistent learning habit.
          </p>
        </div>

        <div className="absolute -right-10 -bottom-20 h-64 w-64 rounded-full border-35 border-white/10" />
      </section>

      {!user && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900 dark:bg-amber-950/30">
          <p className="font-semibold text-amber-900 dark:text-amber-200">
            Sign in to participate
          </p>
          <p className="mt-1 text-sm text-amber-800 dark:text-amber-300">
            Your streak and points are recorded against your member account.
          </p>
          <button
            onClick={() => openLoginModal('member')}
            className="mt-4 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
          >
            Member Login
          </button>
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
          <p className="text-sm text-slate-500">Current streak</p>
          <p className="mt-2 text-4xl font-bold text-orange-600">
            {streakDays || '—'} <span className="text-lg">days</span>
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Updated after a successful check-in in this session.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
          <p className="text-sm text-slate-500">Points earned</p>
          <p className="mt-2 text-4xl font-bold text-indigo-600">
            {points || '—'}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Your member points after check-in.
          </p>
        </div>
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Choose your daily challenge
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Select one activity to focus on today.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {CHALLENGES.map((challenge) => {
            const selected = selectedChallenge === challenge.title;

            return (
              <button
                key={challenge.title}
                onClick={() => setSelectedChallenge(challenge.title)}
                disabled={isCheckingIn || checkedIn}
                className={`rounded-2xl border p-5 text-left transition ${
                  selected
                    ? 'border-orange-500 bg-orange-50 ring-2 ring-orange-100 dark:bg-orange-950/30 dark:ring-orange-900'
                    : 'border-slate-200 bg-white hover:border-orange-300 dark:border-slate-700 dark:bg-slate-900'
                } disabled:cursor-not-allowed disabled:opacity-70`}
              >
                <div className="flex items-start justify-between">
                  <span className="text-3xl">{challenge.icon}</span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {challenge.category}
                  </span>
                </div>

                <h3 className="mt-4 font-bold text-slate-900 dark:text-white">
                  {challenge.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  {challenge.description}
                </p>

                <p className={`mt-4 text-xs font-semibold ${
                  selected ? 'text-orange-600' : 'text-slate-400'
                }`}>
                  {selected ? '✓ Selected' : 'Select challenge'}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-orange-200 bg-orange-50 p-6 dark:border-orange-900 dark:bg-orange-950/20">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-700 dark:text-orange-300">
              Today's reward
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              Complete your challenge
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Selected: {selectedChallenge}
            </p>
            <p className="mt-2 text-sm font-semibold text-orange-700 dark:text-orange-300">
              +50 points
            </p>
          </div>

          <button
            onClick={handleCheckIn}
            disabled={isCheckingIn || checkedIn}
            className="shrink-0 rounded-xl bg-orange-600 px-7 py-3.5 font-semibold text-white shadow-sm hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isCheckingIn
              ? 'Checking in...'
              : checkedIn
                ? '✓ Checked In'
                : 'Complete Check-in →'}
          </button>
        </div>
      </section>
    </div>
  );
}