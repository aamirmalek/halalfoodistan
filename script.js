/* Halal Foodistan – one-question-at-a-time video brief quiz */

const STORAGE_KEY = 'halal-foodistan-video-brief-v2';

// ---------------------------------------------------------------------------
// Questions. Edit this list to change the quiz – the UI is generated from it.
// type: 'single' (tap one, auto-advances) | 'multi' (tap many) | 'fields' (inputs)
// ---------------------------------------------------------------------------
const QUESTIONS = [
  {
    id: 'businessType',
    type: 'single',
    kicker: "Let's start easy 👋",
    title: 'What kind of business do you run?',
    options: [
      { value: 'Restaurant', emoji: '🍽️', label: 'Restaurant' },
      { value: 'Food truck', emoji: '🚚', label: 'Food truck' },
      { value: 'Café / Dessert', emoji: '🧁', label: 'Café / Dessert' },
      { value: 'Product / E-commerce', emoji: '📦', label: 'Product / Brand' },
      { value: 'UGC / Brand collab', emoji: '🤳', label: 'UGC / Collab' },
      { value: 'Catering', emoji: '🥘', label: 'Catering' },
      { value: 'Grocery / Butcher', emoji: '🛒', label: 'Grocery / Butcher' },
      { value: 'Retail / Local shop', emoji: '🛍️', label: 'Retail / Shop' },
      { value: 'Other business', emoji: '💼', label: 'Something else' },
    ],
  },
  {
    id: 'basics',
    type: 'fields',
    kicker: 'Nice to meet you',
    title: "What's your business called?",
    fields: [
      { name: 'businessName', label: 'Business name', placeholder: "e.g. Dave's Hot Chicken", required: true, autocomplete: 'organization' },
      { name: 'location', label: 'City / area', placeholder: 'e.g. Dallas, TX', optional: true },
    ],
    twoCol: true,
  },
  {
    id: 'instagram',
    type: 'fields',
    kicker: 'Time to check out your page 👀',
    title: (a) => `What's ${a.businessName ? a.businessName + "'s" : 'your'} Instagram?`,
    help: "We'll look at it before we plan your video.",
    fields: [{ name: 'instagram', label: 'Instagram handle', placeholder: 'yourbusiness', prefix: '@', required: true }],
    skip: { label: "We don't have one yet", set: { instagram: 'None yet' } },
  },
  {
    id: 'highlights',
    type: 'multi',
    kicker: 'The fun part 🎬',
    title: 'What should people see in your video?',
    help: 'Pick as many as you like.',
    options: [
      { value: 'Signature dish', emoji: '🔥', label: 'Signature dish' },
      { value: 'Product demo / unboxing', emoji: '📦', label: 'Product demo / unboxing' },
      { value: 'UGC / creator review', emoji: '🤳', label: 'UGC / creator review' },
      { value: 'Food being made', emoji: '👨‍🍳', label: 'Food being made' },
      { value: 'Ambiance & vibe', emoji: '✨', label: 'Ambiance & vibe' },
      { value: "Owner's story", emoji: '🎙️', label: "Owner's story" },
      { value: 'Deal / offer', emoji: '💸', label: 'A deal or offer' },
      { value: 'New menu / launch', emoji: '🚀', label: 'New launch / drop' },
      { value: 'Customer reactions', emoji: '😋', label: 'Customer reactions' },
      { value: 'Events & catering', emoji: '🎉', label: 'Events & catering' },
    ],
  },
  {
    id: 'star',
    type: 'fields',
    kicker: 'Brag a little 😎',
    title: "What's the one thing people HAVE to try?",
    help: 'This could be your signature dish, best-selling product, or something only you do.',
    fields: [
      { name: 'signatureItem', label: 'Star dish or product', placeholder: 'e.g. Smash burger, spice blend, skincare kit…', optional: true },
      { name: 'whyLove', label: 'Why do customers love you?', placeholder: 'e.g. Family recipe, premium ingredients, fast shipping…', textarea: true, optional: true },
    ],
    skip: { label: 'Skip for now', set: {} },
  },
  {
    id: 'goal',
    type: 'single',
    kicker: 'Big picture',
    title: 'What do you want this video to do?',
    options: [
      { value: 'More walk-ins', emoji: '🚶', label: 'More walk-ins', sub: 'Bring people through the door' },
      { value: 'More followers', emoji: '📈', label: 'Grow our page', sub: 'More followers & reach' },
      { value: 'Promote an offer', emoji: '💸', label: 'Promote an offer', sub: 'Deal, combo, or special' },
      { value: 'Grand opening', emoji: '🎊', label: 'Grand opening', sub: 'Launch a new spot or product' },
      { value: 'Build our brand', emoji: '🏆', label: 'Build our brand', sub: 'Look premium & trusted' },
      { value: 'More orders', emoji: '🛵', label: 'More orders', sub: 'Online, delivery, or product sales' },
    ],
  },
  {
    id: 'vibe',
    type: 'single',
    kicker: 'Pick a style',
    title: 'What should your video feel like?',
    options: [
      { value: 'Cinematic & premium', emoji: '🎬', label: 'Cinematic', sub: 'Slow, moody, premium' },
      { value: 'UGC / authentic creator', emoji: '🤳', label: 'UGC / Creator', sub: 'Real, relatable, high-converting' },
      { value: 'Fun & trendy', emoji: '😂', label: 'Fun & trendy', sub: 'Memes, trends, humor' },
      { value: 'Raw street-food', emoji: '🌶️', label: 'Street-food raw', sub: 'Sizzle, flames, real' },
      { value: 'Warm & family', emoji: '🏡', label: 'Warm & family', sub: 'Heart, story, community' },
      { value: 'Fast-paced ASMR', emoji: '🎧', label: 'Fast ASMR', sub: 'Quick cuts, crunchy sounds' },
      { value: 'Surprise me', emoji: '🎲', label: 'Surprise me', sub: 'You pick, you’re the pros' },
    ],
  },
  {
    id: 'services',
    type: 'multi',
    kicker: 'Almost there 🙌',
    title: 'What do you need help with?',
    help: 'Pick everything you’re interested in.',
    options: [
      { value: 'Reels / short videos', emoji: '🎥', label: 'Reels / short videos' },
      { value: 'UGC (User-Generated Content)', emoji: '🤳', label: 'UGC content' },
      { value: 'Product videos & promos', emoji: '📦', label: 'Product videos' },
      { value: 'Food review visit', emoji: '🍽️', label: 'Food review visit' },
      { value: 'Photography', emoji: '📸', label: 'Photography' },
      { value: 'Social media management', emoji: '📱', label: 'Managing our socials' },
      { value: 'Meta ads', emoji: '🎯', label: 'Meta ads' },
      { value: 'Owner interview / podcast', emoji: '🎙️', label: 'Owner interview' },
      { value: 'Event coverage', emoji: '🎉', label: 'Event coverage' },
      { value: 'Not sure yet', emoji: '🤔', label: 'Not sure, advise me' },
    ],
  },
  {
    id: 'timeline',
    type: 'single',
    kicker: 'Timing',
    title: 'When do you want to go live?',
    options: [
      { value: 'ASAP', emoji: '⚡', label: 'ASAP!' },
      { value: 'Within 2 weeks', emoji: '📅', label: 'Within 2 weeks' },
      { value: 'This month', emoji: '🗓️', label: 'This month' },
      { value: 'Just exploring', emoji: '👀', label: 'Just exploring' },
    ],
  },
  {
    id: 'contact',
    type: 'fields',
    kicker: 'Last one! 🎉',
    title: 'Where should we send your video plan?',
    fields: [
      { name: 'contactName', label: 'Your name', placeholder: 'First name is fine', required: true, autocomplete: 'name' },
      { name: 'phone', label: 'Phone / WhatsApp', placeholder: '(214) 555-0123', type: 'tel', required: true, autocomplete: 'tel', validate: 'phone' },
      { name: 'email', label: 'Email', placeholder: 'you@business.com', type: 'email', required: true, autocomplete: 'email', validate: 'email' },
      { name: 'contactDate', label: 'Best date to reach you', type: 'date', optional: true, half: true },
      { name: 'contactTime', label: 'Best time to reach you', type: 'time', optional: true, half: true },
      { name: 'notes', label: 'Anything else?', placeholder: 'Ideas, dates, questions…', textarea: true, optional: true },
    ],
    chips: {
      name: 'contactMethod',
      label: 'Best way to reach you',
      options: ['WhatsApp', 'Call', 'Text', 'Email', 'Instagram DM'],
    },
    submit: true,
  },
];

