const path = require('path');
const fs = require('fs');
const express = require('express');
const admin = require('firebase-admin');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

const firebaseConfig = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'firebase-applet-config.json'), 'utf8')
);

const adminApp = admin.apps.length
  ? admin.app()
  : admin.initializeApp({ projectId: firebaseConfig.projectId });
const db = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId);

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Simple per-IP rate limit: max 5 submissions per 10 minutes
const rateWindowMs = 10 * 60 * 1000;
const rateHits = new Map();
function isRateLimited(ip) {
  const now = Date.now();
  const hits = (rateHits.get(ip) || []).filter((t) => t > now - rateWindowMs);
  if (hits.length >= 5) {
    rateHits.set(ip, hits);
    return true;
  }
  hits.push(now);
  rateHits.set(ip, hits);
  return false;
}

const cleanStr = (v, max = 300) =>
  String(v ?? '')
    .replace(/<[^>]*>/g, '')
    .trim()
    .slice(0, max);

const cleanList = (v, maxItems = 12, maxLen = 100) =>
  Array.isArray(v)
    ? v
        .slice(0, maxItems)
        .map((x) => cleanStr(x, maxLen))
        .filter(Boolean)
    : [];

app.post('/api/briefs', async (req, res) => {
  const origin = req.get('origin') || '';
  const host = (req.get('host') || '').replace(/:\d+$/, '');
  if (origin) {
    try {
      if (new URL(origin).hostname !== host) {
        return res.status(403).json({ ok: false, error: 'Forbidden' });
      }
    } catch {
      return res.status(403).json({ ok: false, error: 'Forbidden' });
    }
  }

  const body = req.body || {};

  // Bot checks: honeypot must be empty; quiz cannot be completed in under 3s
  if (body.company_website) {
    return res.json({ ok: true });
  }
  if (typeof body.elapsedMs === 'number' && body.elapsedMs < 3000) {
    return res.json({ ok: true });
  }

  const ip = req.ip || 'unknown';
  if (isRateLimited(ip)) {
    return res.status(429).json({ ok: false, error: 'Too many submissions, please try again later.' });
  }

  const record = {
    businessType: cleanStr(body.businessType, 100),
    businessName: cleanStr(body.businessName, 200),
    location: cleanStr(body.location, 200),
    instagram: cleanStr(body.instagram, 100),
    highlights: cleanList(body.highlights),
    signatureItem: cleanStr(body.signatureItem, 300),
    whyLove: cleanStr(body.whyLove, 1000),
    goal: cleanStr(body.goal, 100),
    vibe: cleanStr(body.vibe, 100),
    services: cleanList(body.services),
    timeline: cleanStr(body.timeline, 100),
    contactName: cleanStr(body.contactName, 200),
    phone: cleanStr(body.phone, 40),
    email: cleanStr(body.email, 320),
    contactMethod: cleanStr(body.contactMethod, 50),
    notes: cleanStr(body.notes, 1000),
    leadScore: Math.max(0, Math.min(100, Number(body.leadScore) || 0)),
    recommendation: cleanStr(body.recommendation, 300),
    videoIdea: cleanStr(body.videoIdea, 500),
    source: cleanStr(body.source, 50) || 'Website',
    submittedAt: cleanStr(body.submittedAt, 50) || new Date().toISOString(),
  };

  if (!record.contactName || record.phone.replace(/\D/g, '').length < 10) {
    return res.status(400).json({ ok: false, error: 'Missing contact details.' });
  }

  try {
    const docRef = await db.collection('briefs').add({
      ...record,
      createdAt: FieldValue.serverTimestamp(),
    });

    // Optional Google Sheets Apps Script forwarder (set via env var if desired)
    const sheetsUrl = process.env.SHEETS_WEBHOOK_URL || '';
    if (sheetsUrl) {
      fetch(sheetsUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...record, secret: process.env.SHEETS_SECRET || '' }),
      }).catch((err) => console.error('Sheets forward error:', err.message));
    }

    return res.json({ ok: true, id: docRef.id });
  } catch (err) {
    console.error('Failed to save brief:', err);
    return res.status(500).json({ ok: false, error: 'Could not save brief.' });
  }
});

// Serve only public frontend files (block server/config/backend files)
const publicFiles = new Set(['/index.html', '/styles.css', '/script.js', '/config.js']);
app.use('/assets', express.static(path.join(__dirname, 'assets'), { maxAge: '7d' }));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('*', (req, res) => {
  if (publicFiles.has(req.path)) {
    return res.sendFile(path.join(__dirname, req.path.slice(1)));
  }
  return res.status(404).send('Not found');
});

const port = Number(process.env.PORT) || 8080;
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
app.listen(port, host, () => {
  console.log(`Halal Foodistan listening on http://localhost:${port}`);
});
