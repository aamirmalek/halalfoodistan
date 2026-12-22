#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(root, 'script.js'), 'utf8');

const controls = [
  { name: 'Email link', ok: html.includes('href="mailto:info@halalfoodistan.com"') },
  { name: 'Instagram link', ok: html.includes('https://www.instagram.com/halal_foodistan/') },
  { name: 'TikTok link', ok: html.includes('https://www.tiktok.com/@halal_foodistan') },
  { name: 'YouTube link', ok: html.includes('https://www.youtube.com/@halal_foodistan') },
  { name: 'Hero CTA to quiz', ok: html.includes('href="#brief"') },
  { name: 'Quiz container', ok: html.includes('id="quizBody"') },
  { name: 'Back button', ok: html.includes('id="quizBack"') && js.includes("backBtn.addEventListener('click'") },
  { name: 'Next handler', ok: js.includes("getElementById('nextBtn')") },
  { name: 'Skip handler', ok: js.includes("getElementById('skipBtn')") },
  { name: 'Submit handler', ok: js.includes('async function submit()') },
  { name: 'Resume draft action', ok: js.includes('resumeBtn') && js.includes('startOverBtn') },
  { name: 'Restart action', ok: js.includes('restartBtn') },
];

console.log('BUTTON_AUDIT');
controls.forEach((c) => console.log(`${c.name}: ${c.ok ? 'ok' : 'missing'}`));

const failed = controls.filter((c) => !c.ok);
if (failed.length) {
  console.error('\nMissing controls: ' + failed.map((c) => c.name).join(', '));
  process.exit(1);
}
console.log('\nAll audited buttons and handlers passed.');
