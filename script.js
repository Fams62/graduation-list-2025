const ICONS = {"ok": "<svg class=\"icon\" aria-hidden=\"true\" fill=\"currentColor\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path d=\"M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM369 209L241 337c-9.4 9.4-24.6 9.4-33.9 0l-64-64c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l47 47L335 175c9.4-9.4 24.6-9.4 33.9 0s9.4 24.6 0 33.9z\"/></svg>", "no": "<svg class=\"icon\" aria-hidden=\"true\" fill=\"currentColor\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path d=\"M256 32c14.2 0 27.3 7.5 34.5 19.8l216 368c7.3 12.4 7.3 27.7 .2 40.1S486.3 480 472 480L40 480c-14.3 0-27.6-7.7-34.7-20.1s-7-27.8 .2-40.1l216-368C228.7 39.5 241.8 32 256 32zm0 128c-13.3 0-24 10.7-24 24l0 112c0 13.3 10.7 24 24 24s24-10.7 24-24l0-112c0-13.3-10.7-24-24-24zm32 224a32 32 0 1 0 -64 0 32 32 0 1 0 64 0z\"/></svg>", "cap": "<svg class=\"icon\" aria-hidden=\"true\" fill=\"currentColor\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 640 512\"><path d=\"M320 32c-8.1 0-16.1 1.4-23.7 4.1L15.8 137.4C6.3 140.9 0 149.9 0 160s6.3 19.1 15.8 22.6l57.9 20.9C57.3 229.3 48 259.8 48 291.9l0 28.1c0 28.4-10.8 57.7-22.3 80.8c-6.5 13-13.9 25.8-22.5 37.6C0 442.7-.9 448.3 .9 453.4s6 8.9 11.2 10.2l64 16c4.2 1.1 8.7 .3 12.4-2s6.3-6.1 7.1-10.4c8.6-42.8 4.3-81.2-2.1-108.7C90.3 344.3 86 329.8 80 316.5l0-24.6c0-30.2 10.2-58.7 27.9-81.5c12.9-15.5 29.6-28 49.2-35.7l157-61.7c8.2-3.2 17.5 .8 20.7 9s-.8 17.5-9 20.7l-157 61.7c-12.4 4.9-23.3 12.4-32.2 21.6l159.6 57.6c7.6 2.7 15.6 4.1 23.7 4.1s16.1-1.4 23.7-4.1L624.2 182.6c9.5-3.4 15.8-12.5 15.8-22.6s-6.3-19.1-15.8-22.6L343.7 36.1C336.1 33.4 328.1 32 320 32zM128 408c0 35.3 86 72 192 72s192-36.7 192-72L496.7 262.6 354.5 314c-11.1 4-22.8 6-34.5 6s-23.5-2-34.5-6L143.3 262.6 128 408z\"/></svg>", "award": "<svg class=\"icon\" aria-hidden=\"true\" fill=\"currentColor\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 384 512\"><path d=\"M173.8 5.5c11-7.3 25.4-7.3 36.4 0L228 17.2c6 3.9 13 5.8 20.1 5.4l21.3-1.3c13.2-.8 25.6 6.4 31.5 18.2l9.6 19.1c3.2 6.4 8.4 11.5 14.7 14.7L344.5 83c11.8 5.9 19 18.3 18.2 31.5l-1.3 21.3c-.4 7.1 1.5 14.2 5.4 20.1l11.8 17.8c7.3 11 7.3 25.4 0 36.4L366.8 228c-3.9 6-5.8 13-5.4 20.1l1.3 21.3c.8 13.2-6.4 25.6-18.2 31.5l-19.1 9.6c-6.4 3.2-11.5 8.4-14.7 14.7L301 344.5c-5.9 11.8-18.3 19-31.5 18.2l-21.3-1.3c-7.1-.4-14.2 1.5-20.1 5.4l-17.8 11.8c-11 7.3-25.4 7.3-36.4 0L156 366.8c-6-3.9-13-5.8-20.1-5.4l-21.3 1.3c-13.2 .8-25.6-6.4-31.5-18.2l-9.6-19.1c-3.2-6.4-8.4-11.5-14.7-14.7L39.5 301c-11.8-5.9-19-18.3-18.2-31.5l1.3-21.3c.4-7.1-1.5-14.2-5.4-20.1L5.5 210.2c-7.3-11-7.3-25.4 0-36.4L17.2 156c3.9-6 5.8-13 5.4-20.1l-1.3-21.3c-.8-13.2 6.4-25.6 18.2-31.5l19.1-9.6C65 70.2 70.2 65 73.4 58.6L83 39.5c5.9-11.8 18.3-19 31.5-18.2l21.3 1.3c7.1 .4 14.2-1.5 20.1-5.4L173.8 5.5zM272 192a80 80 0 1 0 -160 0 80 80 0 1 0 160 0zM1.3 441.8L44.4 339.3c.2 .1 .3 .2 .4 .4l9.6 19.1c11.7 23.2 36 37.3 62 35.8l21.3-1.3c.2 0 .5 0 .7 .2l17.8 11.8c5.1 3.3 10.5 5.9 16.1 7.7l-37.6 89.3c-2.3 5.5-7.4 9.2-13.3 9.7s-11.6-2.2-14.8-7.2L74.4 455.5l-56.1 8.3c-5.7 .8-11.4-1.5-15-6s-4.3-10.7-2.1-16zm248 60.4L211.7 413c5.6-1.8 11-4.3 16.1-7.7l17.8-11.8c.2-.1 .4-.2 .7-.2l21.3 1.3c26 1.5 50.3-12.6 62-35.8l9.6-19.1c.1-.2 .2-.3 .4-.4l43.2 102.5c2.2 5.3 1.4 11.4-2.1 16s-9.3 6.9-15 6l-56.1-8.3-32.2 49.2c-3.2 5-8.9 7.7-14.8 7.2s-11-4.3-13.3-9.7z\"/></svg>"};
const $ = (s) => document.querySelector(s);
const form = $('#check'), input = $('#reg'), message = $('#message');
const otpForm = $('#otpCheck'), otpInput = $('#otpCode'), otpStatus = $('#otpStatus');
const resendButton = $('#resendCode');
const changeRegistrationButton = $('#changeRegistration');
const pageLoader = $('#pageLoader');
const verificationOverlay = $('#verificationOverlay');
let pendingRegistrationNumber = '';

