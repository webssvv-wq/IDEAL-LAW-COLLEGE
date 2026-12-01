import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import {
  addActivityLog,
  getDb,
  hashPassword,
  saveDb,
  verifyPassword,
} from './server/db.ts';
import { LAW_COLLEGE_SQL, README_INSTALL_GUIDE } from './server/sqlExport.ts';
import type { AdminUser, PublicAdminUser } from './src/types/cms.ts';

const PORT = 3000;
const UPLOADS_ROOT = path.resolve(process.cwd(), 'public', 'uploads');
const ALLOWED_UPLOAD_FOLDERS = new Set([
  'logos',
  'slider',
  'pages',
  'faculty',
  'gallery',
  'notices',
  'documents',
  'courses',
]);

for (const folder of ALLOWED_UPLOAD_FOLDERS) {
  const dir = path.join(UPLOADS_ROOT, folder);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

interface SessionRecord {
  token: string;
  csrfToken: string;
  adminId: string;
  expiresAt: number;
}

const sessions = new Map<string, SessionRecord>();
const loginAttempts = new Map<string, { count: number; lockedUntil: number }>();

function sanitizeText(val: unknown, maxLen = 2000): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function sanitizeUrl(val: unknown): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed) return '';
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('vbscript:')) {
    return '#';
  }
  return trimmed.slice(0, 500);
}

function sanitizeHtmlBasic(html: unknown): string {
  if (typeof html !== 'string') return '';
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, '')
    .replace(/\son\w+\s*=\s*(['"]).*?\1/gi, '')
    .replace(/javascript:/gi, '')
    .slice(0, 50000);
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function toPublicAdmin(admin: AdminUser): PublicAdminUser {
  const db = getDb();
  const role = db.adminRoles.find((r) => r.id === admin.roleId);
  return {
    id: admin.id,
    name: admin.name,
    email: admin.email,
    roleId: admin.roleId,
    active: admin.active,
    lastLogin: admin.lastLogin,
    createdAt: admin.createdAt,
    roleName: role?.name ?? 'Admin',
    permissions: role?.permissions ?? [],
  };
}

interface AuthedRequest extends Request {
  admin?: PublicAdminUser;
  sessionRecord?: SessionRecord;
}

function requireAdmin(permission?: string) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    const token = authHeader.slice('Bearer '.length).trim();
    const session = sessions.get(token);
    if (!session || session.expiresAt < Date.now()) {
      sessions.delete(token);
      return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    }

    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      const csrfHeader = req.headers['x-csrf-token'];
      if (typeof csrfHeader !== 'string' || csrfHeader !== session.csrfToken) {
        return res.status(403).json({ error: 'Invalid or missing CSRF security token' });
      }
    }

    const db = getDb();
    let adminUser: PublicAdminUser | undefined;

    if (session.adminId === 'env-passcode-admin') {
      adminUser = {
        id: 'env-passcode-admin',
        name: 'System Super Admin',
        email: 'admin@bharatlawcollege.edu.in',
        roleId: 'role-super-admin',
        active: true,
        createdAt: new Date().toISOString(),
        roleName: 'Super Admin',
        permissions: ['*'],
      };
    } else {
      const found = db.admins.find((a) => a.id === session.adminId && a.active);
      if (!found) {
        sessions.delete(token);
        return res.status(401).json({ error: 'Account inactive or not found' });
      }
      adminUser = toPublicAdmin(found);
    }

    if (permission) {
      const perms = adminUser.permissions ?? [];
      if (!perms.includes('*') && !perms.includes(permission)) {
        return res.status(403).json({ error: 'Insufficient role permissions for this module' });
      }
    }

    req.admin = adminUser;
    req.sessionRecord = session;
    next();
  };
}

const uploadStorage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const rawFolder = typeof req.query.folder === 'string' ? req.query.folder : 'documents';
    const folder = ALLOWED_UPLOAD_FOLDERS.has(rawFolder) ? rawFolder : 'documents';
    const targetDir = path.resolve(UPLOADS_ROOT, folder);
    if (!targetDir.startsWith(UPLOADS_ROOT + path.sep)) {
      return cb(new Error('Invalid upload folder'), '');
    }
    cb(null, targetDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
    cb(null, safeName);
  },
});

const ALLOWED_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.pdf', '.doc', '.docx']);
const ALLOWED_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const upload = multer({
  storage: uploadStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTS.has(ext) || !ALLOWED_MIMES.has(file.mimetype)) {
      return cb(new Error('Unsupported file type. Allowed: JPG, PNG, WEBP, PDF, DOC, DOCX.'));
    }
    cb(null, true);
  },
});

