import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import {
  type AuthenticatedRequest,
  hashPassword,
  requireAdmin,
  requireAuth,
  signToken,
  verifyConstantTimeString,
  verifyPassword,
} from './server/auth.ts';
import { appendAuditLog, loadDatabase, saveDatabase } from './server/store.ts';
import type {
  Announcement,
  CareerVaultDocument,
  CommitteeMember,
  CommunityEvent,
  MemberAccount,
  MemberTask,
  PerformanceEntry,
} from './src/types/index.ts';

import { firebaseAdminAuth } from './server/firebaseAdmin.ts';

function sanitizeMember(m: MemberAccount & { passwordHash?: string; passwordSalt?: string }): MemberAccount {
  const { passwordHash: _ph, passwordSalt: _ps, ...clean } = m;
  return clean;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  // Ensure initial DB exists
  loadDatabase();

  // --- PUBLIC ROUTES ---
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'interactup-platform' });
  });

  app.get('/api/public/bootstrap', (_req, res) => {
    const db = loadDatabase();
    const leaderboard = db.members
      .filter((m) => m.status !== 'Probation')
      .map((m) => ({
        id: m.id,
        name: m.name,
        designation: m.designation,
        points: m.points,
        streakDays: m.streakDays,
        rating: m.rating,
        isDemo: m.isDemo,
      }))
      .sort((a, b) => b.points - a.points);

    res.json({
      initiatives: db.initiatives,
      events: db.events,
      announcements: db.announcements,
      committee: db.committee,
      gallery: db.gallery,
      circlePeers: db.circlePeers,
      startupOpportunities: db.startupOpportunities,
      mindNutrients: db.mindNutrients,
      leaderboard,
    });
  });

  app.post('/api/immersion/enquire', (req, res) => {
    const { institutionName, contactName, designation, email, phone, cohortSize, durationDays, notes } =
      req.body ?? {};

    if (!institutionName || typeof institutionName !== 'string' || institutionName.trim().length < 2) {
      res.status(400).json({ error: 'Please provide a valid institution or university name.' });
      return;
    }
    if (!contactName || typeof contactName !== 'string' || contactName.trim().length < 2) {
      res.status(400).json({ error: 'Please provide a contact person name.' });
      return;
    }
    if (!email || typeof email !== 'string' || !isValidEmail(email.trim())) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }

    const parsedCohort = Math.max(20, Math.min(500, Number(cohortSize) || 20));
    const parsedDays = Math.max(2, Math.min(7, Number(durationDays) || 3));
    // Official verified starting baseline: ₹3,000 / student / day
    const estimatedTotalInr = parsedCohort * parsedDays * 3000;

    const db = loadDatabase();
    const enquiry = {
      id: `enq-${Date.now()}`,
      institutionName: institutionName.trim(),
      contactName: contactName.trim(),
      designation: typeof designation === 'string' ? designation.trim() : 'Coordinator',
      email: email.trim().toLowerCase(),
      phone: typeof phone === 'string' ? phone.trim() : '',
      cohortSize: parsedCohort,
      durationDays: parsedDays,
      estimatedTotalInr,
      notes: typeof notes === 'string' ? notes.trim().slice(0, 1000) : '',
      submittedAt: new Date().toISOString(),
      status: 'New' as const,
    };
    db.immersionEnquiries.unshift(enquiry);
    appendAuditLog(db, enquiry.email, 'Submitted Immersion Enquiry', enquiry.institutionName);
    saveDatabase(db);

    res.status(201).json({ enquiry });
  });

  app.post('/api/speak-booth/sessions', (req, res) => {
    const { prompt, durationSeconds, transcript, wordCount, wpm, fillerCount, analysisMode } = req.body ?? {};
    if (!prompt || typeof prompt !== 'string') {
      res.status(400).json({ error: 'Speaking prompt is required.' });
      return;
    }
    const db = loadDatabase();
    const record = {
      id: `spk-${Date.now()}`,
      prompt: prompt.slice(0, 300),
      durationSeconds: Math.max(1, Math.min(60, Number(durationSeconds) || 30)),
      transcript: typeof transcript === 'string' ? transcript.slice(0, 2000) : '',
      wordCount: Math.max(0, Number(wordCount) || 0),
      wpm: Math.max(0, Number(wpm) || 0),
      fillerCount: Math.max(0, Number(fillerCount) || 0),
      analysisMode:
        analysisMode === 'Browser Speech Recognition'
          ? ('Browser Speech Recognition' as const)
          : ('Manual / Audio Timer Only' as const),
      createdAt: new Date().toISOString(),
    };
    db.speakSessions.unshift(record);
    if (db.speakSessions.length > 50) {
      db.speakSessions = db.speakSessions.slice(0, 50);
    }
    saveDatabase(db);
    res.status(201).json({ record });
  });

  // --- AUTHENTICATION ROUTES ---
  app.get('/api/auth/admin-status', (_req, res) => {
    const db = loadDatabase();
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      res.json({ configured: true, source: 'env' });
      return;
    }
    if (db.adminCredential) {
      res.json({ configured: true, source: 'claimed', adminEmail: db.adminCredential.email });
      return;
    }
    res.json({ configured: false, source: 'unclaimed' });
  });

  app.post('/api/auth/admin-setup', (req, res) => {
    const db = loadDatabase();
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0 || db.adminCredential) {
      res.status(409).json({ error: 'Administrator credentials are already configured.' });
      return;
    }

    const { email, name, passcode } = req.body ?? {};
    if (!email || typeof email !== 'string' || !isValidEmail(email.trim())) {
      res.status(400).json({ error: 'Please enter a valid administrator email.' });
      return;
    }
    if (!passcode || typeof passcode !== 'string' || passcode.length < 8) {
      res.status(400).json({ error: 'Administrator passcode must be at least 8 characters.' });
      return;
    }

    const { hash, salt } = hashPassword(passcode);
    db.adminCredential = {
      email: email.trim().toLowerCase(),
      name: typeof name === 'string' && name.trim() ? name.trim() : 'InteractUp Administrator',
      passwordHash: hash,
      passwordSalt: salt,
      claimedAt: new Date().toISOString(),
    };
    appendAuditLog(db, db.adminCredential.email, 'Claimed First-Run Admin Access', 'System Auth');
    saveDatabase(db);

    const token = signToken({
      userId: 'admin-root',
      email: db.adminCredential.email,
      name: db.adminCredential.name,
      role: 'admin',
      isDemo: false,
    });

    res.status(201).json({
      token,
      user: {
        id: 'admin-root',
        email: db.adminCredential.email,
        name: db.adminCredential.name,
        role: 'admin',
      },
    });
  });

  app.post('/api/auth/admin-login', (req, res) => {
    const { email, passcode } = req.body ?? {};
    if (!passcode || typeof passcode !== 'string') {
      res.status(400).json({ error: 'Administrator passcode is required.' });
      return;
    }
    const db = loadDatabase();
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();

    if (envPasscode.length > 0) {
      if (!verifyConstantTimeString(passcode, envPasscode)) {
        res.status(401).json({ error: 'Invalid administrator passcode.' });
        return;
      }
      const adminEmail = typeof email === 'string' && email.trim() ? email.trim().toLowerCase() : 'admin@interactup.in';
      const token = signToken({
        userId: 'admin-root',
        email: adminEmail,
        name: 'InteractUp Administrator',
        role: 'admin',
      });
      res.json({
        token,
        user: {
          id: 'admin-root',
          email: adminEmail,
          name: 'InteractUp Administrator',
          role: 'admin',
        },
      });
      return;
    }

    if (!db.adminCredential) {
      res.status(400).json({ error: 'Admin access has not been claimed yet. Complete first-run setup first.' });
      return;
    }

    if (
      typeof email === 'string' &&
      email.trim().length > 0 &&
      email.trim().toLowerCase() !== db.adminCredential.email
    ) {
      res.status(401).json({ error: 'Invalid administrator email or passcode.' });
      return;
    }

    if (!verifyPassword(passcode, db.adminCredential.passwordHash, db.adminCredential.passwordSalt)) {
      res.status(401).json({ error: 'Invalid administrator email or passcode.' });
      return;
    }

    const token = signToken({
      userId: 'admin-root',
      email: db.adminCredential.email,
      name: db.adminCredential.name,
      role: 'admin',
    });

    res.json({
      token,
      user: {
        id: 'admin-root',
        email: db.adminCredential.email,
        name: db.adminCredential.name,
        role: 'admin',
      },
    });
  });

  app.post('/api/auth/demo-member', (_req, res) => {
    const db = loadDatabase();
    const demoMember = db.members.find((m) => m.id === 'mem-demo-1') || db.members[0];
    if (!demoMember) {
      res.status(404).json({ error: 'Demo member profile unavailable.' });
      return;
    }
    const token = signToken({
      userId: demoMember.id,
      email: demoMember.email,
      name: demoMember.name,
      role: 'member',
      isDemo: true,
    });
    res.json({
      token,
      user: sanitizeMember(demoMember),
    });
  });

  // Firebase member sign-in / registration session exchange.
  // The client must send a Firebase ID token in the Authorization header.
  app.post('/api/auth/firebase-session', async (req, res) => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader?.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Firebase authentication token missing.' });
        return;
      }

      const idToken = authHeader.slice('Bearer '.length).trim();
      if (!idToken) {
        res.status(401).json({ error: 'Firebase authentication token missing.' });
        return;
      }

      const decoded = await firebaseAdminAuth.verifyIdToken(idToken);

      if (!decoded.uid || !decoded.email) {
        res.status(401).json({ error: 'Invalid Firebase account.' });
        return;
      }

      const normalizedEmail = decoded.email.trim().toLowerCase();
      if (!isValidEmail(normalizedEmail)) {
        res.status(401).json({ error: 'A valid Firebase email is required.' });
        return;
      }

      const db = loadDatabase();

      // Keep administrator authentication separate from member authentication.
      if (db.adminCredential?.email?.toLowerCase() === normalizedEmail) {
        res.status(403).json({
          error: 'This email is reserved for administrator access. Use Admin Login.',
        });
        return;
      }

      let member = db.members.find(
        (item) => item.email.toLowerCase() === normalizedEmail
      );

      if (!member) {
        const profile = req.body ?? {};
        const displayName =
          typeof profile.name === 'string' && profile.name.trim()
            ? profile.name.trim().slice(0, 100)
            : typeof decoded.name === 'string' && decoded.name.trim()
              ? decoded.name.trim().slice(0, 100)
              : normalizedEmail.split('@')[0];

        const newMember = {
          id: `mem-${Date.now()}`,
          name: displayName,
          email: normalizedEmail,
          role: 'member' as const,
          designation: 'Community Member',
          collegeOrOrg:
            typeof profile.collegeOrOrg === 'string' && profile.collegeOrOrg.trim()
              ? profile.collegeOrOrg.trim().slice(0, 120)
              : 'Independent Learner',
          city:
            typeof profile.city === 'string' && profile.city.trim()
              ? profile.city.trim().slice(0, 80)
              : 'India',
          joinedDate: new Date().toISOString().slice(0, 10),
          status: 'Active' as const,
          points: 100,
          streakDays: 1,
          rating: 4.5,
          demeritsCount: 0,
          skills: ['Communication'],
          goals: ['Build speaking consistency'],
          bio: 'InteractUp community member.',
          isDemo: false,
        };

        db.members.push(newMember);
        appendAuditLog(db, normalizedEmail, 'Registered Member Account', displayName);
        saveDatabase(db);
        member = newMember;
      }

      const token = signToken({
        userId: member.id,
        email: member.email,
        name: member.name,
        role: 'member',
        isDemo: false,
      });

      res.json({
        token,
        user: sanitizeMember(member),
      });
    } catch (error) {
      console.error('Firebase session verification failed:', error);
      res.status(401).json({
        error: 'Firebase authentication failed. Please sign in again.',
      });
    }
  });

  app.post('/api/auth/register', (req, res) => {
    const { name, email, password, collegeOrOrg, city } = req.body ?? {};
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ error: 'Full name is required.' });
      return;
    }
    if (!email || typeof email !== 'string' || !isValidEmail(email.trim())) {
      res.status(400).json({ error: 'A valid email address is required.' });
      return;
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }

    const db = loadDatabase();
    const normalizedEmail = email.trim().toLowerCase();
    if (db.members.some((m) => m.email.toLowerCase() === normalizedEmail)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const { hash, salt } = hashPassword(password);
    const newMember = {
      id: `mem-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      role: 'member' as const,
      designation: 'Community Member',
      collegeOrOrg: typeof collegeOrOrg === 'string' && collegeOrOrg.trim() ? collegeOrOrg.trim() : 'Independent Learner',
      city: typeof city === 'string' && city.trim() ? city.trim() : 'India',
      joinedDate: new Date().toISOString().slice(0, 10),
      status: 'Active' as const,
      points: 100,
      streakDays: 1,
      rating: 4.5,
      demeritsCount: 0,
      skills: ['Communication'],
      goals: ['Build speaking consistency'],
      bio: 'InteractUp community member.',
      isDemo: false,
      passwordHash: hash,
      passwordSalt: salt,
    };
    db.members.push(newMember);
    appendAuditLog(db, newMember.email, 'Registered Member Account', newMember.name);
    saveDatabase(db);

    const token = signToken({
      userId: newMember.id,
      email: newMember.email,
      name: newMember.name,
      role: 'member',
      isDemo: false,
    });

    res.status(201).json({ token, user: sanitizeMember(newMember) });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body ?? {};
    if (!email || typeof email !== 'string' || !password || typeof password !== 'string') {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const db = loadDatabase();
    const member = db.members.find((m) => m.email.toLowerCase() === email.trim().toLowerCase());
    if (!member || !member.passwordHash || !member.passwordSalt) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    if (!verifyPassword(password, member.passwordHash, member.passwordSalt)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = signToken({
      userId: member.id,
      email: member.email,
      name: member.name,
      role: member.role,
      isDemo: member.isDemo,
    });
    res.json({ token, user: sanitizeMember(member) });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    if (req.user?.role === 'admin' && req.user.userId === 'admin-root') {
      res.json({
        user: {
          id: 'admin-root',
          name: req.user.name,
          email: req.user.email,
          role: 'admin',
        },
      });
      return;
    }
    const member = db.members.find((m) => m.id === req.user?.userId);
    if (!member) {
      res.status(404).json({ error: 'Member profile not found.' });
      return;
    }
    res.json({ user: sanitizeMember(member) });
  });

  // --- MEMBER PORTAL ROUTES (Auth Protected & Ownership Scoped) ---
  app.get('/api/member/dashboard', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const userId = req.user!.userId;
    const member =
      db.members.find((m) => m.id === userId) ||
      (req.user!.role === 'admin' ? db.members[0] : undefined);

    if (!member) {
      res.status(404).json({ error: 'Member record not found.' });
      return;
    }

    const effectiveId = member.id;
    const tasks = db.tasks.filter((t) => t.assigneeId === effectiveId);
    const performance = db.performance.filter((p) => p.memberId === effectiveId);
    const careerVault = db.careerVault.filter((doc) => {
      if (req.user!.role === 'admin') return true;
      if (doc.ownerId === effectiveId) return true;
      return doc.visibility === 'Board & Alumni';
    });
    const logs = db.auditLogs.filter((l) => l.actor === member.email || l.target === member.name).slice(0, 15);
    const leaderboard = db.members
      .map((m) => ({
        id: m.id,
        name: m.name,
        designation: m.designation,
        points: m.points,
        streakDays: m.streakDays,
        rating: m.rating,
        isDemo: m.isDemo,
      }))
      .sort((a, b) => b.points - a.points);

    res.json({
      profile: sanitizeMember(member),
      tasks,
      performance,
      careerVault,
      logs,
      leaderboard,
    });
  });

  app.patch('/api/member/tasks/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const task = db.tasks.find((t) => t.id === req.params.id);
    if (!task) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }
    if (req.user!.role !== 'admin' && task.assigneeId !== req.user!.userId) {
      res.status(403).json({ error: 'You can only update tasks assigned to your profile.' });
      return;
    }
    const { status } = req.body ?? {};
    if (status !== 'Pending' && status !== 'In Progress' && status !== 'Completed') {
      res.status(400).json({ error: 'Invalid task status.' });
      return;
    }
    const prevStatus = task.status;
    task.status = status;

    if (prevStatus !== 'Completed' && status === 'Completed') {
      const member = db.members.find((m) => m.id === task.assigneeId);
      if (member) {
        member.points += task.points;
        db.performance.unshift({
          id: `perf-${Date.now()}`,
          memberId: member.id,
          type: 'Points',
          title: `Completed: ${task.title}`,
          detail: 'Points credited automatically upon task completion.',
          deltaPoints: task.points,
          createdAt: new Date().toISOString().slice(0, 10),
          issuedBy: 'Member Task System',
        });
      }
    }
    appendAuditLog(db, req.user!.email, `Updated task status to ${status}`, task.title);
    saveDatabase(db);
    res.json({ task });
  });

  app.patch('/api/member/profile', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const member = db.members.find((m) => m.id === req.user!.userId);
    if (!member) {
      res.status(404).json({ error: 'Member profile not found.' });
      return;
    }
    const { collegeOrOrg, city, bio, skills, goals } = req.body ?? {};
    if (typeof collegeOrOrg === 'string' && collegeOrOrg.trim()) member.collegeOrOrg = collegeOrOrg.trim().slice(0, 120);
    if (typeof city === 'string' && city.trim()) member.city = city.trim().slice(0, 80);
    if (typeof bio === 'string') member.bio = bio.trim().slice(0, 400);
    if (Array.isArray(skills)) {
      member.skills = skills.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 12);
    }
    if (Array.isArray(goals)) {
      member.goals = goals.filter((g): g is string => typeof g === 'string' && g.trim().length > 0).slice(0, 10);
    }
    appendAuditLog(db, member.email, 'Updated Personal Profile', member.name);
    saveDatabase(db);
    res.json({ profile: sanitizeMember(member) });
  });

  
app.post('/api/member/streak-checkin', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = loadDatabase();
  const member = db.members.find((m) => m.id === req.user!.userId);

  if (!member) {
    res.status(404).json({ error: 'Member record not found.' });
    return;
  }

  const today = new Date().toISOString().slice(0, 10);

  const alreadyCheckedIn = db.performance.some(
    (entry) =>
      entry.memberId === member.id &&
      entry.type === 'Points' &&
      entry.issuedBy === 'Streak Arena' &&
      entry.createdAt === today
  );

  if (alreadyCheckedIn) {
    res.status(409).json({
      error: 'You have already completed your Streak Arena check-in today.',
    });
    return;
  }

  const { challengeTitle } = req.body ?? {};

  member.streakDays += 1;
  member.points += 50;

  db.performance.unshift({
    id: `perf-${Date.now()}`,
    memberId: member.id,
    type: 'Points',
    title: `Streak Check-in: ${
      typeof challengeTitle === 'string'
        ? challengeTitle.slice(0, 80)
        : 'Daily Action'
    }`,
    detail: `Streak extended to ${member.streakDays} days.`,
    deltaPoints: 50,
    createdAt: today,
    issuedBy: 'Streak Arena',
  });

  appendAuditLog(
    db,
    member.email,
    'Completed Streak Check-in',
    `${member.streakDays} days`
  );

  saveDatabase(db);

  res.json({ profile: sanitizeMember(member) });
});

  // --- ADMIN MASTER CONSOLE ROUTES (Admin Role Enforced Server-Side) ---
  app.get('/api/admin/overview', requireAuth, requireAdmin, (_req, res) => {
    const db = loadDatabase();
    res.json({
      members: db.members.map(sanitizeMember),
      tasks: db.tasks,
      performance: db.performance,
      committee: db.committee,
      events: db.events,
      announcements: db.announcements,
      careerVault: db.careerVault,
      immersionEnquiries: db.immersionEnquiries,
      auditLogs: db.auditLogs,
      lastSyncedAt: db.lastSyncedAt,
      adminConfigSource: (process.env.ADMIN_PASSCODE || '').trim() ? 'env' : 'claimed',
    });
  });

  app.post('/api/admin/members', requireAuth, requireAdmin, (req: AuthenticatedRequest, res) => {
    const { name, email, designation, collegeOrOrg, city, password } = req.body ?? {};
    if (!name || typeof name !== 'string' || !email || typeof email !== 'string' || !isValidEmail(email.trim())) {
      res.status(400).json({ error: 'Valid name and email are required.' });
      return;
    }
    const db = loadDatabase();
    const normalizedEmail = email.trim().toLowerCase();
    if (db.members.some((m) => m.email.toLowerCase() === normalizedEmail)) {
      res.status(409).json({ error: 'Member email already exists.' });
      return;
    }
    const initialPass = typeof password === 'string' && password.length >= 6 ? password : 'InteractUp2026!';
    const { hash, salt } = hashPassword(initialPass);
    const newMember = {
      id: `mem-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      role: 'member' as const,
      designation: typeof designation === 'string' && designation.trim() ? designation.trim() : 'Community Member',
      collegeOrOrg: typeof collegeOrOrg === 'string' && collegeOrOrg.trim() ? collegeOrOrg.trim() : 'Partner Campus',
      city: typeof city === 'string' && city.trim() ? city.trim() : 'New Delhi',
      joinedDate: new Date().toISOString().slice(0, 10),
      status: 'Active' as const,
      points: 0,
      streakDays: 0,
      rating: 4.5,
      demeritsCount: 0,
      skills: [],
      goals: [],
      bio: 'Added by InteractUp Administrator.',
      isDemo: false,
      passwordHash: hash,
      passwordSalt: salt,
    };
    db.members.push(newMember);
    appendAuditLog(db, req.user!.email, 'Added Member', newMember.name);
    saveDatabase(db);
    res.status(201).json({ member: sanitizeMember(newMember) });
  });

  app.patch('/api/admin/members/:id', requireAuth, requireAdmin, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const member = db.members.find((m) => m.id === req.params.id);
    if (!member) {
      res.status(404).json({ error: 'Member not found.' });
      return;
    }
    const { name, designation, collegeOrOrg, city, status, rating } = req.body ?? {};
    if (typeof name === 'string' && name.trim()) member.name = name.trim();
    if (typeof designation === 'string' && designation.trim()) member.designation = designation.trim();
    if (typeof collegeOrOrg === 'string' && collegeOrOrg.trim()) member.collegeOrOrg = collegeOrOrg.trim();
    if (typeof city === 'string' && city.trim()) member.city = city.trim();
    if (status === 'Active' || status === 'Probation' || status === 'Alumni') member.status = status;
    if (typeof rating === 'number' && rating >= 1 && rating <= 5) member.rating = Number(rating.toFixed(1));
    appendAuditLog(db, req.user!.email, 'Updated Member Profile', member.name);
    saveDatabase(db);
    res.json({ member: sanitizeMember(member) });
  });

  app.post('/api/admin/members/:id/performance', requireAuth, requireAdmin, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const member = db.members.find((m) => m.id === req.params.id);
    if (!member) {
      res.status(404).json({ error: 'Member not found.' });
      return;
    }
    const { type, title, detail, deltaPoints, ratingValue } = req.body ?? {};
    const validTypes: PerformanceEntry['type'][] = ['Points', 'Appreciation', 'Demerit', 'Warning', 'Rating'];
    if (!validTypes.includes(type) || !title || typeof title !== 'string') {
      res.status(400).json({ error: 'Valid performance type and title are required.' });
      return;
    }
    const entry: PerformanceEntry = {
      id: `perf-${Date.now()}`,
      memberId: member.id,
      type,
      title: title.trim(),
      detail: typeof detail === 'string' ? detail.trim() : '',
      deltaPoints: typeof deltaPoints === 'number' ? deltaPoints : undefined,
      ratingValue: typeof ratingValue === 'number' ? ratingValue : undefined,
      createdAt: new Date().toISOString().slice(0, 10),
      issuedBy: req.user!.name,
    };
    if (typeof entry.deltaPoints === 'number') {
      member.points = Math.max(0, member.points + entry.deltaPoints);
    }
    if (type === 'Demerit') {
      member.demeritsCount += 1;
    }
    if (type === 'Rating' && typeof entry.ratingValue === 'number') {
      member.rating = Math.min(5, Math.max(1, Number(entry.ratingValue.toFixed(1))));
    }
    db.performance.unshift(entry);
    appendAuditLog(db, req.user!.email, `Recorded ${type}`, `${member.name}: ${entry.title}`);
    saveDatabase(db);
    res.status(201).json({ entry, member: sanitizeMember(member) });
  });

  app.post('/api/admin/committee', requireAuth, requireAdmin, (req: AuthenticatedRequest, res) => {
    const { name, role, department, tenure, responsibilities, bio, isPlaceholder } = req.body ?? {};
    if (!name || !role || !department || !tenure) {
      res.status(400).json({ error: 'Name, role, department, and tenure are required.' });
      return;
    }
    const db = loadDatabase();
    const item: CommitteeMember = {
      id: `ncc-${Date.now()}`,
      name: String(name).trim(),
      role: String(role).trim(),
      department: String(department).trim(),
      tenure: String(tenure).trim(),
      responsibilities: Array.isArray(responsibilities)
        ? responsibilities.map(String).filter(Boolean)
        : String(responsibilities || '')
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
      bio: typeof bio === 'string' ? bio.trim() : '',
      isPlaceholder: Boolean(isPlaceholder),
      avatarInitials: String(name)
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() || 'I')
        .join(''),
    };
    db.committee.unshift(item);
    appendAuditLog(db, req.user!.email, 'Added Committee Member', item.name);
    saveDatabase(db);
    res.status(201).json({ committeeMember: item });
  });

  app.patch('/api/admin/committee/:id', requireAuth, requireAdmin, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const item = db.committee.find((c) => c.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Committee member not found.' });
      return;
    }
    const { name, role, department, tenure, bio, isPlaceholder } = req.body ?? {};
    if (typeof name === 'string' && name.trim()) {
      item.name = name.trim();
      item.avatarInitials = item.name
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() || 'I')
        .join('');
    }
    if (typeof role === 'string' && role.trim()) item.role = role.trim();
    if (typeof department === 'string' && department.trim()) item.department = department.trim();
    if (typeof tenure === 'string' && tenure.trim()) item.tenure = tenure.trim();
    if (typeof bio === 'string') item.bio = bio.trim();
    if (typeof isPlaceholder === 'boolean') item.isPlaceholder = isPlaceholder;
    appendAuditLog(db, req.user!.email, 'Updated Committee Member', item.name);
    saveDatabase(db);
    res.json({ committeeMember: item });
  });

  app.delete('/api/admin/committee/:id', requireAuth, requireAdmin, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const idx = db.committee.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Committee member not found.' });
      return;
    }
    const [removed] = db.committee.splice(idx, 1);
    appendAuditLog(db, req.user!.email, 'Removed Committee Member', removed.name);
    saveDatabase(db);
    res.json({ deletedId: removed.id });
  });

  app.post('/api/admin/tasks', requireAuth, requireAdmin, (req: AuthenticatedRequest, res) => {
    const { title, description, assigneeId, dueDate, points } = req.body ?? {};
    if (!title || !assigneeId || !dueDate) {
      res.status(400).json({ error: 'Title, assignee, and due date are required.' });
      return;
    }
    const db = loadDatabase();
    const task: MemberTask = {
      id: `task-${Date.now()}`,
      title: String(title).trim(),
      description: typeof description === 'string' ? description.trim() : '',
      assigneeId: String(assigneeId),
      dueDate: String(dueDate),
      points: Math.max(10, Number(points) || 50),
      status: 'Pending',
    };
    db.tasks.unshift(task);
    appendAuditLog(db, req.user!.email, 'Assigned Task', task.title);
    saveDatabase(db);
    res.status(201).json({ task });
  });

  app.patch('/api/admin/tasks/:id', requireAuth, requireAdmin, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const task = db.tasks.find((t) => t.id === req.params.id);
    if (!task) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }
    const { title, dueDate, status, points } = req.body ?? {};
    if (typeof title === 'string' && title.trim()) task.title = title.trim();
    if (typeof dueDate === 'string' && dueDate.trim()) task.dueDate = dueDate.trim();
    if (status === 'Pending' || status === 'In Progress' || status === 'Completed') task.status = status;
    if (typeof points === 'number') task.points = points;
    appendAuditLog(db, req.user!.email, 'Updated Task', task.title);
    saveDatabase(db);
    res.json({ task });
  });

  app.post('/api/admin/events', requireAuth, requireAdmin, (req: AuthenticatedRequest, res) => {
    const { title, category, status, dateLabel, location, description } = req.body ?? {};
    if (!title || !category || !dateLabel) {
      res.status(400).json({ error: 'Title, category, and date label are required.' });
      return;
    }
    const db = loadDatabase();
    const evt: CommunityEvent = {
      id: `evt-${Date.now()}`,
      title: String(title).trim(),
      category,
      status: status || 'Upcoming',
      dateLabel: String(dateLabel).trim(),
      location: typeof location === 'string' && location.trim() ? location.trim() : 'Online',
      description: typeof description === 'string' ? description.trim() : '',
      isDemoSchedule: false,
    };
    db.events.unshift(evt);
    appendAuditLog(db, req.user!.email, 'Created Event', evt.title);
    saveDatabase(db);
    res.status(201).json({ event: evt });
  });

  app.patch('/api/admin/events/:id', requireAuth, requireAdmin, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const evt = db.events.find((e) => e.id === req.params.id);
    if (!evt) {
      res.status(404).json({ error: 'Event not found.' });
      return;
    }
    const { title, status, dateLabel, location, description } = req.body ?? {};
    if (typeof title === 'string' && title.trim()) evt.title = title.trim();
    if (status === 'Upcoming' || status === 'Ongoing' || status === 'Past') evt.status = status;
    if (typeof dateLabel === 'string' && dateLabel.trim()) evt.dateLabel = dateLabel.trim();
    if (typeof location === 'string' && location.trim()) evt.location = location.trim();
    if (typeof description === 'string') evt.description = description.trim();
    appendAuditLog(db, req.user!.email, 'Updated Event', evt.title);
    saveDatabase(db);
    res.json({ event: evt });
  });

  app.post('/api/admin/announcements', requireAuth, requireAdmin, (req: AuthenticatedRequest, res) => {
    const { title, category, pinned, summary, body } = req.body ?? {};
    if (!title || !summary) {
      res.status(400).json({ error: 'Title and summary are required.' });
      return;
    }
    const db = loadDatabase();
    const ann: Announcement = {
      id: `ann-${Date.now()}`,
      title: String(title).trim(),
      category: category || 'Community',
      dateLabel: new Date().toISOString().slice(0, 10),
      pinned: Boolean(pinned),
      summary: String(summary).trim(),
      body: typeof body === 'string' && body.trim() ? body.trim() : String(summary).trim(),
    };
    db.announcements.unshift(ann);
    appendAuditLog(db, req.user!.email, 'Published Announcement', ann.title);
    saveDatabase(db);
    res.status(201).json({ announcement: ann });
  });

  app.delete('/api/admin/announcements/:id', requireAuth, requireAdmin, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const idx = db.announcements.findIndex((a) => a.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Announcement not found.' });
      return;
    }
    const [removed] = db.announcements.splice(idx, 1);
    appendAuditLog(db, req.user!.email, 'Deleted Announcement', removed.title);
    saveDatabase(db);
    res.json({ deletedId: removed.id });
  });

  app.post('/api/admin/vault', requireAuth, requireAdmin, (req: AuthenticatedRequest, res) => {
    const { ownerId, type, title, referenceCode, visibility, summary, issuer } = req.body ?? {};
    if (!ownerId || !type || !title) {
      res.status(400).json({ error: 'Owner, document type, and title are required.' });
      return;
    }
    const db = loadDatabase();
    const doc: CareerVaultDocument = {
      id: `cv-${Date.now()}`,
      ownerId: String(ownerId),
      type,
      title: String(title).trim(),
      referenceCode:
        typeof referenceCode === 'string' && referenceCode.trim()
          ? referenceCode.trim()
          : `IU-${Date.now().toString().slice(-6)}`,
      issuedDate: new Date().toISOString().slice(0, 10),
      visibility: visibility || 'Owner Only',
      summary: typeof summary === 'string' ? summary.trim() : '',
      issuer: typeof issuer === 'string' && issuer.trim() ? issuer.trim() : 'InteractUp Administration',
    };
    db.careerVault.unshift(doc);
    appendAuditLog(db, req.user!.email, 'Issued Career Vault Document', doc.title);
    saveDatabase(db);
    res.status(201).json({ document: doc });
  });

  app.patch('/api/admin/vault/:id', requireAuth, requireAdmin, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const doc = db.careerVault.find((d) => d.id === req.params.id);
    if (!doc) {
      res.status(404).json({ error: 'Document not found.' });
      return;
    }
    const { visibility, title, summary } = req.body ?? {};
    if (visibility === 'Owner Only' || visibility === 'Shared With Member' || visibility === 'Board & Alumni') {
      doc.visibility = visibility;
    }
    if (typeof title === 'string' && title.trim()) doc.title = title.trim();
    if (typeof summary === 'string') doc.summary = summary.trim();
    appendAuditLog(db, req.user!.email, 'Updated Vault Visibility/Record', doc.title);
    saveDatabase(db);
    res.json({ document: doc });
  });

  app.post('/api/admin/system/passcode', requireAuth, requireAdmin, (req: AuthenticatedRequest, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      res.status(400).json({
        error: 'Passcode is controlled by environment secret ADMIN_PASSCODE. Update it in Secrets settings.',
      });
      return;
    }
    const { newPasscode } = req.body ?? {};
    if (!newPasscode || typeof newPasscode !== 'string' || newPasscode.length < 8) {
      res.status(400).json({ error: 'New passcode must be at least 8 characters.' });
      return;
    }
    const db = loadDatabase();
    if (!db.adminCredential) {
      res.status(400).json({ error: 'Admin credential record not initialized.' });
      return;
    }
    const { hash, salt } = hashPassword(newPasscode);
    db.adminCredential.passwordHash = hash;
    db.adminCredential.passwordSalt = salt;
    appendAuditLog(db, req.user!.email, 'Rotated Admin Passcode', 'System Auth');
    saveDatabase(db);
    res.json({ ok: true });
  });

  app.get('/api/admin/export', requireAuth, requireAdmin, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const exportPayload = {
      exportedAt: new Date().toISOString(),
      exportedBy: req.user!.email,
      members: db.members.map(sanitizeMember),
      committee: db.committee,
      events: db.events,
      announcements: db.announcements,
      tasks: db.tasks,
      performance: db.performance,
      careerVault: db.careerVault,
      immersionEnquiries: db.immersionEnquiries,
    };
    appendAuditLog(db, req.user!.email, 'Exported Platform Records', 'JSON Backup');
    saveDatabase(db);
    res.json(exportPayload);
  });

  // --- VITE / STATIC SERVING ---
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`InteractUp server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start InteractUp server:', err);
  process.exit(1);
});
