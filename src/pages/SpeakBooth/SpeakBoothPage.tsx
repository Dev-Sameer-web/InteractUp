
import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { api } from '../../services/api.ts';

const PROMPTS = [
  'If I could solve one problem in my community, what would it be?',
  'What does leadership mean to me?',
  'How can technology improve education?',
  'Describe an innovation that could change the future.',
  'Why is teamwork important when building something new?',
  'What is one skill every student should learn?',
  'How can young people contribute to society?',
  'Describe a challenge that taught you something valuable.',
];

const FILLER_WORDS = [
  'um',
  'uh',
  'like',
  'basically',
  'actually',
  'literally',
  'you know',
  'so',
];

export function SpeakBoothPage() {
  const { pushToast } = useApp();

  const [prompt, setPrompt] = useState(PROMPTS[0]);
  const [transcript, setTranscript] = useState('');
  const [duration, setDuration] = useState(30);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [isRunning, setIsRunning] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasFinished, setHasFinished] = useState(false);

  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((previous) => {
        if (previous <= 1) {
          window.clearInterval(timer);
          setIsRunning(false);
          setHasFinished(true);
          return 0;
        }

        return previous - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning]);

  const words = useMemo(
    () => transcript.trim().split(/\s+/).filter(Boolean),
    [transcript],
  );

  const wordCount = words.length;

  const fillerCount = useMemo(() => {
    const normalized = transcript.toLowerCase();
    let count = 0;

    FILLER_WORDS.forEach((word) => {
      const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const matches = normalized.match(
        new RegExp(`\\b${escaped}\\b`, 'g'),
      );

      count += matches?.length ?? 0;
    });

    return count;
  }, [transcript]);

  const elapsedSeconds = duration - secondsLeft;

  const wpm =
    elapsedSeconds > 0
      ? Math.round((wordCount / elapsedSeconds) * 60)
      : 0;

  const formattedTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(
      remaining,
    ).padStart(2, '0')}`;
  };

  const startTimer = () => {
    if (secondsLeft === 0) {
      pushToast({
        title: 'Timer finished',
        description: 'Reset the timer before starting another session.',
        variant: 'info',
      });
      return;
    }

    setHasFinished(false);
    setIsRunning(true);
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const resetSession = () => {
    setIsRunning(false);
    setTranscript('');
    setSecondsLeft(duration);
    setHasFinished(false);
  };

  const changeDuration = (value: number) => {
    setDuration(value);
    setSecondsLeft(value);
    setIsRunning(false);
    setHasFinished(false);
  };

  const changePrompt = () => {
    const available = PROMPTS.filter((item) => item !== prompt);
    const next = available[Math.floor(Math.random() * available.length)];

    setPrompt(next);
    resetSession();
  };

  const saveSession = async () => {
    if (!transcript.trim()) {
      pushToast({
        title: 'Transcript required',
        description: 'Add your speaking transcript before saving.',
        variant: 'error',
      });
      return;
    }

    if (isRunning) {
      pushToast({
        title: 'Timer is running',
        description: 'Pause or finish your session before saving.',
        variant: 'info',
      });
      return;
    }

    setIsSaving(true);

    try {
      await api.saveSpeakSession({
        prompt,
        durationSeconds: Math.max(elapsedSeconds, 0),
        transcript: transcript.trim(),
        wordCount,
        wpm,
        fillerCount,
        analysisMode: 'Manual / Audio Timer Only',
      });

      pushToast({
        title: 'Session saved',
        description: 'Your Speak Booth practice session was recorded.',
        variant: 'success',
      });

      resetSession();
    } catch (error) {
      pushToast({
        title: 'Could not save session',
        description:
          error instanceof Error
            ? error.message
            : 'Something went wrong. Please try again.',
        variant: 'error',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const progress = ((duration - secondsLeft) / duration) * 100;

  return (
    <div className="space-y-7 pb-10">
      <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-violet-950 via-indigo-900 to-blue-900 p-7 text-white md:p-10">
        <div className="relative z-10 max-w-2xl">
          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wider">
            INTERACTUP COMMUNICATION LAB
          </span>

          <h1 className="mt-5 text-3xl font-bold md:text-4xl">
            30-Second Speak Booth
          </h1>

          <p className="mt-3 text-sm leading-7 text-indigo-100 md:text-base">
            Think quickly, organise your thoughts, and communicate
            confidently. Practise speaking on a topic and review your
            performance.
          </p>
        </div>

        <div className="absolute -right-12 -bottom-24 h-64 w-64 rounded-full border-35 border-white/5" />
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Your speaking challenge
              </p>
              <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
                Today's Prompt
              </h2>
            </div>

            <button
              onClick={changePrompt}
              disabled={isRunning || isSaving}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:border-indigo-400 hover:text-indigo-600 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"
            >
              New Prompt ↻
            </button>
          </div>

          <div className="mt-5 rounded-2xl bg-indigo-50 p-6 dark:bg-indigo-950/40">
            <p className="text-lg font-semibold leading-8 text-indigo-950 dark:text-indigo-100">
              {prompt}
            </p>
          </div>

          <div className="mt-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-semibold text-slate-900 dark:text-white">
                Practice Timer
              </h3>

              <select
                value={duration}
                onChange={(event) =>
                  changeDuration(Number(event.target.value))
                }
                disabled={isRunning}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value={30}>30 Seconds</option>
                <option value={60}>1 Minute</option>
                <option value={120}>2 Minutes</option>
              </select>
            </div>

            <div className="mt-6 text-center">
              <div className="text-6xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-white">
                {formattedTime(secondsLeft)}
              </div>

              <p className="mt-2 text-sm text-slate-500">
                {isRunning
                  ? 'Your practice session is running'
                  : hasFinished
                    ? 'Time is up! Review your performance.'
                    : 'Ready when you are.'}
              </p>
            </div>

            <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {!isRunning ? (
                <button
                  onClick={startTimer}
                  disabled={secondsLeft === 0 || isSaving}
                  className="rounded-xl bg-indigo-600 px-7 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  ▶ Start Speaking
                </button>
              ) : (
                <button
                  onClick={pauseTimer}
                  className="rounded-xl bg-amber-500 px-7 py-3 font-semibold text-white hover:bg-amber-600"
                >
                  Ⅱ Pause
                </button>
              )}

              <button
                onClick={resetSession}
                disabled={isSaving}
                className="rounded-xl border border-slate-200 px-6 py-3 font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                ↻ Reset
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
          <h3 className="font-bold text-slate-900 dark:text-white">
            Session Overview
          </h3>

          <div className="mt-5 space-y-4">
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <p className="text-xs text-slate-500">Words recorded</p>
              <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
                {wordCount}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <p className="text-xs text-slate-500">
                Speaking speed (estimated)
              </p>
              <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
                {wpm}
                <span className="ml-1 text-sm font-medium text-slate-500">
                  WPM
                </span>
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <p className="text-xs text-slate-500">Filler words detected</p>
              <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
                {fillerCount}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Your Speaking Transcript
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Type what you said during your practice session.
          </p>
        </div>

        <textarea
          value={transcript}
          onChange={(event) => setTranscript(event.target.value)}
          placeholder="Start writing your speaking transcript here..."
          rows={7}
          className="mt-5 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            Filler-word detection is based on the text you enter.
          </p>

          <button
            onClick={saveSession}
            disabled={isSaving || isRunning || !transcript.trim()}
            className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : 'Save Practice Session →'}
          </button>
        </div>
      </section>
    </div>
  );
}