// Welcome screen remains visible briefly and waits for the graduation data files.
if (pageLoader) {
  const pageStartedAt = performance.now();
  let pageLoaderClosed = false;
  const closePageLoader = () => {
    if (pageLoaderClosed) return;
    pageLoaderClosed = true;
    const wait = Math.max(0, 1200 - (performance.now() - pageStartedAt));
    window.setTimeout(() => pageLoader.classList.add('is-hidden'), wait);
  };
  if (document.readyState === 'complete') closePageLoader();
  else window.addEventListener('load', closePageLoader, { once: true });
  window.setTimeout(closePageLoader, 5000);
}

const pause = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
async function runVerification(stepLabels, requestAction) {
  const steps = [...verificationOverlay.querySelectorAll('.verification-steps li')];
  const progress = verificationOverlay.querySelector('.verification-progress span');
  const title = $('#verificationTitle');
  title.textContent = stepLabels[0]?.toLowerCase().includes('one-time code')
    ? 'Authenticating student record'
    : 'Preparing email verification';
  const work = Promise.resolve().then(requestAction).then(
    (data) => ({ data }),
    (error) => ({ error })
  );
  verificationOverlay.hidden = false;
  verificationOverlay.setAttribute('aria-hidden', 'false');
  verificationOverlay.setAttribute('aria-busy', 'true');
  steps.forEach((step, index) => step.classList.toggle('active', index === 0));
  steps.forEach((step, index) => { step.textContent = stepLabels[index] || ''; });
  steps.forEach((step) => step.classList.remove('done'));
  progress.style.width = '0%';

  try {
    for (let index = 0; index < steps.length; index += 1) {
      if (index > 0) {
        steps[index - 1].classList.remove('active');
        steps[index - 1].classList.add('done');
        steps[index].classList.add('active');
      }
      progress.style.width = `${Math.round(((index + 1) / steps.length) * 100)}%`;
      await pause(500);
    }
    steps.at(-1).classList.remove('active');
    steps.at(-1).classList.add('done');
    const outcome = await work;
    if (outcome.error) throw outcome.error;
    return outcome.data;
  } finally {
    verificationOverlay.hidden = true;
    verificationOverlay.setAttribute('aria-hidden', 'true');
    verificationOverlay.removeAttribute('aria-busy');
  }
}