const CHEERS = ['Nice! 🔥', 'Love it 😍', 'Ooh, tasty 🤤', 'Great pick ✨', 'Yesss 🙌', 'Chef’s kiss 👌'];

// ---------------------------------------------------------------------------
const quizBody = document.getElementById('quizBody');
const quizCard = document.getElementById('quiz');
const progressBar = document.getElementById('quizProgress');
const quizCount = document.getElementById('quizCount');
const backBtn = document.getElementById('quizBack');
const resumeNotice = document.getElementById('resumeNotice');

let answers = {};
let index = 0;
let finished = false;
let startedAt = Date.now();

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const EMAIL_TYPOS = {
  'gmial.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gnail.com': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'yahoo.co': 'yahoo.com',
  'hotmial.com': 'hotmail.com',
  'hotmal.com': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'icloud.co': 'icloud.com',
};

function phoneError(phone) {
  const raw = String(phone || '').trim();
  if (!raw) return 'Phone number is required.';
  if (/[a-zA-Z]/.test(raw)) return 'Phone number cannot contain letters.';
  if (!/^[+\d()\s.-]+$/.test(raw)) return 'Please enter a valid phone number.';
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

function emailError(email) {
  const v = String(email || '').trim().toLowerCase();
  if (!v) return 'Email address is required.';
  if (v.length > 320 || /\s/.test(v) || v.includes('..')) {
    return 'Please enter a valid email address.';
  }
  if (!/^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(v)) {
    return 'Please enter a valid email address (e.g. name@domain.com).';
  }
  const domain = v.split('@')[1];
  if (EMAIL_TYPOS[domain]) {
    return `Did you mean @${EMAIL_TYPOS[domain]}?`;
  }
  return '';
}

function isValidPhone(phone) {
  return !phoneError(phone);
}
function isValidEmail(email) {
  return !emailError(email);
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ answers, index }));
}