function buildMinimalPdfBuffer(title: string, subtitle: string): Buffer {
  const safeTitle = title.replace(/[()\\]/g, '').slice(0, 80);
  const safeSub = subtitle.replace(/[()\\]/g, '').slice(0, 100);
  const streamContent = `BT
/F1 18 Tf
50 750 Td
(Bharat Institute of Law - Official Document) Tj
0 -32 Td
/F1 13 Tf
(${safeTitle}) Tj
0 -24 Td
/F1 10 Tf
(${safeSub}) Tj
0 -24 Td
(Approved by Bar Council of India | Affiliated to V.B.S. Purvanchal University) Tj
ET`;
  const objs = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
    `4 0 obj << /Length ${Buffer.byteLength(streamContent, 'utf8')} >> stream\n${streamContent}\nendstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objs) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj + '\n';
  }
  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objs.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf, 'utf8');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));
  app.use('/uploads', express.static(UPLOADS_ROOT));

  // Sample generated PDF endpoint for seeded documents/notices/syllabus
  app.get('/api/sample-pdf/:slug', (req, res) => {
    const slug = sanitizeText(req.params.slug, 100).replace(/[^a-zA-Z0-9_-]/g, '-');
    const title = slug.replace(/-/g, ' ').toUpperCase();
    const pdfBuf = buildMinimalPdfBuffer(title, 'Session 2026-27 Official Institutional Record');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${slug}.pdf"`);
    res.send(pdfBuf);
  });

  // Public site payload
  app.get('/api/site', (_req, res) => {
    const db = getDb();
    res.json({
      settings: db.settings,
      menus: [...db.menus].filter((m) => m.active).sort((a, b) => a.sortOrder - b.sortOrder),
      pages: db.pages.filter((p) => p.status === 'published'),
      sliders: [...db.sliders].filter((s) => s.active).sort((a, b) => a.sortOrder - b.sortOrder),
      dignitaries: [...db.dignitaries].filter((d) => d.active).sort((a, b) => a.sortOrder - b.sortOrder),
      homepageSections: [...db.homepageSections].sort((a, b) => a.sortOrder - b.sortOrder),
      stats: [...db.stats].sort((a, b) => a.sortOrder - b.sortOrder),
      quickPortals: [...db.quickPortals].filter((q) => q.active).sort((a, b) => a.sortOrder - b.sortOrder),
      courses: [...db.courses].filter((c) => c.status === 'published').sort((a, b) => a.sortOrder - b.sortOrder),
      faculty: [...db.faculty].filter((f) => f.active).sort((a, b) => a.sortOrder - b.sortOrder),
      notices: [...db.notices].filter((n) => n.published).sort((a, b) => b.date.localeCompare(a.date)),
      events: [...db.events].filter((e) => e.published).sort((a, b) => b.date.localeCompare(a.date)),
      admissions: db.admissions,
      galleries: db.galleries,
      galleryImages: [...db.galleryImages].sort((a, b) => a.sortOrder - b.sortOrder),
      documents: db.documents.filter((d) => d.published),
      footerLinks: [...db.footerLinks].filter((f) => f.active).sort((a, b) => a.sortOrder - b.sortOrder),
      footerConfig: db.footerConfig,
    });
  });

  app.post('/api/visit', (_req, res) => {
    const db = getDb();
    db.settings.visitorCount += 1;
    saveDb();
    res.json({ visitorCount: db.settings.visitorCount });
  });

  app.get('/api/search', (req, res) => {
    const q = sanitizeText(req.query.q, 120).toLowerCase();
    if (!q) return res.json({ pages: [], courses: [], faculty: [], notices: [], documents: [] });
    const db = getDb();
    res.json({
      pages: db.pages.filter(
        (p) =>
          p.status === 'published' &&
          (p.titleEn.toLowerCase().includes(q) ||
            p.titleHi.toLowerCase().includes(q) ||
            p.content.toLowerCase().includes(q))
      ),
      courses: db.courses.filter(
        (c) =>
          c.status === 'published' &&
          (c.name.toLowerCase().includes(q) ||
            c.shortName.toLowerCase().includes(q) ||
            c.description.toLowerCase().includes(q))
      ),
      faculty: db.faculty.filter(
        (f) =>
          f.active &&
          (f.name.toLowerCase().includes(q) ||
            f.designation.toLowerCase().includes(q) ||
            f.specialization.toLowerCase().includes(q))
      ),
      notices: db.notices.filter(
        (n) =>
          n.published &&
          (n.title.toLowerCase().includes(q) || n.description.toLowerCase().includes(q))
      ),
      documents: db.documents.filter(
        (d) =>
          d.published &&
          (d.title.toLowerCase().includes(q) || d.category.toLowerCase().includes(q))
      ),
    });
  });

  app.post('/api/documents/:id/download', (req, res) => {
    const db = getDb();
    const doc = db.documents.find((d) => d.id === req.params.id);
    if (!doc) return res.status(404).json({ error: 'Document not found' });
    doc.downloads += 1;
    saveDb();
    res.json({ downloads: doc.downloads, fileUrl: doc.fileUrl });
  });

  app.post('/api/contact', (req, res) => {
    // Honeypot spam check
    if (req.body?.website) {
      return res.status(201).json({ ok: true });
    }
    const name = sanitizeText(req.body?.name, 120);
    const email = sanitizeText(req.body?.email, 150);
    const phone = sanitizeText(req.body?.phone, 30);
    const subject = sanitizeText(req.body?.subject, 200);
    const message = sanitizeText(req.body?.message, 3000);
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'Please complete all required fields.' });
    }
    const db = getDb();
    db.contactMessages.unshift({
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      phone,
      subject,
      message,
      status: 'New',
      adminReplyNote: '',
      createdAt: new Date().toISOString(),
    });
    saveDb();
    res.status(201).json({ ok: true });
  });

  app.post('/api/admissions/enquiry', (req, res) => {
    if (req.body?.website) {
      return res.status(201).json({ ok: true });
    }
    const fullName = sanitizeText(req.body?.fullName, 120);
    const email = sanitizeText(req.body?.email, 150);
    const phone = sanitizeText(req.body?.phone, 30);
    const program = sanitizeText(req.body?.program, 100);
    const category = sanitizeText(req.body?.category, 40) || 'General';
    const percentage = sanitizeText(req.body?.percentage, 20);
    const message = sanitizeText(req.body?.message, 2000);
    if (!fullName || !email || !phone || !program) {
      return res.status(400).json({ error: 'Name, email, phone, and programme are required.' });
    }
    const db = getDb();
    db.admissionEnquiries.unshift({
      id: `enq-${crypto.randomUUID().slice(0, 8)}`,
      fullName,
      email,
      phone,
      program,
      category,
      percentage,
      message,
      status: 'New',
      createdAt: new Date().toISOString(),
    });
    saveDb();
    res.status(201).json({ ok: true });
  });

  // =========================================================================
  // ADMIN AUTHENTICATION ROUTES
  // =========================================================================
  app.get('/api/admin/auth/status', (req, res) => {
    const db = getDb();
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const needsSetup = db.admins.length === 0 && !envPasscode;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice('Bearer '.length).trim();
      const session = sessions.get(token);
      if (session && session.expiresAt > Date.now()) {
        if (session.adminId === 'env-passcode-admin') {
          return res.json({
            needsSetup,
            hasPasscodeOverride: Boolean(envPasscode),
            authenticated: true,
            csrfToken: session.csrfToken,
            admin: {
              id: 'env-passcode-admin',
              name: 'System Super Admin',
              email: 'admin@bharatlawcollege.edu.in',
              roleId: 'role-super-admin',
              active: true,
              createdAt: new Date().toISOString(),
              roleName: 'Super Admin',
              permissions: ['*'],
            },
          });
        }
        const found = db.admins.find((a) => a.id === session.adminId && a.active);
        if (found) {
          return res.json({
            needsSetup,
            hasPasscodeOverride: Boolean(envPasscode),
            authenticated: true,
            csrfToken: session.csrfToken,
            admin: toPublicAdmin(found),
          });
        }
      }
    }

    res.json({
      needsSetup,
      hasPasscodeOverride: Boolean(envPasscode),
      authenticated: false,
    });
  });

  // First-run atomic Super Admin claim (locks automatically once first admin exists)
  app.post('/api/admin/auth/setup', (req, res) => {
    const db = getDb();
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (db.admins.length > 0 || envPasscode) {
      return res.status(403).json({ error: 'Admin setup is already completed and locked.' });
    }
    const name = sanitizeText(req.body?.name, 120) || 'Super Administrator';
    const email = sanitizeText(req.body?.email, 150).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || !email.includes('@') || password.length < 8) {
      return res.status(400).json({ error: 'Valid email and password (min 8 characters) are required.' });
    }

    const admin: AdminUser = {
      id: `adm-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      passwordHash: hashPassword(password),
      roleId: 'role-super-admin',
      active: true,
      lastLogin: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    db.admins.push(admin);
    saveDb();
    addActivityLog(admin.name, 'CLAIM_SETUP', 'Auth', `Initial Super Admin account (${admin.email}) claimed.`);

    const token = crypto.randomBytes(32).toString('hex');
    const csrfToken = crypto.randomBytes(24).toString('hex');
    sessions.set(token, {
      token,
      csrfToken,
      adminId: admin.id,
      expiresAt: Date.now() + 12 * 60 * 60 * 1000,
    });

    res.status(201).json({ token, csrfToken, admin: toPublicAdmin(admin) });
  });

  app.post('/api/admin/auth/login', (req, res) => {
    const ip = req.ip || 'unknown';
    const attempt = loginAttempts.get(ip);
    if (attempt && attempt.lockedUntil > Date.now()) {
      return res.status(429).json({
        error: 'Too many failed login attempts. Please wait 15 minutes before retrying.',
      });
    }

    const email = sanitizeText(req.body?.email, 150).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const db = getDb();

    let matchedAdminId: string | null = null;
    let publicAdmin: PublicAdminUser | null = null;

    if (envPasscode && password === envPasscode) {
      matchedAdminId = 'env-passcode-admin';
      publicAdmin = {
        id: 'env-passcode-admin',
        name: 'System Super Admin',
        email: email || 'admin@bharatlawcollege.edu.in',
        roleId: 'role-super-admin',
        active: true,
        createdAt: new Date().toISOString(),
        roleName: 'Super Admin',
        permissions: ['*'],
      };
    } else {
      const user = db.admins.find((a) => a.email.toLowerCase() === email);
      if (user && user.active && verifyPassword(password, user.passwordHash)) {
        user.lastLogin = new Date().toISOString();
        saveDb();
        matchedAdminId = user.id;
        publicAdmin = toPublicAdmin(user);
      }
    }

    if (!matchedAdminId || !publicAdmin) {
      const prev = loginAttempts.get(ip) ?? { count: 0, lockedUntil: 0 };
      const nextCount = prev.count + 1;
      loginAttempts.set(ip, {
        count: nextCount,
        lockedUntil: nextCount >= 5 ? Date.now() + 15 * 60 * 1000 : 0,
      });
      return res.status(401).json({ error: 'Invalid administrator email or password.' });
    }

    loginAttempts.delete(ip);
    const token = crypto.randomBytes(32).toString('hex');
    const csrfToken = crypto.randomBytes(24).toString('hex');
    sessions.set(token, {
      token,
      csrfToken,
      adminId: matchedAdminId,
      expiresAt: Date.now() + 12 * 60 * 60 * 1000,
    });

    addActivityLog(publicAdmin.name, 'LOGIN', 'Auth', 'Administrator signed in.');
    res.json({ token, csrfToken, admin: publicAdmin });
  });

  app.post('/api/admin/auth/logout', requireAdmin(), (req: AuthedRequest, res) => {
    if (req.sessionRecord) {
      sessions.delete(req.sessionRecord.token);
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/auth/change-password', requireAdmin(), (req: AuthedRequest, res) => {
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters.' });
    }
    if (req.admin?.id === 'env-passcode-admin') {
      return res.status(400).json({ error: 'Environment passcode is managed via server Secrets.' });
    }
    const db = getDb();
    const user = db.admins.find((a) => a.id === req.admin?.id);
    if (!user || !verifyPassword(currentPassword, user.passwordHash)) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }
    user.passwordHash = hashPassword(newPassword);
    saveDb();
    addActivityLog(user.name, 'UPDATE_PASSWORD', 'Auth', 'Changed account password.');
    res.json({ ok: true });
  });

  app.post('/api/admin/auth/forgot-password', (req, res) => {
    const email = sanitizeText(req.body?.email, 150).toLowerCase();
    const db = getDb();
    const found = db.admins.find((a) => a.email.toLowerCase() === email);
    if (found) {
      addActivityLog(found.name, 'PASSWORD_RESET_REQUEST', 'Auth', `Password recovery requested for ${email}`);
    }
    res.json({
      ok: true,
      message:
        'If an administrator account matches that email, contact your Super Admin or set ADMIN_PASSCODE in Environment Secrets to regain immediate access.',
    });
  });

  // =========================================================================
  // ADMIN PROTECTED ROUTES
  // =========================================================================
  app.post('/api/admin/upload', requireAdmin(), (req: AuthedRequest, res) => {
    upload.single('file')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: err.message || 'Upload failed' });
      }
      if (!req.file) {
        return res.status(400).json({ error: 'No file selected' });
      }
      const rawFolder = typeof req.query.folder === 'string' ? req.query.folder : 'documents';
      const folder = ALLOWED_UPLOAD_FOLDERS.has(rawFolder) ? rawFolder : 'documents';
      const url = `/uploads/${folder}/${req.file.filename}`;
      addActivityLog(req.admin?.name || 'Admin', 'UPLOAD', 'Media', `Uploaded ${req.file.originalname}`);
      res.status(201).json({
        url,
        fileSize: formatBytes(req.file.size),
        fileType: path.extname(req.file.originalname).replace('.', '').toUpperCase(),
      });
    });
  });

  app.get('/api/admin/dashboard', requireAdmin(), (_req, res) => {
    const db = getDb();
    res.json({
      counts: {
        pages: db.pages.length,
        menus: db.menus.length,
        notices: db.notices.length,
        courses: db.courses.length,
        faculty: db.faculty.length,
        galleryImages: db.galleryImages.length,
        documents: db.documents.length,
        contactEnquiries: db.contactMessages.length,
        admissionEnquiries: db.admissionEnquiries.length,
        visitorCount: db.settings.visitorCount,
      },
      recentActivity: db.activityLogs.slice(0, 20),
      raw: {
        settings: db.settings,
        menus: db.menus,
        pages: db.pages,
        sliders: db.sliders,
        dignitaries: db.dignitaries,
        homepageSections: db.homepageSections,
        stats: db.stats,
        quickPortals: db.quickPortals,
        courses: db.courses,
        faculty: db.faculty,
        notices: db.notices,
        events: db.events,
        admissions: db.admissions,
        admissionEnquiries: db.admissionEnquiries,
        galleries: db.galleries,
        galleryImages: db.galleryImages,
        documents: db.documents,
        contactMessages: db.contactMessages,
        footerLinks: db.footerLinks,
        footerConfig: db.footerConfig,
        adminRoles: db.adminRoles,
        admins: db.admins.map(toPublicAdmin),
      },
    });
  });

  app.get('/api/admin/export/sql', requireAdmin(), (_req, res) => {
    res.setHeader('Content-Type', 'application/sql; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="law_college.sql"');
    res.send(LAW_COLLEGE_SQL);
  });

  app.get('/api/admin/export/readme', requireAdmin(), (_req, res) => {
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="README.md"');
    res.send(README_INSTALL_GUIDE);
  });

  // Settings
  app.put('/api/admin/settings', requireAdmin('settings'), (req: AuthedRequest, res) => {
    const db = getDb();
    const b = req.body ?? {};
    db.settings = {
      ...db.settings,
      collegeNameEn: sanitizeText(b.collegeNameEn, 240) || db.settings.collegeNameEn,
      collegeNameHi: sanitizeText(b.collegeNameHi, 240) || db.settings.collegeNameHi,
      affiliationEn: sanitizeText(b.affiliationEn, 300),
      affiliationHi: sanitizeText(b.affiliationHi, 300),
      collegeCode: sanitizeText(b.collegeCode, 40),
      logoUrl: sanitizeUrl(b.logoUrl) || db.settings.logoUrl,
      patronImageUrl: sanitizeUrl(b.patronImageUrl) || db.settings.patronImageUrl,
      faviconUrl: sanitizeUrl(b.faviconUrl) || db.settings.faviconUrl,
      email: sanitizeText(b.email, 150) || db.settings.email,
      phone: sanitizeText(b.phone, 80) || db.settings.phone,
      whatsapp: sanitizeText(b.whatsapp, 30),
      addressEn: sanitizeText(b.addressEn, 400) || db.settings.addressEn,
      addressHi: sanitizeText(b.addressHi, 400),
      websiteTitle: sanitizeText(b.websiteTitle, 200) || db.settings.websiteTitle,
      seoDescription: sanitizeText(b.seoDescription, 500),
      seoKeywords: sanitizeText(b.seoKeywords, 400),
      primaryColor: sanitizeText(b.primaryColor, 20) || '#7C1D24',
      accentColor: sanitizeText(b.accentColor, 20) || '#0F3A6D',
      mapEmbedUrl: sanitizeUrl(b.mapEmbedUrl),
      maintenanceMode: Boolean(b.maintenanceMode),
      facebookUrl: sanitizeUrl(b.facebookUrl),
      twitterUrl: sanitizeUrl(b.twitterUrl),
      youtubeUrl: sanitizeUrl(b.youtubeUrl),
      instagramUrl: sanitizeUrl(b.instagramUrl),
      lastUpdated: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }),
      topBarTags: Array.isArray(b.topBarTags)
        ? b.topBarTags.slice(0, 10).map((t: any) => ({
            label: sanitizeText(t.label, 80),
            url: sanitizeUrl(t.url) || '/',
            isNew: Boolean(t.isNew),
          }))
        : db.settings.topBarTags,
    };
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'UPDATE', 'Settings', 'Updated website settings & branding.');
    res.json(db.settings);
  });

  // Menus CRUD + Reorder
  app.post('/api/admin/menus', requireAdmin('menus'), (req: AuthedRequest, res) => {
    const db = getDb();
    const b = req.body ?? {};
    const item = {
      id: `menu-${crypto.randomUUID().slice(0, 8)}`,
      titleEn: sanitizeText(b.titleEn, 120),
      titleHi: sanitizeText(b.titleHi, 120),
      url: sanitizeUrl(b.url) || '/',
      pageId: b.pageId ? sanitizeText(b.pageId, 80) : undefined,
      parentId: b.parentId ? sanitizeText(b.parentId, 80) : null,
      sortOrder: Number(b.sortOrder) || db.menus.length + 1,
      active: b.active !== false,
      openInNewTab: Boolean(b.openInNewTab),
    };
    db.menus.push(item);
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'CREATE', 'Menus', `Added menu "${item.titleEn}"`);
    res.status(201).json(item);
  });

  app.put('/api/admin/menus/:id', requireAdmin('menus'), (req: AuthedRequest, res) => {
    const db = getDb();
    const idx = db.menus.findIndex((m) => m.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Menu not found' });
    const b = req.body ?? {};
    db.menus[idx] = {
      ...db.menus[idx],
      titleEn: sanitizeText(b.titleEn, 120) || db.menus[idx].titleEn,
      titleHi: sanitizeText(b.titleHi, 120),
      url: sanitizeUrl(b.url) || db.menus[idx].url,
      pageId: b.pageId ? sanitizeText(b.pageId, 80) : undefined,
      parentId: b.parentId ? sanitizeText(b.parentId, 80) : null,
      sortOrder: Number.isFinite(Number(b.sortOrder)) ? Number(b.sortOrder) : db.menus[idx].sortOrder,
      active: b.active !== undefined ? Boolean(b.active) : db.menus[idx].active,
      openInNewTab: b.openInNewTab !== undefined ? Boolean(b.openInNewTab) : db.menus[idx].openInNewTab,
    };
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'UPDATE', 'Menus', `Updated menu "${db.menus[idx].titleEn}"`);
    res.json(db.menus[idx]);
  });

  app.post('/api/admin/menus/reorder', requireAdmin('menus'), (req: AuthedRequest, res) => {
    const db = getDb();
    const orderedIds: string[] = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds : [];
    orderedIds.forEach((id, index) => {
      const m = db.menus.find((item) => item.id === id);
      if (m) m.sortOrder = index + 1;
    });
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'REORDER', 'Menus', 'Reordered navigation menus.');
    res.json(db.menus);
  });

  app.delete('/api/admin/menus/:id', requireAdmin('menus'), (req: AuthedRequest, res) => {
    const db = getDb();
    db.menus = db.menus.filter((m) => m.id !== req.params.id && m.parentId !== req.params.id);
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'DELETE', 'Menus', `Deleted menu ${req.params.id}`);
    res.json({ ok: true });
  });

  // Pages CMS CRUD
  app.post('/api/admin/pages', requireAdmin('pages'), (req: AuthedRequest, res) => {
    const db = getDb();
    const b = req.body ?? {};
    const titleEn = sanitizeText(b.titleEn, 200);
    if (!titleEn) return res.status(400).json({ error: 'English page title is required' });
    const rawSlug = sanitizeText(b.slug, 150) || titleEn;
    const slug = rawSlug
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    if (db.pages.some((p) => p.slug === slug)) {
      return res.status(409).json({ error: `A page with slug "${slug}" already exists.` });
    }
    const now = new Date().toISOString();
    const page = {
      id: `page-${crypto.randomUUID().slice(0, 8)}`,
      titleEn,
      titleHi: sanitizeText(b.titleHi, 200),
      slug,
      bannerUrl: sanitizeUrl(b.bannerUrl) || '/src/assets/images/hero_campus_building_1796112762642.jpg',
      imageUrl: sanitizeUrl(b.imageUrl),
      content: sanitizeHtmlBasic(b.content),
      seoTitle: sanitizeText(b.seoTitle, 200) || titleEn,
      seoDescription: sanitizeText(b.seoDescription, 400),
      seoKeywords: sanitizeText(b.seoKeywords, 300),
      status: b.status === 'draft' ? ('draft' as const) : ('published' as const),
      layout: (['standard', 'sidebar', 'fullwidth'].includes(b.layout) ? b.layout : 'standard') as
        | 'standard'
        | 'sidebar'
        | 'fullwidth',
      createdAt: now,
      updatedAt: now,
    };
    db.pages.push(page);
    if (b.addToMenu) {
      db.menus.push({
        id: `menu-${crypto.randomUUID().slice(0, 8)}`,
        titleEn: page.titleEn,
        titleHi: page.titleHi,
        url: `/page/${page.slug}`,
        pageId: page.id,
        parentId: b.menuParentId ? sanitizeText(b.menuParentId, 80) : null,
        sortOrder: db.menus.length + 1,
        active: true,
        openInNewTab: false,
      });
    }
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'CREATE', 'Pages', `Created page "${page.titleEn}"`);
    res.status(201).json(page);
  });

  app.put('/api/admin/pages/:id', requireAdmin('pages'), (req: AuthedRequest, res) => {
    const db = getDb();
    const idx = db.pages.findIndex((p) => p.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Page not found' });
    const b = req.body ?? {};
    const slug = (sanitizeText(b.slug, 150) || db.pages[idx].slug)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');
    db.pages[idx] = {
      ...db.pages[idx],
      titleEn: sanitizeText(b.titleEn, 200) || db.pages[idx].titleEn,
      titleHi: sanitizeText(b.titleHi, 200),
      slug,
      bannerUrl: sanitizeUrl(b.bannerUrl) || db.pages[idx].bannerUrl,
      imageUrl: sanitizeUrl(b.imageUrl),
      content: sanitizeHtmlBasic(b.content),
      seoTitle: sanitizeText(b.seoTitle, 200),
      seoDescription: sanitizeText(b.seoDescription, 400),
      seoKeywords: sanitizeText(b.seoKeywords, 300),
      status: b.status === 'draft' ? 'draft' : 'published',
      layout: ['standard', 'sidebar', 'fullwidth'].includes(b.layout) ? b.layout : db.pages[idx].layout,
      updatedAt: new Date().toISOString(),
    };
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'UPDATE', 'Pages', `Updated page "${db.pages[idx].titleEn}"`);
    res.json(db.pages[idx]);
  });

  app.delete('/api/admin/pages/:id', requireAdmin('pages'), (req: AuthedRequest, res) => {
    const db = getDb();
    db.pages = db.pages.filter((p) => p.id !== req.params.id);
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'DELETE', 'Pages', `Deleted page ${req.params.id}`);
    res.json({ ok: true });
  });

  // Sliders & Dignitaries
  app.post('/api/admin/sliders', requireAdmin('sliders'), (req: AuthedRequest, res) => {
    const db = getDb();
    const b = req.body ?? {};
    const item = {
      id: `slide-${crypto.randomUUID().slice(0, 8)}`,
      titleEn: sanitizeText(b.titleEn, 200),
      titleHi: sanitizeText(b.titleHi, 200),
      subtitleEn: sanitizeText(b.subtitleEn, 300),
      subtitleHi: sanitizeText(b.subtitleHi, 300),
      buttonText: sanitizeText(b.buttonText, 60) || 'Learn More',
      buttonUrl: sanitizeUrl(b.buttonUrl) || '/admissions',
      imageUrl: sanitizeUrl(b.imageUrl) || '/src/assets/images/hero_campus_building_1796112762642.jpg',
      sortOrder: Number(b.sortOrder) || db.sliders.length + 1,
      active: b.active !== false,
    };
    db.sliders.push(item);
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'CREATE', 'Sliders', `Added slider "${item.titleEn}"`);
    res.status(201).json(item);
  });

  app.put('/api/admin/sliders/:id', requireAdmin('sliders'), (req: AuthedRequest, res) => {
    const db = getDb();
    const idx = db.sliders.findIndex((s) => s.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Slider not found' });
    const b = req.body ?? {};
    db.sliders[idx] = {
      ...db.sliders[idx],
      titleEn: sanitizeText(b.titleEn, 200) || db.sliders[idx].titleEn,
      titleHi: sanitizeText(b.titleHi, 200),
      subtitleEn: sanitizeText(b.subtitleEn, 300),
      subtitleHi: sanitizeText(b.subtitleHi, 300),
      buttonText: sanitizeText(b.buttonText, 60),
      buttonUrl: sanitizeUrl(b.buttonUrl) || '/',
      imageUrl: sanitizeUrl(b.imageUrl) || db.sliders[idx].imageUrl,
      sortOrder: Number(b.sortOrder) || db.sliders[idx].sortOrder,
      active: b.active !== undefined ? Boolean(b.active) : db.sliders[idx].active,
    };
    saveDb();
    res.json(db.sliders[idx]);
  });

  app.delete('/api/admin/sliders/:id', requireAdmin('sliders'), (req: AuthedRequest, res) => {
    const db = getDb();
    db.sliders = db.sliders.filter((s) => s.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  app.post('/api/admin/dignitaries', requireAdmin('sliders'), (req: AuthedRequest, res) => {
    const db = getDb();
    const b = req.body ?? {};
    const item = {
      id: `dig-${crypto.randomUUID().slice(0, 8)}`,
      name: sanitizeText(b.name, 140),
      designation: sanitizeText(b.designation, 140),
      roleTitle: sanitizeText(b.roleTitle, 180),
      imageUrl: sanitizeUrl(b.imageUrl) || '/src/assets/images/faculty_portrait_principal_1796112764654.jpg',
      message: sanitizeText(b.message, 2000),
      sortOrder: Number(b.sortOrder) || db.dignitaries.length + 1,
      active: b.active !== false,
    };
    db.dignitaries.push(item);
    saveDb();
    res.status(201).json(item);
  });

  app.put('/api/admin/dignitaries/:id', requireAdmin('sliders'), (req: AuthedRequest, res) => {
    const db = getDb();
    const idx = db.dignitaries.findIndex((d) => d.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    const b = req.body ?? {};
    db.dignitaries[idx] = {
      ...db.dignitaries[idx],
      name: sanitizeText(b.name, 140) || db.dignitaries[idx].name,
      designation: sanitizeText(b.designation, 140),
      roleTitle: sanitizeText(b.roleTitle, 180),
      imageUrl: sanitizeUrl(b.imageUrl) || db.dignitaries[idx].imageUrl,
      message: sanitizeText(b.message, 2000),
      sortOrder: Number(b.sortOrder) || db.dignitaries[idx].sortOrder,
      active: b.active !== undefined ? Boolean(b.active) : db.dignitaries[idx].active,
    };
    saveDb();
    res.json(db.dignitaries[idx]);
  });

  app.delete('/api/admin/dignitaries/:id', requireAdmin('sliders'), (req: AuthedRequest, res) => {
    const db = getDb();
    db.dignitaries = db.dignitaries.filter((d) => d.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  // Homepage Sections, Stats & Quick Portals
  app.put('/api/admin/homepage-sections', requireAdmin(), (req: AuthedRequest, res) => {
    const db = getDb();
    if (Array.isArray(req.body?.sections)) {
      db.homepageSections = req.body.sections.map((s: any, idx: number) => ({
        id: sanitizeText(s.id, 60),
        key: s.key,
        titleEn: sanitizeText(s.titleEn, 150),
        titleHi: sanitizeText(s.titleHi, 150),
        visible: Boolean(s.visible),
        sortOrder: idx + 1,
      }));
      saveDb();
      addActivityLog(req.admin?.name || 'Admin', 'UPDATE', 'Homepage', 'Updated homepage section layout & visibility.');
    }
    res.json(db.homepageSections);
  });

  app.put('/api/admin/stats', requireAdmin(), (req: AuthedRequest, res) => {
    const db = getDb();
    if (Array.isArray(req.body?.stats)) {
      db.stats = req.body.stats.map((st: any, idx: number) => ({
        id: sanitizeText(st.id, 60) || `st-${idx + 1}`,
        label: sanitizeText(st.label, 80),
        value: sanitizeText(st.value, 30),
        icon: sanitizeText(st.icon, 40) || 'Scale',
        color: sanitizeText(st.color, 20) || '#2F8F9D',
        sortOrder: idx + 1,
      }));
      saveDb();
      addActivityLog(req.admin?.name || 'Admin', 'UPDATE', 'Homepage', 'Updated statistical counters.');
    }
    res.json(db.stats);
  });

  app.put('/api/admin/quick-portals', requireAdmin(), (req: AuthedRequest, res) => {
    const db = getDb();
    if (Array.isArray(req.body?.quickPortals)) {
      db.quickPortals = req.body.quickPortals.map((qp: any, idx: number) => ({
        id: sanitizeText(qp.id, 60) || `qp-${idx + 1}`,
        label: sanitizeText(qp.label, 80),
        url: sanitizeUrl(qp.url) || '/',
        icon: sanitizeText(qp.icon, 40) || 'Landmark',
        color: sanitizeText(qp.color, 20) || '#1F618D',
        isNew: Boolean(qp.isNew),
        sortOrder: idx + 1,
        active: qp.active !== false,
      }));
      saveDb();
    }
    res.json(db.quickPortals);
  });

  // Courses CRUD
  app.post('/api/admin/courses', requireAdmin('courses'), (req: AuthedRequest, res) => {
    const db = getDb();
    const b = req.body ?? {};
    const item = {
      id: `course-${crypto.randomUUID().slice(0, 8)}`,
      name: sanitizeText(b.name, 160),
      nameHi: sanitizeText(b.nameHi, 160),
      shortName: sanitizeText(b.shortName, 40),
      duration: sanitizeText(b.duration, 60),
      description: sanitizeText(b.description, 3000),
      eligibility: sanitizeText(b.eligibility, 400),
      seats: Number(b.seats) || 60,
      fee: sanitizeText(b.fee, 80),
      imageUrl: sanitizeUrl(b.imageUrl) || '/src/assets/images/hero_moot_court_1796112762284.jpg',
      syllabusUrl: sanitizeUrl(b.syllabusUrl),
      status: b.status === 'draft' ? ('draft' as const) : ('published' as const),
      featured: Boolean(b.featured),
      sortOrder: Number(b.sortOrder) || db.courses.length + 1,
    };
    db.courses.push(item);
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'CREATE', 'Courses', `Created course "${item.shortName}"`);
    res.status(201).json(item);
  });

  app.put('/api/admin/courses/:id', requireAdmin('courses'), (req: AuthedRequest, res) => {
    const db = getDb();
    const idx = db.courses.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Course not found' });
    const b = req.body ?? {};
    db.courses[idx] = {
      ...db.courses[idx],
      name: sanitizeText(b.name, 160) || db.courses[idx].name,
      nameHi: sanitizeText(b.nameHi, 160),
      shortName: sanitizeText(b.shortName, 40) || db.courses[idx].shortName,
      duration: sanitizeText(b.duration, 60),
      description: sanitizeText(b.description, 3000),
      eligibility: sanitizeText(b.eligibility, 400),
      seats: Number(b.seats) || db.courses[idx].seats,
      fee: sanitizeText(b.fee, 80),
      imageUrl: sanitizeUrl(b.imageUrl) || db.courses[idx].imageUrl,
      syllabusUrl: sanitizeUrl(b.syllabusUrl),
      status: b.status === 'draft' ? 'draft' : 'published',
      featured: b.featured !== undefined ? Boolean(b.featured) : db.courses[idx].featured,
      sortOrder: Number(b.sortOrder) || db.courses[idx].sortOrder,
    };
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'UPDATE', 'Courses', `Updated course "${db.courses[idx].shortName}"`);
    res.json(db.courses[idx]);
  });

  app.delete('/api/admin/courses/:id', requireAdmin('courses'), (req: AuthedRequest, res) => {
    const db = getDb();
    db.courses = db.courses.filter((c) => c.id !== req.params.id);
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'DELETE', 'Courses', `Deleted course ${req.params.id}`);
    res.json({ ok: true });
  });

  // Faculty CRUD
  app.post('/api/admin/faculty', requireAdmin('faculty'), (req: AuthedRequest, res) => {
    const db = getDb();
    const b = req.body ?? {};
    const item = {
      id: `fac-${crypto.randomUUID().slice(0, 8)}`,
      name: sanitizeText(b.name, 140),
      photoUrl: sanitizeUrl(b.photoUrl) || '/src/assets/images/faculty_portrait_principal_1796112764654.jpg',
      designation: sanitizeText(b.designation, 120),
      qualification: sanitizeText(b.qualification, 180),
      specialization: sanitizeText(b.specialization, 180),
      experience: sanitizeText(b.experience, 60),
      email: sanitizeText(b.email, 150),
      department: sanitizeText(b.department, 120),
      bio: sanitizeText(b.bio, 1500),
      sortOrder: Number(b.sortOrder) || db.faculty.length + 1,
      active: b.active !== false,
    };
    db.faculty.push(item);
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'CREATE', 'Faculty', `Added faculty "${item.name}"`);
    res.status(201).json(item);
  });

  app.put('/api/admin/faculty/:id', requireAdmin('faculty'), (req: AuthedRequest, res) => {
    const db = getDb();
    const idx = db.faculty.findIndex((f) => f.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Faculty not found' });
    const b = req.body ?? {};
    db.faculty[idx] = {
      ...db.faculty[idx],
      name: sanitizeText(b.name, 140) || db.faculty[idx].name,
      photoUrl: sanitizeUrl(b.photoUrl) || db.faculty[idx].photoUrl,
      designation: sanitizeText(b.designation, 120),
      qualification: sanitizeText(b.qualification, 180),
      specialization: sanitizeText(b.specialization, 180),
      experience: sanitizeText(b.experience, 60),
      email: sanitizeText(b.email, 150),
      department: sanitizeText(b.department, 120),
      bio: sanitizeText(b.bio, 1500),
      sortOrder: Number(b.sortOrder) || db.faculty[idx].sortOrder,
      active: b.active !== undefined ? Boolean(b.active) : db.faculty[idx].active,
    };
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'UPDATE', 'Faculty', `Updated faculty "${db.faculty[idx].name}"`);
    res.json(db.faculty[idx]);
  });

  app.delete('/api/admin/faculty/:id', requireAdmin('faculty'), (req: AuthedRequest, res) => {
    const db = getDb();
    db.faculty = db.faculty.filter((f) => f.id !== req.params.id);
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'DELETE', 'Faculty', `Deleted faculty ${req.params.id}`);
    res.json({ ok: true });
  });

  // Notices CRUD
  app.post('/api/admin/notices', requireAdmin('notices'), (req: AuthedRequest, res) => {
    const db = getDb();
    const b = req.body ?? {};
    const item = {
      id: `not-${crypto.randomUUID().slice(0, 8)}`,
      title: sanitizeText(b.title, 250),
      date: sanitizeText(b.date, 20) || new Date().toISOString().slice(0, 10),
      category: (['Notice', 'Circular', 'News', 'Exam'].includes(b.category) ? b.category : 'Notice') as
        | 'Notice'
        | 'Circular'
        | 'News'
        | 'Exam',
      language: (['English', 'Hindi', 'Bilingual'].includes(b.language) ? b.language : 'English') as
        | 'English'
        | 'Hindi'
        | 'Bilingual',
      description: sanitizeText(b.description, 3000),
      pdfUrl: sanitizeUrl(b.pdfUrl),
      imageUrl: sanitizeUrl(b.imageUrl),
      fileSize: sanitizeText(b.fileSize, 30) || 'PDF',
      important: Boolean(b.important),
      published: b.published !== false,
      createdAt: new Date().toISOString(),
    };
    db.notices.unshift(item);
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'CREATE', 'Notices', `Published notice "${item.title.slice(0, 50)}"`);
    res.status(201).json(item);
  });

  app.put('/api/admin/notices/:id', requireAdmin('notices'), (req: AuthedRequest, res) => {
    const db = getDb();
    const idx = db.notices.findIndex((n) => n.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Notice not found' });
    const b = req.body ?? {};
    db.notices[idx] = {
      ...db.notices[idx],
      title: sanitizeText(b.title, 250) || db.notices[idx].title,
      date: sanitizeText(b.date, 20) || db.notices[idx].date,
      category: ['Notice', 'Circular', 'News', 'Exam'].includes(b.category) ? b.category : db.notices[idx].category,
      language: ['English', 'Hindi', 'Bilingual'].includes(b.language) ? b.language : db.notices[idx].language,
      description: sanitizeText(b.description, 3000),
      pdfUrl: sanitizeUrl(b.pdfUrl),
      imageUrl: sanitizeUrl(b.imageUrl),
      fileSize: sanitizeText(b.fileSize, 30),
      important: b.important !== undefined ? Boolean(b.important) : db.notices[idx].important,
      published: b.published !== undefined ? Boolean(b.published) : db.notices[idx].published,
    };
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'UPDATE', 'Notices', `Updated notice "${db.notices[idx].title.slice(0, 50)}"`);
    res.json(db.notices[idx]);
  });

  app.delete('/api/admin/notices/:id', requireAdmin('notices'), (req: AuthedRequest, res) => {
    const db = getDb();
    db.notices = db.notices.filter((n) => n.id !== req.params.id);
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'DELETE', 'Notices', `Deleted notice ${req.params.id}`);
    res.json({ ok: true });
  });

  // Events CRUD
  app.post('/api/admin/events', requireAdmin('events'), (req: AuthedRequest, res) => {
    const db = getDb();
    const b = req.body ?? {};
    const item = {
      id: `evt-${crypto.randomUUID().slice(0, 8)}`,
      title: sanitizeText(b.title, 250),
      date: sanitizeText(b.date, 20) || new Date().toISOString().slice(0, 10),
      location: sanitizeText(b.location, 150),
      language: sanitizeText(b.language, 40) || 'English',
      fileSize: sanitizeText(b.fileSize, 30) || '1.0 MB',
      description: sanitizeText(b.description, 3000),
      imageUrl: sanitizeUrl(b.imageUrl) || '/src/assets/images/campus_convocation_event_1796112763560.jpg',
      published: b.published !== false,
    };
    db.events.unshift(item);
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'CREATE', 'Events', `Created event "${item.title}"`);
    res.status(201).json(item);
  });

  app.put('/api/admin/events/:id', requireAdmin('events'), (req: AuthedRequest, res) => {
    const db = getDb();
    const idx = db.events.findIndex((e) => e.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Event not found' });
    const b = req.body ?? {};
    db.events[idx] = {
      ...db.events[idx],
      title: sanitizeText(b.title, 250) || db.events[idx].title,
      date: sanitizeText(b.date, 20) || db.events[idx].date,
      location: sanitizeText(b.location, 150),
      language: sanitizeText(b.language, 40),
      fileSize: sanitizeText(b.fileSize, 30),
      description: sanitizeText(b.description, 3000),
      imageUrl: sanitizeUrl(b.imageUrl) || db.events[idx].imageUrl,
      published: b.published !== undefined ? Boolean(b.published) : db.events[idx].published,
    };
    saveDb();
    res.json(db.events[idx]);
  });

  app.delete('/api/admin/events/:id', requireAdmin('events'), (req: AuthedRequest, res) => {
    const db = getDb();
    db.events = db.events.filter((e) => e.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  // Admissions & Enquiries
  app.put('/api/admin/admissions', requireAdmin('enquiries'), (req: AuthedRequest, res) => {
    const db = getDb();
    const b = req.body ?? {};
    db.admissions = {
      overview: sanitizeText(b.overview, 3000) || db.admissions.overview,
      procedure: sanitizeText(b.procedure, 3000) || db.admissions.procedure,
      eligibility: sanitizeText(b.eligibility, 2000) || db.admissions.eligibility,
      importantDates: Array.isArray(b.importantDates) ? b.importantDates : db.admissions.importantDates,
      feeStructure: Array.isArray(b.feeStructure) ? b.feeStructure : db.admissions.feeStructure,
      documentsRequired: Array.isArray(b.documentsRequired) ? b.documentsRequired : db.admissions.documentsRequired,
      formLink: sanitizeUrl(b.formLink) || '#enquiry-form',
      brochureUrl: sanitizeUrl(b.brochureUrl) || db.admissions.brochureUrl,
    };
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'UPDATE', 'Admissions', 'Updated admission procedure & dates.');
    res.json(db.admissions);
  });

  app.patch('/api/admin/admission-enquiries/:id', requireAdmin('enquiries'), (req: AuthedRequest, res) => {
    const db = getDb();
    const item = db.admissionEnquiries.find((e) => e.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Enquiry not found' });
    if (['New', 'Reviewed', 'Contacted'].includes(req.body?.status)) {
      item.status = req.body.status;
    }
    saveDb();
    res.json(item);
  });

  app.delete('/api/admin/admission-enquiries/:id', requireAdmin('enquiries'), (req: AuthedRequest, res) => {
    const db = getDb();
    db.admissionEnquiries = db.admissionEnquiries.filter((e) => e.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  // Gallery Albums & Media
  app.post('/api/admin/galleries', requireAdmin('gallery'), (req: AuthedRequest, res) => {
    const db = getDb();
    const b = req.body ?? {};
    const album = {
      id: `gal-${crypto.randomUUID().slice(0, 8)}`,
      title: sanitizeText(b.title, 180),
      category: sanitizeText(b.category, 80) || 'Campus',
      type: b.type === 'video' ? ('video' as const) : ('photo' as const),
      coverUrl: sanitizeUrl(b.coverUrl) || '/src/assets/images/hero_campus_building_1796112762642.jpg',
      description: sanitizeText(b.description, 1000),
      createdAt: new Date().toISOString(),
    };
    db.galleries.unshift(album);
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'CREATE', 'Gallery', `Created album "${album.title}"`);
    res.status(201).json(album);
  });

  app.delete('/api/admin/galleries/:id', requireAdmin('gallery'), (req: AuthedRequest, res) => {
    const db = getDb();
    db.galleries = db.galleries.filter((g) => g.id !== req.params.id);
    db.galleryImages = db.galleryImages.filter((gi) => gi.galleryId !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  app.post('/api/admin/gallery-images', requireAdmin('gallery'), (req: AuthedRequest, res) => {
    const db = getDb();
    const b = req.body ?? {};
    const media = {
      id: `gi-${crypto.randomUUID().slice(0, 8)}`,
      galleryId: sanitizeText(b.galleryId, 80),
      url: sanitizeUrl(b.url) || '/src/assets/images/hero_campus_building_1796112762642.jpg',
      videoUrl: sanitizeUrl(b.videoUrl),
      caption: sanitizeText(b.caption, 250),
      sortOrder: db.galleryImages.length + 1,
    };
    db.galleryImages.push(media);
    saveDb();
    res.status(201).json(media);
  });

  app.delete('/api/admin/gallery-images/:id', requireAdmin('gallery'), (req: AuthedRequest, res) => {
    const db = getDb();
    db.galleryImages = db.galleryImages.filter((gi) => gi.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  // Documents CRUD
  app.post('/api/admin/documents', requireAdmin('documents'), (req: AuthedRequest, res) => {
    const db = getDb();
    const b = req.body ?? {};
    const validCats = ['Prospectus', 'Academic Calendar', 'Syllabus', 'Policies', 'Reports', 'Important Documents'];
    const doc = {
      id: `doc-${crypto.randomUUID().slice(0, 8)}`,
      title: sanitizeText(b.title, 200),
      category: (validCats.includes(b.category) ? b.category : 'Important Documents') as any,
      fileUrl: sanitizeUrl(b.fileUrl) || '/api/sample-pdf/document',
      fileType: sanitizeText(b.fileType, 20) || 'PDF',
      fileSize: sanitizeText(b.fileSize, 30) || '500 KB',
      downloads: 0,
      published: b.published !== false,
      createdAt: new Date().toISOString(),
    };
    db.documents.unshift(doc);
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'CREATE', 'Documents', `Uploaded document "${doc.title}"`);
    res.status(201).json(doc);
  });

  app.delete('/api/admin/documents/:id', requireAdmin('documents'), (req: AuthedRequest, res) => {
    const db = getDb();
    db.documents = db.documents.filter((d) => d.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  // Contact Messages Inbox
  app.patch('/api/admin/contact-messages/:id', requireAdmin('enquiries'), (req: AuthedRequest, res) => {
    const db = getDb();
    const msg = db.contactMessages.find((m) => m.id === req.params.id);
    if (!msg) return res.status(404).json({ error: 'Message not found' });
    if (['New', 'Replied', 'Archived'].includes(req.body?.status)) {
      msg.status = req.body.status;
    }
    if (typeof req.body?.adminReplyNote === 'string') {
      msg.adminReplyNote = sanitizeText(req.body.adminReplyNote, 1500);
    }
    saveDb();
    res.json(msg);
  });

  app.delete('/api/admin/contact-messages/:id', requireAdmin('enquiries'), (req: AuthedRequest, res) => {
    const db = getDb();
    db.contactMessages = db.contactMessages.filter((m) => m.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  // Footer Management
  app.put('/api/admin/footer', requireAdmin(), (req: AuthedRequest, res) => {
    const db = getDb();
    const b = req.body ?? {};
    if (b.footerConfig) {
      db.footerConfig = {
        aboutText: sanitizeText(b.footerConfig.aboutText, 600),
        copyrightText: sanitizeText(b.footerConfig.copyrightText, 250),
        feedbackUrl: sanitizeUrl(b.footerConfig.feedbackUrl) || '/contact',
        googleAppUrl: sanitizeUrl(b.footerConfig.googleAppUrl) || '/',
        cmsAppUrl: sanitizeUrl(b.footerConfig.cmsAppUrl) || '/admin',
      };
    }
    if (Array.isArray(b.footerLinks)) {
      db.footerLinks = b.footerLinks.map((fl: any, idx: number) => ({
        id: sanitizeText(fl.id, 60) || `fl-${crypto.randomUUID().slice(0, 6)}`,
        column: fl.column === 'important' ? 'important' : 'quick',
        label: sanitizeText(fl.label, 120),
        url: sanitizeUrl(fl.url) || '/',
        sortOrder: idx + 1,
        active: fl.active !== false,
      }));
    }
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'UPDATE', 'Footer', 'Updated footer links & copyright.');
    res.json({ footerConfig: db.footerConfig, footerLinks: db.footerLinks });
  });

  // Admin Users Management (Super Admin only)
  app.post('/api/admin/users', requireAdmin('*'), (req: AuthedRequest, res) => {
    const db = getDb();
    const b = req.body ?? {};
    const name = sanitizeText(b.name, 120);
    const email = sanitizeText(b.email, 150).toLowerCase();
    const password = typeof b.password === 'string' ? b.password : '';
    const roleId = sanitizeText(b.roleId, 60) || 'role-editor';
    if (!name || !email.includes('@') || password.length < 8) {
      return res.status(400).json({ error: 'Name, valid email, and password (min 8 chars) required.' });
    }
    if (db.admins.some((a) => a.email.toLowerCase() === email)) {
      return res.status(409).json({ error: 'An admin with this email already exists.' });
    }
    const newAdmin: AdminUser = {
      id: `adm-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      passwordHash: hashPassword(password),
      roleId,
      active: true,
      createdAt: new Date().toISOString(),
    };
    db.admins.push(newAdmin);
    saveDb();
    addActivityLog(req.admin?.name || 'Admin', 'CREATE', 'Users', `Added admin user ${newAdmin.email}`);
    res.status(201).json(toPublicAdmin(newAdmin));
  });

  app.patch('/api/admin/users/:id', requireAdmin('*'), (req: AuthedRequest, res) => {
    const db = getDb();
    const user = db.admins.find((a) => a.id === req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (typeof req.body?.active === 'boolean') user.active = req.body.active;
    if (typeof req.body?.roleId === 'string') user.roleId = sanitizeText(req.body.roleId, 60);
    saveDb();
    res.json(toPublicAdmin(user));
  });

  app.delete('/api/admin/users/:id', requireAdmin('*'), (req: AuthedRequest, res) => {
    const db = getDb();
    if (req.admin?.id === req.params.id) {
      return res.status(400).json({ error: 'Cannot delete your own active account.' });
    }
    db.admins = db.admins.filter((a) => a.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  // Vite or Production Static Middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bharat Institute of Law server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
