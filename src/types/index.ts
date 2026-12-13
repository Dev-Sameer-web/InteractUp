export type UserRole = 'member' | 'admin';

export type NavSectionId =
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

export interface Initiative {
  id: string;
  title: string;
  category: string;
  summary: string;
  highlights: string[];
  targetSection: NavSectionId;
  isOfficialVerified: boolean;
}

export interface CommunityEvent {
  id: string;
  title: string;
  category: 'Workshop' | 'Competition' | 'Hackathon' | 'Immersion' | 'Speaking';
  status: 'Upcoming' | 'Ongoing' | 'Past';
  dateLabel: string;
  location: string;
  description: string;
  image?: string;
  externalUrl?: string;
  isDemoSchedule?: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  category: 'Opportunity' | 'Event' | 'Community' | 'Applications' | 'Operations';
  dateLabel: string;
  pinned: boolean;
  summary: string;
  body: string;
  actionLabel?: string;
  targetSection?: NavSectionId;
}

export interface CommitteeMember {
  id: string;
  name: string;
  role: string;
  department: string;
  tenure: string;
  responsibilities: string[];
  bio: string;
  isPlaceholder: boolean;
  avatarInitials: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Talks' | 'Battles' | 'Videos' | 'Workshops';
  dateLabel: string;
  description: string;
  image?: string;
  accentTone: 'cobalt' | 'amber' | 'emerald' | 'slate';
  isIllustrative: boolean;
}

export interface CirclePeer {
  id: string;
  name: string;
  collegeOrOrg: string;
  track: string;
  skills: string[];
  goals: string[];
  collaborationAreas: string[];
  bio: string;
  isDemoProfile: boolean;
}

export interface StartupOpportunity {
  id: string;
  title: string;
  type: 'Check-in' | 'Co-Founder Match' | 'Challenge' | 'Resource';
  stage: string;
  summary: string;
  actionText: string;
}

export interface MindNutrientItem {
  id: string;
  title: string;
  category: 'Communication' | 'Leadership' | 'Business & Casing' | 'Creativity & Innovation';
  format: '10-Min Micro-Session' | 'Guide' | 'Framework' | 'Reading';
  duration: string;
  summary: string;
  keyTakeaways: string[];
}

export interface MemberTask {
  id: string;
  title: string;
  description: string;
  assigneeId: string;
  dueDate: string;
  points: number;
  status: 'Pending' | 'In Progress' | 'Completed';
}

export interface PerformanceEntry {
  id: string;
  memberId: string;
  type: 'Points' | 'Appreciation' | 'Demerit' | 'Warning' | 'Rating';
  title: string;
  detail: string;
  deltaPoints?: number;
  ratingValue?: number;
  createdAt: string;
  issuedBy: string;
}

export interface CareerVaultDocument {
  id: string;
  ownerId: string;
  type: 'Offer Letter' | 'Completion Certificate' | 'Letter of Recommendation' | 'Alumni Record' | 'Board Share';
  title: string;
  referenceCode: string;
  issuedDate: string;
  visibility: 'Owner Only' | 'Shared With Member' | 'Board & Alumni';
  summary: string;
  issuer: string;
}

export interface MemberAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  designation: string;
  collegeOrOrg: string;
  city: string;
  joinedDate: string;
  status: 'Active' | 'Probation' | 'Alumni';
  points: number;
  streakDays: number;
  rating: number;
  demeritsCount: number;
  skills: string[];
  goals: string[];
  bio: string;
  isDemo?: boolean;
}

export interface ImmersionEnquiry {
  id: string;
  institutionName: string;
  contactName: string;
  designation: string;
  email: string;
  phone: string;
  cohortSize: number;
  durationDays: number;
  estimatedTotalInr: number;
  notes: string;
  submittedAt: string;
  status: 'New' | 'Reviewed';
}

export interface SpeakSessionRecord {
  id: string;
  prompt: string;
  durationSeconds: number;
  transcript: string;
  wordCount: number;
  wpm: number;
  fillerCount: number;
  analysisMode: 'Browser Speech Recognition' | 'Manual / Audio Timer Only';
  createdAt: string;
}

export interface PublicBootstrapData {
  initiatives: Initiative[];
  events: CommunityEvent[];
  announcements: Announcement[];
  committee: CommitteeMember[];
  gallery: GalleryItem[];
  circlePeers: CirclePeer[];
  startupOpportunities: StartupOpportunity[];
  mindNutrients: MindNutrientItem[];
  leaderboard: Array<{
    id: string;
    name: string;
    designation: string;
    points: number;
    streakDays: number;
    rating: number;
    isDemo?: boolean;
  }>;
}