function cheer(text) {
  quizCard.querySelectorAll('.cheer').forEach((c) => c.remove());
  const el = document.createElement('div');
  el.className = 'cheer';
  el.textContent = text || CHEERS[Math.floor(Math.random() * CHEERS.length)];
  quizCard.appendChild(el);
  setTimeout(() => el.remove(), 1700);
}

function updateChrome() {
  const pct = (index / QUESTIONS.length) * 100;
  progressBar.style.width = `${finished ? 100 : pct}%`;
  quizCount.textContent = finished ? 'Done!' : `${index + 1} / ${QUESTIONS.length}`;
  backBtn.disabled = index === 0 || finished;
}

function render() {
  updateChrome();
  const q = QUESTIONS[index];
  const title = typeof q.title === 'function' ? q.title(answers) : q.title;
  let html = `<div class="q">`;
  html += `<p class="q-kicker">${esc(q.kicker || '')}</p><h3 class="q-title">${esc(title)}</h3>`;
  html += q.help ? `<p class="q-help">${esc(q.help)}</p>` : `<div style="height:14px"></div>`;

  if (q.type === 'single' || q.type === 'multi') {
    const selected = q.type === 'multi' ? answers[q.id] || [] : [answers[q.id]];
    html += `<div class="opts" role="${q.type === 'single' ? 'radiogroup' : 'group'}">`;
    q.options.forEach((o) => {
      const on = selected.includes(o.value);
      html += `<button type="button" class="opt${on ? ' selected' : ''}" data-value="${esc(o.value)}" aria-pressed="${on}">
        <span class="emoji">${o.emoji}</span><span>${esc(o.label)}${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</span></button>`;
    });
    html += `</div>`;
  }

  if (q.type === 'fields') {
    const hasHalf = q.fields.some((f) => f.half);
    const today = new Date().toISOString().slice(0, 10);
    html += `<div class="fields${q.twoCol || hasHalf ? ' two' : ''}">`;
    q.fields.forEach((f) => {
      const val = esc(answers[f.name] && answers[f.name] !== 'None yet' ? answers[f.name] : '');
      const tag = f.optional ? ' <span class="opt-tag">(optional)</span>' : '';
      const minAttr = f.type === 'date' ? ` min="${today}"` : '';
      const attrs = `name="${f.name}" id="f-${f.name}" placeholder="${esc(f.placeholder || '')}" ${f.autocomplete ? `autocomplete="${f.autocomplete}"` : ''}${minAttr}`;
      const input = f.textarea
        ? `<textarea ${attrs} rows="3">${val}</textarea>`
        : `<input type="${f.type || 'text'}" ${attrs} value="${val}" ${f.type === 'tel' ? 'inputmode="tel"' : ''} />`;
      const spanClass = hasHalf && !f.half ? ' field-full' : '';
      html += `<label class="field${spanClass}" for="f-${f.name}"><span>${esc(f.label)}${tag}</span>
        ${f.prefix ? `<div class="input-prefix"><span>${f.prefix}</span>${input}</div>` : input}
        <span class="err" data-err="${f.name}"></span></label>`;
    });
    html += `</div>`;
    if (q.chips) {
      const cur = answers[q.chips.name];
      html += `<p class="q-help" style="margin:18px 0 10px;font-weight:600;color:var(--text)">${esc(q.chips.label)}</p><div class="chips">`;
      q.chips.options.forEach((c) => {
        html += `<button type="button" class="chip${cur === c ? ' selected' : ''}" data-chip="${esc(c)}" aria-pressed="${cur === c}">${esc(c)}</button>`;
      });
      html += `</div>`;
    }
  }

  html += `<div class="q-error" id="qError"></div><div class="q-actions">`;
  if (q.type !== 'single') {
    html += `<button type="button" class="btn btn-primary" id="nextBtn">${q.submit ? 'Get my video plan 🎬' : 'Continue →'}</button>`;
    if (q.type === 'fields') html += `<span class="q-hint">or press <kbd>Enter ↵</kbd></span>`;
  }
  if (q.skip) html += `<button type="button" class="btn btn-link" id="skipBtn">${esc(q.skip.label)}</button>`;
  html += `</div></div>`;

  quizBody.innerHTML = html;
  bind(q);
}

