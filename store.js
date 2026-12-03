// Uses unpublished admin changes saved in this browser, if newer than data.js
const STORE_KEY = 'wce-graduation';
(function () {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    if (saved && saved.settings.updated > SETTINGS.updated) {
      Object.assign(SETTINGS, saved.settings);
      GRADUATES.splice(0, GRADUATES.length, ...saved.programs);
    }
  } catch (e) { /* storage unavailable: use data.js */ }
})();

function formatDate(iso) {
  return iso ? new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
}

// NOTE: this login only hides the admin page in the browser. It is not real security.
function adminLogin(user, pass) {
  const ok = String(user).trim().toLowerCase() === 'admin' && pass === '1234';
  if (ok) { try { sessionStorage.setItem('wce-admin', '1'); } catch (e) {} }
  return ok;
}
