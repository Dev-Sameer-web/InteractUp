import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Coins, Compass, MapPin } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { api } from '../../services/api.ts';
import { ResilientImage } from '../../components/common/ResilientImage.tsx';
import { Footer } from '../../components/layout/Footer.tsx';

const ANCHORS = [
  { id: 'top', label: 'Overview' },
  { id: 'pedagogy', label: 'Pedagogy' },
  { id: 'workshops', label: 'Workshops' },
  { id: 'simulations', label: 'Simulations' },
  { id: 'delhi', label: 'Delhi Experience' },
  { id: 'itinerary', label: 'Itinerary' },
  { id: 'investment', label: 'Investment' },
];

const SIMULATIONS = [
  {
    name: 'AdMack',
    focus: 'Advertising & Positioning',
    summary:
      'Student pods convert unexpected product briefs into high-conviction campaign strategies and live brand pitches under tight clocks.',
  },
  {
    name: 'Business Pitch',
    focus: 'Commercial Viability',
    summary:
      'Turn raw market observations into structured, defensible business pitches evaluated on clarity, unit logic, and execution readiness.',
  },
  {
    name: 'The Spotlight Arena & Creative Showdown',
    focus: 'Spontaneous Speaking & Agility',
    summary:
      'Unscripted public speaking rounds paired with unconventional team execution sprints that test composure under spotlight.',
  },
  {
    name: 'The Sealed Brief',
    focus: 'Decision-Making Under Ambiguity',
    summary:
      'Teams decode incomplete corporate briefs while adapting to mid-sprint market shifts and allocating scarce InteractUp Credits.',
  },
];

const SAMPLE_ITINERARIES: Record<number, Array<{ day: string; focus: string; modules: string }>> = {
  2: [
    { day: 'Day 01', focus: 'Self-Awareness & Stage Presence', modules: 'Orientation, InteractUp Credits Briefing, Personality Workshop, AdMack Sprint' },
    { day: 'Day 02', focus: 'Market Simulation & Debrief', modules: 'The Sealed Brief, Business Pitch Finale, 360° Behavioural Debrief' },
  ],
  3: [
    { day: 'Day 01', focus: 'Leadership Foundations', modules: 'Cohort Calibration, Executive Presence Workshop, Credits Strategy Setup' },
    { day: 'Day 02', focus: 'Live Market & Creative Showdown', modules: 'AdMack Brand Lab, The Spotlight Arena, Peer Observation Loops' },
    { day: 'Day 03', focus: 'Ambiguity & Synthesis', modules: 'The Sealed Brief, Defensible Business Pitch, Closing Reflections' },
  ],
  5: [
    { day: 'Day 01', focus: 'Foundation & Team Dynamics', modules: 'Cohort Onboarding, Personality & Leadership Baseline, Credits Economy' },
    { day: 'Day 02', focus: 'Communication Mastery', modules: 'Speak Booth Intensity Drills, Storytelling & Executive Presence' },
    { day: 'Day 03', focus: 'Creative & Brand Strategy', modules: 'AdMack Simulation, Creative Showdown, Mentor Critique' },
    { day: 'Day 04', focus: 'High-Stakes Ambiguity', modules: 'The Sealed Brief Under Shifting Constraints, New Delhi Field Immersion' },
    { day: 'Day 05', focus: 'Venture Synthesis', modules: 'Final Business Pitch Jury, Behavioural Feedback & Certification' },
  ],
  7: [
    { day: 'Day 01', focus: 'Baseline & Credits Architecture', modules: 'Orientation, Leadership Diagnostic, InteractUp Credits Allocation' },
    { day: 'Day 02', focus: 'Executive Presence & Speaking', modules: 'Personality Workshop, Spotlight Arena Elimination Rounds' },
    { day: 'Day 03', focus: 'Brand & Consumer Psychology', modules: 'AdMack Briefs, Campaign Storyboarding & Live Critiques' },
    { day: 'Day 04', focus: 'New Delhi Industry Exposure', modules: 'Ecosystem Immersion Visits, Real-World Problem Framing' },
    { day: 'Day 05', focus: 'Strategic Ambiguity Lab', modules: 'The Sealed Brief Simulation, Resource Trade-Off Audits' },
    { day: 'Day 06', focus: 'Venture & Commercial Defense', modules: 'Business Pitch Lab, Stress-Testing Assumptions' },
    { day: 'Day 07', focus: 'Grand Finale & Behavioural Review', modules: 'Final Jury Presentations, Individual 360° Feedback Dossiers' },
  ],
};

