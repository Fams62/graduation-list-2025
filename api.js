// API client with a static-host fallback. PHP is preferred; when PHP is unavailable
// the site uses localStorage so the public checker and admin dashboard still work.
const STATIC_KEY = 'wiawso_graduation_static_v1';
const STATIC_SESSION = 'wiawso_graduation_admin_v1';
const STATIC_ROLES = { assessment: 'Assessment Officer', registrar: 'Registrar', records: 'Records Officer' };
const STATIC_PERMS = {
  save: ['assessment','registrar','records'], delete: ['assessment','registrar'], import: ['assessment','registrar'],
  empty: ['assessment'], settings: ['assessment'], programmes: ['assessment'], accounts: ['assessment']
};

function staticSeed() {
  const seed = window.GRADUATION_SEED;
  if (!seed) throw new Error('Static graduation data is missing. Make sure data.js is uploaded beside index.html.');
  return {
    settings: {year:String(seed.settings?.year || '2025'),date:String(seed.settings?.date || ''),showEligibility:seed.settings?.showEligibility !== false,showProgram:seed.settings?.showProgram !== false,showClass:seed.settings?.showClass !== false,showCongratulation:seed.settings?.showCongratulation !== false}, programmes: seed.programmes.map(p => ({id:p.id,title:p.title,classes:p.classes.map(c=>({name:c.name,students:c.students.map(s=>[String(s[0]),s[1]])}))})),
    admins: [{id:'uadmin',username:'admin',name:'System Administrator',role:'assessment',password:'1234',must_change:false,created:Date.now()}],
    log: []
  };
}
function staticData() {
  let d;
  try { d = JSON.parse(localStorage.getItem(STATIC_KEY) || 'null'); } catch (_) { d = null; }
  if (!d) { d = staticSeed(); localStorage.setItem(STATIC_KEY, JSON.stringify(d)); }
  d.settings = {year:String(d.settings?.year || '2025'),date:String(d.settings?.date || ''),showEligibility:d.settings?.showEligibility !== false,showProgram:d.settings?.showProgram !== false,showClass:d.settings?.showClass !== false,showCongratulation:d.settings?.showCongratulation !== false};
  return d;
}
function saveStatic(d) { localStorage.setItem(STATIC_KEY, JSON.stringify(d)); }
function staticStudent(d, reg) {
  reg = String(reg).replace(/\s/g,'');
  for (const p of d.programmes) for (const c of p.classes) for (const s of c.students)
    if (String(s[0]) === reg) return {reg, name:s[1], prog:p.id, program:p.title, cls:c.name};
  return null;
}
function staticState(d, user) {
  const students=[];
  for (const p of d.programmes) for (const c of p.classes) for (const s of c.students)
    students.push({reg:String(s[0]),name:s[1],prog:p.id,cls:c.name});
  const perms = user.must_change ? [] : Object.entries(STATIC_PERMS).filter(([,roles])=>roles.includes(user.role)).map(([k])=>k);
  const state={user:{id:user.id,username:user.username,name:user.name,role:user.role,created:user.created,must_change:!!user.must_change},perms,
    settings:d.settings,programmes:d.programmes.map(p=>({id:p.id,title:p.title})),students,classes:['First Class','Second Class Upper Division','Second Class Lower Division','Third Class','Pass'],roles:STATIC_ROLES};
  if (perms.includes('accounts')) { state.admins=d.admins.map(a=>({id:a.id,username:a.username,name:a.name,role:a.role,created:a.created,must_change:!!a.must_change})); state.log=[...d.log].reverse().slice(0,25); }
  return state;
}
function currentStaticUser(d) {
  const id = sessionStorage.getItem(STATIC_SESSION); return id ? d.admins.find(a=>a.id===id) : null;
}
function staticLog(d,user,msg){ d.log.push({time:Date.now(),who:user.name,text:msg}); if(d.log.length>100)d.log=d.log.slice(-100); }
function staticPerm(user,perm){ return user && STATIC_PERMS[perm]?.includes(user.role); }
function staticAct(action, data={}) {
  const d=staticData(), user=currentStaticUser(d);
  if(action==='settings') return {ok:true,settings:d.settings};
  if(action==='check') { const s=staticStudent(d,data.reg); return {ok:true,settings:d.settings,student:s?{name:s.name,program:s.program,className:s.cls}:null}; }
  if(action==='me') return {ok:true,state:user?staticState(d,user):null};
  if(action==='login') {
    const username=String(data.username||'').trim().toLowerCase(), password=String(data.password||'');
    const a=d.admins.find(x=>x.username===username);
    if(!a || a.password!==password) { const e=new Error('Wrong username or password.'); e.code=401; throw e; }
    sessionStorage.setItem(STATIC_SESSION,a.id); return {ok:true,state:staticState(d,a)};
  }
  if(action==='logout'){sessionStorage.removeItem(STATIC_SESSION);return {ok:true};}
  if(!user){const e=new Error('Please log in again.');e.code=401;throw e;}
  if(action==='changePassword'){
    if(user.password!==String(data.current||'')) throw new Error('Your current password is not correct.');
    if(String(data.password||'').length<8) throw new Error('Use a new password with at least 8 characters.');
    if(String(data.password)===String(data.current)) throw new Error('The new password must be different from the current one.');
    user.password=String(data.password); user.must_change=false; staticLog(d,user,'Changed their own password'); saveStatic(d); return {ok:true,message:'Password changed.',state:staticState(d,user)};
  }
  if(action==='state') return {ok:true,state:staticState(d,user)};
  if(action==='saveStudent'){
    if(!staticPerm(user,'save')) throw new Error('You do not have permission to edit students.');
    const reg=String(data.reg||'').replace(/\s/g,''), name=String(data.name||'').trim().replace(/\s+/g,' ').toUpperCase(), cls=String(data.cls||''), prog=String(data.prog||''), orig=String(data.original||'');
    if(!/^\d{7,9}$/.test(reg)) throw new Error('The registration number must be 7 to 9 digits.');
    if(!name) throw new Error("Enter the student's name.");
    if(!['First Class','Second Class Upper Division','Second Class Lower Division','Third Class','Pass'].includes(cls)) throw new Error('Choose a class.');
    if(!d.programmes.some(p=>p.id===prog)) throw new Error('Choose a programme.');
    const clash=staticStudent(d,reg); if(clash && reg!==orig) throw new Error('That registration number already belongs to '+clash.name+'.');
    if(orig) for(const p of d.programmes) for(const c of p.classes) c.students=c.students.filter(s=>String(s[0])!==orig);
    let p=d.programmes.find(p=>p.id===prog), c=p.classes.find(c=>c.name===cls); if(!c){c={name:cls,students:[]};p.classes.push(c);} c.students.push([reg,name]);
    staticLog(d,user,(orig?'Updated student ':'Added student ')+reg+' '+name); saveStatic(d); return {ok:true,message:orig?'Student updated.':'Student added.',state:staticState(d,user)};
  }
  if(action==='deleteStudent'){
    if(!staticPerm(user,'delete')) throw new Error('You do not have permission to delete students.');
    const s=staticStudent(d,data.reg); if(!s) throw new Error('Student not found.');
    for(const p of d.programmes) for(const c of p.classes) c.students=c.students.filter(x=>String(x[0])!==String(data.reg));
    staticLog(d,user,'Deleted student '+s.reg+' '+s.name); saveStatic(d); return {ok:true,message:'Student deleted.',state:staticState(d,user)};
  }
  if(action==='import'){
    if(!staticPerm(user,'import')) throw new Error('You do not have permission to import students.');
    const p=d.programmes.find(p=>p.id===data.prog); if(!p) throw new Error('Choose a programme.'); const rows=Array.isArray(data.students)?data.students:[]; if(!rows.length) throw new Error('No students to import.');
    if(data.mode!=='add') p.classes=[];
    for(const r of rows){if(!/^\d{7,9}$/.test(String(r.reg||''))||!r.name||!['First Class','Second Class Upper Division','Second Class Lower Division','Third Class','Pass'].includes(r.cls))continue; let c=p.classes.find(c=>c.name===r.cls);if(!c){c={name:r.cls,students:[]};p.classes.push(c);} c.students.push([String(r.reg),String(r.name).trim().replace(/\s+/g,' ').toUpperCase()]);}
    staticLog(d,user,'Imported students into '+p.title); saveStatic(d); return {ok:true,message:'Students imported.',state:staticState(d,user)};
  }
  if(action==='empty'){
    if(!staticPerm(user,'empty')) throw new Error('You do not have permission to empty a list.');
    const id=String(data.prog||''); for(const p of d.programmes) if(!id||p.id===id)p.classes=[]; staticLog(d,user,'Emptied student list'); saveStatic(d); return {ok:true,message:'Student list emptied.',state:staticState(d,user)};
  }
  if(action==='saveSettings'){
    if(!staticPerm(user,'settings')) throw new Error('You do not have permission to change settings.');
    d.settings={year:String(data.year),date:String(data.date||''),showEligibility:data.showEligibility !== false,showProgram:data.showProgram !== false,showClass:data.showClass !== false,showCongratulation:data.showCongratulation !== false};
    staticLog(d,user,'Saved graduation settings and student result display options'); saveStatic(d); return {ok:true,message:'Graduation settings and result display options saved.',state:staticState(d,user)};
  }
  if(action==='addProgramme'){
    if(!staticPerm(user,'programmes')) throw new Error('You do not have permission to add programmes.'); const title=String(data.title||'').trim().replace(/\s+/g,' '); if(title.length<3)throw new Error('Enter the programme name.'); if(d.programmes.some(p=>p.title.toLowerCase()===title.toLowerCase()))throw new Error('That programme already exists.'); d.programmes.push({id:'p'+Date.now().toString(36),title,classes:[]}); staticLog(d,user,'Added programme '+title);saveStatic(d);return{ok:true,message:'Programme added.',state:staticState(d,user)};
  }
  if(action==='addAdmin'){
    if(!staticPerm(user,'accounts')) throw new Error('You do not have permission to manage admin accounts.'); const username=String(data.username||'').trim().toLowerCase(); if(d.admins.some(a=>a.username===username))throw new Error('That username is already taken.'); if(String(data.password||'').length<8)throw new Error('The temporary password needs at least 8 characters.'); const a={id:'u'+Date.now().toString(36),username,name:String(data.name||'').trim(),role:String(data.role||'records'),password:String(data.password),must_change:true,created:Date.now()}; d.admins.push(a);staticLog(d,user,'Created '+a.username+' account');saveStatic(d);return{ok:true,message:'Account created. They must change the password when they first log in.',state:staticState(d,user)};
  }
  if(action==='updateAdmin'){
    if(!staticPerm(user,'accounts')) throw new Error('You do not have permission to manage admin accounts.'); const a=d.admins.find(a=>a.id===data.id);if(!a)throw new Error('Account not found.'); if(data.role)a.role=String(data.role);if(data.password){if(String(data.password).length<8)throw new Error('The temporary password needs at least 8 characters.');a.password=String(data.password);a.must_change=true;}staticLog(d,user,'Updated account '+a.username);saveStatic(d);return{ok:true,message:'Account updated.',state:staticState(d,user)};
  }
  if(action==='deleteAdmin'){
    if(!staticPerm(user,'accounts')) throw new Error('You do not have permission to manage admin accounts.'); if(String(data.id)===String(user.id))throw new Error('You cannot delete your own account.'); const idx=d.admins.findIndex(a=>a.id===data.id);if(idx<0)throw new Error('Account not found.'); d.admins.splice(idx,1);if(!d.admins.some(a=>a.role==='assessment'))throw new Error('There must always be at least one Assessment Officer.');staticLog(d,user,'Deleted an admin account');saveStatic(d);return{ok:true,message:'Account deleted.',state:staticState(d,user)};
  }
  throw new Error('Unknown request.');
}

async function api(action, data = {}) {
  if (location.protocol === 'file:') throw new Error('Open the site through a web address (http://...), not by double-clicking the file.');
  try {
    const res = await fetch('api.php',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Requested-With':'fetch'},body:JSON.stringify({action,...data})});
    const text=await res.text(); let json;
    try { json=JSON.parse(text); } catch (_) { return staticAct(action,data); }
    if(!json.ok){const err=new Error(json.error||'Something went wrong.');err.code=res.status;throw err;} return json;
  } catch (e) {
    // Static hosts cannot execute api.php. Fall back automatically instead of showing the PHP error.
    if (e && (e.name==='TypeError' || /PHP|server|api\.php|Failed to fetch|NetworkError|404|405|501/i.test(e.message||''))) return staticAct(action,data);
    throw e;
  }
}

function formatDate(iso) { return iso ? new Date(iso+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}) : ''; }