async function authRequest(payload) {
  const response = await fetch('/api/student-auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'Verification could not be completed. Please try again.');
  return result;
}

const el = (tag, text, cls) => {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};

// ---- Gown collection slip (printable, with QR code) ----
const GRAD_YEAR = '2025';
const COLLEGE_NAME = 'Wiawso College of Education';
const AFFILIATION = 'Affiliated to University of Skills Training and Entrepreneurial Development';

// "SURNAME, FIRST" -> "FIRST SURNAME"
function displayName(name) {
  const [last, first] = name.split(',').map((x) => x.trim());
  return `${first || ''} ${last}`.trim().toUpperCase();
}

// Draw the pre-built QR matrix as an SVG (numbers only, so safe to build as markup)
function qrSvg(reg, entry) {
  if (!entry) return '';
  const [, n, b64] = entry;
  const bytes = atob(b64);
  let path = '';
  for (let i = 0; i < n * n; i++) {
    if ((bytes.charCodeAt(i >> 3) >> (7 - (i & 7))) & 1) path += `M${i % n} ${Math.floor(i / n)}h1v1h-1z`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" role="img" aria-label="QR code for gown collection"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
}

function buildSlip(s) {
  const serial = s.qr ? String(s.qr[0]).padStart(4, '0') : '';
  const slip = $('#slip');
  slip.replaceChildren();
  const frame = el('div', undefined, 'sl-frame');

  const head = el('div', undefined, 'sl-head');
  const left = el('div');
  left.append(el('h1', COLLEGE_NAME.toUpperCase()), el('p', AFFILIATION), el('b', `${GRAD_YEAR} GRADUATION`));
  const title = el('div', undefined, 'sl-title');
  title.append(el('span', 'GOWN COLLECTION SLIP'), el('small', serial ? `No. ${serial}` : ''));
  head.append(left, title);

  const body = el('div', undefined, 'sl-body');
  const info = el('div', undefined, 'sl-info');
  const field = (label, value, cls) => {
    const f = el('div', undefined, 'sl-field');
    f.append(el('small', label), el('div', value, cls));
    return f;
  };
  const row = el('div', undefined, 'sl-row');
  row.append(field('REGISTRATION NO.', s.reg, 'sl-val'), field('YEAR OF GRADUATION', GRAD_YEAR, 'sl-val'));
  const cls = el('div', undefined, 'sl-field');
  cls.append(el('small', 'CLASS OF DEGREE'), el('div', s.className, 'sl-pill'));
  info.append(field('GRADUATE NAME', displayName(s.name), 'sl-name'), row, field('PROGRAMME', s.program, 'sl-val'), cls);

  const qr = el('div', undefined, 'sl-qr');
  const box = el('div', undefined, 'sl-qrbox');
  box.innerHTML = qrSvg(s.reg, s.qr);
  qr.append(box, el('b', 'SCAN AT THE GOWN DESK'));
  body.append(info, qr);

  const office = el('div', undefined, 'sl-office');
  const checks = el('div', undefined, 'sl-checks');
  checks.append(el('small', 'FOR OFFICE USE ONLY'));
  ['Gown', 'Hood', 'Cap'].forEach((t) => { const c = el('span', t); c.prepend(el('i')); checks.append(c); });
  const lines = el('div', undefined, 'sl-lines');
  ['Gown size', 'Student\u2019s signature', 'Date', 'Issued by'].forEach((t) => {
    const l = el('div'); l.append(el('span'), el('small', t)); lines.append(l);
  });
  office.append(checks, lines);

  frame.append(head, body, office, el('p', 'Please present this slip at the gown desk. It is valid only for the graduate named above.', 'sl-note'));
  slip.append(frame);
}

function printSlip(s) {
  buildSlip(s);
  const old = document.title;
  document.title = `Gown Collection Slip - ${displayName(s.name)}`;
  window.print();
  setTimeout(() => { document.title = old; }, 500);
}

// Spoken feedback in a warm female voice (uses the browser's built-in voices;
// runs after the user taps the button, which browsers allow)
const FEMALE_HINTS = [
  'google uk english female', 'microsoft aria', 'microsoft jenny', 'microsoft sonia', 'microsoft libby',
  'microsoft hazel', 'microsoft susan', 'microsoft zira', 'samantha', 'karen', 'moira', 'tessa',
  'serena', 'fiona', 'victoria', 'google us english', 'female'
];
const MALE_HINTS = ['male', 'david', 'mark', 'george', 'james', 'daniel', 'alex', 'fred', 'ryan', 'guy', 'thomas', 'oliver'];
let voices = [];
function loadVoices() { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; }
if ('speechSynthesis' in window) {
  loadVoices();
  speechSynthesis.addEventListener('voiceschanged', loadVoices);
}

function pickVoice() {
  const en = voices.filter((v) => /^en([-_]|$)/i.test(v.lang));
  const isMale = (v) => MALE_HINTS.some((h) => new RegExp(`(^|[^a-z])${h}([^a-z]|$)`, 'i').test(v.name)) && !/female/i.test(v.name);
  for (const hint of FEMALE_HINTS) {
    const v = en.find((x) => x.name.toLowerCase().includes(hint) && !isMale(x));
    if (v) return v;
  }
  return en.find((v) => !isMale(v)) || en[0] || null;
}

function speak(text) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = pickVoice();
  if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = 'en-GB'; }
  u.rate = 0.92;   // slightly slower, clear and friendly
  u.pitch = 1.1;   // a touch higher for a softer, feminine tone
  u.volume = 1;
  speechSynthesis.speak(u);
}

