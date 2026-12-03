// NOTE: this login only hides the dashboard in the browser. It is not real security.
const $ = (s) => document.querySelector(s);
const CLASSES = ['First Class', 'Second Class Upper Division', 'Second Class Lower Division', 'Third Class', 'Pass'];
let editing = null; // reg no. of the student being edited

const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
const note = (text) => { $('#notice').textContent = text; };

// ---------- Login ----------
function setLogin(on) {
  $('#login').hidden = on;
  $('#dash').hidden = !on;
  $('#logout').hidden = !on;
  try { on ? sessionStorage.setItem('wce-admin', '1') : sessionStorage.removeItem('wce-admin'); } catch (e) {}
}
$('#loginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (adminLogin($('#user').value, $('#pass').value)) {
    $('#loginForm').reset(); $('#loginError').textContent = ''; setLogin(true);
  } else $('#loginError').textContent = 'Wrong username or password.';
});
$('#logout').onclick = () => setLogin(false);
$('#showPass').onclick = () => {
  const on = $('#pass').type === 'password';
  $('#pass').type = on ? 'text' : 'password';
  $('#showPass').setAttribute('aria-pressed', on);
  $('#showPass').setAttribute('aria-label', on ? 'Hide password' : 'Show password');
};

// ---------- Data ----------
const allStudents = () => GRADUATES.flatMap((p) => p.classes.flatMap((c) => c.students.map(([reg, name]) => ({ reg, name, prog: p.id, program: p.title, cls: c.name }))));

function remove(reg) {
  GRADUATES.forEach((p) => p.classes.forEach((c) => { c.students = c.students.filter((s) => s[0] !== reg); }));
}
function put({ reg, name, cls }, progId) {
  remove(reg); // a registration number appears only once
  const p = GRADUATES.find((x) => x.id === progId);
  let c = p.classes.find((x) => x.name === cls);
  if (!c) {
    c = { name: cls, students: [] };
    p.classes.push(c);
    p.classes.sort((a, b) => CLASSES.indexOf(a.name) - CLASSES.indexOf(b.name));
  }
  c.students.push([reg, name]);
}
function save(message) {
  SETTINGS.updated = Date.now();
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ settings: SETTINGS, programs: GRADUATES }));
    note(`${message} Remember to download data.js to publish.`);
  } catch (e) { note(`${message} This browser could not save it: download data.js now.`); }
  render();
}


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
  const cards = [['Total students', list.length, true], ...GRADUATES.map((p) => [p.title, list.filter((s) => s.prog === p.id).length])];
  $('#stats').replaceChildren(...cards.map(([t, n, total]) => {
    const d = el('div', undefined, total ? 'stat total' : 'stat');
    d.append(el('b', n), el('span', t));
    return d;
  }));
  $('#yearLabel').textContent = SETTINGS.year + (SETTINGS.date ? ` · ${formatDate(SETTINGS.date)}` : '');
}

