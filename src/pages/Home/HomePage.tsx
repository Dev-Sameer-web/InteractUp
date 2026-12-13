import { useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  MessageCircle,
  Mic,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { ResilientImage } from '../../components/common/ResilientImage.tsx';
import { Footer } from '../../components/layout/Footer.tsx';

const FEATURED_SLIDES = [
  {
    id: 'slide-immersion',
    kicker: 'Flagship Institutional Track · New Delhi',
    title: 'University Immersion Program',
    description:
      'Multi-day 2 to 7 day experiential cohorts where university batches of 20+ students solve live market briefs, trade InteractUp Credits, and build executive presence.',
    metricLabel: '2–7 Days · Cohorts 20+',
    actionLabel: 'Explore Immersion',
    target: 'immersion' as const,
    image: '/src/assets/images/immersion_delhi_campus_1796559127085.jpg',
  },
  {
    id: 'slide-speak',
    kicker: 'Stage Confidence Engine · Browser Tool',
    title: 'The 30-Second Speak Booth',
    description:
      'Conquer hesitation and stage jitters. Draw a spontaneous prompt, speak cleanly for 30 seconds, and review real-time words-per-minute and filler patterns.',
    metricLabel: '30s Sprint · Live Audio',
    actionLabel: 'Open Speak Booth',
    target: 'speak-booth' as const,
    image: '/src/assets/images/gallery_public_speaking_1796559130642.jpg',
  },
  {
    id: 'slide-startup',
    kicker: 'Entrepreneurship & Peer Accountability',
    title: 'Startup Check-ins & Co-Founder Match',
    description:
      'Weekly venture check-ins and cross-disciplinary builder matching pairing student engineers with CA, MBA, and design peers.',
    metricLabel: 'Weekly Check-ins · MVP Feedback',
    actionLabel: 'Visit Startup Launch',
    target: 'startup-launch' as const,
    image: '/src/assets/images/startup_launch_showcase_1796559127905.jpg',
  },
  {
    id: 'slide-circles',
    kicker: 'Peer Learning & Wellbeing',
    title: 'Mind Nutrients & Wellness Circles',
    description:
      'Small 6–7 member learning pods delivering 10-minute micro-teachings alongside supportive peer wellness circles.',
    metricLabel: '6–7 Peer Pods · Pro-Bono',
    actionLabel: 'Explore Mind Nutrients',
    target: 'mind-nutrients' as const,
    image: '/src/assets/images/impact_community_circle_1796559128960.jpg',
  },
];

export function HomePage() {
  const { bootstrap, loadingBootstrap, bootstrapError, refreshBootstrap, setActiveSection, openLoginModal } =
    useApp();

  const [initiativeFilter, setInitiativeFilter] = useState<string>('All');
  const [eventFilter, setEventFilter] = useState<'All' | 'Upcoming' | 'Ongoing' | 'Past'>('All');
  const [slideIndex, setSlideIndex] = useState(0);
  const [whatsappNoticeOpen, setWhatsappNoticeOpen] = useState(false);

  const initiatives = bootstrap?.initiatives || [];
  const events = bootstrap?.events || [];

  const initiativeCategories = ['All', ...Array.from(new Set(initiatives.map((i) => i.category)))].slice(0, 5);

  const visibleInitiatives =
    initiativeFilter === 'All'
      ? initiatives
      : initiatives.filter((i) => i.category === initiativeFilter);

  const visibleEvents =
    eventFilter === 'All' ? events : events.filter((e) => e.status === eventFilter);

  const activeSlide = FEATURED_SLIDES[slideIndex];

  return (
    <div className="space-y-16">
      {/* A. HERO SECTION */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 sm:p-10">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-indigo-700 dark:text-sky-400">
              <span>Learn. Connect. Create Impact.</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">14+ Active Initiatives</span>
              <span aria-hidden="true">·</span>
              <span>Pro-Bono Youth NGO</span>
            </div>

            <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.12] tracking-tight text-slate-900 dark:text-white text-balance">
              You don’t have to be great to start, but you have to start to be great.
            </h1>

            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              InteractUp is a professional-led, national-level youth community in India helping students
              conquer stage fear, master practical leadership, test startup ideas, and collaborate across
              campuses.
            </p>
          </div>

          <div className="mt-8 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openLoginModal('member')}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 dark:bg-sky-500 dark:hover:bg-sky-400 px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-950 transition-colors whitespace-nowrap"
              >
                <span>Join the Community</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setActiveSection('circle-matches')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap"
              >
                <Users className="h-4 w-4" />
                <span>Find Your Circle</span>
              </button>

              <button
                type="button"
                onClick={() => setWhatsappNoticeOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-300 dark:border-emerald-700/70 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/40 px-4 py-2.5 text-sm font-medium text-emerald-800 dark:text-emerald-300 transition-colors whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Community</span>
              </button>
            </div>

            {whatsappNoticeOpen && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 p-4 text-xs text-slate-600 dark:text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p>
                  InteractUp coordinates cohorts via verified WhatsApp onboarding channels shared on the
                  official site and Unstop competition pages.
                </p>
                <a
                  href="https://www.interactup.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-indigo-700 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
                >
                  <span>Verify on interactup.in</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 min-h-60">
          <ResilientImage
            src="/src/assets/images/hero_interactup_community_1796559127408.jpg"
            alt="InteractUp student builders and professionals collaborating in a studio"
            className="w-full h-full object-cover"
            fallbackTitle="InteractUp Youth Leadership Community"
          />
        </div>
      </section>

      {/* Full-Width Key Pillars Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Initiatives', value: '14+', detail: 'Speaking, immersion, startups & circles' },
          { label: 'Immersion Format', value: '2–7 Days', detail: 'New Delhi cohorts for 20+ students' },
          { label: 'Speak Booth Sprint', value: '30 sec', detail: 'Impromptu confidence & pacing drill' },
          { label: 'Access Model', value: 'Pro-Bono', detail: 'Free student participation tracks' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-4 sm:p-5"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
            <p className="mt-1 font-display font-bold text-xl sm:text-2xl text-slate-900 dark:text-white tabular-nums">
              {item.value}
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{item.detail}</p>
          </div>
        ))}
      </section>

      {/* B. INITIATIVE SHOWCASE (14+ Active Initiatives) */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-indigo-700 dark:text-sky-400">Ecosystem Programs</p>
            <h2 className="mt-1 font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-white">
              14+ Active Initiatives
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {initiativeCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setInitiativeFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  initiativeFilter === cat
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loadingBootstrap ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-44 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse"
              />
            ))}
          </div>
        ) : bootstrapError ? (
          <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-6 flex items-center justify-between gap-4">
            <p className="text-sm text-rose-700 dark:text-rose-300">{bootstrapError}</p>
            <button
              type="button"
              onClick={() => void refreshBootstrap()}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-rose-700 text-white"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleInitiatives.map((init, idx) => (
              <div
                key={init.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-5 hover:border-indigo-300 dark:hover:border-sky-700 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{init.category}</span>
                    <span className="font-mono tabular-nums">{String(idx + 1).padStart(2, '0')}</span>
                  </div>
                  <h3 className="mt-2 font-display font-semibold text-base text-slate-900 dark:text-white">
                    {init.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {init.summary}
                  </p>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {init.highlights.slice(0, 2).join(' · ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveSection(init.targetSection)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>Explore</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* C. COMMUNITY EXPERIENCE */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 sm:p-10">
        <div className="lg:col-span-6 space-y-5 flex flex-col justify-center">
          <p className="text-xs font-medium text-indigo-700 dark:text-sky-400">The InteractUp Ecosystem</p>
          <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-white text-balance">
            Where classroom theory meets real-world voice and ownership
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Built by working professionals and student leaders, InteractUp removes financial and social
            barriers to soft-skill mastery. Whether you are practicing a 30-second talk, teaching a
            10-minute Mind Nutrients briefing, or testing a startup hypothesis, progress happens through
            doing—not passive lectures.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <p className="font-display font-semibold text-sm text-slate-900 dark:text-white">
                01. Speak First
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Weekly fluency batches and instant Speak Booth drills.
              </p>
            </div>
            <div>
              <p className="font-display font-semibold text-sm text-slate-900 dark:text-white">
                02. Build Together
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Cross-campus teams across tech, finance, and design.
              </p>
            </div>
            <div>
              <p className="font-display font-semibold text-sm text-slate-900 dark:text-white">
                03. Lead Initiatives
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Grow into National Core Committee and chapter roles.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h- 60">
          <ResilientImage
            src="/src/assets/images/impact_community_circle_1796559128960.jpg"
            alt="InteractUp peer mentorship and support circle"
            className="w-full h-full object-cover"
            fallbackTitle="InteractUp Peer Mentorship Circle"
          />
        </div>
      </section>

      {/* E. FEATURED INTERACTIVE SHOWCASE CAROUSEL */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-indigo-700 dark:text-sky-400">Interactive Spotlight</p>
            <h2 className="mt-1 font-display font-bold text-2xl tracking-tight text-slate-900 dark:text-white">
              Signature Ecosystem Experiences
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSlideIndex((i) => (i - 1 + FEATURED_SLIDES.length) % FEATURED_SLIDES.length)}
              aria-label="Previous showcase slide"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 px-1">
              {slideIndex + 1} / {FEATURED_SLIDES.length}
            </span>
            <button
              type="button"
              onClick={() => setSlideIndex((i) => (i + 1) % FEATURED_SLIDES.length)}
              aria-label="Next showcase slide"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 text-white dark:bg-[#0E1729]">
          <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs font-medium text-sky-300">{activeSlide.kicker}</p>
              <h3 className="font-display font-bold text-2xl sm:text-3xl tracking-tight">
                {activeSlide.title}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">{activeSlide.description}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-800">
              <span className="text-xs font-mono text-slate-400">{activeSlide.metricLabel}</span>
              <button
                type="button"
                onClick={() => setActiveSection(activeSlide.target)}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                {activeSlide.target === 'immersion' ? (
                  <Compass className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
                <span>{activeSlide.actionLabel}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 min-h- 60 max-h- 85">
            <ResilientImage
              src={activeSlide.image}
              alt={activeSlide.title}
              className="w-full h-full object-cover transition-opacity duration-300"
              fallbackTitle={activeSlide.title}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {FEATURED_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSlideIndex(idx)}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                idx === slideIndex
                  ? 'w-8 bg-indigo-700 dark:bg-sky-400'
                  : 'w-3 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
              }`}
              aria-label={`Select ${s.title}`}
            />
          ))}
        </div>
      </section>

      {/* D. EVENTS SHOWCASE */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-indigo-700 dark:text-sky-400">Events & Competitions</p>
            <h2 className="mt-1 font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-white">
              Flagship Challenges & Workshops
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {(['All', 'Upcoming', 'Ongoing', 'Past'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setEventFilter(status)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  eventFilter === status
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleEvents.map((evt) => (
            <article
              key={evt.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120]"
            >
              <div className="aspect-16/10 bg-slate-100 dark:bg-slate-900 overflow-hidden">
                <ResilientImage
                  src={evt.image}
                  alt={evt.title}
                  className="w-full h-full object-cover"
                  fallbackTitle={evt.title}
                />
              </div>
              <div className="flex-1 p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{evt.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{evt.status}</span>
                  </div>
                  <h3 className="mt-1.5 font-display font-semibold text-base text-slate-900 dark:text-white">
                    {evt.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {evt.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400 space-y-1">
                  <p>{evt.dateLabel}</p>
                  <p>{evt.location}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