function bind(q) {
  const err = document.getElementById('qError');

  quizBody.querySelectorAll('.opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = btn.dataset.value;
      err.textContent = '';
      if (q.type === 'single') {
        answers[q.id] = v;
        quizBody.querySelectorAll('.opt').forEach((b) => {
          b.classList.toggle('selected', b === btn);
          b.setAttribute('aria-pressed', b === btn);
        });
        btn.classList.add('pop');
        save();
        setTimeout(() => go(1, true), 380);
      } else {
        const list = new Set(answers[q.id] || []);
        list.has(v) ? list.delete(v) : list.add(v);
        answers[q.id] = [...list];
        btn.classList.toggle('selected');
        btn.setAttribute('aria-pressed', list.has(v));
        save();
      }
    });
  });

  quizBody.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      answers[q.chips.name] = chip.dataset.chip;
      quizBody.querySelectorAll('.chip').forEach((c) => {
        c.classList.toggle('selected', c === chip);
        c.setAttribute('aria-pressed', c === chip);
      });
      save();
    });
  });

  quizBody.querySelectorAll('input, textarea').forEach((el) => {
    const fieldDef = (q.fields || []).find((f) => f.name === el.name);
    el.addEventListener('input', () => {
      answers[el.name] = el.value.trim();
      el.closest('.field').classList.remove('error');
      quizBody.querySelector(`[data-err="${el.name}"]`).textContent = '';
      save();
    });
    if (fieldDef && (fieldDef.validate === 'phone' || fieldDef.validate === 'email')) {
      el.addEventListener('blur', () => {
        const v = el.value.trim();
        if (!v && !fieldDef.required) return;
        const msg = fieldDef.validate === 'phone' ? phoneError(v) : emailError(v);
        if (msg) {
          el.closest('.field').classList.add('error');
          quizBody.querySelector(`[data-err="${el.name}"]`).textContent = msg;
        }
      });
    }
    if (el.tagName === 'INPUT') {
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          next();
        }
      });
    }
  });

  document.getElementById('nextBtn')?.addEventListener('click', next);
  document.getElementById('skipBtn')?.addEventListener('click', () => {
    Object.assign(answers, q.skip.set);
    save();
    go(1);
  });

  // focus first input (but don't yank the page on initial load)
  if (quizBody.dataset.focus === '1') {
    const first = quizBody.querySelector('input, textarea');
    first?.focus({ preventScroll: true });
  }
  quizBody.dataset.focus = '1';
}

