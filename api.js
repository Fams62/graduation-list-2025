// Talks to api.php on the server. Used by the student page and the admin page.
async function api(action, data = {}) {
  let res;
  try {
    res = await fetch('api.php', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'fetch' },
      body: JSON.stringify({ action, ...data })
    });
  } catch (e) {
    throw new Error('Cannot reach the server. Check your internet connection and try again.');
  }
  let json;
  try { json = await res.json(); } catch (e) {
    throw new Error('The server did not answer correctly. Make sure the site is uploaded to a PHP web host.');
  }
  if (!json.ok) { const err = new Error(json.error || 'Something went wrong.'); err.code = res.status; throw err; }
  return json;
}

function formatDate(iso) {
  return iso ? new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
}
