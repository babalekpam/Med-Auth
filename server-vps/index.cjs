'use strict';

// ─────────────────────────────────────────────────────────────────────────────
// ARGILETTE MedAuth — Production Server
// Fixes applied:
//   [1]  auth middleware on all protected routes
//   [2]  every DB query scoped to req.user.practiceId
//   [3]  authorizations persisted in DB with practiceId
//   [4]  analytics computed from real per-tenant data
//   [5]  invite creates real user under same practiceId
//   [6]  AI routes protected by auth middleware
//   [7]  DB stored at /opt/medauth/db.json (survives reboots)
//   [8]  CORS locked to app.track-med.com
//   [9]  email via Resend API (not Zoho SMTP)
//   [10] owner routes use separate OWNER_SECRET (unchanged, already correct)
//   [11] password reset tokens stored per-user, expire in 1 hour
//   [12] rate limit on auth endpoints (basic)
// ─────────────────────────────────────────────────────────────────────────────

const express   = require('express');
const bcrypt    = require('bcryptjs');
const jwt       = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const fs        = require('fs');
const crypto    = require('crypto');

const app = express();

// ── ENV ───────────────────────────────────────────────────────────────────────
const PORT         = process.env.PORT || 3000;
const JWT_SECRET   = process.env.JWT_SECRET   || 'change-me-in-production';
const OWNER_SECRET = process.env.OWNER_SECRET || 'change-me-owner-secret';
const OWNER_EMAIL  = process.env.OWNER_EMAIL  || 'info@track-med.com';
const OWNER_PASS   = process.env.OWNER_PASSWORD || 'TrackMed2025!';
const RESEND_KEY   = process.env.RESEND_API_KEY || '';
const ANTHROPIC_KEY= process.env.ANTHROPIC_API_KEY || '';
const OPENAI_KEY   = process.env.OPENAI_API_KEY || '';
const APP_URL      = process.env.APP_URL || 'https://app.track-med.com';
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || 'https://app.track-med.com';

// ── DB ────────────────────────────────────────────────────────────────────────
// [FIX 7] Persistent path — /tmp is wiped on reboot
const DB_FILE = '/opt/medauth/db.json';

let DB = { users: {}, practices: {}, authorizations: {}, resetTokens: {} };

try {
  if (fs.existsSync(DB_FILE)) {
    const raw = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    // Merge so new top-level keys survive upgrades
    DB = { ...DB, ...raw };
    console.log(`[DB] Loaded: ${Object.keys(DB.users).length} users, ${Object.keys(DB.practices).length} practices, ${Object.keys(DB.authorizations).length} auths`);
  } else {
    console.log('[DB] Fresh database — no file found, starting clean.');
  }
} catch(e) { console.error('[DB] Load error:', e.message); }

function saveDB() {
  try { fs.writeFileSync(DB_FILE, JSON.stringify(DB, null, 2)); }
  catch(e) { console.error('[DB] Save error:', e.message); }
}

// ── CORS ──────────────────────────────────────────────────────────────────────
// [FIX 8] Lock to your frontend domain only
app.use((req, res, next) => {
  const origin = req.headers.origin;
  // Allow your production frontend + localhost for dev
  const allowed = [ALLOWED_ORIGIN, 'http://localhost:5173', 'http://localhost:3000'];
  if (origin && allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();
  next();
});

app.use(express.json({ limit: '1mb' }));

// ── RATE LIMITING (simple in-memory) ──────────────────────────────────────────
// [FIX 12] Prevent brute-force on auth endpoints
const attempts = {};
function rateLimit(windowMs = 60000, max = 10) {
  return (req, res, next) => {
    const key = req.ip;
    const now = Date.now();
    if (!attempts[key]) attempts[key] = [];
    attempts[key] = attempts[key].filter(t => now - t < windowMs);
    if (attempts[key].length >= max) {
      return res.status(429).json({ error: 'Too many requests. Please wait.' });
    }
    attempts[key].push(now);
    next();
  };
}
const authLimit = rateLimit(60000, 10); // 10 attempts per minute per IP

// ── AUTH MIDDLEWARE ───────────────────────────────────────────────────────────
// [FIX 1] Single reusable middleware — attaches req.user to every protected route
function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authorization required' });
  }
  const token = header.replace('Bearer ', '').trim();
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = DB.users[decoded.id];
    if (!user) return res.status(401).json({ error: 'User not found' });
    // Attach full user object — practiceId is the isolation key
    req.user = user;
    next();
  } catch(e) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// Owner-only middleware (separate secret)