function validate(q) {
  const err = document.getElementById('qError');
  if (q.type === 'multi' && !(answers[q.id] || []).length) {
    err.textContent = 'Pick at least one 👆';
    return false;
  }
  if (q.type !== 'fields') return true;

  let ok = true;
  q.fields.forEach((f) => {
    const el = quizBody.querySelector(`[name="${f.name}"]`);
    const v = el.value.trim();
    answers[f.name] = f.prefix ? v.replace(/^@+/, '') : v;
    let msg = '';
    if (f.validate === 'phone') {
      if (f.required || v) msg = phoneError(v);
    } else if (f.validate === 'email') {
      if (f.required || v) msg = emailError(v);
    } else if (f.required && !v) {
      msg = 'We need this one 🙏';
    }
    if (msg) {
      ok = false;
      el.closest('.field').classList.add('error');
      quizBody.querySelector(`[data-err="${f.name}"]`).textContent = msg;
    }
  });
  if (!ok) quizBody.querySelector('.field.error input, .field.error textarea')?.focus();
  save();
  return ok;
}

function next() {
  const q = QUESTIONS[index];
  if (!validate(q)) return;
  if (q.submit) return submit();
  go(1, true);
}

function go(delta, withCheer) {
  const target = index + delta;
  if (target < 0 || target >= QUESTIONS.length) return;
  const current = quizBody.querySelector('.q');
  current?.classList.add('leaving');
  setTimeout(() => {
    index = target;
    save();
    render();
    if (withCheer) {
      const half = index === Math.floor(QUESTIONS.length / 2);
      cheer(half ? 'Halfway there! 🙌' : undefined);
    }
  }, 180);
}

// ---------------------------------------------------------------------------
// Lead scoring + a simple auto-generated video idea for the brief
// ---------------------------------------------------------------------------
function leadScore(a) {
  let s = 20;
  if (a.businessName) s += 10;
  if (a.instagram && a.instagram !== 'None yet') s += 10;
  if (isValidPhone(a.phone)) s += 15;
  if (isValidEmail(a.email)) s += 10;
  if (a.signatureItem) s += 5;
  if (a.whyLove) s += 5;
  s += Math.min((a.services || []).filter((x) => x !== 'Not sure yet').length * 5, 15);
  s += { ASAP: 10, 'Within 2 weeks': 8, 'This month': 5, 'Just exploring': 0 }[a.timeline] || 0;
  return Math.min(s, 100);
}

function packageFor(a) {
  const n = (a.services || []).length;
  if (n >= 4 || (a.services || []).includes('Social media management')) return 'Full Growth: monthly content, socials & ads';
  if (n >= 2) return 'Growth Boost: video + promotion bundle';
  return 'Starter: one hero video to kick things off';
}

function videoIdea(a) {
  const star = a.signatureItem || (a.highlights || [])[0] || 'your star item';
  const vibes = {
    'Cinematic & premium': `a slow-motion cinematic reel of ${star}, with moody lighting and a premium finish`,
    'UGC / authentic creator': `a relatable creator-style UGC video unboxing, trying, and recommending ${star}`,
    'Fun & trendy': `a trending-audio reel with a funny hook, ending on a close-up of ${star}`,
    'Raw street-food': `a sizzling, no-filter street-food reel: flames, sauce drips and ${star} up close`,
    'Warm & family': `a heartfelt story reel: the owner, the story behind the brand, and ${star}`,
    'Fast-paced ASMR': `a 15-second ASMR reel with quick cuts, crunchy sounds and ${star}`,
  };
  const base = vibes[a.vibe] || `a scroll-stopping reel built around ${star}`;
  const goals = {
    'More walk-ins': 'ending with your location and a reason to visit this week',
    'More followers': 'with a hook designed for shares and saves',
    'Promote an offer': 'with the offer front-and-center and a clear call to action',
    'Grand opening': 'building hype for the opening day',
    'Build our brand': 'positioning you as the go-to spot in town',
    'More orders': 'with a clear order-now call to action',
  };
  return `${base}, ${goals[a.goal] || 'made to get people talking'}.`;
}

