// Admin page. All data lives on the server: every change here is saved there straight away.
const $ = (s) => document.querySelector(s);
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
const CLASSES = ['First Class', 'Second Class Upper Division', 'Second Class Lower Division', 'Third Class', 'Pass'];
let S = null;        // latest state from the server
let editing = null;  // reg no. of the student being edited

const can = (perm) => !!S && S.perms.includes(perm);
let noteTimer;
function note(text, bad) {
  const n = $('#notice');
  n.textContent = text; n.className = bad ? 'bad' : '';
  clearTimeout(noteTimer);
  if (text) noteTimer = setTimeout(() => { n.textContent = ''; }, 9000);
}

// Send a change to the server, then show the fresh data it returns
async function act(action, data, okMessage) {
  try {
    const r = await api(action, data);
    if (r.state) { S = r.state; render(); }
    note(r.message || okMessage || 'Done.');
    return r;
  } catch (e) {
    if (e.code === 401) { S = null; showView(); return null; }
    note(e.message, true);
    return null;
  }
}

// ---------- Login / logout ----------
function showView() {
  const on = !!S;
  $('#login').hidden = on;
  $('#dash').hidden = !on;
  if (on) {
    render();
    if (S.user.must_change) openPassword(true);
  }
}
$('#loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector('button.primary');
  btn.disabled = true; $('#loginError').textContent = '';
  try {
    const r = await api('login', { username: $('#user').value, password: $('#pass').value });
    $('#loginForm').reset(); S = r.state; showView();
  } catch (err) { $('#loginError').textContent = err.message; }
  finally { btn.disabled = false; }
});
$('#logout').onclick = async () => { try { await api('logout'); } catch (e) {} S = null; showView(); };
$('#showPass').onclick = () => {
  const on = $('#pass').type === 'password';
  $('#pass').type = on ? 'text' : 'password';
  $('#showPass').setAttribute('aria-pressed', on);
  $('#showPass').setAttribute('aria-label', on ? 'Hide password' : 'Show password');
};

// ---------- My password ----------
const pwDialog = $('#pwDialog');
function openPassword(forced) {
  $('#pwForm').reset(); $('#pwError').textContent = '';
  $('#pwSub').textContent = forced ? 'For your security, choose a new password before you continue.' : 'Choose a new password for your account.';
  $('#pwCancel').hidden = !!forced;
  pwDialog.dataset.forced = forced ? '1' : '';
  if (!pwDialog.open) pwDialog.showModal();
}
$('#myPass').onclick = () => openPassword(false);
$('#pwCancel').onclick = () => pwDialog.close();
pwDialog.addEventListener('cancel', (e) => { if (pwDialog.dataset.forced) e.preventDefault(); }); // Esc cannot skip a forced change
$('#pwForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if ($('#pwNew').value !== $('#pwNew2').value) { $('#pwError').textContent = 'The two new passwords do not match.'; return; }
  try {
    const r = await api('changePassword', { current: $('#pwCur').value, password: $('#pwNew').value });
    pwDialog.dataset.forced = ''; pwDialog.close();
    S = r.state; render(); note(r.message);
  } catch (err) { $('#pwError').textContent = err.message; }
});

// ---------- Dashboard visuals ----------
const COLORS = ['#12307a', '#74bdee', '#b34d8f', '#f2c200', '#8a93a8'];
const NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs = {}, text) => {
  const e = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
  if (text !== undefined) e.textContent = text;
  return e;
};
const pct = (n, total) => (total ? Math.round((n / total) * 100) : 0);

function renderStats(list) {
  const cards = [['Total students', list.length, true], ...S.programmes.map((p) => [p.title, list.filter((s) => s.prog === p.id).length])];
  $('#stats').replaceChildren(...cards.map(([t, n, total]) => {
    const d = el('div', undefined, total ? 'stat total' : 'stat');
    d.append(el('b', n), el('span', t));
    return d;
  }));
}

