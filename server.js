const path = require('path');
const fs = require('fs');
const dns = require('dns').promises;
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

function validatePhone(phone) {
  const raw = String(phone || '').trim();
  if (!raw) return 'Phone number is required.';
  if (/[a-zA-Z]/.test(raw) || !/^[+\d()\s.-]+$/.test(raw)) {
    return 'Please enter a valid phone number.';
  }
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    return 'Please enter a valid 10–15 digit phone number.';
  }
  if (/^(\d)\1+$/.test(digits)) return 'Please enter a real phone number.';
  const local = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
  if (local === '1234567890' || local === '0123456789' || local === '9876543210') {
    return 'Please enter a real phone number.';
  }
  if (local.length === 10 && (/^[01]/.test(local) || /^[01]/.test(local.slice(3)))) {
    return 'Please enter a valid US/Canada phone number (check the area code).';
  }
  return '';
}

async function validateEmailWithDns(email) {
  const v = String(email || '').trim().toLowerCase();
  if (!v) return 'Email address is required.';
  if (v.length > 320 || /\s/.test(v) || v.includes('..')) {
    return 'Please enter a valid email address.';
  }
  if (!/^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(v)) {
    return 'Please enter a valid email address (e.g. name@domain.com).';
  }
  const domain = v.split('@')[1];
  try {
    const mx = await Promise.race([
      dns.resolveMx(domain),
      new Promise((_, reject) => setTimeout(() => reject(new Error('DNS_TIMEOUT')), 2500)),
    ]);
    if (!Array.isArray(mx) || mx.length === 0) {
      return `The email domain "@${domain}" does not appear to accept email. Please double-check it.`;
    }
  } catch (err) {
    if (err && (err.code === 'ENOTFOUND' || err.code === 'ENODATA' || err.code === 'NXDOMAIN')) {
      return `The email domain "@${domain}" could not be found. Please double-check your email.`;
    }
    // On transient DNS timeout/network errors, allow valid syntax through rather than blocking real leads
  }
  return '';
}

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
    email: cleanStr(body.email, 320).toLowerCase(),
    contactDate: cleanStr(body.contactDate, 30),
    contactTime: cleanStr(body.contactTime, 30),
    bestTimeToReach: cleanStr(body.bestTimeToReach, 100),
    contactMethod: cleanStr(body.contactMethod, 50),
    notes: cleanStr(body.notes, 1000),
    leadScore: Math.max(0, Math.min(100, Number(body.leadScore) || 0)),
    recommendation: cleanStr(body.recommendation, 300),
    videoIdea: cleanStr(body.videoIdea, 500),
    source: cleanStr(body.source, 50) || 'Website',
    submittedAt: cleanStr(body.submittedAt, 50) || new Date().toISOString(),
  };

  if (!record.contactName) {
    return res.status(400).json({ ok: false, field: 'contactName', error: 'Your name is required.' });
  }
  const phoneMsg = validatePhone(record.phone);
  if (phoneMsg) {
    return res.status(400).json({ ok: false, field: 'phone', error: phoneMsg });
  }
  const emailMsg = await validateEmailWithDns(record.email);
  if (emailMsg) {
    return res.status(400).json({ ok: false, field: 'email', error: emailMsg });
  }

  try {
    const docRef = await db.collection('briefs').add({
      ...record,
      createdAt: FieldValue.serverTimestamp(),
    });

    // Forward to Google Sheets + Gmail Apps Script (awaited before response so Cloud Run doesn't throttle it)
    let sheetSaved = false;
    const sheetsUrl = process.env.SHEETS_WEBHOOK_URL || '';
    if (sheetsUrl) {
      try {
        const sRes = await fetch(sheetsUrl, {
          method: 'POST',
          redirect: 'follow',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...record, secret: process.env.SHEETS_SECRET || '' }),
          signal: AbortSignal.timeout(8000),
        });
        const sText = await sRes.text();
        try {
          const sJson = JSON.parse(sText);
          sheetSaved = Boolean(sJson.ok);
          if (!sheetSaved) console.error('Sheets webhook rejected:', sJson.error || sText.slice(0, 200));
        } catch {
          sheetSaved = sRes.ok;
        }
      } catch (err) {
        console.error('Sheets forward error:', err.message);
      }
    }

    return res.json({ ok: true, id: docRef.id, sheetSaved });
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
