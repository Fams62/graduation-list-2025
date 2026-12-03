// API client with a static-host fallback.
// The normal mode uses api.php. If the site is hosted somewhere that cannot
// execute PHP, the public student checker automatically uses data.js instead.
let staticMode = false;

function staticFind(reg) {
  const data = window.GRADUATION_DATA;
  if (!data) throw new Error('Graduation data could not be loaded. Upload data.js to the same folder as index.html.');
  const clean = String(reg || '').replace(/\s/g, '');
  for (const p of data.programmes || []) {
    for (const c of p.classes || []) {
      for (const s of c.students || []) {
        if (String(s[0]) === clean) {
          return { reg: s[0], name: s[1], program: p.title, className: c.name };
        }
      }
    }
  }
  return null;
}

async function api(action, data = {}) {
  // Public checker can run on a completely static host.
  if (staticMode) {
    if (action === 'settings') return { ok: true, settings: window.GRADUATION_DATA.settings || { year: '2025', date: '' } };
    if (action === 'check') return { ok: true, settings: window.GRADUATION_DATA.settings || { year: '2025', date: '' }, student: staticFind(data.reg) };
    throw new Error('Admin functions require PHP hosting. The public graduation checker is working in static mode.');
  }

  if (location.protocol === 'file:') {
    throw new Error('Open the site through a web address (http://...), not by double-clicking the file.');
  }

  let res, text;
  try {
    res = await fetch('api.php', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'fetch' },
      body: JSON.stringify({ action, ...data })
    });
    text = await res.text();
  } catch (e) {
    // A network/hosting failure should not prevent the public checker from working.
    if (window.GRADUATION_DATA && (action === 'settings' || action === 'check')) {
      staticMode = true;
      return api(action, data);
    }
    throw new Error('Cannot reach the server. Check your internet connection and try again.');
  }

  let json;
  try { json = JSON.parse(text); }
  catch (e) {
    if (window.GRADUATION_DATA && (action === 'settings' || action === 'check')) {
      staticMode = true;
      return api(action, data);
    }
    let why;
    if (/^\s*<\?php/.test(text)) why = 'PHP is not running on this server. The public checker has no server access.';
    else if (res.status === 404) why = 'api.php was not found. The public checker cannot use the server API.';
    else if (res.status === 405 || res.status === 501) why = 'This server cannot run PHP. The public checker is using its built-in graduation list.';
    else why = `The server returned an error (HTTP ${res.status}).`;
    throw new Error(why);
  }
  if (!json.ok) { const err = new Error(json.error || 'Something went wrong.'); err.code = res.status; throw err; }
  return json;
}

function formatDate(iso) {
  return iso ? new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
}