function formatBestTime(dateStr, timeStr) {
  const parts = [];
  if (dateStr) parts.push(dateStr);
  if (timeStr) {
    const [h, m] = timeStr.split(':').map(Number);
    if (!Number.isNaN(h) && !Number.isNaN(m)) {
      const ampm = h >= 12 ? 'PM' : 'AM';
      const hr = h % 12 || 12;
      parts.push(`${hr}:${String(m).padStart(2, '0')} ${ampm}`);
    } else {
      parts.push(timeStr);
    }
  }
  return parts.join(' at ');
}

async function submit() {
  const btn = document.getElementById('nextBtn');
  const qError = document.getElementById('qError');
  btn.disabled = true;
  btn.textContent = 'Verifying & sending… 🚀';
  if (qError) qError.textContent = '';

  const bestTimeToReach = formatBestTime(answers.contactDate, answers.contactTime);
  const payload = {
    ...answers,
    bestTimeToReach,
    highlights: answers.highlights || [],
    services: answers.services || [],
    leadScore: leadScore(answers),
    recommendation: packageFor(answers),
    videoIdea: videoIdea(answers),
    submittedAt: new Date().toISOString(),
    source: /instagram/i.test(document.referrer) ? 'Instagram' : /tiktok/i.test(document.referrer) ? 'TikTok' : /youtube|youtu\.be/i.test(document.referrer) ? 'YouTube' : 'Website',
    elapsedMs: Date.now() - startedAt,
    company_website: '',
  };

  let sent = true;
  const endpoint = window.FORM_CONFIG?.apiUrl;
  if (endpoint) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.status === 400) {
        const body = await res.json().catch(() => ({}));
        btn.disabled = false;
        btn.textContent = 'Get my video plan 🎬';
        if (body.field) {
          const el = quizBody.querySelector(`[name="${body.field}"]`);
          const errEl = quizBody.querySelector(`[data-err="${body.field}"]`);
          if (el) {
            el.closest('.field')?.classList.add('error');
            el.focus();
          }
          if (errEl) errEl.textContent = body.error || 'Please check this field.';
        } else if (qError) {
          qError.textContent = body.error || 'Please double-check your contact details.';
        }
        return;
      }
      sent = res.ok;
    } catch (e) {
      console.error('Submission failed', e);
      sent = false;
    }
  }

  localStorage.removeItem(STORAGE_KEY);
  finished = true;
  showDone(payload, sent);
}