function ownerAuth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '').trim();
  if (!token) return res.status(401).json({ error: 'Owner token required' });
  try {
    jwt.verify(token, OWNER_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid owner token' });
  }
}

// ── EMAIL (Resend) ────────────────────────────────────────────────────────────
// [FIX 9] Use Resend API instead of Zoho SMTP
async function sendEmail({ to, subject, html }) {
  if (!RESEND_KEY) { console.log('[Email] No RESEND_API_KEY, skipping:', subject); return; }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'Track-Med MedAuth <info@track-med.com>', to, subject, html })
    });
    if (!res.ok) console.error('[Email] Resend error:', await res.text());
  } catch(e) { console.error('[Email] Send failed:', e.message); }
}

function welcomeHtml(firstName, practiceName) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#0c1a2e;padding:28px;text-align:center">
        <h1 style="color:#fff;margin:0;font-size:22px">ARGILETTE MedAuth</h1>
        <p style="color:#60a5fa;margin:6px 0 0;font-size:13px">Prior Authorization Platform</p>
      </div>
      <div style="background:#fff;padding:40px">
        <h2 style="color:#0f172a">Welcome, ${firstName}!</h2>
        <p style="color:#475569">Your account for <strong>${practiceName}</strong> is ready. Start submitting prior authorizations with AI-powered risk analysis.</p>
        <div style="text-align:center;margin:32px 0">
          <a href="${APP_URL}" style="background:#1d4ed8;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:700;font-size:15px">Access Dashboard</a>
        </div>
        <p style="color:#94a3b8;font-size:12px">Questions? <a href="mailto:info@track-med.com">info@track-med.com</a></p>
      </div>
    </div>`;
}

function resetHtml(firstName, resetUrl) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#0c1a2e;padding:28px;text-align:center">
        <h1 style="color:#fff;margin:0;font-size:22px">ARGILETTE MedAuth</h1>
      </div>
      <div style="background:#fff;padding:40px">
        <h2 style="color:#0f172a">Reset Your Password</h2>
        <p style="color:#475569">Hi ${firstName}, click below to reset your password. This link expires in 1 hour.</p>
        <div style="text-align:center;margin:32px 0">
          <a href="${resetUrl}" style="background:#dc2626;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:700">Reset Password</a>
        </div>
        <p style="color:#94a3b8;font-size:12px">If you didn't request this, ignore this email.</p>
      </div>
    </div>`;
}

