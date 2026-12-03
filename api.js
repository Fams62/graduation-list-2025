// Talks to api.php on the server. Used by the student page and the admin page.
async function api(action, data = {}) {
  if (location.protocol === 'file:') {
    throw new Error('Open the site through a web address (http://...), not by double-clicking the file. It must run on a PHP web host or XAMPP.');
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
    throw new Error('Cannot reach the server. Check your internet connection and try again.');
  }
  let json;
  try { json = JSON.parse(text); } catch (e) {
    let why;
    if (/^\s*<\?php/.test(text)) why = 'PHP is not running on this server: it is showing the code of api.php instead of running it. Upload the site to a PHP web host.';
    else if (res.status === 404) why = 'api.php was not found. Upload api.php to the same folder as index.html.';
    else if (res.status === 405 || res.status === 501) why = 'This server only serves plain files and cannot run PHP. Upload the site to a PHP web host.';
    else why = `The server returned an error (HTTP ${res.status}). Open check.php on your site to see what is wrong.`;
    throw new Error(why);
  }
  if (!json.ok) { const err = new Error(json.error || 'Something went wrong.'); err.code = res.status; throw err; }
  return json;
}

function formatDate(iso) {
  return iso ? new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
}