function renderCharts(list) {
  const total = list.length;
  const counts = CLASSES.map((c) => list.filter((s) => s.cls === c).length);
  const box = $('#chartClass');
  if (!total) box.replaceChildren(el('p', 'No students in the list yet.', 'empty'));
  else {
    const R = 48, C = 2 * Math.PI * R;
    const svg = svgEl('svg', { viewBox: '0 0 120 120', role: 'img', 'aria-label': 'Students by class' });
    svg.append(svgEl('circle', { cx: 60, cy: 60, r: R, fill: 'none', stroke: '#e8ecf5', 'stroke-width': 16 }));
    let offset = 0;
    counts.forEach((n, i) => {
      if (!n) return;
      const len = (n / total) * C;
      svg.append(svgEl('circle', { cx: 60, cy: 60, r: R, fill: 'none', stroke: COLORS[i], 'stroke-width': 16,
        'stroke-dasharray': `${len} ${C - len}`, 'stroke-dashoffset': -offset, transform: 'rotate(-90 60 60)' }));
      offset += len;
    });
    svg.append(svgEl('text', { x: 60, y: 62, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#12307a', 'font-family': 'Georgia,serif' }, total));
    svg.append(svgEl('text', { x: 60, y: 77, 'text-anchor': 'middle', 'font-size': 8, fill: '#5f6880' }, 'students'));
    const legend = el('ul', undefined, 'legend');
    CLASSES.forEach((c, i) => {
      const li = el('li'), sw = el('i');
      sw.style.background = COLORS[i];
      li.append(sw, el('span', c), el('b', counts[i]), el('em', `${pct(counts[i], total)}%`));
      legend.append(li);
    });
    const wrap = el('div', undefined, 'donutwrap');
    wrap.append(svg, legend);
    box.replaceChildren(wrap);
  }
  const prog = $('#chartProg');
  if (!total) { prog.replaceChildren(el('p', 'No students in the list yet.', 'empty')); return; }
  const rows = S.programmes.map((p) => {
    const mine = list.filter((s) => s.prog === p.id);
    const row = el('div', undefined, 'stack'), head = el('div', undefined, 't');
    head.append(el('span', p.title), el('span', `${mine.length} student${mine.length === 1 ? '' : 's'}`));
    const bar = el('div', undefined, 'bar');
    CLASSES.forEach((c, i) => {
      const n = mine.filter((s) => s.cls === c).length;
      if (!n) return;
      const seg = el('i'); seg.style.width = `${(n / mine.length) * 100}%`; seg.style.background = COLORS[i]; seg.title = `${c}: ${n}`;
      bar.append(seg);
    });
    row.append(head, bar);
    return row;
  });
  const keys = el('div', undefined, 'keys');
  CLASSES.forEach((c, i) => { const k = el('span'), sw = el('i'); sw.style.background = COLORS[i]; k.append(sw, c); keys.append(k); });
  prog.replaceChildren(...rows, keys);
}

// ---------- Screen ----------
const progTitle = (id) => (S.programmes.find((p) => p.id === id) || {}).title || '';
function fillSelect(sel, options, keep = true) {
  const old = sel.value;
  sel.replaceChildren(...options);
  if (keep && [...sel.options].some((o) => o.value === old)) sel.value = old;
}
const progOptions = () => S.programmes.map((p) => new Option(p.title, p.id));

function render() {
  const list = S.students;
  document.querySelectorAll('[data-perm]').forEach((e) => { e.hidden = !can(e.dataset.perm); });
  $('#who').textContent = `Signed in as ${S.user.name} · ${S.roles[S.user.role]}`;
  $('#yearLabel').textContent = S.settings.year + (S.settings.date ? ` · ${formatDate(S.settings.date)}` : '');
  renderStats(list);
  renderCharts(list);

  fillSelect($('#importProg'), progOptions());
  fillSelect($('#sProg'), progOptions());
  fillSelect($('#emptyProg'), [new Option('All programmes', ''), ...progOptions()]);
  fillSelect($('#sClass'), CLASSES.map((c) => new Option(c)));
  if (document.activeElement !== $('#year')) $('#year').value = S.settings.year;
  if (document.activeElement !== $('#date')) $('#date').value = S.settings.date;
  $('#showEligibility').checked = S.settings.showEligibility !== false;
  $('#showProgram').checked = S.settings.showProgram !== false;
  $('#showClass').checked = S.settings.showClass !== false;
  $('#showCongratulation').checked = S.settings.showCongratulation !== false;

  const words = $('#find').value.toLowerCase().split(/[\s,]+/).filter(Boolean);
  const found = list.filter((s) => words.every((w) => `${s.reg} ${s.name}`.toLowerCase().includes(w)));
  $('#count').textContent = list.length ? `${found.length} found${found.length > 100 ? ' (showing first 100, search to narrow)' : ''}` : 'The list is empty. Add a student or import a list.';
  $('#rows').replaceChildren(...found.slice(0, 100).map((s) => {
    const tr = el('tr');
    [s.reg, s.name, progTitle(s.prog)].forEach((v) => tr.append(el('td', v)));
    const ct = el('td'); ct.append(el('span', s.cls, `pill c${Math.max(0, CLASSES.indexOf(s.cls))}`)); tr.append(ct);
    const td = el('td');
    if (can('save')) {
      const edit = el('button', 'Edit');
      edit.onclick = () => {
        editing = s.reg;
        $('#sReg').value = s.reg; $('#sName').value = s.name; $('#sProg').value = s.prog; $('#sClass').value = s.cls;
        $('#saveStudent').textContent = 'Save changes'; $('#addTitle').textContent = 'Edit student';
        $('#addCard').scrollIntoView({ block: 'center', behavior: 'smooth' });
      };
      td.append(edit);
    }
    if (can('delete')) {
      const del = el('button', 'Delete');
      del.onclick = () => { if (confirm(`Delete ${s.name}? This removes them from the live system.`)) act('deleteStudent', { reg: s.reg }); };
      td.append(del);
    }
    tr.append(td); return tr;
  }));

  if (can('accounts') && S.admins) renderAdmins();
}

function renderAdmins() {
  fillSelect($('#aRole'), Object.entries(S.roles).map(([v, t]) => new Option(t, v)));
  $('#roleHelp').textContent = 'Assessment Officer: full control, including admin accounts. Registrar: add, edit, delete and import students. Records Officer: add and edit students only.';
  $('#admins').replaceChildren(...S.admins.map((a) => {
    const tr = el('tr'), me = a.id === S.user.id;
    tr.append(el('td', a.name + (me ? ' (you)' : '')), el('td', a.username));
    const rt = el('td'), sel = el('select');
    sel.append(...Object.entries(S.roles).map(([v, t]) => new Option(t, v)));
    sel.value = a.role; sel.disabled = me; sel.setAttribute('aria-label', `Role of ${a.name}`);
    sel.onchange = () => act('updateAdmin', { id: a.id, role: sel.value });
    rt.append(sel); tr.append(rt);
    const td = el('td');
    const reset = el('button', 'Reset password');
    reset.onclick = () => {
      const p = prompt(`Type a temporary password for ${a.name} (at least 8 characters). They must change it when they log in.`);
      if (p) act('updateAdmin', { id: a.id, password: p });
    };
    td.append(reset);
    if (!me) {
      const del = el('button', 'Delete');
      del.onclick = () => { if (confirm(`Delete the account of ${a.name}?`)) act('deleteAdmin', { id: a.id }); };
      td.append(del);
    }
    if (a.must_change) td.append(el('span', 'Has not logged in yet', 'tag'));
    tr.append(td); return tr;
  }));
  $('#log').replaceChildren(...(S.log.length ? S.log : [{ t: 0, user: '', text: 'Nothing has happened yet.' }]).map((l) => {
    const li = el('li');
    li.append(el('span', l.t ? new Date(l.t * 1000).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '', 'when'),
      el('span', l.user ? `${l.user}: ${l.text}` : l.text));
    return li;
  }));
}

// ---------- Forms ----------
$('#student').addEventListener('submit', async (e) => {
  e.preventDefault();
  const r = await act('saveStudent', { reg: $('#sReg').value, name: $('#sName').value, prog: $('#sProg').value, cls: $('#sClass').value, original: editing || '' });
  if (r) $('#student').reset();
});
$('#student').addEventListener('reset', () => { editing = null; $('#saveStudent').textContent = 'Add student'; $('#addTitle').textContent = 'Add a student'; });
$('#find').addEventListener('input', () => S && render());

$('#settings').addEventListener('submit', (e) => {
  e.preventDefault();
  act('saveSettings', {
    year: $('#year').value,
    date: $('#date').value,
    showEligibility: $('#showEligibility').checked,
    showProgram: $('#showProgram').checked,
    showClass: $('#showClass').checked,
    showCongratulation: $('#showCongratulation').checked
  });
});
$('#progForm').addEventListener('submit', async (e) => { e.preventDefault(); if (await act('addProgramme', { title: $('#progTitle').value })) e.target.reset(); });
$('#adminAdd').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (await act('addAdmin', { name: $('#aName').value, username: $('#aUser').value, role: $('#aRole').value, password: $('#aPass').value })) e.target.reset();
});

// ---------- Import ----------
function classOf(text) {
  const t = String(text).toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().replace(/ (DIVISION|HONOURS)$/, '');
  return { 'FIRST CLASS': CLASSES[0], 'SECOND CLASS UPPER': CLASSES[1], 'SECOND CLASS LOWER': CLASSES[2], 'THIRD CLASS': CLASSES[3], 'PASS': CLASSES[4] }[t];
}

// Rows are arrays of cells. Works with a Class column or with class headings above each group.
function parseRows(rows) {
  const students = [], skipped = [];
  let heading = null, cols = null;
  for (const row of rows) {
    const cells = row.map((c) => String(c ?? '').trim());
    const line = cells.filter(Boolean).join(' ').replace(/\s+/g, ' ');
    if (!line) continue;
    if (classOf(line)) { heading = classOf(line); continue; }
    const low = cells.map((c) => c.toLowerCase());
    const header = { reg: low.findIndex((c) => c.startsWith('reg')), name: low.findIndex((c) => c.includes('name')), cls: low.findIndex((c) => c.startsWith('class')) };
    if (header.reg >= 0 && header.name >= 0) { cols = header; continue; }
    let reg, name, cls = heading;
    if (cols && cells.length > 1) {
      reg = cells[cols.reg]; name = cells[cols.name];
      if (cols.cls >= 0) cls = classOf(cells[cols.cls]);
    } else {
      const m = line.match(/^(?:\d{1,4} )?(\d{7,9}) (.+)$/);
      if (m) [, reg, name] = m;
    }
    if (/^\d{7,9}$/.test(reg) && name && cls) students.push({ reg, name: name.replace(/\s+,/g, ',').toUpperCase(), cls });
    else if (/\d{5,}/.test(line)) skipped.push(line);
  }
  return { students, skipped };
}

async function pdfRows(file) {
  const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false }).promise;
  const rows = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const { items } = await (await pdf.getPage(n)).getTextContent();
    const lines = [];
    items.filter((i) => i.str.trim()).sort((a, b) => b.transform[5] - a.transform[5]).forEach((i) => {
      const y = i.transform[5];
      const last = lines[lines.length - 1];
      if (last && Math.abs(last.y - y) < 4) last.items.push(i); else lines.push({ y, items: [i] });
    });
    lines.forEach((l) => rows.push([l.items.sort((a, b) => a.transform[4] - b.transform[4]).map((i) => i.str).join(' ')]));
  }
  return rows;
}