function inviteHtml(practiceName, inviterName, inviteUrl) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#0c1a2e;padding:28px;text-align:center">
        <h1 style="color:#fff;margin:0;font-size:22px">ARGILETTE MedAuth</h1>
      </div>
      <div style="background:#fff;padding:40px">
        <h2 style="color:#0f172a">You've been invited!</h2>
        <p style="color:#475569"><strong>${inviterName}</strong> has invited you to join <strong>${practiceName}</strong> on ARGILETTE MedAuth.</p>
        <div style="text-align:center;margin:32px 0">
          <a href="${inviteUrl}" style="background:#1d4ed8;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:700">Accept Invitation</a>
        </div>
      </div>
    </div>`;
}

// ─────────────────────────────────────────────────────────────────────────────
// PUBLIC ROUTES
// ─────────────────────────────────────────────────────────────────────────────

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    version: '3.0.0',
    users: Object.keys(DB.users).length,
    practices: Object.keys(DB.practices).length,
    authorizations: Object.keys(DB.authorizations).length,
    ts: new Date().toISOString()
  });
});

// ── REGISTER ──────────────────────────────────────────────────────────────────
app.post('/api/register', authLimit, async (req, res) => {
  try {
    const { email, password, firstName, lastName, practiceName } = req.body;
    if (!email || !password || !practiceName || !firstName || !lastName)
      return res.status(400).json({ error: 'Missing required fields: email, password, firstName, lastName, practiceName' });
    if (password.length < 8)
      return res.status(400).json({ error: 'Password must be at least 8 characters' });

    const emailLower = email.toLowerCase().trim();
    if (Object.values(DB.users).find(u => u.email === emailLower))
      return res.status(400).json({ error: 'Email already registered' });

    const hash = await bcrypt.hash(password, 12);
    const practiceId = uuidv4();
    const userId = uuidv4();

    // [FIX 2] practiceId stored on both practice and user
    DB.practices[practiceId] = {
      id: practiceId,
      name: practiceName,
      plan: 'trial',
      ownerId: userId,
      createdAt: new Date().toISOString(),
      settings: { defaultUrgency: 'standard', notifyOnDenial: true }
    };
    DB.users[userId] = {
      id: userId,
      email: emailLower,
      passwordHash: hash,
      firstName,
      lastName,
      role: 'admin',
      practiceId,  // ← tenant key
      createdAt: new Date().toISOString()
    };
    saveDB();

    await sendEmail({ to: emailLower, subject: 'Welcome to ARGILETTE MedAuth!', html: welcomeHtml(firstName, practiceName) });

    const token = jwt.sign(
      { id: userId, email: emailLower, role: 'admin', practiceId },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.status(201).json({
      token,
      user: { id: userId, email: emailLower, firstName, lastName, role: 'admin' },
      practice: DB.practices[practiceId]
    });
  } catch(e) { console.error('[register]', e); res.status(500).json({ error: 'Registration failed' }); }
});

// Alias used by older frontend
app.post('/api/auth/register', authLimit, async (req, res) => {
  req.url = '/api/register';
  app.handle(req, res);
});

// ── LOGIN ─────────────────────────────────────────────────────────────────────
app.post('/api/login', authLimit, async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const emailLower = email.toLowerCase().trim();
    const user = Object.values(DB.users).find(u => u.email === emailLower);
    // Constant-time failure to prevent user enumeration
    const hash = user ? user.passwordHash : '$2a$12$invalidhashpadding000000000000000000000000000000000000';
    const valid = await bcrypt.compare(password, hash);
    if (!user || !valid) return res.status(401).json({ error: 'Invalid email or password' });

    const token = jwt.sign(
      { id: user.id, email: emailLower, role: user.role, practiceId: user.practiceId },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({
      token,
      user: { id: user.id, email: emailLower, firstName: user.firstName, lastName: user.lastName, role: user.role },
      practice: DB.practices[user.practiceId]
    });
  } catch(e) { console.error('[login]', e); res.status(500).json({ error: 'Login failed' }); }
});

app.post('/api/auth/login', authLimit, async (req, res) => {
  req.url = '/api/login'; app.handle(req, res);
});

// ── FORGOT / RESET PASSWORD ───────────────────────────────────────────────────
app.post('/api/auth/forgot-password', authLimit, async (req, res) => {
  // Always return 200 to prevent email enumeration
  res.json({ message: 'If that email exists you will receive a reset link.' });

  try {
    const email = req.body.email?.toLowerCase().trim();
    if (!email) return;
    const user = Object.values(DB.users).find(u => u.email === email);
    if (!user) return;

    const token = crypto.randomBytes(32).toString('hex');
    DB.resetTokens[token] = { userId: user.id, expiresAt: Date.now() + 3600000 }; // 1 hour
    saveDB();

    const resetUrl = `${APP_URL}/reset-password?token=${token}`;
    await sendEmail({ to: email, subject: 'Reset your MedAuth password', html: resetHtml(user.firstName, resetUrl) });
  } catch(e) { console.error('[forgot-password]', e); }
});

app.post('/api/auth/reset-password', authLimit, async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) return res.status(400).json({ error: 'Token and password required' });
    if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters' });

    const record = DB.resetTokens[token];
    if (!record || Date.now() > record.expiresAt)
      return res.status(400).json({ error: 'Reset link expired or invalid' });

    const user = DB.users[record.userId];
    if (!user) return res.status(400).json({ error: 'User not found' });

    user.passwordHash = await bcrypt.hash(password, 12);
    delete DB.resetTokens[token]; // one-time use
    saveDB();
    res.json({ message: 'Password updated successfully' });
  } catch(e) { console.error('[reset-password]', e); res.status(500).json({ error: 'Reset failed' }); }
});

// ── CONTACT FORM (public) ─────────────────────────────────────────────────────
app.post('/api/contact', async (req, res) => {
  const { name, email, message, practice } = req.body;
  if (!name || !email || !message) return res.status(400).json({ error: 'name, email, message required' });
  await sendEmail({
    to: 'info@track-med.com',
    subject: `MedAuth Contact: ${name} — ${practice || 'No practice'}`,
    html: `<p><b>From:</b> ${name} &lt;${email}&gt;</p><p><b>Practice:</b> ${practice || '—'}</p><p>${message.replace(/\n/g,'<br>')}</p>`
  });
  res.json({ message: 'Message received' });
});

// ── POLICY UPDATES (public) ───────────────────────────────────────────────────
app.get('/api/policy-updates', async (req, res) => {
  try {
    const staticUpdates = [
      { id:'uhc-2026-02',   payer:'UnitedHealthcare',    type:'critical', title:'Prior Auth Requirements Expanding March 2026',       desc:'UHC expanding prior authorization requirements for additional outpatient services effective March 1, 2026.', date:'Feb 1, 2026',  cpts:['27447','27130','70553','72148'], source:'UHCprovider.com' },
      { id:'aetna-2026-02', payer:'Aetna',               type:'warning',  title:'Clinical Policy Bulletin Updates',                   desc:'Aetna updated 12 Clinical Policy Bulletins affecting musculoskeletal, imaging, and behavioral health services.', date:'Feb 5, 2026',  cpts:['90837','29827','73721'], source:'Aetna.com' },
      { id:'cigna-2026-01', payer:'Cigna',               type:'info',     title:'Coverage Policy Updates — January 2026',             desc:'Cigna released January 2026 coverage policy updates. Several oncology and specialty drug policies revised.',     date:'Jan 15, 2026', cpts:[], source:'Cigna.com' },
      { id:'anthem-2026-02',payer:'Anthem',              type:'warning',  title:'Medical Policy Updates February 2026',               desc:'Anthem BCBS updated medical policies for interventional pain management and spine surgery procedures.',           date:'Feb 10, 2026', cpts:['64483','64484','22612'], source:'Anthem.com' },
      { id:'humana-2026-01',payer:'Humana',              type:'info',     title:'Prior Authorization List Updated',                   desc:'Humana updated its prior authorization list for 2026. Several cardiology procedures added.',                      date:'Jan 1, 2026',  cpts:['93306','93351','78452'], source:'Humana.com' },
    ];
    res.json({ updates: staticUpdates, lastUpdated: new Date().toISOString() });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── GOOGLE OAUTH (stubs — unchanged from before) ──────────────────────────────
// These remain as-is since Google OAuth config is separate
app.get('/api/auth/google', (req, res) => res.status(501).json({ error: 'Google OAuth not configured in this environment' }));
app.get('/api/auth/google/callback', (req, res) => res.redirect(APP_URL + '?error=oauth_not_configured'));

// ─────────────────────────────────────────────────────────────────────────────
// PROTECTED ROUTES — all use auth middleware
// [FIX 1] Every route below is scoped to req.user.practiceId
// ─────────────────────────────────────────────────────────────────────────────

// ── ME ────────────────────────────────────────────────────────────────────────
app.get('/api/me', auth, (req, res) => {
  const u = req.user;
  res.json({
    user: { id: u.id, email: u.email, firstName: u.firstName, lastName: u.lastName, role: u.role },
    practice: DB.practices[u.practiceId]
  });
});

// ── AUTHORIZATIONS ────────────────────────────────────────────────────────────
// [FIX 2,3] Persisted in DB with practiceId. All reads filtered by practiceId.
app.get('/api/authorizations', auth, (req, res) => {
  // [FIX 2] Return ONLY this practice's auths
  const auths = Object.values(DB.authorizations)
    .filter(a => a.practiceId === req.user.practiceId)
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
  res.json(auths);
});

app.post('/api/authorizations', auth, (req, res) => {
  try {
    const { patient, dob, payer, cpt, icd, procedure, dx, physician, urgency, notes } = req.body;
    if (!patient || !payer || !cpt || !icd || !physician)
      return res.status(400).json({ error: 'Missing required fields: patient, payer, cpt, icd, physician' });

    const id = uuidv4();
    const authId = 'PA-' + Math.random().toString(36).substring(2,6).toUpperCase() + '-' + Math.random().toString(36).substring(2,6).toUpperCase();

    // [FIX 2] practiceId always stamped from JWT — never trusted from request body
    const record = {
      id,
      authId,
      practiceId: req.user.practiceId, // ← tenant isolation
      submittedBy: req.user.id,
      patient,
      dob: dob || '',
      payer,
      cpt,
      icd,
      procedure: procedure || '',
      dx: dx || '',
      physician,
      urgency: urgency || 'standard',
      notes: notes || '',
      status: 'pending',
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    DB.authorizations[id] = record;
    saveDB();
    res.status(201).json(record);
  } catch(e) { console.error('[post-auth]', e); res.status(500).json({ error: 'Failed to save authorization' }); }
});

app.patch('/api/authorizations/:id', auth, (req, res) => {
  const record = DB.authorizations[req.params.id];
  if (!record) return res.status(404).json({ error: 'Not found' });
  // [FIX 2] Verify ownership before mutating
  if (record.practiceId !== req.user.practiceId)
    return res.status(403).json({ error: 'Access denied' });

  const allowed = ['status','notes','urgency'];
  allowed.forEach(k => { if (req.body[k] !== undefined) record[k] = req.body[k]; });
  record.updatedAt = new Date().toISOString();
  saveDB();
  res.json(record);
});

app.delete('/api/authorizations/:id', auth, (req, res) => {
  const record = DB.authorizations[req.params.id];
  if (!record) return res.status(404).json({ error: 'Not found' });
  if (record.practiceId !== req.user.practiceId)
    return res.status(403).json({ error: 'Access denied' });
  delete DB.authorizations[req.params.id];
  saveDB();
  res.json({ deleted: true });
});

// ── ANALYTICS ─────────────────────────────────────────────────────────────────
// [FIX 4] Computed from real per-practice data
app.get('/api/analytics', auth, (req, res) => {
  const auths = Object.values(DB.authorizations)
    .filter(a => a.practiceId === req.user.practiceId);

  const total    = auths.length;
  const approved = auths.filter(a => a.status === 'approved').length;
  const denied   = auths.filter(a => a.status === 'denied').length;
  const pending  = auths.filter(a => a.status === 'pending').length;
  const appealing = auths.filter(a => a.status === 'appealing').length;

  const approvalRate = (approved + denied) > 0
    ? Math.round((approved / (approved + denied)) * 100) : 0;

  // By payer
  const byPayer = {};
  auths.forEach(a => {
    if (!byPayer[a.payer]) byPayer[a.payer] = { total:0, approved:0, denied:0 };
    byPayer[a.payer].total++;
    if (a.status === 'approved') byPayer[a.payer].approved++;
    if (a.status === 'denied')   byPayer[a.payer].denied++;
  });

  // Monthly trend (last 6 months)
  const monthlyMap = {};
  auths.forEach(a => {
    const m = a.submittedAt.slice(0,7); // "YYYY-MM"
    if (!monthlyMap[m]) monthlyMap[m] = { month:m, submitted:0, approved:0, denied:0 };
    monthlyMap[m].submitted++;
    if (a.status === 'approved') monthlyMap[m].approved++;
    if (a.status === 'denied')   monthlyMap[m].denied++;
  });
  const monthly = Object.values(monthlyMap).sort((a,b) => a.month.localeCompare(b.month)).slice(-6);

  res.json({ total, approved, denied, pending, appealing, approvalRate, byPayer, monthly });
});

// ── TEAM / USERS ──────────────────────────────────────────────────────────────
// [FIX 5] List only users in same practice
app.get('/api/team', auth, (req, res) => {
  const members = Object.values(DB.users)
    .filter(u => u.practiceId === req.user.practiceId)
    .map(u => ({ id:u.id, email:u.email, firstName:u.firstName, lastName:u.lastName, role:u.role, createdAt:u.createdAt }));
  res.json(members);
});

// [FIX 5] Invite creates a pending user under the same practiceId
app.post('/api/users/invite', auth, async (req, res) => {
  try {
    const { email, firstName, lastName, role } = req.body;
    if (!email || !firstName || !role)
      return res.status(400).json({ error: 'email, firstName, role required' });

    const emailLower = email.toLowerCase().trim();
    if (Object.values(DB.users).find(u => u.email === emailLower))
      return res.status(400).json({ error: 'Email already registered' });

    const tempPassword = crypto.randomBytes(8).toString('hex'); // they'll reset it
    const hash = await bcrypt.hash(tempPassword, 12);
    const userId = uuidv4();

    DB.users[userId] = {
      id: userId,
      email: emailLower,
      passwordHash: hash,
      firstName,
      lastName: lastName || '',
      role: role || 'viewer',
      practiceId: req.user.practiceId, // ← same tenant
      invited: true,
      invitedBy: req.user.id,
      createdAt: new Date().toISOString()
    };
    saveDB();

    const practice = DB.practices[req.user.practiceId];
    const inviter  = req.user;
    const inviteUrl = `${APP_URL}/accept-invite?email=${encodeURIComponent(emailLower)}&temp=${tempPassword}`;
    await sendEmail({
      to: emailLower,
      subject: `You've been invited to ${practice.name} on MedAuth`,
      html: inviteHtml(practice.name, `${inviter.firstName} ${inviter.lastName}`, inviteUrl)
    });

    res.status(201).json({ message: 'Invitation sent', userId });
  } catch(e) { console.error('[invite]', e); res.status(500).json({ error: 'Invite failed' }); }
});

