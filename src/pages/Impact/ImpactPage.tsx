import { ExternalLink, Layers } from 'lucide-react';
import { ResilientImage } from '../../components/common/ResilientImage.tsx';
import { Footer } from '../../components/layout/Footer.tsx';

export function ImpactPage() {
  return (
    <div className="space-y-12">
      {/* Header & Mission */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 sm:p-10 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <p className="text-xs font-medium text-indigo-700 dark:text-sky-400">Impact & Brand Identity</p>
            <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-slate-900 dark:text-white text-balance">
              Learn. Connect. Create Impact.
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              InteractUp operates as a pro-bono national-level NGO and youth ecosystem driven by
              working professionals and student leaders. Our mission is straightforward: help young
              people overcome stage fear, develop practical leadership, and build genuine peer circles.
            </p>
          </div>

          <blockquote className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 font-display font-semibold text-sm sm:text-base text-slate-900 dark:text-white">
            “You don’t have to be great to start, but you have to start to be great.”
          </blockquote>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h-60">
          <ResilientImage
            src="/src/assets/images/impact_community_circle_1796559128960.jpg"
            alt="InteractUp community mentorship and peer learning circle"
            className="w-full h-full object-cover"
            fallbackTitle="InteractUp Community Impact"
          />
        </div>
      </section>

      {/* Mission, Vision, Partnerships */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-2">
          <p className="text-xs text-indigo-700 dark:text-sky-400 font-medium">01. Mission</p>
          <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
            Accessible Skill Ownership
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Provide a free, high-contrast learning ecosystem where students build public speaking,
            critical thinking, and execution habits without financial barriers.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-2">
          <p className="text-xs text-indigo-700 dark:text-sky-400 font-medium">02. Vision</p>
          <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
            Bridging Campus & Industry
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Connect universities, student builders, and working professionals through applied
            simulations, national competitions, and supportive peer cohorts.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-2">
          <p className="text-xs text-indigo-700 dark:text-sky-400 font-medium">03. Ecosystem Reach</p>
          <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
            Pan-India Youth & Campuses
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Reaches thousands of students across India via Unstop national challenges, weekly fluency
            batches, and institutional University Immersion partnerships in New Delhi.
          </p>
        </div>
      </section>

      {/* Verified Programs & Partnerships */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-indigo-700 dark:text-sky-400">Official Identity & Proof</p>
            <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
              Verified Platforms & Institutional Tracks
            </h2>
          </div>
          <a
            href="https://www.interactup.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-sky-400 hover:underline whitespace-nowrap"
          >
            <span>Visit interactup.in</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-600 dark:text-slate-300">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-2">
            <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              National Challenges via Unstop
            </h3>
            <p className="leading-relaxed">
              Verified national competitions including InteractUp Nexus National Hackathon, STRAT-X,
              Network to Net Worth, Signal Critical Thinking Competition, and National Core Committee
              selection challenges.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-2">
            <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              University & Placement Cell Partnerships
            </h3>
            <p className="leading-relaxed">
              Custom 2–7 day experiential immersion programs hosted in New Delhi for deans, IQAC
              coordinators, and placement cells with structured behavioural observation.
            </p>
          </div>
        </div>
      </section>

      {/* Brand Design Tokens Summary */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2 text-xs font-medium text-indigo-700 dark:text-sky-400">
          <Layers className="h-4 w-4" />
          <span>Brand System Reference</span>
        </div>
        <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
          Typography & Dual-Theme Architecture
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1">
            <p className="font-semibold text-slate-900 dark:text-white">Display & Body</p>
            <p className="text-slate-600 dark:text-slate-400">Plus Jakarta Sans + DM Sans + JetBrains Mono</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1">
            <p className="font-semibold text-slate-900 dark:text-white">Daylight Mode</p>
            <p className="text-slate-600 dark:text-slate-400">Crisp Slate Canvas (#F8FAFC) · Cobalt Accent (#4338CA)</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1">
            <p className="font-semibold text-slate-900 dark:text-white">Midnight Neon Mode</p>
            <p className="text-slate-600 dark:text-slate-400">Deep Obsidian (#070B14) · Sky Electric (#38BDF8)</p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