function csvRows(text) {
  return text.replace(/^﻿/, '').split(/\r?\n/).map((line) => (line.match(/("(?:[^"]|"")*"|[^,]*)(,|$)/g) || [])
    .map((c) => c.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"')));
}


$('#file').addEventListener('change', async () => {
  const file = $('#file').files[0];
  if (!file) return;
  const box = $('#preview');
  box.replaceChildren(el('p', 'Reading file…'));
  try {
    const type = file.name.split('.').pop().toLowerCase();
    const rows = type === 'pdf' ? await pdfRows(file) : type === 'xlsx' ? await readXlsxFile(file) : type === 'csv' ? csvRows(await file.text()) : null;
    if (!rows) throw new Error('Use an .xlsx, .pdf or .csv file.');
    const { students, skipped } = parseRows(rows);
    if (!students.length) throw new Error('No students found. Check the columns and class names.');
    const summary = CLASSES.map((c) => `${c}: ${students.filter((s) => s.cls === c).length}`).join(' · ');
    const replace = $('#mode').value === 'replace';
    const ok = el('button', `Confirm import of ${students.length} students`);
    ok.className = 'primary';
    ok.onclick = async () => {
      ok.disabled = true;
      const r = await act('import', { prog: $('#importProg').value, mode: $('#mode').value, students });
      ok.disabled = false;
      if (r) { box.replaceChildren(); $('#file').value = ''; }
    };
    box.replaceChildren(el('p', summary),
      ...(replace ? [el('p', `This will replace the current list for ${progTitle($('#importProg').value)}.`, 'warn')] : []),
      ...(skipped.length ? [el('p', `${skipped.length} line(s) could not be read: ${skipped.slice(0, 5).join(' | ')}`)] : []), ok);
  } catch (err) {
    box.replaceChildren(el('p', `Could not import: ${err.message}`));
    $('#file').value = '';
  }
});

// ---------- Template download and emptying ----------
function download(name, text) {
  const a = el('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$('#template').onclick = () => download('students-template.csv', 'Reg No,Name,Class\n1234567,"SURNAME, OTHER NAMES",First Class\n');

$('#empty').onclick = async () => {
  const id = $('#emptyProg').value;
  const what = id ? progTitle(id) : 'ALL programmes';
  if (prompt(`This permanently removes the students of ${what} from the live system. Type EMPTY to confirm.`) !== 'EMPTY') return note('Nothing was removed.');
  act('empty', { prog: id, confirm: 'EMPTY' });
};

// ---------- Start ----------
(async () => {
  try { S = (await api('me')).state; } catch (e) { $('#loginError').textContent = e.message; }
  showView();
})();