app.delete('/api/team/:userId', auth, (req, res) => {
  const target = DB.users[req.params.userId];
  if (!target) return res.status(404).json({ error: 'User not found' });
  // [FIX] Can only remove users from own practice
  if (target.practiceId !== req.user.practiceId)
    return res.status(403).json({ error: 'Access denied' });
  // Can't remove yourself
  if (target.id === req.user.id)
    return res.status(400).json({ error: 'Cannot remove yourself' });
  delete DB.users[req.params.userId];
  saveDB();
  res.json({ deleted: true });
});

// ── BILLING ───────────────────────────────────────────────────────────────────
app.get('/api/billing/plan', auth, (req, res) => {
  const practice = DB.practices[req.user.practiceId];
  if (!practice) return res.status(404).json({ error: 'Practice not found' });
  res.json({ plan: practice.plan, practiceId: practice.id });
});

app.post('/api/billing/checkout', auth, (req, res) => {
  // In production wire to Stripe. For now return a placeholder.
  const { plan } = req.body;
  const prices = { starter:'$297/mo', professional:'$497/mo', enterprise:'$997/mo' };
  if (!prices[plan]) return res.status(400).json({ error: 'Invalid plan' });
  // TODO: create real Stripe checkout session scoped to practice
  res.json({ url: 'https://stripe.com', plan, price: prices[plan] });
});