function showDone(p, sent) {
  updateChrome();
  const row = (k, v) => (v && (!Array.isArray(v) || v.length) ? `<div class="brief-row"><dt>${k}</dt><dd>${esc(Array.isArray(v) ? v.join(', ') : v)}</dd></div>` : '');
  quizBody.innerHTML = `
    <div class="q done">
      <div class="done-emoji">🎉</div>
      <h3 class="q-title">You're all set, ${esc(p.contactName || 'friend')}!</h3>
      <p class="q-help">We'll check out ${p.instagram && p.instagram !== 'None yet' ? '@' + esc(p.instagram) : 'your business'} and reach out
        ${p.contactMethod ? 'by ' + esc(p.contactMethod) : 'soon'}${p.bestTimeToReach ? ' (' + esc(p.bestTimeToReach) + ')' : ''} with your video plan.</p>
      <div class="brief-card">
        <h3>📝 Your video brief</h3>
        <dl style="margin:0">
          ${row('Business', [p.businessName, p.businessType].filter(Boolean).join(' · '))}
          ${row('Location', p.location)}
          ${row('Instagram', p.instagram && p.instagram !== 'None yet' ? '@' + p.instagram : p.instagram)}
          ${row('Show off', p.highlights)}
          ${row('Star item', p.signatureItem)}
          ${row('Goal', p.goal)}
          ${row('Style', p.vibe)}
          ${row('Services', p.services)}
          ${row('Timeline', p.timeline)}
          ${row('Best time', p.bestTimeToReach)}
        </dl>
        <div class="idea"><strong>💡 First idea:</strong> ${esc(p.videoIdea)}</div>
      </div>
      ${sent ? '' : `<p class="q-error">Hmm, we couldn't send that automatically. Please <a href="mailto:info@halalfoodistan.com,sales@halalfoodistan.net?subject=Video%20plan%20for%20${encodeURIComponent(p.businessName || '')}">email us</a> or DM Halal Foodistan on Instagram, TikTok or YouTube so we don't miss you.</p>`}
      <p class="q-help" style="margin:0 0 10px">While you wait, follow <strong>Halal Foodistan</strong> 👇</p>
      <div class="socials socials-center"><a class="social" href="https://www.instagram.com/halal_foodistan/" target="_blank" rel="noreferrer" aria-label="Halal Foodistan on Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.3" fill="currentColor"/></svg><span>Instagram</span></a><a class="social" href="https://www.tiktok.com/@halal_foodistan" target="_blank" rel="noreferrer" aria-label="Halal Foodistan on TikTok"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.6 3c.4 2.2 1.8 3.7 4 3.9v3.2c-1.5 0-2.9-.4-4-1.2v6.3A6.1 6.1 0 1 1 10.5 9v3.3a2.9 2.9 0 1 0 2.9 2.9V3h3.2z"/></svg><span>TikTok</span></a><a class="social" href="https://www.youtube.com/@halal_foodistan" target="_blank" rel="noreferrer" aria-label="Halal Foodistan on YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M22 8.2c-.2-1.6-1-2.7-2.6-2.9C16.9 5 12 5 12 5s-4.9 0-7.4.3C3 5.5 2.2 6.6 2 8.2 1.8 9.5 1.8 12 1.8 12s0 2.5.2 3.8c.2 1.6 1 2.7 2.6 2.9 2.5.3 7.4.3 7.4.3s4.9 0 7.4-.3c1.6-.2 2.4-1.3 2.6-2.9.2-1.3.2-3.8.2-3.8s0-2.5-.2-3.8zM10 15.5v-7l6 3.5-6 3.5z"/></svg><span>YouTube</span></a></div>
      <div class="q-actions" style="justify-content:center">
        <button type="button" class="btn btn-ghost" id="restartBtn">Start a new brief</button>
      </div>
    </div>`;
  confetti();
  document.getElementById('restartBtn').addEventListener('click', () => {
    answers = {};
    index = 0;
    finished = false;
    render();
  });
}

function confetti() {
  const wrap = document.createElement('div');
  wrap.className = 'confetti';
  const colors = ['#f4c542', '#ffe36b', '#ffffff', '#ff9f43', '#b88709'];
  for (let i = 0; i < 60; i++) {
    const c = document.createElement('i');
    c.style.left = Math.random() * 100 + '%';
    c.style.background = colors[i % colors.length];
    c.style.animationDelay = Math.random() * 0.6 + 's';
    c.style.transform = `rotate(${Math.random() * 360}deg)`;
    wrap.appendChild(c);
  }
  quizCard.appendChild(wrap);
  setTimeout(() => wrap.remove(), 3500);
}

// ---------------------------------------------------------------------------
backBtn.addEventListener('click', () => go(-1));

function init() {
  quizBody.dataset.focus = '0';
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && saved.answers && Object.keys(saved.answers).length) {
      resumeNotice.innerHTML = `<span>👋 Welcome back! Pick up where you left off?</span>
        <div><button type="button" class="btn btn-primary btn-sm" id="resumeBtn">Continue</button>
        <button type="button" class="btn btn-ghost btn-sm" id="startOverBtn">Start over</button></div>`;
      resumeNotice.classList.remove('hidden');
      document.getElementById('resumeBtn').addEventListener('click', () => {
        answers = saved.answers;
        index = Math.min(saved.index || 0, QUESTIONS.length - 1);
        resumeNotice.classList.add('hidden');
        render();
      });
      document.getElementById('startOverBtn').addEventListener('click', () => {
        localStorage.removeItem(STORAGE_KEY);
        resumeNotice.classList.add('hidden');
      });
    }
  } catch (e) {
    localStorage.removeItem(STORAGE_KEY);
  }
  render();
}

init();