// "SURNAME, FIRST OTHER" -> "First Other Surname"
function spokenName(name) {
  const [last, first] = name.split(',').map((x) => x.trim());
  const full = first ? `${first} ${last}` : last;
  return full.toLowerCase().replace(/(^|[\s'-])([a-z])/g, (m, a, b) => a + b.toUpperCase());
}

function show(title, lines, cls = '') {
  const badge = el('div', undefined, 'status');
  badge.innerHTML = cls ? ICONS.no : ICONS.ok; // fixed icon markup only
  const box = el('div', undefined, `caption ${cls}`);
  box.append(badge, el('h3', title), ...lines.map(([text, c]) => el('p', text, c)));
  const line = box.querySelector('.class');
  if (line) line.insertAdjacentHTML('afterbegin', ICONS.award);
  message.replaceChildren(box);
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

const checkButton = form.querySelector('button[type="submit"]');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (form.getAttribute('aria-busy') === 'true') return;
  pendingRegistrationNumber = input.value.replace(/\s/g, '');
  form.setAttribute('aria-busy', 'true');
  input.disabled = true;
  checkButton.disabled = true;
  message.replaceChildren();

  try {
    const response = await runVerification([
      'Validating registration number',
      'Checking registered student email',
      'Sending one-time verification code'
    ], () => authRequest({ action: 'request-code', registrationNumber: pendingRegistrationNumber }));
    otpStatus.textContent = response.message || 'If this number has a registered student email, a code has been sent.';
    form.hidden = true;
    otpForm.hidden = false;
    otpInput.value = '';
    otpInput.focus();
  } catch (error) {
    show('Verification unavailable', [[error.message || 'Please try again later or contact the Academic Affairs Office.']], 'missing');
  } finally {
    form.removeAttribute('aria-busy');
    input.disabled = false;
    checkButton.disabled = false;
  }
});

changeRegistrationButton.addEventListener('click', () => {
  otpForm.hidden = true;
  form.hidden = false;
  otpInput.value = '';
  otpStatus.textContent = '';
  input.focus();
});

const otpButton = otpForm.querySelector('button[type="submit"]');
otpForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (otpForm.getAttribute('aria-busy') === 'true') return;
  otpForm.setAttribute('aria-busy', 'true');
  otpInput.disabled = true;
  otpButton.disabled = true;
  resendButton.disabled = true;
  otpStatus.textContent = '';

  try {
    const response = await runVerification([
      'Validating one-time code',
      'Authenticating student record',
      'Confirming graduation eligibility'
    ], () => authRequest({
      action: 'verify-code',
      registrationNumber: pendingRegistrationNumber,
      code: otpInput.value.trim()
    }));
    const s = response.student;
    if (!s) throw new Error('The student record could not be verified. Please request a new code.');
    otpForm.hidden = true;
    show('Congratulations!', [
      [s.name, 'who'],
      ['You are eligible to graduate.'],
      [s.program, 'detail'],
      [s.className, 'class'],
      ['We are proud of your hard work. We wish you success in your teaching career!']
    ]);
    const btn = el('button', ' Print my gown collection slip', 'print-btn');
    btn.type = 'button';
    btn.insertAdjacentHTML('afterbegin', ICONS.cap);
    btn.addEventListener('click', () => printSlip(s));
    message.querySelector('.caption').append(btn);
    speak(`Congratulations, ${spokenName(s.name)}. You are eligible to graduate.`);
  } catch (error) {
    otpStatus.textContent = error.message || 'The code could not be verified. Please try again.';
  } finally {
    otpForm.removeAttribute('aria-busy');
    otpInput.disabled = false;
    otpButton.disabled = false;
    resendButton.disabled = false;
  }
});

resendButton.addEventListener('click', async () => {
  resendButton.disabled = true;
  otpStatus.textContent = 'Requesting another code…';
  try {
    const response = await authRequest({ action: 'request-code', registrationNumber: pendingRegistrationNumber });
    otpStatus.textContent = response.message || 'If a code can be sent, it will arrive at the registered student email.';
  } catch (error) {
    otpStatus.textContent = error.message || 'A new code could not be sent. Please try again later.';
  } finally {
    window.setTimeout(() => { resendButton.disabled = false; }, 1500);
  }
});

// Clear the previous result when a new number is typed
input.addEventListener('input', () => {
  message.replaceChildren();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
});