app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), (req, res) => {
  // TODO: verify Stripe signature and update practice.plan
  res.json({ received: true });
});

// ── SETTINGS ─────────────────────────────────────────────────────────────────
app.get('/api/settings', auth, (req, res) => {
  const practice = DB.practices[req.user.practiceId];
  res.json({ settings: practice?.settings || {} });
});

app.patch('/api/settings', auth, (req, res) => {
  const practice = DB.practices[req.user.practiceId];
  if (!practice) return res.status(404).json({ error: 'Practice not found' });
  practice.settings = { ...(practice.settings || {}), ...req.body };
  saveDB();
  res.json({ settings: practice.settings });
});

app.patch('/api/me', auth, async (req, res) => {
  try {
    const user = req.user;
    const allowed = ['firstName','lastName','phone','npi'];
    allowed.forEach(k => { if (req.body[k] !== undefined) user[k] = req.body[k]; });
    if (req.body.password) {
      if (req.body.password.length < 8) return res.status(400).json({ error: 'Password too short' });
      user.passwordHash = await bcrypt.hash(req.body.password, 12);
    }
    saveDB();
    res.json({ user: { id:user.id, email:user.email, firstName:user.firstName, lastName:user.lastName, role:user.role } });
  } catch(e) { res.status(500).json({ error: 'Update failed' }); }
});

