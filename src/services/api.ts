import type {
  Announcement,
  CareerVaultDocument,
  CommitteeMember,
  CommunityEvent,
  ImmersionEnquiry,
  MemberAccount,
  MemberTask,
  PerformanceEntry,
  PublicBootstrapData,
  SpeakSessionRecord,
  UserRole,
} from '../types/index.ts';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isDemo?: boolean;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface MemberDashboardData {
  profile: MemberAccount;
  tasks: MemberTask[];
  performance: PerformanceEntry[];
  careerVault: CareerVaultDocument[];
  logs: Array<{
    id: string;
    actor: string;
    action: string;
    target: string;
    timestamp: string;
  }>;
  leaderboard: PublicBootstrapData['leaderboard'];
}

export interface AdminOverviewData {
  members: MemberAccount[];
  tasks: MemberTask[];
  performance: PerformanceEntry[];
  committee: CommitteeMember[];
  events: CommunityEvent[];
  announcements: Announcement[];
  careerVault: CareerVaultDocument[];
  immersionEnquiries: ImmersionEnquiry[];
  auditLogs: Array<{
    id: string;
    actor: string;
    action: string;
    target: string;
    timestamp: string;
  }>;
  lastSyncedAt: string;
  adminConfigSource: 'env' | 'claimed';
}

async function request<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }

  return data as T;
}