function renderCharts(list) {
  const total = list.length;
  const counts = CLASSES.map((c) => list.filter((s) => s.cls === c).length);

  // Donut: students by class
  const box = $('#chartClass');
  if (!total) { box.replaceChildren(el('p', 'No students yet. Import a list to see this chart.', 'empty')); }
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

  // Stacked bars: class mix for each programme
  const prog = $('#chartProg');
  if (!total) { prog.replaceChildren(el('p', 'No students yet.', 'empty')); return; }
  const rows = GRADUATES.map((p) => {
    const mine = list.filter((s) => s.prog === p.id);
    const row = el('div', undefined, 'stack');
    const head = el('div', undefined, 't');
    head.append(el('span', p.title), el('span', `${mine.length} student${mine.length === 1 ? '' : 's'}`));
    const bar = el('div', undefined, 'bar');
    CLASSES.forEach((c, i) => {
      const n = mine.filter((s) => s.cls === c).length;
      if (!n) return;
      const seg = el('i'); seg.style.width = `${(n / mine.length) * 100}%`; seg.style.background = COLORS[i];
      seg.title = `${c}: ${n}`;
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
function render() {
  const list = allStudents();
  renderStats(list);
  renderCharts(list);
  const words = $('#find').value.toLowerCase().split(/[\s,]+/).filter(Boolean);
  const found = list.filter((s) => words.every((w) => `${s.reg} ${s.name}`.toLowerCase().includes(w)));
  $('#count').textContent = `${found.length} found${found.length > 100 ? ' (showing first 100, search to narrow)' : ''}`;
  $('#rows').replaceChildren(...found.slice(0, 100).map((s) => {
    const tr = el('tr');
    [s.reg, s.name, s.program].forEach((v) => tr.append(el('td', v)));
    const ct = el('td'); ct.append(el('span', s.cls, `pill c${Math.max(0, CLASSES.indexOf(s.cls))}`)); tr.append(ct);
    const edit = el('button', 'Edit'), del = el('button', 'Delete'), td = el('td');
    edit.onclick = () => {
      editing = s.reg;
      $('#sReg').value = s.reg; $('#sName').value = s.name; $('#sProg').value = s.prog; $('#sClass').value = s.cls;
      $('#saveStudent').textContent = 'Save changes';
      $('#student').scrollIntoView({ block: 'center' });
    };
    del.onclick = () => { if (confirm(`Delete ${s.name}?`)) { remove(s.reg); save('Student deleted.'); } };
    td.append(edit, del); tr.append(td); return tr;
  }));
}

$('#student').addEventListener('submit', (e) => {
  e.preventDefault();
  const s = { reg: $('#sReg').value.trim(), name: $('#sName').value.trim().toUpperCase(), cls: $('#sClass').value };
  const clash = allStudents().find((x) => x.reg === s.reg && x.reg !== editing);
  if (clash) return note(`Registration number already belongs to ${clash.name}.`);
  if (editing) remove(editing);
  put(s, $('#sProg').value);
  const message = editing ? 'Student updated.' : 'Student added.';
  $('#student').reset();
  save(message);
});
$('#student').addEventListener('reset', () => { editing = null; $('#saveStudent').textContent = 'Add student'; });
$('#find').addEventListener('input', render);

$('#settings').addEventListener('submit', (e) => {
  e.preventDefault();
  SETTINGS.year = $('#year').value;
  SETTINGS.date = $('#date').value;
  save('Graduation settings saved.');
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
    const ok = el('button', `Confirm import of ${students.length} students`);
    ok.className = 'primary';
    ok.onclick = () => {
      const progId = $('#importProg').value;
      if ($('#mode').value === 'replace') GRADUATES.find((p) => p.id === progId).classes = [];
      students.forEach((s) => put(s, progId));
      box.replaceChildren(); $('#file').value = '';
      save(`Imported ${students.length} students.`);
    };
    box.replaceChildren(el('p', summary), ...(skipped.length ? [el('p', `${skipped.length} line(s) could not be read: ${skipped.slice(0, 5).join(' | ')}`)] : []), ok);
  } catch (err) {
    box.replaceChildren(el('p', `Could not import: ${err.message}`));
    $('#file').value = '';
  }
});

// ---------- Downloads and emptying ----------
function download(name, text) {
  const a = el('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$('#publish').onclick = () => download('data.js', `const SETTINGS = ${JSON.stringify(SETTINGS)};\nconst GRADUATES = ${JSON.stringify(GRADUATES, null, 1)};\n`);
$('#template').onclick = () => download('students-template.csv', 'Reg No,Name,Class\n1234567,"SURNAME, OTHER NAMES",First Class\n');

$('#empty').onclick = () => {
  const id = $('#emptyProg').value;
  if (prompt('This removes students from the list. Type EMPTY to confirm.') !== 'EMPTY') return note('Nothing was removed.');
  GRADUATES.filter((p) => !id || p.id === id).forEach((p) => { p.classes = []; });
  save('List emptied.');
};

// ---------- Start ----------
const options = () => GRADUATES.map((p) => new Option(p.title, p.id));
$('#importProg').append(...options());
$('#sProg').append(...options());
$('#emptyProg').append(new Option('All programmes', ''), ...options());
$('#sClass').append(...CLASSES.map((c) => new Option(c)));
$('#year').value = SETTINGS.year;
$('#date').value = SETTINGS.date;
render();
let logged = false;
try { logged = sessionStorage.getItem('wce-admin') === '1'; } catch (e) {}
setLogin(logged);