// ── AI ROUTES ─────────────────────────────────────────────────────────────────
// [FIX 6] auth middleware applied — no more open AI proxy

app.get('/api/ai/engines', auth, (req, res) => {
  res.json({
    anthropic: !!ANTHROPIC_KEY,
    openai: !!OPENAI_KEY,
    active: OPENAI_KEY ? 'openai' : ANTHROPIC_KEY ? 'anthropic' : 'none'
  });
});

async function callAI(messages, system) {
  if (OPENAI_KEY) {
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method:'POST',
      headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer '+OPENAI_KEY },
      body: JSON.stringify({ model:'gpt-4o', max_tokens:1024,
        messages: [{ role:'system', content: system || 'You are a medical prior authorization assistant.' }, ...messages] })
    });
    const d = await r.json();
    if (d.error) throw new Error(d.error.message);
    return { content:[{ type:'text', text: d.choices[0].message.content }], engine:'openai' };
  }
  if (ANTHROPIC_KEY) {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method:'POST',
      headers:{ 'Content-Type':'application/json', 'x-api-key':ANTHROPIC_KEY, 'anthropic-version':'2023-06-01' },
      body: JSON.stringify({ model:'claude-haiku-4-5-20251001', max_tokens:1024,
        system: system || 'You are a medical prior authorization assistant.', messages })
    });
    const d = await r.json();
    return { ...d, engine:'anthropic' };
  }
  throw new Error('No AI engine configured');
}