export const api = {
  getBootstrap: () => request<PublicBootstrapData>('/api/public/bootstrap'),

  submitImmersionEnquiry: (payload: {
    institutionName: string;
    contactName: string;
    designation: string;
    email: string;
    phone: string;
    cohortSize: number;
    durationDays: number;
    notes: string;
  }) =>
    request<{ enquiry: ImmersionEnquiry }>('/api/immersion/enquire', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  saveSpeakSession: (payload: {
    prompt: string;
    durationSeconds: number;
    transcript: string;
    wordCount: number;
    wpm: number;
    fillerCount: number;
    analysisMode: 'Browser Speech Recognition' | 'Manual / Audio Timer Only';
  }) =>
    request<{ record: SpeakSessionRecord }>('/api/speak-booth/sessions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getAdminStatus: () =>
    request<{
      configured: boolean;
      source: 'env' | 'claimed' | 'unclaimed';
      adminEmail?: string;
    }>('/api/auth/admin-status'),

  setupAdmin: (payload: { email: string; name: string; passcode: string }) =>
    request<AuthResponse>('/api/auth/admin-setup', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  loginAdmin: (payload: { email: string; passcode: string }) =>
    request<AuthResponse>('/api/auth/admin-login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  loginDemoMember: () =>
    request<AuthResponse>('/api/auth/demo-member', { method: 'POST' }),

  /**
   * Exchange a Firebase ID token for Interactup's own API session token.
   * Call this after Firebase sign-in or account creation succeeds.
   */
  createFirebaseSession: (firebaseIdToken: string) =>
    request<AuthResponse>(
      '/api/auth/firebase-session',
      { method: 'POST' },
      firebaseIdToken,
    ),

  // Legacy endpoints retained temporarily so existing screens do not break
  // while the member login/register UI is being migrated to Firebase.
  loginMember: (payload: { email: string; password: string }) =>
    request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  registerMember: (payload: {
    name: string;
    email: string;
    password: string;
    collegeOrOrg: string;
    city: string;
  }) =>
    request<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMemberDashboard: (token: string) =>
    request<MemberDashboardData>('/api/member/dashboard', {}, token),

  updateMemberTaskStatus: (
    token: string,
    taskId: string,
    status: MemberTask['status'],
  ) =>
    request<{ task: MemberTask }>(
      `/api/member/tasks/${taskId}`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      token,
    ),

  updateMemberProfile: (
    token: string,
    payload: Partial<
      Pick<MemberAccount, 'collegeOrOrg' | 'city' | 'bio' | 'skills' | 'goals'>
    >,
  ) =>
    request<{ profile: MemberAccount }>(
      '/api/member/profile',
      { method: 'PATCH', body: JSON.stringify(payload) },
      token,
    ),

  checkInStreak: (token: string, challengeTitle: string) =>
    request<{ profile: MemberAccount }>(
      '/api/member/streak-checkin',
      {
        method: 'POST',
        body: JSON.stringify({ challengeTitle }),
      },
      token,
    ),

  // Admin Console
  getAdminOverview: (token: string) =>
    request<AdminOverviewData>('/api/admin/overview', {}, token),

  adminAddMember: (
    token: string,
    payload: {
      name: string;
      email: string;
      designation: string;
      collegeOrOrg: string;
      city: string;
      password?: string;
    },
  ) =>
    request<{ member: MemberAccount }>(
      '/api/admin/members',
      { method: 'POST', body: JSON.stringify(payload) },
      token,
    ),

  adminUpdateMember: (
    token: string,
    memberId: string,
    payload: Partial<MemberAccount>,
  ) =>
    request<{ member: MemberAccount }>(
      `/api/admin/members/${memberId}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token,
    ),

  adminAddPerformance: (
    token: string,
    memberId: string,
    payload: {
      type: PerformanceEntry['type'];
      title: string;
      detail: string;
      deltaPoints?: number;
      ratingValue?: number;
    },
  ) =>
    request<{ entry: PerformanceEntry; member: MemberAccount }>(
      `/api/admin/members/${memberId}/performance`,
      { method: 'POST', body: JSON.stringify(payload) },
      token,
    ),

  adminAddCommittee: (
    token: string,
    payload: Omit<CommitteeMember, 'id' | 'avatarInitials'>,
  ) =>
    request<{ committeeMember: CommitteeMember }>('/api/admin/committee', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, token),

  adminUpdateCommittee: (
    token: string,
    id: string,
    payload: Partial<CommitteeMember>,
  ) =>
    request<{ committeeMember: CommitteeMember }>(
      `/api/admin/committee/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token,
    ),

  adminDeleteCommittee: (token: string, id: string) =>
    request<{ deletedId: string }>(
      `/api/admin/committee/${id}`,
      { method: 'DELETE' },
      token,
    ),

  adminAddTask: (
    token: string,
    payload: {
      title: string;
      description: string;
      assigneeId: string;
      dueDate: string;
      points: number;
    },
  ) =>
    request<{ task: MemberTask }>('/api/admin/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, token),

  adminUpdateTask: (
    token: string,
    id: string,
    payload: Partial<MemberTask>,
  ) =>
    request<{ task: MemberTask }>(
      `/api/admin/tasks/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token,
    ),

  adminAddEvent: (
    token: string,
    payload: Omit<CommunityEvent, 'id'>,
  ) =>
    request<{ event: CommunityEvent }>('/api/admin/events', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, token),

  adminUpdateEvent: (
    token: string,
    id: string,
    payload: Partial<CommunityEvent>,
  ) =>
    request<{ event: CommunityEvent }>(
      `/api/admin/events/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token,
    ),

  adminAddAnnouncement: (
    token: string,
    payload: {
      title: string;
      category: Announcement['category'];
      pinned: boolean;
      summary: string;
      body: string;
    },
  ) =>
    request<{ announcement: Announcement }>('/api/admin/announcements', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, token),

  adminDeleteAnnouncement: (token: string, id: string) =>
    request<{ deletedId: string }>(
      `/api/admin/announcements/${id}`,
      { method: 'DELETE' },
      token,
    ),

  adminAddVaultDoc: (
    token: string,
    payload: Omit<CareerVaultDocument, 'id' | 'issuedDate'>,
  ) =>
    request<{ document: CareerVaultDocument }>('/api/admin/vault', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, token),

  adminUpdateVaultDoc: (
    token: string,
    id: string,
    payload: Partial<CareerVaultDocument>,
  ) =>
    request<{ document: CareerVaultDocument }>(
      `/api/admin/vault/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token,
    ),

  adminUpdatePasscode: (token: string, newPasscode: string) =>
    request<{ ok: boolean }>('/api/admin/system/passcode', {
      method: 'POST',
      body: JSON.stringify({ newPasscode }),
    }, token),

  adminExportRecords: (token: string) =>
    request<Record<string, unknown>>('/api/admin/export', {}, token),
};