export function ImmersionPage() {
  const { pushToast } = useApp();
  const [cohortSize, setCohortSize] = useState(30);
  const [durationDays, setDurationDays] = useState(3);
  const [selectedItineraryDay, setSelectedItineraryDay] = useState<number>(3);

  // Enquiry Form
  const [institutionName, setInstitutionName] = useState('');
  const [contactName, setContactName] = useState('');
  const [designation, setDesignation] = useState('Dean / Placement Cell');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  // Official verified baseline: ₹3,000 / student / day
  const baselinePerStudentPerDay = 3000;
  const estimatedTotal = cohortSize * durationDays * baselinePerStudentPerDay;

  const scrollToAnchor = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.submitImmersionEnquiry({
        institutionName,
        contactName,
        designation,
        email,
        phone,
        cohortSize,
        durationDays,
        notes,
      });
      setSubmittedRef(res.enquiry.id);
      pushToast({
        title: 'Immersion enquiry recorded',
        description: `Institutional request saved for ${res.enquiry.institutionName}.`,
        variant: 'success',
      });
    } catch (err) {
      pushToast({
        title: 'Unable to submit enquiry',
        description: err instanceof Error ? err.message : 'Check your form inputs.',
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-16">
      {/* Anchor Navigation Strip */}
      <nav
        aria-label="Immersion page sections"
        className="flex items-center gap-1 overflow-x-auto p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120]"
      >
        {ANCHORS.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => scrollToAnchor(a.id)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            {a.label}
          </button>
        ))}
      </nav>

      {/* #top: Programme Introduction */}
      <section id="top" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch scroll-mt-20">
        <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 sm:p-10">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-indigo-700 dark:text-sky-400">
              <span>University Immersion Program</span>
              <span aria-hidden="true">·</span>
              <span>New Delhi</span>
              <span aria-hidden="true">·</span>
              <span>For Deans, IQAC & Placement Cells</span>
            </div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-slate-900 dark:text-white text-balance">
              Experiential leadership cohorts built for real-world accountability
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Customizable 2 to 7 day institutional cohorts for batches of 20+ students in New Delhi.
              InteractUp Immersion merges live market challenges, strategic mind games, and structured
              360-degree behavioural tracking to bridge campus academics with industry execution.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToAnchor('investment')}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 px-5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <span>Estimate Cohort Investment</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollToAnchor('simulations')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <Compass className="h-4 w-4" />
              <span>View Simulations</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h-65">
          <ResilientImage
            src="/src/assets/images/immersion_delhi_campus_1796559127085.jpg"
            alt="New Delhi University Immersion conference and strategy pods"
            className="w-full h-full object-cover"
            fallbackTitle="New Delhi Immersion Campus"
          />
        </div>
      </section>

      {/* #pedagogy */}
      <section id="pedagogy" className="space-y-6 scroll-mt-20">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-indigo-700 dark:text-sky-400">Four-Stage Experiential Cycle</p>
          <h2 className="mt-1 font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-white">
            Pedagogy & InteractUp Credits
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Rather than passive lectures, every team operates inside a live resource economy powered by
            InteractUp Credits—a fictional currency driving strategic resource allocation, accountability,
            and final evaluation.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              step: '01',
              title: 'Immersion Brief',
              desc: 'Teams receive high-stakes briefs with real trade-offs and limited InteractUp Credits.',
            },
            {
              step: '02',
              title: 'Applied Execution',
              desc: 'Students allocate credits, negotiate roles, and build under strict countdown pressure.',
            },
            {
              step: '03',
              title: 'Behavioural Tracking',
              desc: 'Facilitators observe communication clarity, leadership poise, and team conflict handling.',
            },
            {
              step: '04',
              title: '360° Debrief',
              desc: 'Actionable feedback converts simulation decisions into measurable personal growth.',
            },
          ].map((stage) => (
            <div
              key={stage.step}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-5 space-y-2"
            >
              <span className="font-mono text-xs text-indigo-700 dark:text-sky-400 tabular-nums">
                Stage {stage.step}
              </span>
              <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                {stage.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{stage.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* #workshops */}
      <section
        id="workshops"
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 sm:p-8 space-y-6 scroll-mt-20"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-indigo-700 dark:text-sky-400">Expert-Led Modules</p>
            <h2 className="mt-1 font-display font-bold text-2xl tracking-tight text-slate-900 dark:text-white">
              Personality & Leadership Workshops
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400">
            <Coins className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <span>Integrated with InteractUp Credits</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'Self-Awareness & Composure',
              detail:
                'Structured exercises helping students recognize personal blind spots, speaking triggers, and leadership habits.',
            },
            {
              title: 'Executive Presence & Articulation',
              detail:
                'Body language, vocal pacing, and structured thinking drills designed for interviews, panels, and leadership rooms.',
            },
            {
              title: 'Collaborative Accountability',
              detail:
                'Hands-on frameworks for delegating cleanly, resolving team friction, and owning deliverables without supervision.',
            },
          ].map((w) => (
            <div key={w.title} className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">{w.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{w.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* #simulations */}
      <section id="simulations" className="space-y-6 scroll-mt-20">
        <div>
          <p className="text-xs font-medium text-indigo-700 dark:text-sky-400">High-Accountability Stages</p>
          <h2 className="mt-1 font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-white">
            Core Experiential Simulations
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SIMULATIONS.map((sim) => (
            <div
              key={sim.name}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-2"
            >
              <p className="text-xs text-slate-500 dark:text-slate-400">{sim.focus}</p>
              <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">{sim.name}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{sim.summary}</p>
            </div>
          ))}
        </div>
      </section>

      {/* #delhi */}
      <section
        id="delhi"
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900 text-white dark:bg-[#0E1729] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center scroll-mt-20"
      >
        <div className="lg:col-span-8 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-sky-300">
            <MapPin className="h-4 w-4" />
            <span>New Delhi Host Ecosystem</span>
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight">
            The Delhi Experience
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Stepping outside routine university classrooms into New Delhi places cohorts in an active
            professional hub. Programs are customized for institutional batches of 20+ students with
            dedicated facilitator oversight and flexible 2 to 7 day schedules.
          </p>
        </div>
        <div className="lg:col-span-4 grid grid-cols-2 gap-3 text-left">
          <div className="rounded-xl border border-slate-700/80 bg-slate-800/50 p-4">
            <p className="text-xs text-slate-400">Cohort Minimum</p>
            <p className="mt-1 font-display font-bold text-xl tabular-nums">20+ Students</p>
          </div>
          <div className="rounded-xl border border-slate-700/80 bg-slate-800/50 p-4">
            <p className="text-xs text-slate-400">Flexible Span</p>
            <p className="mt-1 font-display font-bold text-xl tabular-nums">2–7 Days</p>
          </div>
        </div>
      </section>

      {/* #itinerary */}
      <section id="itinerary" className="space-y-6 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-indigo-700 dark:text-sky-400">Illustrative Schedule</p>
            <h2 className="mt-1 font-display font-bold text-2xl tracking-tight text-slate-900 dark:text-white">
              Modular Programme Itinerary
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {[2, 3, 5, 7].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setSelectedItineraryDay(d)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors tabular-nums ${
                  selectedItineraryDay === d
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {d}-Day Track
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] divide-y divide-slate-100 dark:divide-slate-800">
          {SAMPLE_ITINERARIES[selectedItineraryDay].map((row) => (
            <div key={row.day} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
              <span className="font-mono text-xs font-semibold text-indigo-700 dark:text-sky-400 w-20 shrink-0 tabular-nums">
                {row.day}
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-display font-semibold text-sm text-slate-900 dark:text-white">{row.focus}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{row.modules}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* #investment & Enquiry Form */}
      <section id="investment" className="grid grid-cols-1 lg:grid-cols-12 gap-8 scroll-mt-20">
        {/* Estimator */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-medium text-indigo-700 dark:text-sky-400">Investment Estimator</p>
            <h2 className="mt-1 font-display font-bold text-2xl tracking-tight text-slate-900 dark:text-white">
              Plan Your Cohort Budget
            </h2>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Calculated from the verified institutional starting baseline of ₹3,000 per student per day.
              Final proposals depend on module customization, venue logistics, and academic partnership scope.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between text-sm font-medium mb-2">
                <label htmlFor="cohort-slider" className="text-slate-700 dark:text-slate-200">
                  Cohort Size (min. 20 students)
                </label>
                <span className="font-mono tabular-nums text-indigo-700 dark:text-sky-400 font-semibold">
                  {cohortSize} students
                </span>
              </div>
              <input
                id="cohort-slider"
                type="range"
                min={20}
                max={150}
                step={5}
                value={cohortSize}
                onChange={(e) => setCohortSize(Number(e.target.value))}
                className="w-full accent-indigo-700 dark:accent-sky-400"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-sm font-medium mb-2">
                <label htmlFor="days-slider" className="text-slate-700 dark:text-slate-200">
                  Programme Duration (2–7 days)
                </label>
                <span className="font-mono tabular-nums text-indigo-700 dark:text-sky-400 font-semibold">
                  {durationDays} days
                </span>
              </div>
              <input
                id="days-slider"
                type="range"
                min={2}
                max={7}
                step={1}
                value={durationDays}
                onChange={(e) => setDurationDays(Number(e.target.value))}
                className="w-full accent-indigo-700 dark:accent-sky-400"
              />
            </div>
          </div>

          <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Verified Starting Rate</span>
              <span className="font-mono tabular-nums">₹3,000 / student / day</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                Indicative Baseline Total
              </span>
              <span className="font-display font-bold text-2xl text-indigo-700 dark:text-sky-400 tabular-nums">
                ₹{estimatedTotal.toLocaleString('en-IN')}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Note: Excludes unverified travel/accommodation inclusions; exact scope is confirmed on institutional call.
            </p>
          </div>
        </div>

        {/* Enquiry Form */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 sm:p-8">
          <h2 className="font-display font-bold text-2xl tracking-tight text-slate-900 dark:text-white">
            Institutional Programme Enquiry
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Submit your cohort estimate for review by the InteractUp Institutional Relations desk.
          </p>

          {submittedRef ? (
            <div className="mt-6 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-6 space-y-3">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold text-sm">
                <CheckCircle2 className="h-5 w-5" />
                <span>Enquiry Saved Successfully</span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300">
                Reference ID: <span className="font-mono font-semibold">{submittedRef}</span> · Cohort:{' '}
                <span className="font-mono tabular-nums">{cohortSize}</span> students for{' '}
                <span className="font-mono tabular-nums">{durationDays}</span> days.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmittedRef(null);
                  setInstitutionName('');
                  setNotes('');
                }}
                className="text-xs font-semibold text-indigo-700 dark:text-sky-400 hover:underline"
              >
                Submit another institutional enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleEnquirySubmit} className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  University / Institution Name *
                </label>
                <input
                  type="text"
                  required
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  placeholder="e.g., School of Management Studies"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-sky-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Contact Person *
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Full name"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-sky-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Role / Department
                </label>
                <input
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  placeholder="Dean / IQAC / Placement Cell"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-sky-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Official Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@university.edu"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-sky-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 ..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-sky-400"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Custom Goals or Preferred Dates
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share preferred simulation focus, target month, or cohort background..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-sky-400"
                />
              </div>

              <div className="sm:col-span-2 flex items-center justify-between gap-4 pt-2">
                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  Cohort: {cohortSize} · {durationDays} Days
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-indigo-700 hover:bg-indigo-800 dark:bg-sky-500 dark:hover:bg-sky-400 disabled:opacity-50 px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-950 transition-colors"
                >
                  {submitting ? 'Submitting...' : 'Submit Institutional Enquiry'}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
