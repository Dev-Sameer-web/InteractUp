import fs from 'node:fs';
import path from 'node:path';
import type {
  Announcement,
  CareerVaultDocument,
  CirclePeer,
  CommitteeMember,
  CommunityEvent,
  GalleryItem,
  ImmersionEnquiry,
  Initiative,
  MemberAccount,
  MemberTask,
  MindNutrientItem,
  PerformanceEntry,
  SpeakSessionRecord,
  StartupOpportunity,
} from '../src/types/index.ts';
import { hashPassword } from './auth.ts';

export interface StoredMember extends MemberAccount {
  passwordHash?: string;
  passwordSalt?: string;
}

export interface AdminCredential {
  email: string;
  name: string;
  passwordHash: string;
  passwordSalt: string;
  claimedAt: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

export interface DatabaseState {
  initiatives: Initiative[];
  events: CommunityEvent[];
  announcements: Announcement[];
  committee: CommitteeMember[];
  gallery: GalleryItem[];
  circlePeers: CirclePeer[];
  startupOpportunities: StartupOpportunity[];
  mindNutrients: MindNutrientItem[];
  members: StoredMember[];
  tasks: MemberTask[];
  performance: PerformanceEntry[];
  careerVault: CareerVaultDocument[];
  immersionEnquiries: ImmersionEnquiry[];
  speakSessions: SpeakSessionRecord[];
  auditLogs: AuditLogEntry[];
  adminCredential: AdminCredential | null;
  lastSyncedAt: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.resolve(DATA_DIR, 'interactup_db.json');

function createInitialState(): DatabaseState {
  const demoMemberPass = hashPassword('DemoInteractUp2026!');

  return {
    initiatives: [
      {
        id: 'init-immersion',
        title: 'University Immersion Program',
        category: 'Institutional Experiential Learning',
        summary:
          'Customizable 2 to 7 day experiential cohorts in New Delhi combining live market challenges, strategic simulations, and 360-degree behavioural tracking.',
        highlights: ['2–7 Day Formats', '20+ Student Cohorts', 'InteractUp Credits System'],
        targetSection: 'immersion',
        isOfficialVerified: true,
      },
      {
        id: 'init-speak-booth',
        title: 'The 30-Second Speak Booth',
        category: 'Public Speaking & Fluency',
        summary:
          'Interactive impromptu speaking challenge designed to help students overcome stage fright with real-time timer discipline and delivery feedback.',
        highlights: ['30-Second Prompted Sprint', 'Vocal Waveform Monitor', 'Filler Word Tracking'],
        targetSection: 'speak-booth',
        isOfficialVerified: true,
      },
      {
        id: 'init-mind-nutrients',
        title: 'Mind Nutrients',
        category: 'Peer-to-Peer Upskilling',
        summary:
          'Small builder cohorts of 6–7 peers research modern business, valuation, and casing topics independently and teach each other in crisp 10-minute micro-sessions.',
        highlights: ['6–7 Peer Pods', '10-Min Micro-Teach', 'Casing & Ops Frameworks'],
        targetSection: 'mind-nutrients',
        isOfficialVerified: true,
      },
      {
        id: 'init-startup-checkins',
        title: 'Startup Check-ins & Co-Founder Match',
        category: 'Entrepreneurship',
        summary:
          'Weekly peer accountability rooms, MVP critique sessions, and skill matchmaking pairing student builders across tech, CA, and MBA backgrounds.',
        highlights: ['Venture Pitch Critique', 'Cross-Disciplinary Matching', 'MVP Testing'],
        targetSection: 'startup-launch',
        isOfficialVerified: true,
      },
      {
        id: 'init-fluency-batches',
        title: 'Public Speaking & Fluency Batches',
        category: 'Communication',
        summary:
          'Structured weekly practice cohorts built to eliminate hesitation, sharpen articulation, and foster confident stage presence.',
        highlights: ['Weekly Live Practice', 'Peer Feedback Circles', 'Stage Confidence'],
        targetSection: 'speak-booth',
        isOfficialVerified: true,
      },
      {
        id: 'init-nexus-hackathon',
        title: 'InteractUp Nexus National Hackathon',
        category: 'National Competition',
        summary:
          'Flagship national innovation challenge connecting problem-solvers from colleges across India to tackle real industry briefs.',
        highlights: ['Pan-India Participation', 'Industry Case Briefs', 'Unstop Hosted'],
        targetSection: 'gallery',
        isOfficialVerified: true,
      },
      {
        id: 'init-strat-x',
        title: 'STRAT-X Strategy Sprint',
        category: 'Strategy & Consulting',
        summary:
          'High-intensity strategy competition testing analytical structuring, market sizing, and executive decision-making under tight timelines.',
        highlights: ['Case Structuring', 'Rapid Strategy Deck', 'National Finalists'],
        targetSection: 'impact',
        isOfficialVerified: true,
      },
      {
        id: 'init-signal',
        title: 'Signal Critical Thinking Competition',
        category: 'Critical Thinking',
        summary:
          'Nationwide challenge evaluating first-principles reasoning, argument clarity, and structured problem decomposition.',
        highlights: ['First-Principles Logic', 'Written & Oral Rounds', 'National Recognition'],
        targetSection: 'announcements',
        isOfficialVerified: true,
      },
      {
        id: 'init-network-networth',
        title: 'Network to Net Worth',
        category: 'Networking & Growth',
        summary:
          'Experiential networking challenge teaching authentic relationship building, personal positioning, and collaborative opportunity creation.',
        highlights: ['Relationship Architecture', 'Live Pitch Drills', 'Peer Introductions'],
        targetSection: 'circle-matches',
        isOfficialVerified: true,
      },
      {
        id: 'init-wellness-circles',
        title: 'Wellness & Support Circles',
        category: 'Community Wellbeing',
        summary:
          'Safe, non-judgmental peer spaces dedicated to mental wellbeing, personal resilience, and authentic student friendships.',
        highlights: ['Peer Listening', 'Safe Space Norms', 'Holistic Growth'],
        targetSection: 'circle-matches',
        isOfficialVerified: true,
      },
      {
        id: 'init-ncc',
        title: 'National Core Committee Track',
        category: 'Leadership Governance',
        summary:
          'Structured multi-stage selection challenge recruiting student leaders, organizers, and operations leads to steer InteractUp nationwide.',
        highlights: ['Multi-Stage Selection', 'National Operations', 'Executive Ownership'],
        targetSection: 'committee',
        isOfficialVerified: true,
      },
      {
        id: 'init-admack',
        title: 'AdMack Brand Lab',
        category: 'Creative Strategy',
        summary:
          'Fast-paced creative simulation where teams convert unexpected product briefs into defensible positioning and campaign pitches.',
        highlights: ['Brand Storytelling', 'Consumer Insight', 'Live Jury Critique'],
        targetSection: 'immersion',
        isOfficialVerified: true,
      },
      {
        id: 'init-spotlight-arena',
        title: 'The Spotlight Arena',
        category: 'Spontaneous Expression',
        summary:
          'High-accountability stage simulation combining spontaneous speaking rounds with unconventional team execution challenges.',
        highlights: ['Zero-Script Delivery', 'Presence Under Pressure', 'Team Agility'],
        targetSection: 'immersion',
        isOfficialVerified: true,
      },
      {
        id: 'init-sealed-brief',
        title: 'The Sealed Brief Simulation',
        category: 'Crisis & Ambiguity',
        summary:
          'Experiential simulation forcing teams to decode incomplete business briefs under shifting market constraints using InteractUp Credits.',
        highlights: ['Ambiguity Navigation', 'Resource Allocation', 'Credit Accountability'],
        targetSection: 'immersion',
        isOfficialVerified: true,
      },
    ],
    events: [
      {
        id: 'evt-immersion-delhi',
        title: 'University Immersion Cohort — New Delhi',
        category: 'Immersion',
        status: 'Upcoming',
        dateLabel: 'Institutional Cohorts · Open for Scheduling',
        location: 'New Delhi (In-Person)',
        description:
          '2 to 7 day customizable experiential program for university batches of 20+ students featuring AdMack, Business Pitch, Spotlight Arena, and The Sealed Brief.',
        image: '/src/assets/images/immersion_delhi_campus_1796559127085.jpg',
        isDemoSchedule: false,
      },
      {
        id: 'evt-fluency-batch',
        title: 'Public Speaking & Fluency Practice Batch',
        category: 'Speaking',
        status: 'Ongoing',
        dateLabel: 'Weekly Sessions · Editable Batch Schedule',
        location: 'Live Online & Community Rooms',
        description:
          'Pro-bono weekly speaking cohort focused on eliminating stage hesitation, structuring 30-second responses, and peer feedback.',
        image: '/src/assets/images/gallery_public_speaking_1796559130642.jpg',
        isDemoSchedule: true,
      },
      {
        id: 'evt-nexus-hackathon',
        title: 'InteractUp Nexus National Hackathon',
        category: 'Hackathon',
        status: 'Past',
        dateLabel: 'Flagship National Edition · Unstop',
        location: 'Pan-India (Online)',
        description:
          'National-level innovation hackathon bringing together student builders, designers, and strategists to solve real-world problem statements.',
        image: '/src/assets/images/gallery_hackathon_sprint_1796559127735.jpg',
        isDemoSchedule: false,
      },
      {
        id: 'evt-strat-x',
        title: 'STRAT-X Strategy Sprint',
        category: 'Competition',
        status: 'Past',
        dateLabel: 'National Competition · Unstop',
        location: 'Pan-India (Online)',
        description:
          'Structured strategy and case-solving competition evaluating commercial judgment, analytical clarity, and executive presentation.',
        image: '/src/assets/images/startup_launch_showcase_1796559127905.jpg',
        isDemoSchedule: false,
      },
      {
        id: 'evt-signal',
        title: 'Signal Critical Thinking Competition',
        category: 'Competition',
        status: 'Past',
        dateLabel: 'National Edition · Unstop',
        location: 'Pan-India (Online)',
        description:
          'Multi-round critical reasoning challenge encouraging students to cut through noise and articulate clear, defensible arguments.',
        image: '/src/assets/images/impact_community_circle_1796559128960.jpg',
        isDemoSchedule: false,
      },
      {
        id: 'evt-mind-nutrients-lab',
        title: 'Mind Nutrients Peer Micro-Teaching Sprint',
        category: 'Workshop',
        status: 'Upcoming',
        dateLabel: 'Next Cohort · Editable Sample Schedule',
        location: 'Small Pods (6–7 Members)',
        description:
          'Collaborative peer learning session where participants study operations, valuation metrics, or casing frameworks and deliver 10-minute briefings.',
        image: '/src/assets/images/hero_interactup_community_1796559127408.jpg',
        isDemoSchedule: true,
      },
    ],
    announcements: [
      {
        id: 'ann-immersion-open',
        title: 'University Immersion Program — Institutional Inquiries Open',
        category: 'Opportunity',
        dateLabel: 'Active Program · New Delhi',
        pinned: true,
        summary:
          'Deans, IQAC leads, and placement cells can now request customized 2–7 day experiential immersion cohorts for 20+ students.',
        body: 'InteractUp’s University Immersion Program bridges classroom theory with high-accountability market simulations in New Delhi. Starting baseline pricing begins at ₹3,000 per student per day depending on cohort size, duration, and workshop customization.',
        actionLabel: 'Explore Immersion Estimator',
        targetSection: 'immersion',
      },
      {
        id: 'ann-ncc-track',
        title: 'National Core Committee — Editable Tenure Directory & Selection Overview',
        category: 'Applications',
        dateLabel: 'Governance Track · National',
        pinned: true,
        summary:
          'Learn how InteractUp recruits student leaders and working professionals through structured selection challenges.',
        body: 'The National Core Committee drives InteractUp’s pro-bono operations across events, community wellness, university partnerships, and growth. Verified member details can be updated directly by administrators in the Admin Master Console.',
        actionLabel: 'View Committee Directory',
        targetSection: 'committee',
      },
      {
        id: 'ann-speak-booth',
        title: '30-Second Speak Booth Now Available in Browser',
        category: 'Community',
        dateLabel: 'Platform Feature · Live',
        pinned: false,
        summary:
          'Practice impromptu prompts with live countdown timing, microphone capture, and honest WPM & filler analysis.',
        body: 'Built to help students beat stage fear, the Speak Booth gives you randomized Gen-Z and leadership prompts for a disciplined 30-second sprint. Where browser Speech Recognition is supported, you also get real-time transcription and filler-word counts.',
        actionLabel: 'Open Speak Booth',
        targetSection: 'speak-booth',
      },
      {
        id: 'ann-startup-match',
        title: 'Startup Check-ins & Co-Founder Matchmaking Pods',
        category: 'Opportunity',
        dateLabel: 'Weekly Rhythm · Demo Cohort',
        pinned: false,
        summary:
          'Connect with complementary builders across Engineering, Design, CA, and MBA tracks for MVP feedback and venture accountability.',
        body: 'Bring an active product prototype or an early problem statement to our structured peer check-ins. Explore active builder tracks in Startup Launch or discover peers inside Circle Matches.',
        actionLabel: 'Go to Startup Launch',
        targetSection: 'startup-launch',
      },
    ],
    committee: [
      {
        id: 'ncc-placeholder-1',
        name: 'National Operations Lead (Editable Placeholder)',
        role: 'Head of National Operations',
        department: 'Operations & Strategy',
        tenure: '2026–2027 (Editable Tenure)',
        responsibilities: [
          'Coordinate pan-India chapter initiatives and competition logistics',
          'Oversee weekly task execution and core committee cadence',
          'Standardize experiential simulation playbooks across cohorts',
        ],
        bio: 'Clearly labeled editable placeholder profile. Replace via Admin Master Console with verified National Core Committee member details.',
        isPlaceholder: true,
        avatarInitials: 'OP',
      },
      {
        id: 'ncc-placeholder-2',
        name: 'Institutional Partnerships Lead (Editable Placeholder)',
        role: 'Director of University Immersion',
        department: 'Institutional Relations',
        tenure: '2026–2027 (Editable Tenure)',
        responsibilities: [
          'Liaise with university deans, IQAC cells, and placement offices',
          'Customize 2–7 day New Delhi Immersion itineraries for cohorts',
          'Facilitate industry mentor participation during simulations',
        ],
        bio: 'Clearly labeled editable placeholder profile. Replace via Admin Master Console with verified National Core Committee member details.',
        isPlaceholder: true,
        avatarInitials: 'IR',
      },
      {
        id: 'ncc-placeholder-3',
        name: 'Community & Wellness Lead (Editable Placeholder)',
        role: 'Head of Community & Circles',
        department: 'Community & Wellbeing',
        tenure: '2026–2027 (Editable Tenure)',
        responsibilities: [
          'Facilitate Wellness & Support Circles and onboarding',
          'Curate Fluency & Public Speaking practice batches',
          'Champion inclusive participation across college chapters',
        ],
        bio: 'Clearly labeled editable placeholder profile. Replace via Admin Master Console with verified National Core Committee member details.',
        isPlaceholder: true,
        avatarInitials: 'CW',
      },
      {
        id: 'ncc-placeholder-4',
        name: 'Competitions & Growth Lead (Editable Placeholder)',
        role: 'Head of Flagship Challenges',
        department: 'Events & Unstop Programs',
        tenure: '2026–2027 (Editable Tenure)',
        responsibilities: [
          'Lead InteractUp Nexus Hackathon, STRAT-X, and Signal editions',
          'Design case briefs and evaluation rubrics with mentors',
          'Coordinate participant outreach and post-event Career Vault records',
        ],
        bio: 'Clearly labeled editable placeholder profile. Replace via Admin Master Console with verified National Core Committee member details.',
        isPlaceholder: true,
        avatarInitials: 'FG',
      },
      {
        id: 'ncc-placeholder-5',
        name: 'Venture & Mind Nutrients Lead (Editable Placeholder)',
        role: 'Head of Peer Learning & Startups',
        department: 'Entrepreneurship & Learning',
        tenure: '2026–2027 (Editable Tenure)',
        responsibilities: [
          'Moderate 6–7 peer Mind Nutrients micro-teaching pods',
          'Run weekly Startup Check-ins and co-founder matchmaking',
          'Curate open frameworks on valuation, operations, and casing',
        ],
        bio: 'Clearly labeled editable placeholder profile. Replace via Admin Master Console with verified National Core Committee member details.',
        isPlaceholder: true,
        avatarInitials: 'VL',
      },
      {
        id: 'ncc-placeholder-6',
        name: 'Founder’s Office & Alumni Coordinator (Editable Placeholder)',
        role: 'Founder’s Office Coordinator',
        department: 'Executive & Alumni Relations',
        tenure: '2025–2026 (Previous Tenure Sample)',
        responsibilities: [
          'Maintain Career Vault certifications, LORs, and board records',
          'Coordinate Founder’s Office internship tracks',
          'Connect alumni mentors with active student cohorts',
        ],
        bio: 'Clearly labeled editable placeholder profile for prior tenure archive. Update via Admin Master Console.',
        isPlaceholder: true,
        avatarInitials: 'FO',
      },
    ],
    gallery: [
      {
        id: 'gal-1',
        title: 'Public Speaking & Spotlight Stage',
        category: 'Talks',
        dateLabel: 'Community Highlight · Illustrated Visual',
        description:
          'Student speakers stepping onto the stage without a script to conquer stage fear and build natural vocal command.',
        image: '/src/assets/images/gallery_public_speaking_1796559130642.jpg',
        accentTone: 'cobalt',
        isIllustrative: true,
      },
      {
        id: 'gal-2',
        title: 'Nexus Hackathon Strategy Pods',
        category: 'Battles',
        dateLabel: 'National Innovation Format · Illustrated Visual',
        description:
          'Cross-disciplinary teams collaborating on real-world briefs during fast-paced hackathon and strategy sprints.',
        image: '/src/assets/images/gallery_hackathon_sprint_1796559127735.jpg',
        accentTone: 'amber',
        isIllustrative: true,
      },
      {
        id: 'gal-3',
        title: 'New Delhi Immersion Strategy Lab',
        category: 'Workshops',
        dateLabel: 'Experiential Cohort · Illustrated Visual',
        description:
          'University cohorts decoding The Sealed Brief and allocating InteractUp Credits in collaborative strategy pods.',
        image: '/src/assets/images/immersion_delhi_campus_1796559127085.jpg',
        accentTone: 'cobalt',
        isIllustrative: true,
      },
      {
        id: 'gal-4',
        title: 'Venture Studio & Startup Pitch Critique',
        category: 'Workshops',
        dateLabel: 'Startup Check-ins · Illustrated Visual',
        description:
          'Early-stage student founders testing product positioning, revenue assumptions, and pitch clarity with peers.',
        image: '/src/assets/images/startup_launch_showcase_1796559127905.jpg',
        accentTone: 'emerald',
        isIllustrative: true,
      },
      {
        id: 'gal-5',
        title: 'Community Mentorship & Support Circle',
        category: 'Talks',
        dateLabel: 'Wellness & Growth · Illustrated Visual',
        description:
          'Open courtyard circles built on honest conversation, peer encouragement, and collaborative reflection.',
        image: '/src/assets/images/impact_community_circle_1796559128960.jpg',
        accentTone: 'emerald',
        isIllustrative: true,
      },
      {
        id: 'gal-6',
        title: '30-Second Speak Booth Reel Format',
        category: 'Videos',
        dateLabel: 'Interactive Format · Platform Feature',
        description:
          'Short-form speaking challenges recorded by participants to track fluency, cadence, and clarity over 30 seconds.',
        image: '/src/assets/images/hero_interactup_community_1796559127408.jpg',
        accentTone: 'slate',
        isIllustrative: true,
      },
    ],
    circlePeers: [
      {
        id: 'peer-demo-1',
        name: 'Aanya Verma (Demo Profile)',
        collegeOrOrg: 'Delhi University · Economics (Sample)',
        track: 'Strategy & Casing',
        skills: ['Market Sizing', 'Public Speaking', 'Deck Design'],
        goals: ['Conquer stage fear', 'Join STRAT-X team', 'Practice Mind Nutrients'],
        collaborationAreas: ['Case Competitions', 'Peer Speaking'],
        bio: 'Demo student profile exploring consulting frameworks, impromptu speaking, and collaborative hackathon teams.',
        isDemoProfile: true,
      },
      {
        id: 'peer-demo-2',
        name: 'Rohan Kulkarni (Demo Profile)',
        collegeOrOrg: 'Engineering & Product Builder (Sample)',
        track: 'Tech & Startup Launch',
        skills: ['Full-Stack Web', 'MVP Prototyping', 'Product Strategy'],
        goals: ['Find MBA/CA co-founder', 'Pitch at Startup Check-ins', 'Build social impact tool'],
        collaborationAreas: ['Startup Co-Building', 'Hackathons'],
        bio: 'Demo engineering builder looking for business and finance peers to test early-stage student ventures.',
        isDemoProfile: true,
      },
      {
        id: 'peer-demo-3',
        name: 'Meera Nair (Demo Profile)',
        collegeOrOrg: 'CA Finalist & Finance Fellow (Sample)',
        track: 'Finance & Operations',
        skills: ['Unit Economics', 'Valuation Metrics', 'Operations'],
        goals: ['Teach Mind Nutrients pod', 'Mentor startup budgets', 'Lead community circle'],
        collaborationAreas: ['Startup Co-Building', 'Mind Nutrients'],
        bio: 'Demo finance peer helping early student founders sharpen unit economics and sustainable business models.',
        isDemoProfile: true,
      },
      {
        id: 'peer-demo-4',
        name: 'Kabir Sharma (Demo Profile)',
        collegeOrOrg: 'Media & Brand Communications (Sample)',
        track: 'Storytelling & AdMack',
        skills: ['Brand Storytelling', 'Video Editing', 'Copywriting'],
        goals: ['Lead AdMack simulation', 'Grow fluency streak', 'Collaborate on social campaigns'],
        collaborationAreas: ['Creative Campaigns', 'Peer Speaking'],
        bio: 'Demo creative strategist interested in brand positioning, stage presence, and youth community storytelling.',
        isDemoProfile: true,
      },
      {
        id: 'peer-demo-5',
        name: 'Zoya Khan (Demo Profile)',
        collegeOrOrg: 'Psychology & People Ops (Sample)',
        track: 'Community & Wellness',
        skills: ['Facilitation', 'Active Listening', 'Team Dynamics'],
        goals: ['Host Wellness Circles', 'Improve impromptu speaking', 'Support campus chapters'],
        collaborationAreas: ['Wellness Circles', 'Case Competitions'],
        bio: 'Demo community builder passionate about psychologically safe peer spaces and inclusive student leadership.',
        isDemoProfile: true,
      },
    ],
    startupOpportunities: [
      {
        id: 'st-checkin',
        title: 'Weekly Startup Check-in Room',
        type: 'Check-in',
        stage: 'Idea to Early MVP',
        summary:
          'Present your weekly milestone, blockers, and user interviews in a candid 10-minute accountability slot with fellow builders.',
        actionText: 'Reserve Check-in Slot',
      },
      {
        id: 'st-cofounder',
        title: 'Cross-Disciplinary Co-Founder Match',
        type: 'Co-Founder Match',
        stage: 'Team Formation',
        summary:
          'Pair technical builders with CA, MBA, and design students across the InteractUp network to form balanced founding teams.',
        actionText: 'Find Complementary Peers',
      },
      {
        id: 'st-nexus',
        title: 'InteractUp Nexus & Venture Sprints',
        type: 'Challenge',
        stage: 'Prototype & Pitch',
        summary:
          'Compete in national innovation sprints hosted with Unstop to validate product hypotheses against structured jury rubrics.',
        actionText: 'View Sprint Briefs',
      },
      {
        id: 'st-playbook',
        title: 'Zero-to-One Validation Playbook',
        type: 'Resource',
        stage: 'Pre-Seed Learning',
        summary:
          'Structured customer discovery questions, landing-page experiment templates, and unit-economics checklists from Mind Nutrients.',
        actionText: 'Open Validation Guide',
      },
    ],
    mindNutrients: [
      {
        id: 'mn-1',
        title: 'Unit Economics & Startup Valuation Basics',
        category: 'Business & Casing',
        format: '10-Min Micro-Session',
        duration: '10 min teach-back',
        summary:
          'How student builders break down CAC, LTV, payback period, and contribution margin in plain language without spreadsheet bloat.',
        keyTakeaways: [
          'Distinguish gross margin from contribution margin early',
          'Calculate realistic customer acquisition payback windows',
          'Spot vanity top-line metrics vs durable retention',
        ],
      },
      {
        id: 'mn-2',
        title: 'The 30-Second Executive Answer Framework',
        category: 'Communication',
        format: 'Framework',
        duration: '8 min read',
        summary:
          'Answer any high-pressure prompt using Claim, Evidence, and Next Action before your audience loses focus.',
        keyTakeaways: [
          'Lead with the core conclusion in sentence one',
          'Support with exactly one concrete example or number',
          'End with a clear forward-looking implication',
        ],
      },
      {
        id: 'mn-3',
        title: 'Leading Without Formal Authority in Student Teams',
        category: 'Leadership',
        format: 'Guide',
        duration: '12 min read',
        summary:
          'Practical habits for volunteer and pro-bono teams: clear ownership, written commitments, and constructive debriefs.',
        keyTakeaways: [
          'Replace vague group asks with named owners and dates',
          'Run 15-minute post-mortems focused on systems, not blame',
          'Protect energy in pro-bono communities via clear scope',
        ],
      },
      {
        id: 'mn-4',
        title: 'Decoding Incomplete Briefs Under Uncertainty',
        category: 'Creativity & Innovation',
        format: '10-Min Micro-Session',
        duration: '10 min teach-back',
        summary:
          'Inspired by The Sealed Brief simulation: how to surface hidden assumptions, allocate scarce resources, and pivot calmly.',
        keyTakeaways: [
          'List what you know, what you assume, and what you must test first',
          'Reserve 20% of team capacity for mid-sprint constraint shifts',
          'Communicate trade-offs transparently to stakeholders',
        ],
      },
      {
        id: 'mn-5',
        title: 'MECE Case Structuring for STRAT-X & Consulting',
        category: 'Business & Casing',
        format: 'Framework',
        duration: '15 min read',
        summary:
          'Build mutually exclusive, collectively exhaustive issue trees for profitability, market entry, and NGO growth cases.',
        keyTakeaways: [
          'Customize branches to the industry rather than forcing generic templates',
          'Quantify branch impact before diving into deep calculations',
          'Synthesize recommendations around feasibility and timeline',
        ],
      },
      {
        id: 'mn-6',
        title: 'Turning Stage Jitters into Vocal Energy',
        category: 'Communication',
        format: 'Reading',
        duration: '7 min read',
        summary:
          'Breathing cadence, strategic pauses instead of filler words, and eye-line anchoring techniques practiced in Speak Booth.',
        keyTakeaways: [
          'Replace "um/uh" with a deliberate 1-second silent pause',
          'Pace speech between 125–155 WPM for crisp comprehension',
          'Anchor your opening sentence before looking at notes',
        ],
      },
    ],
    members: [
      {
        id: 'mem-demo-1',
        name: 'Aarav Mehta (Demo Member)',
        email: 'aarav.demo@interactup.in',
        role: 'member',
        designation: 'Community Fellow · Public Speaking & Strategy',
        collegeOrOrg: 'Demo University Chapter',
        city: 'New Delhi',
        joinedDate: '2026-08-15',
        status: 'Active',
        points: 1420,
        streakDays: 14,
        rating: 4.7,
        demeritsCount: 0,
        skills: ['Public Speaking', 'Case Structuring', 'Peer Facilitation'],
        goals: ['Complete 30-day Speak Booth streak', 'Lead a Mind Nutrients pod'],
        bio: 'Demo member account showcasing the InteractUp Member Portal, task tracking, streak history, and Career Vault access controls.',
        isDemo: true,
        passwordHash: demoMemberPass.hash,
        passwordSalt: demoMemberPass.salt,
      },
      {
        id: 'mem-demo-2',
        name: 'Diya Krishnan (Demo Member)',
        email: 'diya.demo@interactup.in',
        role: 'member',
        designation: 'Campus Ambassador · Operations',
        collegeOrOrg: 'Sample Institute of Technology',
        city: 'Bengaluru',
        joinedDate: '2026-09-02',
        status: 'Active',
        points: 1280,
        streakDays: 11,
        rating: 4.6,
        demeritsCount: 0,
        skills: ['Event Operations', 'Community Outreach', 'Copywriting'],
        goals: ['Coordinate Nexus Hackathon outreach', 'Mentor first-year speakers'],
        bio: 'Demo peer profile for leaderboard and admin member management demonstration.',
        isDemo: true,
        passwordHash: demoMemberPass.hash,
        passwordSalt: demoMemberPass.salt,
      },
      {
        id: 'mem-demo-3',
        name: 'Vikramaditya Rao (Demo Member)',
        email: 'vikram.demo@interactup.in',
        role: 'member',
        designation: 'Venture Builder · Startup Launch',
        collegeOrOrg: 'Sample School of Management',
        city: 'Mumbai',
        joinedDate: '2026-09-18',
        status: 'Active',
        points: 1150,
        streakDays: 9,
        rating: 4.5,
        demeritsCount: 1,
        skills: ['Financial Modeling', 'Venture Pitching', 'Operations'],
        goals: ['Validate EdTech MVP', 'Host Startup Check-in'],
        bio: 'Demo member record used to illustrate points, demerits, and rating management.',
        isDemo: true,
        passwordHash: demoMemberPass.hash,
        passwordSalt: demoMemberPass.salt,
      },
    ],
    tasks: [
      {
        id: 'task-1',
        title: 'Complete 3x 30-Second Speak Booth Sprints',
        description: 'Record three impromptu prompts this week and review your filler-word count.',
        assigneeId: 'mem-demo-1',
        dueDate: '2026-12-12',
        points: 120,
        status: 'In Progress',
      },
      {
        id: 'task-2',
        title: 'Prepare 10-Min Mind Nutrients Micro-Brief',
        description: 'Summarize unit economics fundamentals for your 6-member learning pod.',
        assigneeId: 'mem-demo-1',
        dueDate: '2026-12-15',
        points: 180,
        status: 'Pending',
      },
      {
        id: 'task-3',
        title: 'Submit Peer Feedback for Weekly Fluency Batch',
        description: 'Share constructive strengths and pacing notes for two fellow cohort speakers.',
        assigneeId: 'mem-demo-1',
        dueDate: '2026-12-09',
        points: 80,
        status: 'Completed',
      },
      {
        id: 'task-4',
        title: 'Coordinate Campus Outreach Deck',
        description: 'Update institution outreach slides for upcoming Immersion Q1 briefing.',
        assigneeId: 'mem-demo-2',
        dueDate: '2026-12-18',
        points: 150,
        status: 'In Progress',
      },
    ],
    performance: [
      {
        id: 'perf-1',
        memberId: 'mem-demo-1',
        type: 'Appreciation',
        title: 'Consistent Fluency Batch Mentor',
        detail: 'Recognized for helping 4 new members deliver their first 30-second impromptu talk.',
        deltaPoints: 150,
        createdAt: '2026-11-28',
        issuedBy: 'Core Operations Review',
      },
      {
        id: 'perf-2',
        memberId: 'mem-demo-1',
        type: 'Points',
        title: 'Mind Nutrients Session Delivered',
        detail: 'Delivered crisp 10-minute casing session with high peer clarity ratings.',
        deltaPoints: 120,
        createdAt: '2026-11-20',
        issuedBy: 'Learning Track Lead',
      },
      {
        id: 'perf-3',
        memberId: 'mem-demo-1',
        type: 'Rating',
        title: 'Monthly Leadership Calibration',
        detail: 'Strong ownership, proactive peer support, and reliable deadline adherence.',
        ratingValue: 4.7,
        createdAt: '2026-11-15',
        issuedBy: 'Committee Panel',
      },
      {
        id: 'perf-4',
        memberId: 'mem-demo-3',
        type: 'Demerit',
        title: 'Missed Scheduled Check-in Brief',
        detail: 'Did not notify cohort prior to missing weekly startup accountability slot.',
        deltaPoints: -50,
        createdAt: '2026-11-18',
        issuedBy: 'Venture Track Lead',
      },
    ],
    careerVault: [
      {
        id: 'cv-1',
        ownerId: 'mem-demo-1',
        type: 'Offer Letter',
        title: 'Community Fellowship Appointment Letter (Demo)',
        referenceCode: 'IU-DEMO-2026-014',
        issuedDate: '2026-08-15',
        visibility: 'Owner Only',
        summary: 'Pro-bono leadership appointment outlining community mentorship and operations scope.',
        issuer: 'InteractUp Operations Office (Demo)',
      },
      {
        id: 'cv-2',
        ownerId: 'mem-demo-1',
        type: 'Completion Certificate',
        title: 'Public Speaking & Fluency Mastery Cohort (Demo)',
        referenceCode: 'IU-CERT-2026-089',
        issuedDate: '2026-10-30',
        visibility: 'Shared With Member',
        summary: 'Verified completion of 8 weekly speaking sprints and impromptu stage evaluations.',
        issuer: 'InteractUp Learning Academy (Demo)',
      },
      {
        id: 'cv-3',
        ownerId: 'mem-demo-1',
        type: 'Letter of Recommendation',
        title: 'Leadership & Peer Facilitation LOR (Demo)',
        referenceCode: 'IU-LOR-2026-021',
        issuedDate: '2026-11-25',
        visibility: 'Shared With Member',
        summary: 'Endorsement highlighting communication rigor, empathy, and cohort ownership.',
        issuer: 'National Core Committee (Demo)',
      },
      {
        id: 'cv-4',
        ownerId: 'mem-demo-1',
        type: 'Alumni Record',
        title: 'Cohort Alumni Directory Status — Active Fellow',
        referenceCode: 'IU-ALM-2026-014',
        issuedDate: '2026-11-01',
        visibility: 'Board & Alumni',
        summary: 'Alumni network eligibility and mentorship track verification.',
        issuer: 'Alumni Relations (Demo)',
      },
      {
        id: 'cv-5',
        ownerId: 'mem-demo-1',
        type: 'Board Share',
        title: 'Q4 Community Impact & Governance Summary (Board Share)',
        referenceCode: 'IU-BRD-2026-Q4',
        issuedDate: '2026-12-01',
        visibility: 'Board & Alumni',
        summary: 'Shared ecosystem briefing documenting active cohorts, events, and institutional feedback.',
        issuer: 'InteractUp Board Desk (Demo)',
      },
      {
        id: 'cv-6',
        ownerId: 'mem-demo-2',
        type: 'Offer Letter',
        title: 'Campus Ambassador Appointment (Demo — Private to Diya)',
        referenceCode: 'IU-DEMO-2026-032',
        issuedDate: '2026-09-02',
        visibility: 'Owner Only',
        summary: 'Private appointment letter restricted to Diya Krishnan and administrators.',
        issuer: 'InteractUp Operations Office (Demo)',
      },
    ],
    immersionEnquiries: [],
    speakSessions: [],
    auditLogs: [
      {
        id: 'log-1',
        actor: 'System',
        action: 'Seeded InteractUp Ecosystem Store',
        target: 'Database',
        timestamp: new Date().toISOString(),
      },
    ],
    adminCredential: null,
    lastSyncedAt: new Date().toISOString(),
  };
}

let cachedState: DatabaseState | null = null;

export function loadDatabase(): DatabaseState {
  if (cachedState) return cachedState;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf8');
      cachedState = JSON.parse(raw) as DatabaseState;
      return cachedState;
    }
  } catch (err) {
    console.error('Failed to read database file, initializing fresh store:', err);
  }
  cachedState = createInitialState();
  saveDatabase(cachedState);
  return cachedState;
}

export function saveDatabase(state: DatabaseState): void {
  cachedState = state;
  state.lastSyncedAt = new Date().toISOString();
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to persist database:', err);
  }
}

export function appendAuditLog(state: DatabaseState, actor: string, action: string, target: string): void {
  state.auditLogs.unshift({
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    actor,
    action,
    target,
    timestamp: new Date().toISOString(),
  });
  if (state.auditLogs.length > 100) {
    state.auditLogs = state.auditLogs.slice(0, 100);
  }
}