app.post('/api/ai',       auth, async (req, res) => {
  try { res.json(await callAI(req.body.messages, req.body.system)); }
  catch(e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/ai/smart', auth, async (req, res) => {
  try { res.json(await callAI(req.body.messages, req.body.system)); }
  catch(e) { res.status(500).json({ error: e.message }); }
});

// Dedicated AI routes (used by Risk Analyzer, Appeal Generator, etc.)
app.post('/api/ai/analyze-risk', auth, async (req, res) => {
  try {
    const { payer, cptCode, cptDescription, icdCode, icdDescription, clinicalNotes } = req.body;
    const prompt = `Analyze prior authorization denial risk:
Payer: ${payer}
CPT: ${cptCode} — ${cptDescription||''}
ICD-10: ${icdCode} — ${icdDescription||''}
Clinical Notes: ${clinicalNotes||'None provided'}

Return ONLY valid JSON (no markdown): {"riskScore":integer 0-100,"riskLevel":"low"|"moderate"|"high"|"critical","denialLikelihood":integer,"denialReasons":["...","...","..."],"recommendations":["...","...","...","..."],"clinicalInsight":"..."}`;
    const result = await callAI([{ role:'user', content:prompt }], 'You are a medical prior authorization expert. Return only valid JSON.');
    const text = result.content[0].text.replace(/```json|```/g,'').trim();
    res.json(JSON.parse(text));
  } catch(e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/ai/generate-appeal', auth, async (req, res) => {
  try {
    const { patientName, patientDOB, payer, cptCode, cptDescription, icdCode, icdDescription, physician, clinicalNotes, denialReason, urgency } = req.body;
    const prompt = `Write a professional prior authorization appeal letter:
Patient: ${patientName} (DOB: ${patientDOB||'N/A'})
Insurance: ${payer}
CPT: ${cptCode} — ${cptDescription}
ICD-10: ${icdCode} — ${icdDescription}
Physician: ${physician}
Denial Reason: ${denialReason||'Medical necessity not established'}
Urgency: ${urgency||'standard'}
Clinical Notes: ${clinicalNotes||'Clinical documentation on file supports medical necessity.'}

Write a complete, compelling appeal letter with proper formatting.`;
    const result = await callAI([{ role:'user', content:prompt }], 'You are a medical billing expert writing formal prior authorization appeal letters that maximize approval chances.');
    res.json({ letter: result.content[0].text });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/ai/suggest-codes', auth, async (req, res) => {
  try {
    const { procedure, diagnosis } = req.body;
    const prompt = `Suggest appropriate CPT and ICD-10 codes for:
Procedure: ${procedure}
Diagnosis: ${diagnosis}
Return ONLY valid JSON: {"cptCodes":[{"code":"...","description":"..."}],"icdCodes":[{"code":"...","description":"..."}]}`;
    const result = await callAI([{ role:'user', content:prompt }], 'You are a medical coding expert. Return only valid JSON.');
    const text = result.content[0].text.replace(/```json|```/g,'').trim();
    res.json(JSON.parse(text));
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────────────────────
// OWNER/PLATFORM ROUTES — separate OWNER_SECRET
// ─────────────────────────────────────────────────────────────────────────────

app.post('/api/owner/login', authLimit, (req, res) => {
  const { email, password } = req.body;
  if (email !== OWNER_EMAIL || password !== OWNER_PASS)
    return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ role:'owner', email }, OWNER_SECRET, { expiresIn:'24h' });
  res.json({ token });
});

app.get('/api/owner/stats', ownerAuth, (req, res) => {
  const allPractices = Object.values(DB.practices);
  const allUsers     = Object.values(DB.users);
  const allAuths     = Object.values(DB.authorizations);

  const starter  = allPractices.filter(p => p.plan === 'starter').length;
  const pro      = allPractices.filter(p => p.plan === 'professional').length;
  const ent      = allPractices.filter(p => p.plan === 'enterprise').length;
  const trial    = allPractices.filter(p => p.plan === 'trial').length;
  const mrr      = starter*297 + pro*497 + ent*997;

  res.json({
    totalPractices: allPractices.length,
    totalUsers: allUsers.length,
    totalAuths: allAuths.length,
    activeSubs: starter + pro + ent,
    trialCount: trial,
    starterCount: starter, proCount: pro, entCount: ent,
    mrr,
    practices: allPractices.map(p => ({
      ...p,
      ownerEmail: allUsers.find(u => u.id === p.ownerId)?.email,
      memberCount: allUsers.filter(u => u.practiceId === p.id).length,
      authCount: allAuths.filter(a => a.practiceId === p.id).length
    }))
  });
});

// Owner: update a practice's plan
app.patch('/api/owner/practices/:practiceId', ownerAuth, (req, res) => {
  const practice = DB.practices[req.params.practiceId];
  if (!practice) return res.status(404).json({ error: 'Practice not found' });
  if (req.body.plan) practice.plan = req.body.plan;
  saveDB();
  res.json(practice);
});

// ─────────────────────────────────────────────────────────────────────────────
// CATCH-ALL
// ─────────────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
});

// ─────────────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`[MedAuth] Server running on port ${PORT}`);
  console.log(`[MedAuth] DB: ${DB_FILE}`);
  console.log(`[MedAuth] AI: ${OPENAI_KEY?'OpenAI':ANTHROPIC_KEY?'Anthropic':'none'}`);
  console.log(`[MedAuth] Email: ${RESEND_KEY?'Resend configured':'NO RESEND KEY'}`);
  console.log(`[MedAuth] CORS: ${ALLOWED_ORIGIN}`);
});
