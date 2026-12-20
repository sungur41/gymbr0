'use strict';

/* ================= ŞABLONLAR & VARSAYILAN PROGRAM ================= */
function E(id, name, sets, reps, type, note, doubleWeight) {
  const obj = { id, name, sets, reps, type, note: note || '' };
  if (doubleWeight === true) obj.doubleWeight = true;
  return obj;
}
const FORM = 'Form bozulmadan 1 tekrar önce bırak (tükeniş yok).';
const FAIL = 'Son sette tükeniş.';
const DROP = 'Son sette tükeniş + drop set (ağırlığı ~%30 düşür, tekrar tükeniş).';

const DEFAULT_PROGRAM = {
  version: 4,
  name: 'Kol & Omuz Odaklı (3 Gün)',
  description: 'Bel dostu, kol ve yan/arka omuz öncelikli 3 günlük program',
  days: [
    { id: 'd1', name: '1. Gün', focus: 'Press · biceps · yan omuz · bacak', exercises: [
      E('shoulder_press_m', 'Machine Shoulder Press', 3, '6-10', 'compound', FORM),
      E('bench', 'Bench Press', 2, '6-8', 'compound', FORM),
      E('seated_row', 'Seated Cable Row', 3, '8-12', 'compound', 'Gövde dik, bel yuvarlama. ' + FORM),
      E('lateral_cable', 'Cable Lateral Raise', 3, '10-15', 'iso', DROP),
      E('preacher', 'Preacher Curl Machine', 3, '8-12', 'iso', FAIL),
      E('hammer', 'Dumbbell Hammer Curl', 2, '10-12', 'iso', FAIL),
      E('leg_press', 'Leg Press', 3, '8-10', 'compound', 'Kontrollü, kalça kalkmasın. Tükeniş yok.'),
      E('cable_crunch', 'Cable Crunch', 3, '12-15', 'iso', 'Karını sık, kalçayı değil. ' + FAIL)
    ]},
    { id: 'd2', name: '2. Gün', focus: 'Çekiş · biceps · triceps · omuz', exercises: [
      E('chinup', 'Chin Up', 3, '6-10', 'compound', FORM),
      E('db_shoulder_press', 'Seated Dumbbell Shoulder Press', 3, '8-12', 'compound', FORM),
      E('lat_pulldown', 'Lat Pulldown (geniş)', 2, '10-12', 'compound', FORM),
      E('lateral_cable', 'Cable Lateral Raise', 3, '12-15', 'iso', FAIL),
      E('incline_curl', 'Incline Dumbbell Curl', 3, '10-12', 'iso', 'Dirsekler gövdenin gerisinde, tam açıl. ' + FAIL),
      E('cable_curl', 'Cable Curl', 2, '12-15', 'iso', 'Pompa bitirişi. ' + FAIL),
      E('oh_ext_cable', 'Cable Overhead Extension', 3, '10-12', 'iso', FAIL),
      E('face_pull', 'Cable Face Pull', 3, '12-15', 'iso', 'Arka omuz için, dirsekler yüksek.'),
      E('knee_raise', 'Hanging Knee Raise', 2, '10-15', 'iso', 'Sallanma yok.')
    ]},
    { id: 'd3', name: '3. Gün', focus: 'Triceps · çekiş · omuz · ön kol', exercises: [
      E('lateral_cable', 'Cable Lateral Raise', 3, '12-15', 'iso', 'Taze başla. ' + DROP),
      E('dips', 'Dips', 3, '8-12', 'compound', FORM),
      E('chinup', 'Chin Up', 2, '6-10', 'compound', 'Bicepsi dolaylı çalıştırır. ' + FORM),
      E('seated_row', 'Seated Cable Row', 2, '8-12', 'compound', 'Gövde dik, bel yuvarlama. ' + FORM),
      E('oh_ext_db', 'Single Arm Dumbbell Overhead Extension', 3, '10-12', 'iso', FAIL),
      E('pushdown', 'Triceps Pushdown', 2, '10-15', 'iso', FAIL),
      E('rear_fly', 'Cable Reverse Fly', 3, '12-15', 'iso', 'Arka omuz. ' + FAIL),
      E('reverse_curl', 'EZ Bar Reverse Curl', 3, '10-12', 'iso', 'Ön kol. ' + FAIL),
      E('wrist_curl', 'Wrist Curl', 2, '15-20', 'iso', 'Ön kol bileği. ' + FAIL)
    ]}
  ]
};

const STARTER_TEMPLATES = [
  {
    key: 'full_body_3',
    name: 'Dengeli Full Body',
    nameEn: 'Balanced Full Body',
    subtitle: '3 gün · tüm vücut',
    subtitleEn: '3 days · total body',
    tag: 'Başlangıç',
    tagEn: 'Balanced',
    desc: 'Haftada 3 gün tüm ana kas gruplarını dengeli şekilde çalıştırır.',
    descEn: 'Trains all major muscle groups evenly across 3 sessions per week.',
    program: {
      version: 4,
      name: 'Dengeli Full Body (3 Gün)',
      description: 'Haftada 3 gün tüm ana kas gruplarını dengeli çalıştırır',
      days: [
        { id: 'd1', name: '1. Gün', focus: 'Squat · press · çekiş', exercises: [
          E('squat', 'Barbell Squat', 3, '6-8', 'compound', FORM),
          E('bench', 'Bench Press', 3, '6-8', 'compound', FORM),
          E('seated_row', 'Seated Cable Row', 3, '8-12', 'compound', FORM),
          E('lateral_cable', 'Cable Lateral Raise', 3, '12-15', 'iso', FAIL),
          E('incline_curl', 'Incline Dumbbell Curl', 2, '10-12', 'iso', FAIL),
          E('pushdown', 'Triceps Pushdown', 2, '10-12', 'iso', FAIL)
        ]},
        { id: 'd2', name: '2. Gün', focus: 'Arka zincir · omuz · çekiş', exercises: [
          E('rdl', 'Romanian Deadlift', 3, '8-10', 'compound', FORM),
          E('db_shoulder_press', 'Seated Dumbbell Shoulder Press', 3, '8-10', 'compound', FORM),
          E('lat_pulldown', 'Lat Pulldown', 3, '8-12', 'compound', FORM),
          E('chest_fly', 'Chest Fly Machine', 2, '10-15', 'iso', FAIL),
          E('hammer', 'Dumbbell Hammer Curl', 2, '10-12', 'iso', FAIL),
          E('cable_crunch', 'Cable Crunch', 3, '12-15', 'iso', FAIL)
        ]},
        { id: 'd3', name: '3. Gün', focus: 'Tek bacak · üst itiş · kol', exercises: [
          E('leg_press', 'Leg Press', 3, '10-12', 'compound', FORM),
          E('incline_db_press', 'Incline Dumbbell Press', 3, '8-12', 'compound', FORM),
          E('chest_supported_row', 'Chest Supported Row', 3, '8-12', 'compound', FORM),
          E('face_pull', 'Cable Face Pull', 3, '12-15', 'iso', FAIL),
          E('oh_ext_cable', 'Cable Overhead Extension', 2, '10-12', 'iso', FAIL),
          E('preacher', 'Preacher Curl Machine', 2, '10-12', 'iso', FAIL)
        ]}
      ]
    }
  },
  {
    key: 'ppl_3',
    name: 'Push / Pull / Legs',
    nameEn: 'Push / Pull / Legs',
    subtitle: '3 gün · klasik bölünme',
    subtitleEn: '3 days · classic split',
    tag: 'Klasik',
    tagEn: 'Classic',
    desc: 'İtiş, çekiş ve bacak günlerini net şekilde ayıran 3 günlük klasik plan.',
    descEn: 'Classic 3-day split separating Push, Pull, and Leg workouts.',
    program: {
      version: 4,
      name: 'Push / Pull / Legs (3 Gün)',
      description: 'İtiş, çekiş ve bacak günleri ayrı 3 günlük şablon',
      days: [
        { id: 'd1', name: 'İtiş', focus: 'Göğüs · omuz · triceps', exercises: [
          E('bench', 'Bench Press', 3, '6-8', 'compound', FORM),
          E('db_shoulder_press', 'Seated Dumbbell Shoulder Press', 3, '8-10', 'compound', FORM),
          E('incline_db_press', 'Incline Dumbbell Press', 3, '8-12', 'compound', FORM),
          E('lateral_cable', 'Cable Lateral Raise', 3, '12-15', 'iso', FAIL),
          E('oh_ext_cable', 'Cable Overhead Extension', 3, '10-12', 'iso', FAIL),
          E('pushdown', 'Triceps Pushdown', 2, '12-15', 'iso', FAIL)
        ]},
        { id: 'd2', name: 'Çekiş', focus: 'Sırt · arka omuz · biceps', exercises: [
          E('lat_pulldown', 'Lat Pulldown', 3, '8-12', 'compound', FORM),
          E('seated_row', 'Seated Cable Row', 3, '8-12', 'compound', FORM),
          E('rear_fly', 'Cable Reverse Fly', 3, '12-15', 'iso', FAIL),
          E('incline_curl', 'Incline Dumbbell Curl', 3, '10-12', 'iso', FAIL),
          E('hammer', 'Dumbbell Hammer Curl', 2, '10-12', 'iso', FAIL),
          E('reverse_curl', 'EZ Bar Reverse Curl', 2, '12-15', 'iso', FAIL)
        ]},
        { id: 'd3', name: 'Bacak', focus: 'Ön bacak · arka bacak · karın', exercises: [
          E('leg_press', 'Leg Press', 3, '8-12', 'compound', FORM),
          E('rdl', 'Romanian Deadlift', 3, '8-10', 'compound', FORM),
          E('leg_curl', 'Leg Curl Machine', 3, '10-12', 'iso', FAIL),
          E('leg_ext', 'Leg Extension', 3, '12-15', 'iso', FAIL),
          E('calf_raise', 'Standing Calf Raise', 3, '12-15', 'iso', FAIL),
          E('cable_crunch', 'Cable Crunch', 3, '12-15', 'iso', FAIL)
        ]}
      ]
    }
  },
  {
    key: 'upper_lower_4',
    name: 'Upper / Lower',
    nameEn: 'Upper / Lower',
    subtitle: '4 gün · üst/alt',
    subtitleEn: '4 days · upper/lower',
    tag: '4 Gün',
    tagEn: '4 Days',
    desc: 'Haftada 2 üst vücut ve 2 alt vücut antrenmanıyla yüksek frekans.',
    descEn: 'Higher frequency with 2 upper-body and 2 lower-body days each week.',
    program: {
      version: 4,
      name: 'Upper / Lower (4 Gün)',
      description: 'Haftada 2 üst vücut, 2 alt vücut antrenmanı',
      days: [
        { id: 'd1', name: 'Üst 1', focus: 'Ağır itiş · çekiş', exercises: [
          E('bench', 'Bench Press', 3, '6-8', 'compound', FORM),
          E('seated_row', 'Seated Cable Row', 3, '8-10', 'compound', FORM),
          E('db_shoulder_press', 'Seated Dumbbell Shoulder Press', 3, '8-10', 'compound', FORM),
          E('lat_pulldown', 'Lat Pulldown', 3, '8-12', 'compound', FORM),
          E('preacher', 'Preacher Curl Machine', 2, '10-12', 'iso', FAIL),
          E('pushdown', 'Triceps Pushdown', 2, '10-12', 'iso', FAIL)
        ]},
        { id: 'd2', name: 'Alt 1', focus: 'Quad ağırlıklı', exercises: [
          E('squat', 'Barbell Squat', 3, '6-8', 'compound', FORM),
          E('leg_curl', 'Leg Curl Machine', 3, '10-12', 'iso', FAIL),
          E('leg_press', 'Leg Press', 3, '10-12', 'compound', FORM),
          E('calf_raise', 'Standing Calf Raise', 3, '12-15', 'iso', FAIL),
          E('cable_crunch', 'Cable Crunch', 3, '12-15', 'iso', FAIL)
        ]},
        { id: 'd3', name: 'Üst 2', focus: 'Omuz & kol hacim', exercises: [
          E('incline_db_press', 'Incline Dumbbell Press', 3, '8-12', 'compound', FORM),
          E('chinup', 'Chin Up', 3, '6-10', 'compound', FORM),
          E('lateral_cable', 'Cable Lateral Raise', 4, '12-15', 'iso', FAIL),
          E('face_pull', 'Cable Face Pull', 3, '12-15', 'iso', FAIL),
          E('incline_curl', 'Incline Dumbbell Curl', 3, '10-12', 'iso', FAIL),
          E('oh_ext_cable', 'Cable Overhead Extension', 3, '10-12', 'iso', FAIL)
        ]},
        { id: 'd4', name: 'Alt 2', focus: 'Arka zincir ağırlıklı', exercises: [
          E('rdl', 'Romanian Deadlift', 3, '8-10', 'compound', FORM),
          E('leg_press', 'Leg Press', 3, '10-12', 'compound', FORM),
          E('leg_ext', 'Leg Extension', 3, '12-15', 'iso', FAIL),
          E('leg_curl', 'Leg Curl Machine', 3, '10-12', 'iso', FAIL),
          E('knee_raise', 'Hanging Knee Raise', 3, '10-15', 'iso', FAIL)
        ]}
      ]
    }
  },
  {
    key: 'arm_shoulder',
    name: 'Kol & Omuz Odaklı',
    nameEn: 'Arm & Shoulder Focus',
    subtitle: '3 gün · bel dostu',
    subtitleEn: '3 days · back friendly',
    tag: 'Özel Odak',
    tagEn: 'Specialization',
    desc: 'Bel yorgunluğunu düşük tutup biceps, triceps, ön kol ve yan/arka omuza odaklanır.',
    descEn: 'Low lower-back fatigue with extra volume for arms, forearms, and lateral/rear delts.',
    program: DEFAULT_PROGRAM
  }
];

function buildTemplateProgram(tpl) {
  const p = clone(tpl.program);
  if (lang === 'en') {
    const dayMap = {
      '1. Gün': 'Day 1', '2. Gün': 'Day 2', '3. Gün': 'Day 3',
      'İtiş': 'Push', 'Çekiş': 'Pull', 'Bacak': 'Legs',
      'Üst 1': 'Upper 1', 'Alt 1': 'Lower 1', 'Üst 2': 'Upper 2', 'Alt 2': 'Lower 2'
    };
    p.name = `${tpl.nameEn || tpl.name} (${p.days.length} Days)`;
    p.description = tpl.descEn || p.description || '';
    p.days.forEach((d, idx) => {
      d.name = dayMap[d.name] || `Day ${idx + 1}`;
    });
  }
  return p;
}

/* ================= STORAGE & STATE ================= */
try { window.WorkoutJournal.recover(); } catch (err) {
  console.error('Backup recovery failed',err);
  alert('Yedek geri yükleme tamamlanamadı. Depolama alanını kontrol et. / Backup recovery failed.');
}
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { alert((typeof tr === 'function' ? tr('saveErr') : 'Kayıt hatası: ') + e.message); return false; } },
  del(k) { try { localStorage.removeItem(k); } catch {} }
};
let lang = store.get('at2_lang', 'tr') === 'en' ? 'en' : 'tr';
const pad = n => String(n).padStart(2, '0');
const toISO = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const todayISO = () => toISO(new Date());
const daysAgoISO = n => { const d = new Date(); d.setDate(d.getDate() - n); return toISO(d); };
const fmtNum = n => Math.round(n || 0).toLocaleString(lang === 'en' ? 'en-US' : 'tr-TR');
const clone = x => JSON.parse(JSON.stringify(x));
function num(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(String(v).trim().replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}
const sortSessions = list => [...list].sort((a, b) =>
  String(b.date).localeCompare(String(a.date)) ||
  (Number(b.id) - Number(a.id)) ||
  String(b.id).localeCompare(String(a.id))
);

let sortedSessionsCache = null, sortedSource = null;
const bestSetCache = new Map();
const lastSetsCache = new Map();
let exWeightMults = (() => {
  const raw = store.get('at2_ex_mults', {});
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
})();

function invalidateSessionCaches() {
  sortedSessionsCache = sortedSource = null;
  bestSetCache.clear();
  lastSetsCache.clear();
}

function getSortedSessions() {
  if (!sortedSessionsCache || sortedSource !== sessions || sortedSessionsCache.length !== sessions.length) {
    invalidateSessionCaches();
    sortedSource = sessions;
    sortedSessionsCache = sortSessions(sessions);
  }
  return sortedSessionsCache;
}

let sessions = store.get('at2_sessions', null);
if (!Array.isArray(sessions)) {
  const old = store.get('at_sessions', []);
  const map = { pzt: 'd1', car: 'd2', cum: 'd3' };
  sessions = old.map((s, i) => {
    const sets = {};
    Object.entries(s.sets || {}).forEach(([k, arr]) => {
      const a = (arr || []).filter(x => x && x.d && x.r).map(x => ({ w: x.w, r: x.r }));
      if (a.length) sets[k] = a;
    });
    return { id: String(Date.now() + i), date: s.date, dayId: map[s.dayId] || s.dayId, sets };
  }).filter(s => Object.keys(s.sets).length);
  store.set('at2_sessions', sessions);
} else {
  sessions = sessions.map(s => ({ ...s, id: String(s.id) }));
}
invalidateSessionCaches();

function normalizeWalk(item) {
  if (window.DataLayer && typeof window.DataLayer.normalizeWalkEntry === 'function') {
    return window.DataLayer.normalizeWalkEntry(item);
  }
  if (!item || typeof item !== 'object') {
    const d = typeof item === 'string' ? item.trim().slice(0, 10) : '';
    return /^\d{4}-\d{2}-\d{2}$/.test(d) ? { date: d, distance_km: null, feeling: null, tempo: null } : null;
  }
  const c = item.date || item.walk_date || item.walkDate || '';
  const d = typeof c === 'string' ? c.trim().slice(0, 10) : '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return null;
  return {
    date: d,
    distance_km: num(item.distance_km !== undefined ? item.distance_km : item.distanceKm),
    feeling: item.feeling || null,
    tempo: item.tempo || null
  };
}

function normalizeWalkList(arr) {
  const map = new Map();
  (Array.isArray(arr) ? arr : []).forEach(item => {
    const w = normalizeWalk(item);
    if (w) map.set(w.date, w);
  });
  return [...map.values()].sort((a, b) => b.date.localeCompare(a.date));
}

let walks = normalizeWalkList(store.get('at2_walks', []));
let active = store.get('at2_active', null);
let onboarded = !!store.get('at2_onboarded', false);
let programs = store.get('at2_programs', null);
// Keep the original unrecognized payload for recovery instead of crashing the first render.
if (Array.isArray(programs) && programs.some(p => !window.DataLayer.validProgram(p?.program))) {
  const rescued = programs.filter(p => window.DataLayer.validProgram(p?.program));
  if (!store.get('at2_recovery_programs', null)) store.set('at2_recovery_programs', programs);
  programs = rescued;
}
let activeProgramId = store.get('at2_active_prog_id', null);

const hasCustomStoredPrograms = Array.isArray(programs) && programs.length > 0 && (
  programs.length > 1 || (programs[0] && programs[0].id !== 'legacy-default')
);
const isExistingUser = onboarded || sessions.length > 0 || walks.length > 0 || !!active || hasCustomStoredPrograms;

if (isExistingUser) {
  if (!Array.isArray(programs) || programs.length === 0) {
    const legacy = store.get('at2_program', null);
    const baseProg = window.DataLayer.validProgram(legacy)
      ? clone(legacy)
      : clone(DEFAULT_PROGRAM);
    const firstId = 'legacy-default';
    programs = [{
      id: firstId,
      name: baseProg.name || 'Ana Programım',
      description: baseProg.description || '',
      isActive: true,
      program: baseProg
    }];
    activeProgramId = firstId;
    store.set('at2_programs', programs);
    store.set('at2_active_prog_id', activeProgramId);
  }
  if (!programs.some(p => p.id === activeProgramId)) {
    const act = programs.find(p => p.isActive) || programs[0];
    activeProgramId = act ? act.id : null;
    if (activeProgramId) store.set('at2_active_prog_id', activeProgramId);
  }
  if (!onboarded) {
    onboarded = true;
    store.set('at2_onboarded', true);
  }
} else {
  programs = [];
  activeProgramId = null;
  onboarded = false;
  store.del('at2_programs');
  store.del('at2_active_prog_id');
  store.del('at2_program');
}

let aiCache = store.get('at2_ai', { text: null, updatedAt: null, sessionCount: 0 });
let profile = {
  displayName: '',
  goalText: '',
  heightCm: null,
  weightKg: null,
  shareHistoryWithGroup: false,
  ...(store.get('at2_profile', {}) || {})
};

let pendingSaves = store.get('at2_pending_saves', []);
let pendingDeletes = store.get('at2_pending_deletes', []);
let pendingWalkAdds = store.get('at2_pending_walk_adds', []);
let pendingWalkDels = store.get('at2_pending_walk_dels', []);
let pendingProgUpserts = store.get('at2_pending_prog_upserts', []);
let pendingProgDeletes = store.get('at2_pending_prog_deletes', []);
let pendingProgActivate = store.get('at2_pending_prog_activate', null);
let pendingProfile = store.get('at2_pending_profile', false);

if (!store.get('at2_db_migrated', false) && sessions.length) {
  const set = new Set(pendingSaves.map(String));
  sessions.forEach(s => set.add(String(s.id)));
  pendingSaves = [...set];
  store.set('at2_pending_saves', pendingSaves);
}

let saveActiveTimer = null;
let activeSaveDirty = false;

const saveSessions = () => store.set('at2_sessions', sessions);
const saveAiCache = () => store.set('at2_ai', aiCache);
const saveProfileLocal = () => store.set('at2_profile', profile);
const saveActive = () => {
  if (saveActiveTimer) {
    clearTimeout(saveActiveTimer);
    saveActiveTimer = null;
  }
  activeSaveDirty = false;
  return active ? store.set('at2_active', active) : store.del('at2_active');
};
function saveActiveDebounced() {
  activeSaveDirty = true;
  clearTimeout(saveActiveTimer);
  saveActiveTimer = setTimeout(() => {
    saveActiveTimer = null;
    activeSaveDirty = false;
    saveActive();
  }, 250);
}
function flushActiveSave() {
  if (saveActiveTimer) {
    clearTimeout(saveActiveTimer);
    saveActiveTimer = null;
  }
  if (activeSaveDirty) {
    activeSaveDirty = false;
    saveActive();
  }
}
function saveProgramsLocal() {
  programs = programs.map(p => ({ ...p, isActive: p.id === activeProgramId }));
  store.set('at2_programs', programs);
  if (activeProgramId) store.set('at2_active_prog_id', activeProgramId);
  else store.del('at2_active_prog_id');
  const cur = currentProgramObj();
  if (cur) store.set('at2_program', cur.program);
  else store.del('at2_program');
}
// Keep the in-progress state separately, never in another user's upload queue.
function holdForAccount(uid) {
  if (!uid || (!pendingCount() && !active)) return true;
  const key = 'at2_hold_' + uid;
  return store.set(key, {
    at2_active:active, at2_sessions:sessions, at2_walks:walks, at2_programs:programs,
    at2_active_prog_id:activeProgramId, at2_onboarded:onboarded, at2_profile:profile,
    at2_pending_saves:pendingSaves, at2_pending_deletes:pendingDeletes,
    at2_pending_walk_adds:pendingWalkAdds, at2_pending_walk_dels:pendingWalkDels,
    at2_pending_prog_upserts:pendingProgUpserts, at2_pending_prog_deletes:pendingProgDeletes,
    at2_pending_prog_activate:pendingProgActivate, at2_pending_profile:pendingProfile,
    at2_db_migrated:store.get('at2_db_migrated',false)
  });
}
function restoreForAccount(uid) {
  const key = 'at2_hold_' + uid;
  const held = store.get(key, null);
  if (!held || pendingCount() || active || sessions.length || walks.length || onboarded) return false;
  window.WorkoutJournal.write({ [key]:undefined, ...held, at2_last_uid:uid });
  return true;
}
function resetLocalUserData() {
  ui.historyFilter = {};
  ui.historyLimit = 30;
  document.querySelector('.history-edit')?.close();
  clearTimeout(saveActiveTimer);
  saveActiveTimer = null;
  activeSaveDirty = false;
  if (typeof clearPendingRestTrigger === 'function') clearPendingRestTrigger();
  sessions = [];
  invalidateSessionCaches();
  exWeightMults = {};
  walks = [];
  active = null;
  if (typeof releaseWakeLock === 'function') releaseWakeLock();
  programs = [];
  activeProgramId = null;
  onboarded = false;
  aiCache = { text: null, updatedAt: null, sessionCount: 0 };
  profile = { displayName: '', goalText: '', heightCm: null, weightKg: null, shareHistoryWithGroup: false };
  pendingSaves = [];
  pendingDeletes = [];
  pendingWalkAdds = [];
  pendingWalkDels = [];
  pendingProgUpserts = [];
  pendingProgDeletes = [];
  pendingProgActivate = null;
  pendingProfile = false;
  ui.inSession = false;
  ui.activeNoteOpen = false;
  ui.open = null;
  ui.calSelected = null;
  ui.editingProgram = null;
  ui.groupInfoOpen = false;
  ui.memberProfileModal = null;
  ui.onlineSubView = 'leaderboard';
  ui.rankGuideModal = false;
  ui.userRankModal = null;
  ui.exercisePicker = null;
  ui.expandedWcards = new Set();
  ui.aiGen = { prompt: '', loading: false, error: '', preview: null, previewName: '' };
  ui.profileMsg = '';
  if (typeof clearGroupState === 'function') clearGroupState();
  if (typeof clearRankState === 'function') clearRankState();
  [
    'at2_active', 'at2_programs', 'at2_active_prog_id', 'at2_program',
    'at2_sessions', 'at2_walks', 'at2_ai', 'at2_profile', 'at2_onboarded',
    'at2_db_migrated', 'at2_pending_saves', 'at2_pending_deletes',
    'at2_pending_walk_adds', 'at2_pending_walk_dels',
    'at2_pending_prog_upserts', 'at2_pending_prog_deletes',
    'at2_pending_prog_activate', 'at2_pending_profile',
    'at2_my_rank', 'at2_leaderboard', 'at2_leaderboard_total', 'at2_ex_mults'
  ].forEach(k => store.del(k));
}
window.addEventListener('storage', event => {
  if (!['at2_sessions','at2_pending_saves','at2_pending_deletes'].includes(event.key)) return;
  if ((authState.user?.id || null) !== store.get('at2_last_uid',null)) return;
  sessions = store.get('at2_sessions',[]);
  pendingSaves = store.get('at2_pending_saves',[]);
  pendingDeletes = store.get('at2_pending_deletes',[]);
  invalidateSessionCaches();
  if (ui.tab === 'history') render();
});
function saveQueue() {
  store.set('at2_pending_saves', pendingSaves);
  store.set('at2_pending_deletes', pendingDeletes);
  store.set('at2_pending_walk_adds', pendingWalkAdds);
  store.set('at2_pending_walk_dels', pendingWalkDels);
  store.set('at2_pending_prog_upserts', pendingProgUpserts);
  store.set('at2_pending_prog_deletes', pendingProgDeletes);
  if (pendingProgActivate) store.set('at2_pending_prog_activate', pendingProgActivate);
  else store.del('at2_pending_prog_activate');
  store.set('at2_pending_profile', !!pendingProfile);
}

function currentProgramObj() {
  return programs.find(p => p.id === activeProgramId) || programs[0] || null;
}
function currentProgram() {
  const obj = currentProgramObj();
  return (obj && obj.program) ? obj.program : { version: 4, name: '', days: [] };
}

/* ================= HELPERS & ICONS ================= */
const $ = (s, el) => (el || document).querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const topReps = r => { const m = String(r).match(/(\d+)\s*[-–]\s*(\d+)/); return m ? +m[2] : (parseInt(r) || 0); };
const fmtDate = iso => { const [y, m, d] = String(iso).split('-'); return `${d}.${m}.${y}`; };
const fmtShortTime = iso => {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)} · ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const FREE_DAY_ID = 'free';
const isFreeSession = s => !!(s && (s.isFreeWorkout || s.dayId === FREE_DAY_ID));
const dayById = id => (id === FREE_DAY_ID) ? null : ((currentProgram().days || []).find(d => d.id === id) || null);
function getActiveExercises(act) {
  if (!act) return [];
  if (isFreeSession(act)) return Array.isArray(act.exercises) ? act.exercises : [];
  const progObj = programs.find(p => p.id === (act.programId || activeProgramId)) || currentProgramObj();
  const progDays = progObj && progObj.program && Array.isArray(progObj.program.days) ? progObj.program.days : [];
  const day = progDays.find(d => d.id === act.dayId) || dayById(act.dayId) || progDays[0] || null;
  const base = day && Array.isArray(day.exercises) ? day.exercises : [];
  const extras = Array.isArray(act.extraExercises) ? act.extraExercises : [];
  return base.concat(extras);
}
const MONTHS_FULL = {
  tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
};
const DOW_LABELS = {
  tr: ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'],
  en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
};
const FATIGUE_META = {
  tr: {
    1: { label: 'Rahat', desc: 'Enerjim kaldı', cls: 'f1' },
    2: { label: 'İdeal', desc: 'Tam kıvamında', cls: 'f2' },
    3: { label: 'Çok yorucu', desc: 'Tükendim', cls: 'f3' }
  },
  en: {
    1: { label: 'Easy', desc: 'Energy left', cls: 'f1' },
    2: { label: 'Ideal', desc: 'Just right', cls: 'f2' },
    3: { label: 'Very taxing', desc: 'Exhausted', cls: 'f3' }
  }
};
const getFatigueMeta = level => (FATIGUE_META[lang] || FATIGUE_META.tr)[level];

const AI_PROMPT_EXAMPLES = {
  tr: [
    {
      label: 'Yağ yakımı & kas koruma · 4 gün',
      prompt: 'Haftada 4 gün üst/alt vücut bölünmüş, yağ yakarken kası koruyan, orta hacimli ve bel dostu bir program yaz. Hareket başına 3 set, 8-12 tekrar olsun.'
    },
    {
      label: 'Hacim & güç odaklı · 3 gün',
      prompt: 'Haftada 3 gün tüm vücut (Full Body), temel kuvvet artışıyla birlikte kol ve yan omuz hacmini öne çıkaran dengeli bir program oluştur.'
    },
    {
      label: 'Kısa ve yoğun idman · 45 dk',
      prompt: 'Haftada 3 gün, 45 dakikayı geçmeyen, gereksiz hareket olmadan sadece yüksek verimli temel ve izolasyon hareketlerinden oluşan hızlı bir program yap.'
    }
  ],
  en: [
    {
      label: 'Fat loss & muscle retention · 4 days',
      prompt: 'Build a 4-day upper/lower split for losing fat while keeping muscle, joint-friendly with moderate volume and 3 sets of 8-12 reps per lift.'
    },
    {
      label: 'Hypertrophy & strength · 3 days',
      prompt: 'Create a balanced 3-day full-body program focused on strength progression with extra volume for arms and side delts.'
    },
    {
      label: 'Quick & intense · 45 min',
      prompt: 'Design a 3-day under-45-minute routine using only high-value compound lifts and key isolations without fluff.'
    }
  ]
};

const I18N = {
  tr: {
    tabWorkout: 'Antrenman',
    tabHistory: 'Geçmiş',
    tabGroup: 'Online',
    tabSettings: 'Ayarlar',
    tabProfile: 'Profil',
    saveErr: 'Kayıt hatası: ',
    syncOkTitle: 'Supabase güncel',
    syncBusyTitle: 'Senkronize ediliyor',
    syncAuthTitle: 'Oturumu yenile',
    syncGuestTitle: 'Giriş yapılmadı',
    syncWarnTitle: 'Senkronize et',
    syncExpiredTitle: 'Oturum süresi doldu',
    syncExpiredSub: 'Veritabanı için sayfayı yenile; verilerin güvende.',
    refresh: 'Yenile',
    guestBannerTitle: 'Bulut yedekleme ve AI için giriş yap',
    guestBannerSub: 'Şu an sadece bu cihazda yerel çalışıyorsun.',
    pendingBannerTitle: '{n} işlem veritabanına gönderilmeyi bekliyor',
    pendingBannerSub: 'İnternet gelince otomatik aktarılır.',
    send: 'Gönder',
    dbSyncing: 'Senkronize ediliyor...',
    dbGuest: 'Yerel mod (Profil’den giriş yap)',
    dbAuth: 'Oturum yenileme gerekli',
    dbOffline: 'Çevrimdışı (yerel önbellek)',
    dbOk: 'Bağlı · Supabase güncel',
    sessionExpiredReload: 'Oturum süresi doldu, sayfayı yenile.',
    aiUpdated: 'Güncelleme: {t}',
    aiSubDefault: 'Geçmiş + yorgunluk analizi',
    aiChecking: 'Geçmişin inceleniyor...',
    aiEmptyHint: 'Antrenman geçmişin, yorgunluk puanların ve hedefine göre kilo/tekrar önerisi almak için "Analiz et"e bas.',
    aiTitle: 'AI Koç Analizi',
    aiWriting: 'Analiz yazılıyor...',
    aiRefresh: 'Yenile',
    aiAnalyze: 'Analiz et',
    aiGuestErr: 'AI analizi için önce Profil sekmesinden giriş yapmalısın.',
    aiGenErr: 'Analiz oluşturulamadı.',
    noRecord: 'Kayıt yok',
    walkSuffix: ' + Yürüyüş/Koşu',
    walkTitle: ' · Yürüyüş/Koşu',
    walkMarkedSub: 'Yürüyüş/koşu günü olarak işaretli',
    detail: 'Detay',
    delWalk: 'Kaydı sil',
    addWalk: '+ Yürüyüş/Koşu',
    editWalk: 'Düzenle',
    calCount: '{gym} antrenman · {walk} yürüyüş/koşu',
    prevMonth: 'Önceki ay',
    nextMonth: 'Sonraki ay',
    legGym: 'Antrenman',
    legWalk: 'Yürüyüş/Koşu',
    legBoth: 'İkisi birden',
    backBtnTitle: 'Geri dön (verin silinmez)',
    backAria: 'Geri dön',
    workoutVol: 'Antrenman hacmi',
    restLabel: 'Dinlenme',
    restResetTitle: 'Dinlenme sayacını sıfırla',
    restStartTitle: 'Dinlenme sayacını başlat',
    setsProgress: '{sets} / {total} set · {ex} hareket',
    setsWord: 'set',
    finishBtn: 'Antrenmanı bitir',
    cancelBtn: 'Antrenmanı iptal et',
    activeResumeTitle: 'Devam eden: {name}',
    activeResumeSets: '{done}{total} set girildi',
    resumeWord: 'Devam et',
    nextTag: 'Sıradaki',
    startBtn: 'Antrenmana başla · {name}',
    resumeBtn: 'Devam et · {name}',
    walkDoneBtn: 'Bugün yürüyüş/koşu eklendi',
    walkAddBtn: 'Yürüyüş / Koşu ekle (bugün)',
    walkModalTitle: 'Yürüyüş / Koşu Kaydı',
    walkModalSub: '{date} için mesafe ve his kaydı (isteğe bağlı)',
    walkDistLabel: 'Mesafe (km)',
    walkDistPh: 'Örn: 5.5',
    walkTempoLabel: 'Tempo',
    walkTempoLight: 'Hafif',
    walkTempoLightSub: 'Yürüyüş',
    walkTempoLightTag: 'Hafif Tempo',
    walkTempoModerate: 'Orta',
    walkTempoModerateSub: 'Tempolu',
    walkTempoModerateTag: 'Orta Tempo',
    walkTempoHigh: 'Yüksek',
    walkTempoHighSub: 'Koşu',
    walkTempoHighTag: 'Yüksek Tempo',
    walkFeelLabel: 'Nasıl hissediyorsun?',
    walkFeelEnergized: 'Enerjik / İyi',
    walkFeelNormal: 'Normal',
    walkFeelTired: 'Yorgun',
    walkDelBtn: 'Kaydı Sil',
    walkSavedToast: 'Yürüyüş/koşu kaydedildi.',
    walkDeletedToast: 'Yürüyüş/koşu kaydı silindi.',
    walkHistTitle: 'Yürüyüş / Koşu',
    weeklyVol: 'Haftalık hacim',
    last7Days: 'Son 7 gün',
    repsShort: 'tekr.',
    repsAria: 'tekrar',
    bestTag: 'En iyi: {v}',
    lastLine: 'Geçen: {v}',
    upHint: 'Üst tekrara ulaştın, ağırlığı artır',
    firstTimeHint: 'İlk seferin · ağırlık ve tekrarları gir.',
    cancelConfirm: 'Bu antrenmanda girdiğin veriler silinecek. Emin misin?',
    walkRemoveConfirm: 'Bu yürüyüş/koşu kaydını silmek istiyor musun?',
    noRepsAlert: 'Hiç tekrar girmedin. İptal etmek istiyorsan "Antrenmanı iptal et"e bas.',
    activeOverlapConfirm: '{cur} antrenmanın devam ediyor ({sets} set girili). Onu iptal edip {next}\'ü başlatmak istiyor musun?',
    walkDaysSub: '{n} gün yürüyüş/koşu',
    totalVol: 'Toplam hacim',
    last30Days: 'Son 30 gün',
    noHistory: 'Henüz kayıtlı antrenman yok.',
    recordsTitle: 'Kayıtlar',
    noteLabel: 'Not:',
    delSessBtn: 'Bu antrenmanı sil',
    delSessConfirm: 'Bu antrenman veritabanından da silinsin mi?',
    minUnit: 'dk',
    pendingTag: 'bekliyor',
    langHead: 'Dil / Language',
    dbHead: 'Veritabanı',
    dbStatus: 'Durum',
    dbSavedWorkouts: 'Kayıtlı antrenman',
    dbSavedWalks: 'Kayıtlı yürüyüş/koşu',
    dbPending: 'Bekleyen işlem',
    syncNow: 'Şimdi senkronize et',
    activeJsonHead: 'Aktif Program JSON',
    activeJsonHint: 'Kolay düzenleme için Profil → Düzenle\'yi kullanabilir veya buradan doğrudan JSON düzenleyebilirsin.',
    save: 'Kaydet',
    defaultBtn: 'Varsayılan',
    backupHead: 'Yedekleme',
    copyAllJson: 'Tüm veriyi JSON kopyala',
    impPlaceholder: 'Yedek metnini buraya yapıştır',
    impBtn: 'İçe aktar ve kaydet',
    footNote: 'Antrenman · Supabase (PostgreSQL + Realtime) + AI Koç',
    copiedAlert: 'Kopyalandı.',
    invalidBackup: 'Geçersiz yedek',
    impConfirm: 'Yedekteki program ve kayıtlar aktarılacak. Emin misin?',
    errPrefix: 'Hata: ',
    progStructErr: 'Program yapısı hatalı',
    progSavingAlert: 'Program kaydediliyor.',
    progResetConfirm: 'Aktif program varsayılana dönsün mü? (Geçmiş silinmez)',
    athleteFallback: 'Sporcu',
    linkedAccount: 'Bağlı hesap',
    logoutBtn: 'Çıkış',
    nameLabel: 'Adın / Takma adın',
    namePh: 'Ör: Ahmet',
    heightLabel: 'Boy (cm)',
    heightPh: 'Ör: 180',
    weightLabel: 'Kilo (kg)',
    weightPh: 'Ör: 82.5',
    shareHistLabel: 'İdman geçmişimi grup üyeleri görebilsin',
    shareHistSub: 'Kapalıysa grup arkadaşların yalnızca sohbete paylaştığın özet kartlarını görür.',
    goalLabel: 'Hedefin ve varsa özel notların (AI Koç bunu okur)',
    goalPh: 'Ör: Haftada 3 gün, kol ve yan omuz büyütmek istiyorum; belime yük bindiren hareketler istemiyorum.',
    saveProfileBtn: 'Profili kaydet',
    profileSaving: 'Profil kaydediliyor...',
    profileSavedSync: 'Profil kaydedildi ve AI koça bağlandı.',
    profileSavedLocal: 'Yerel olarak kaydedildi.',
    newPwTitle: 'Yeni Şifre Belirle',
    newPwLabel: 'Yeni şifre',
    min6Ph: 'En az 6 karakter',
    saving: 'Kaydediliyor...',
    savePwBtn: 'Şifreyi kaydet',
    loginTab: 'Giriş yap',
    signupTab: 'Kayıt ol',
    yourNameLabel: 'Adın',
    yourNamePh: 'Adın Soyadın',
    emailLabel: 'E-posta',
    emailPh: 'ornek@mail.com',
    pwLabel: 'Şifre',
    wait: 'Bekle...',
    sendResetBtn: 'Sıfırlama bağlantısı gönder',
    createAccBtn: 'Hesap oluştur',
    backToLogin: 'Girişe dön',
    forgotPw: 'Şifremi unuttum',
    aiGenHead: 'Program Oluştur',
    aiGenTitle: 'AI Program Oluşturucu',
    aiGenSub: 'Hedefini yaz ya da elindeki programı yapıştır; AI hemen yapılandırılmış plana çevirsin',
    aiGenPh: 'Ör: Haftada 4 gün üst/alt vücut, omuz ve kol odaklı program yap. Ya da mevcut program listeni buraya yapıştır...',
    aiGenExamplesLabel: 'Tek tıkla doldur (örnekler):',
    aiGenWait: 'AI programı hazırlıyor...',
    aiGenRun: 'AI ile programa çevir',
    progNameLabel: 'Program adı',
    aiGenAddAct: 'Ekle ve aktif yap',
    aiGenAddOnly: 'Sadece ekle',
    discard: 'Vazgeç',
    aiProgDefault: 'AI Programım',
    aiGenPromptErr: 'Önce programını veya hedefini yaz.',
    aiGenGuestErr: 'Önce yukarıdan giriş yapmalısın.',
    aiGenFail: 'AI program oluşturamadı.',
    myProgs: 'Programlarım ({n})',
    newBtn: 'Yeni',
    daysCount: '{n} gün',
    setsPerCycle: '{n} set/tur',
    activePill: 'Aktif',
    switchBtn: 'Geçiş yap',
    editBtn: 'Düzenle',
    delBtn: 'Sil',
    templatesHead: 'Hazır Şablonlar',
    templatesSub: '1 dokunuşla ekle',
    existsPill: 'Var',
    tplAddConfirm: '"{name}" programlarına eklensin mi?',
    minOneProgAlert: 'En az bir programın kalmalı.',
    delProgConfirm: '"{name}" programını silmek istiyor musun? (Geçmiş kayıtların silinmez)',
    newProgDefault: 'Yeni Programım',
    dayN: '{n}. Gün',
    newExDefault: 'Yeni Hareket',
    editProgTitle: 'Programı Düzenle',
    newProgTitle: 'Yeni Program',
    exN: '{n}. Hareket',
    moveUp: 'Yukarı',
    moveDown: 'Aşağı',
    exNamePh: 'Hareket adı',
    setPh: 'Set',
    repsPh: 'Tekrar (8-12)',
    compoundOpt: 'Bileşik',
    isoOpt: 'İzolasyon',
    notePh: 'Kısa teknik/tükeniş notu (isteğe bağlı)',
    delDayBtn: 'Günü sil',
    dayNamePh: 'Gün adı (ör: 1. Gün)',
    focusPh: 'Odak (ör: İtiş · omuz)',
    addExBtn: 'Hareket ekle',
    progNamePh: 'Ör: Push Pull Legs',
    shortDescLabel: 'Kısa açıklama (isteğe bağlı)',
    shortDescPh: 'Ör: Haftada 4 gün üst/alt',
    addDayBtn: 'Gün ekle',
    minOneDayAlert: 'En az 1 gün kalmalı.',
    minOneExAlert: 'Her günde en az 1 hareket olmalı.',
    edNameEmpty: 'Program adı boş olamaz.',
    edExEmpty: '{day} içindeki {n}. hareketin adı boş.',
    modalAria: 'Antrenman değerlendirmesi',
    modalTitle: 'Antrenman nasıldı?',
    modalSub: 'Yorgunluk seviyen AI koçun hacim ve kilo önerilerini doğrudan etkiler.',
    modalNotePh: 'Kısa not: uyku, ağrı, pump... (isteğe bağlı)',
    activeNoteLabel: 'Antrenman notu',
    activeNoteAutoSaved: 'Otomatik kaydedilir · Bitişte düzenleyebilirsin',
    backBtn: 'Geri dön',
    authRecNotice: 'Hesabın için yeni bir şifre belirle.',
    authConnErr: 'Bağlantı doğrulanamadı.',
    authConfirmSent: 'Onay e-postası gönderildi. Linke tıkladıktan sonra giriş yapabilirsin.',
    authRecSent: 'Şifre sıfırlama bağlantısı e-postana gönderildi.',
    authPwUpdated: 'Şifren güncellendi.',
    authGenericErr: 'İşlem başarısız oldu. Bilgilerini kontrol edip tekrar dene.',
    authValidEmail: 'Geçerli bir e-posta adresi gir.',
    authEnterPw: 'Şifreni gir.',
    authMinPw: 'Şifre en az 6 karakter olmalı.',
    authErrBadPw: 'Kayıt için geçerli bir şifre gerekli (en az 6 karakter).',
    authErrAlreadyReg: 'Bu e-posta adresi zaten kayıtlı. Giriş yapmayı dene.',
    authErrBadCreds: 'E-posta veya şifre hatalı.',
    authErrUnconfirmed: 'E-posta adresin henüz doğrulanmamış. Gelen kutunu kontrol et.',
    authErrNotFound: 'Bu e-posta ile kayıtlı bir hesap bulunamadı.',
    authErrRateLimit: 'Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.',
    authErrNetwork: 'Sunucuya bağlanılamadı. İnternetini kontrol et.',
    signupOkTitle: 'Kayıt Başarılı',
    signupVerifyTitle: 'E-postanı Doğrula',
    signupOkOnbMsg: 'Hesabın oluşturuldu ve giriş yapıldı! Şimdi ilk antrenman programını seçebilir veya AI ile oluşturabilirsin.',
    signupOkMsg: 'Hesabın oluşturuldu ve giriş yapıldı. Verilerin buluta yedekleniyor.',
    continueBtn: 'Devam et',
    okBtn: 'Tamam',
    loginOkToast: 'Giriş yapıldı.',
    logoutToast: 'Çıkış yapıldı.',
    progStartedToast: '"{name}" aktif edildi!',
    onbTitle: 'Hoş Geldin',
    onbSub: 'İlk programını seçerek başla',
    onbHeroTitle: 'Sana uygun programla başla',
    onbHeroDesc: 'Hazır programlardan birini seçebilir, ücretsiz hesap açıp AI koça kendi programını yazdırabilir veya sıfırdan oluşturabilirsin. İstediğin zaman değiştirebilirsin.',
    onbRecHead: 'Önerilen Programlar',
    onbPickBtn: 'Bu programla başla',
    onbAiHead: 'AI ile Program Oluştur',
    onbAiGuestTitle: 'AI ile Kendi Programını Yazdır',
    onbAiGuestDesc: 'Hedefini ya da mevcut program metnini yaz, AI senin için haftalık plana çevirsin. Bunun için Profil’den ücretsiz giriş yap.',
    onbAiLoginBtn: 'Hesap Oluştur / Giriş Yap',
    onbStartThis: 'Bu programla başla',
    onbManualBtn: 'Veya kendin sıfırdan oluştur',
    noProgsYet: 'Henüz aktif program seçilmedi. Yukarıdan AI ile oluşturabilir veya aşağıdan bir şablon seçebilirsin.',
    settingsNoProg: 'Henüz aktif programın yok. Antrenman sekmesinden bir program seç veya Profil’den ekle.',
    resendConfirmBtn: 'Onay e-postasını tekrar gönder',
    resendConfirmOk: 'Onay e-postası tekrar gönderildi. Gelen kutunu ve spam klasörünü kontrol et.',
    sbNotConfiguredTitle: 'Supabase Bağlantısı Bekleniyor',
    sbNotConfiguredDesc: 'Veritabanı, hesap girişi ve canlı grup sohbeti için Supabase URL ve Anon Key bilgilerinin sunucu ortam değişkenlerine (SUPABASE_URL, SUPABASE_ANON_KEY) tanımlanması gerekiyor. Şimdilik verilerin yalnızca bu cihazda saklanır.',
    shareToGroupLabel: 'Gruba paylaş ({name})',
    groupGuestTitle: 'Grup Sohbeti İçin Giriş Yap',
    groupGuestDesc: 'Arkadaşlarınla aynı grupta buluşup mesajlaşmak ve bitirdiğin idmanları anlık olarak sohbete düşürmek için Profil sekmesinden giriş yap.',
    groupGuestBtn: 'Profil’den Giriş Yap',
    groupLoading: 'Grup yükleniyor...',
    groupCreateTitle: 'Grup Oluştur',
    groupCreateSub: 'Arkadaşlarınla Clash Royale tarzı tek akışlı antrenman sohbeti başlat.',
    groupNameLabel: 'Grup Adı',
    groupNamePh: 'Örn: Demir Ekip',
    groupEmailsLabel: 'Arkadaş E-postaları (isteğe bağlı)',
    groupEmailsPh: 'arkadas1@mail.com, arkadas2@mail.com',
    groupEmailsHint: 'Kayıtlı olanlar anında gruba girer; henüz kayıt olmayanlar bu e-postayla üye oldukları saniye otomatik katılır.',
    groupCreateBtn: 'Grubu Kur',
    groupInvitedNote: 'Bir arkadaşın seni e-postanla grubuna eklediyse aşağıdan yenileyebilirsin.',
    groupRefreshBtn: 'Yenile',
    groupMembersCount: '{n} üye',
    groupInfoBtn: 'Üyeler & Grup Ayarları',
    groupLoadMore: 'Eski mesajları yükle',
    groupFeedEmpty: 'Sohbet henüz boş. İlk mesajı yaz ya da bir idman bitirip buraya düşür!',
    groupChatPh: 'Gruba mesaj yaz...',
    groupSendBtn: 'Gönder',
    groupWorkoutTitle: 'idmanı tamamladı',
    groupShowMore: '+{n} hareket daha',
    groupShowLess: 'Gizle',
    groupMemberFallback: 'Üye',
    groupMembersLabel: 'Üyeler',
    groupInvitesLabel: 'Bekleyen Davetler',
    groupCancelInvite: 'Daveti kaldır',
    groupAddFriendLabel: 'E-postayla Arkadaş Ekle',
    groupAddEmailPh: 'arkadas@mail.com',
    groupAddBtn: 'Ekle',
    groupLeaveBtn: 'Gruptan Çık',
    groupLeaveConfirm: '"{name}" grubundan çıkmak istediğine emin misin?',
    groupNameErr: 'Lütfen en az 2 karakterli bir grup adı yaz.',
    groupCreatedToast: '"{name}" grubu kuruldu!',
    groupAddedMsg: '{email} gruba eklendi.',
    groupInvitedMsg: '{email} davet edildi (üye olunca otomatik katılacak).',
    groupAlreadyMemberErr: 'Bu kullanıcı zaten grupta.',
    groupSendErr: 'Mesaj gönderilemedi.',
    groupSysCreated: '{name} grubu kurdu',
    groupSysAdded: '{name} gruba eklendi',
    groupSysJoined: '{name} gruba katıldı',
    groupSysLeft: '{name} gruptan ayrıldı',
    groupOnlineCount: '{n} çevrimiçi',
    groupOnlineLabel: 'Çevrimiçi',
    groupOfflineLabel: 'Çevrimdışı',
    groupReconnectingStatus: 'Yeniden bağlanıyor...',
    memberProfileLoading: 'Üye profili yükleniyor...',
    memberProfileErr: 'Üye profili yüklenemedi.',
    memberHistTitle: 'Antrenman Geçmişi',
    memberHistPrivate: 'Bu üye antrenman geçmişini gizli tutuyor.',
    memberHistEmpty: 'Henüz kayıtlı antrenman yok.',
    memberActiveProgTitle: 'Aktif Program',
    memberActiveProgEmpty: 'Henüz seçili aktif program yok.',
    soreTitle: 'Dünkü {day} idmanından sonra bugün nerende kas ağrısı var?',
    soreSub: 'Seçtiklerin AI Koç analizine eklenir (form hatası veya aşırı yükü yakalamak için).',
    soreSave: 'Kaydet',
    soreNone: 'Ağrım yok / İyiyim',
    soreSavedToast: 'Kas ağrısı kaydı alındı.',
    soreNoneToast: 'Harika! Ağrısız toparlanma kaydedildi.',
    exercisesShort: 'hareket',
    dayExercisesWord: 'Hareketleri',
    groupShareProgBtn: 'Program Paylaş',
    groupShareProgTitle: 'Program Paylaş',
    groupShareProgSub: 'Grup arkadaşlarının tek tıkla kopyalayabilmesi için bir program seç.',
    groupShareProgEmpty: 'Paylaşılacak kayıtlı programın yok.',
    groupProgSharedTitle: 'program paylaştı',
    groupWalkTitle: 'yürüyüş/koşu ekledi',
    groupProgDetailsCue: 'Detaylar',
    groupAddProgBtn: 'Programlarıma Ekle',
    groupAddProgDone: 'Eklendi ✓',
    groupProgCopiedToast: '"{name}" programlarına eklendi!',
    groupGifSearchPh: 'GIF ara... (ör: gym, squat, win)',
    groupGifLoading: 'GIF\'ler yükleniyor...',
    groupGifEmpty: 'Sonuç bulunamadı.',
    groupGifErr: 'GIF\'ler yüklenemedi.',
    groupSendGifErr: 'GIF gönderilemedi.',
    keepDraft: 'Açık antrenmanı önce bitir veya iptal et.',
    invalidSet: 'Tekrar pozitif tam sayı, kg ise en fazla iki ondalıklı ve sıfır veya üzeri olmalı.',
    invalidDistance: 'Mesafe 0-999,99 km olmalı.',
    moreRows: 'Daha fazla göster',
    badSync: 'Kayıt eşitlenemedi. Ayarlar bölümünden tekrar dene.',
    pendingExit: 'Bekleyen kayıtları ve açık antrenmanı bu cihazda hesabına özel saklayıp çıkmak istiyor musun?',
    importLocal: 'Yedek cihaza aktarıldı.',
    shareNote: 'Notu da paylaş',
    notShared: 'Cihazda kayıtlı. Grup paylaşımı tamamlanamadı.',
    switchGroup: 'Grup seç',
    newActive: 'Programı şimdi etkinleştireyim mi?',
    detailLabel: 'Antrenman ayrıntısı',
    prLabel: 'En yüksek ağırlık veya aynı ağırlıkta daha fazla tekrar',
    exportJson: 'Dosya indir',
    previousSave: 'Bu hesapta bekleyen kayıtlar geri yüklendi.',
    close: 'Kapat',
    multToggleTitle: 'Çift taraf (2×) hacim çarpanı',
    multHint: 'Tek taraf kilo & tekrar gir · hacim ×2',
    kgCol: 'KG',
    kgDoubleCol: 'KG (×2)',
    repsCol: 'TEKRAR',
    finishSummaryLine: '{sets} set · {vol} kg toplam hacim',
    freeWorkoutTitle: 'Serbest Antrenman',
    freeWorkoutSub: 'Sırayı bozmaz · İstediğin hareketleri seç',
    freeWorkoutPill: 'Serbest',
    freeEmptyTitle: 'Hareket seçerek başla',
    freeEmptySub: 'Listeden hareket ekle veya kendi hareket adını yaz.',
    freeDeskHint: 'Hazır programa bağlı kalmadan istediğin hareketleri seçip kaydet. Normal gün sırasını değiştirmez.',
    exPickerTitle: 'Hareket Seç',
    exPickerSubFree: 'Serbest antrenmana eklenecek hareketi seç',
    exPickerSubSession: 'Yalnızca bu antrenmana eklenir (programın değişmez)',
    exPickerSubEditor: 'Program gününe eklenecek hareketi seç',
    exPickerSearchPh: 'Hareket ara (ör: bench, squat, curl)...',
    exPickerCount: '{n} hareket',
    exPickerEmpty: 'Sonuç bulunamadı. Aşağıdan özel hareket olarak ekleyebilirsin.',
    exPickerCustomPh: 'Listede yoksa kendi hareket adını yaz...',
    exPickerCustomAdd: 'Ekle',
    exAddedToast: '{name} eklendi.',
    exAlreadyAdded: 'Bu hareket zaten antrenmanda ekli.',
    exRemoveConfirm: '{name} hareketini bu antrenmandan kaldırmak istiyor musun?',
    exRemoveAria: 'Hareketi kaldır',
    exLimitReached: 'Bir günde en fazla 20 hareket olabilir.'
  },
  en: {
    tabWorkout: 'Workouts',
    tabHistory: 'History',
    tabGroup: 'Online',
    tabSettings: 'Settings',
    tabProfile: 'Profile',
    saveErr: 'Save error: ',
    syncOkTitle: 'Supabase synced',
    syncBusyTitle: 'Syncing...',
    syncAuthTitle: 'Refresh session',
    syncGuestTitle: 'Not signed in',
    syncWarnTitle: 'Sync now',
    syncExpiredTitle: 'Session expired',
    syncExpiredSub: 'Reload to reconnect database; your data is safe.',
    refresh: 'Reload',
    guestBannerTitle: 'Sign in for cloud backup & AI',
    guestBannerSub: 'Currently saved locally on this device only.',
    pendingBannerTitle: '{n} pending changes waiting to sync',
    pendingBannerSub: 'Syncs automatically when online.',
    send: 'Sync',
    dbSyncing: 'Syncing...',
    dbGuest: 'Local mode (sign in on Profile)',
    dbAuth: 'Session refresh required',
    dbOffline: 'Offline (local cache)',
    dbOk: 'Connected · Supabase synced',
    sessionExpiredReload: 'Session expired, please reload.',
    aiUpdated: 'Updated: {t}',
    aiSubDefault: 'History + fatigue insights',
    aiChecking: 'Analyzing your history...',
    aiEmptyHint: 'Tap "Analyze" to get weight and rep targets based on your workout logs, fatigue scores, and goal.',
    aiTitle: 'AI Coach Insights',
    aiWriting: 'Writing analysis...',
    aiRefresh: 'Refresh',
    aiAnalyze: 'Analyze',
    aiGuestErr: 'Sign in on the Profile tab before running AI analysis.',
    aiGenErr: 'Could not generate analysis.',
    noRecord: 'No log',
    walkSuffix: ' + Walk/Run',
    walkTitle: ' · Walk/Run',
    walkMarkedSub: 'Logged as a walk/run day',
    detail: 'Details',
    delWalk: 'Remove',
    addWalk: '+ Walk/Run',
    editWalk: 'Edit',
    calCount: '{gym} workouts · {walk} walk/run',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    legGym: 'Workout',
    legWalk: 'Walk/Run',
    legBoth: 'Both',
    backBtnTitle: 'Go back (progress kept)',
    backAria: 'Go back',
    workoutVol: 'Session volume',
    restLabel: 'Rest',
    restResetTitle: 'Reset rest timer',
    restStartTitle: 'Start rest timer',
    setsProgress: '{sets} / {total} sets · {ex} exercises',
    setsWord: 'sets',
    finishBtn: 'Finish workout',
    cancelBtn: 'Cancel workout',
    activeResumeTitle: 'In progress: {name}',
    activeResumeSets: '{done}{total} sets logged',
    resumeWord: 'Resume',
    nextTag: 'Up next',
    startBtn: 'Start workout · {name}',
    resumeBtn: 'Resume · {name}',
    walkDoneBtn: 'Walk / Run logged today',
    walkAddBtn: 'Add Walk / Run (today)',
    walkModalTitle: 'Walk / Run Log',
    walkModalSub: 'Distance & feeling for {date} (optional)',
    walkDistLabel: 'Distance (km)',
    walkDistPh: 'e.g. 5.5',
    walkTempoLabel: 'Pace',
    walkTempoLight: 'Light',
    walkTempoLightSub: 'Walk',
    walkTempoLightTag: 'Light Pace',
    walkTempoModerate: 'Moderate',
    walkTempoModerateSub: 'Brisk',
    walkTempoModerateTag: 'Moderate Pace',
    walkTempoHigh: 'High',
    walkTempoHighSub: 'Run',
    walkTempoHighTag: 'High Pace',
    walkFeelLabel: 'How do you feel?',
    walkFeelEnergized: 'Energized / Good',
    walkFeelNormal: 'Normal',
    walkFeelTired: 'Tired',
    walkDelBtn: 'Delete Log',
    walkSavedToast: 'Walk / Run saved.',
    walkDeletedToast: 'Walk / Run deleted.',
    walkHistTitle: 'Walk / Run',
    weeklyVol: 'Weekly volume',
    last7Days: 'Last 7 days',
    repsShort: 'reps',
    repsAria: 'reps',
    bestTag: 'Best: {v}',
    lastLine: 'Last: {v}',
    upHint: 'Top reps hit — increase weight',
    firstTimeHint: 'First time · enter weight and reps.',
    cancelConfirm: 'Data entered in this session will be discarded. Are you sure?',
    walkRemoveConfirm: 'Remove this walk/run log?',
    noRepsAlert: 'No reps logged yet. Use "Cancel workout" to discard.',
    activeOverlapConfirm: '{cur} is still in progress ({sets} sets logged). Discard it and start {next}?',
    walkDaysSub: '{n} walk/run days',
    totalVol: 'Total volume',
    last30Days: 'Last 30 days',
    noHistory: 'No workouts logged yet.',
    recordsTitle: 'History',
    noteLabel: 'Note:',
    delSessBtn: 'Delete this workout',
    delSessConfirm: 'Delete this workout from the database too?',
    minUnit: 'min',
    pendingTag: 'pending',
    langHead: 'Language / Dil',
    dbHead: 'Database',
    dbStatus: 'Status',
    dbSavedWorkouts: 'Saved workouts',
    dbSavedWalks: 'Saved walk/run',
    dbPending: 'Pending sync',
    syncNow: 'Sync now',
    activeJsonHead: 'Active Program JSON',
    activeJsonHint: 'Use Profile → Edit for visual editing, or edit raw JSON directly below.',
    save: 'Save',
    defaultBtn: 'Reset default',
    backupHead: 'Backup',
    copyAllJson: 'Copy all data as JSON',
    impPlaceholder: 'Paste backup JSON here',
    impBtn: 'Import and save',
    footNote: 'Workouts · Supabase (PostgreSQL + Realtime) + AI Coach',
    copiedAlert: 'Copied.',
    invalidBackup: 'Invalid backup',
    impConfirm: 'This will import the programs and logs from your backup. Continue?',
    errPrefix: 'Error: ',
    progStructErr: 'Invalid program structure',
    progSavingAlert: 'Saving program.',
    progResetConfirm: 'Reset the active program to default? (Your history stays intact)',
    athleteFallback: 'Athlete',
    linkedAccount: 'Linked account',
    logoutBtn: 'Sign out',
    nameLabel: 'Your name / nickname',
    namePh: 'e.g. Alex',
    heightLabel: 'Height (cm)',
    heightPh: 'e.g. 180',
    weightLabel: 'Weight (kg)',
    weightPh: 'e.g. 82.5',
    shareHistLabel: 'Let group members view my workout history',
    shareHistSub: 'When off, group members only see workout cards you explicitly share to chat.',
    goalLabel: 'Your goal and notes (read by AI Coach)',
    goalPh: 'e.g. 3 days/week focused on arms and side delts; avoid heavy lower-back loading.',
    saveProfileBtn: 'Save profile',
    profileSaving: 'Saving profile...',
    profileSavedSync: 'Profile saved and linked to AI Coach.',
    profileSavedLocal: 'Saved locally.',
    newPwTitle: 'Set New Password',
    newPwLabel: 'New password',
    min6Ph: 'At least 6 characters',
    saving: 'Saving...',
    savePwBtn: 'Save password',
    loginTab: 'Sign in',
    signupTab: 'Sign up',
    yourNameLabel: 'Name',
    yourNamePh: 'Full name',
    emailLabel: 'Email',
    emailPh: 'you@example.com',
    pwLabel: 'Password',
    wait: 'Please wait...',
    sendResetBtn: 'Send reset link',
    createAccBtn: 'Create account',
    backToLogin: 'Back to sign in',
    forgotPw: 'Forgot password',
    aiGenHead: 'Build Program',
    aiGenTitle: 'AI Program Builder',
    aiGenSub: 'Describe your goal or paste your current routine to convert it into a structured plan',
    aiGenPh: 'e.g. 4-day upper/lower focused on shoulders and arms, 3 sets per exercise. Or paste your current exercise list here...',
    aiGenExamplesLabel: '1-tap examples (fills box):',
    aiGenWait: 'AI is building your program...',
    aiGenRun: 'Convert to program with AI',
    progNameLabel: 'Program name',
    aiGenAddAct: 'Add & activate',
    aiGenAddOnly: 'Add only',
    discard: 'Discard',
    aiProgDefault: 'My AI Program',
    aiGenPromptErr: 'Write your program or goal first.',
    aiGenGuestErr: 'Sign in above first.',
    aiGenFail: 'AI could not build the program.',
    myProgs: 'My Programs ({n})',
    newBtn: 'New',
    daysCount: '{n} days',
    setsPerCycle: '{n} sets/cycle',
    activePill: 'Active',
    switchBtn: 'Switch',
    editBtn: 'Edit',
    delBtn: 'Delete',
    templatesHead: 'Starter Templates',
    templatesSub: '1-tap add',
    existsPill: 'Added',
    tplAddConfirm: 'Add "{name}" to your programs?',
    minOneProgAlert: 'You must keep at least one program.',
    delProgConfirm: 'Delete "{name}"? (Your logged workouts will not be deleted)',
    newProgDefault: 'New Program',
    dayN: 'Day {n}',
    newExDefault: 'New Exercise',
    editProgTitle: 'Edit Program',
    newProgTitle: 'New Program',
    exN: 'Exercise {n}',
    moveUp: 'Move up',
    moveDown: 'Move down',
    exNamePh: 'Exercise name',
    setPh: 'Sets',
    repsPh: 'Reps (8-12)',
    compoundOpt: 'Compound',
    isoOpt: 'Isolation',
    notePh: 'Short technique/effort cue (optional)',
    delDayBtn: 'Remove day',
    dayNamePh: 'Day name (e.g. Day 1)',
    focusPh: 'Focus (e.g. Push · shoulders)',
    addExBtn: 'Add exercise',
    progNamePh: 'e.g. Push Pull Legs',
    shortDescLabel: 'Short description (optional)',
    shortDescPh: 'e.g. 4-day upper/lower split',
    addDayBtn: 'Add day',
    minOneDayAlert: 'At least 1 day is required.',
    minOneExAlert: 'Each day must have at least 1 exercise.',
    edNameEmpty: 'Program name cannot be empty.',
    edExEmpty: 'Exercise #{n} in {day} has no name.',
    modalAria: 'Workout feedback',
    modalTitle: 'How was your session?',
    modalSub: 'Your fatigue rating directly guides AI Coach volume and load suggestions.',
    modalNotePh: 'Quick note: sleep, soreness, pump... (optional)',
    activeNoteLabel: 'Workout note',
    activeNoteAutoSaved: 'Auto-saved · Editable when finishing',
    backBtn: 'Go back',
    authRecNotice: 'Set a new password for your account.',
    authConnErr: 'Could not verify connection.',
    authConfirmSent: 'Confirmation email sent. Click the link in your inbox, then sign in.',
    authRecSent: 'Password reset link sent to your email.',
    authPwUpdated: 'Your password has been updated.',
    authGenericErr: 'Request failed. Check your details and try again.',
    authValidEmail: 'Enter a valid email address.',
    authEnterPw: 'Enter your password.',
    authMinPw: 'Password must be at least 6 characters.',
    authErrBadPw: 'Signup requires a valid password (at least 6 characters).',
    authErrAlreadyReg: 'This email is already registered. Try signing in instead.',
    authErrBadCreds: 'Incorrect email or password.',
    authErrUnconfirmed: 'Your email is not confirmed yet. Please check your inbox.',
    authErrNotFound: 'No account found with this email address.',
    authErrRateLimit: 'Too many attempts. Wait a moment and try again.',
    authErrNetwork: 'Could not reach the server. Check your internet connection.',
    signupOkTitle: 'Account Created',
    signupVerifyTitle: 'Verify Your Email',
    signupOkOnbMsg: 'Your account is ready and you are signed in! Choose a starter program or build one with AI.',
    signupOkMsg: 'Your account is created and signed in. Your data is syncing to the cloud.',
    continueBtn: 'Continue',
    okBtn: 'OK',
    loginOkToast: 'Signed in successfully.',
    logoutToast: 'Signed out.',
    progStartedToast: '"{name}" activated!',
    onbTitle: 'Welcome',
    onbSub: 'Pick your first workout plan',
    onbHeroTitle: 'Start with a plan built for you',
    onbHeroDesc: 'Choose a recommended program below, sign in to generate a custom split with AI, or build one from scratch. You can switch anytime.',
    onbRecHead: 'Recommended Programs',
    onbPickBtn: 'Start with this plan',
    onbAiHead: 'Build with AI',
    onbAiGuestTitle: 'Generate Your Custom Plan with AI',
    onbAiGuestDesc: 'Describe your goal or paste your routine to turn it into a structured plan. Sign in on Profile for free to unlock AI.',
    onbAiLoginBtn: 'Sign Up / Sign In',
    onbStartThis: 'Start with this plan',
    onbManualBtn: 'Or create one from scratch',
    noProgsYet: 'No active program yet. Generate one above with AI or pick a starter template below.',
    settingsNoProg: 'No active program yet. Choose one on Workouts or add one in Profile.',
    resendConfirmBtn: 'Resend confirmation email',
    resendConfirmOk: 'Confirmation email resent. Check your inbox and spam folder.',
    sbNotConfiguredTitle: 'Supabase Setup Pending',
    sbNotConfiguredDesc: 'Configure SUPABASE_URL and SUPABASE_ANON_KEY in server environment variables to enable cloud sync and live group chat. Your data is stored locally on this device for now.',
    shareToGroupLabel: 'Share to group ({name})',
    groupGuestTitle: 'Sign In for Group Chat',
    groupGuestDesc: 'Sign in on the Profile tab to team up with friends and share finished workouts directly into a live group stream.',
    groupGuestBtn: 'Sign In on Profile',
    groupLoading: 'Loading group...',
    groupCreateTitle: 'Create a Group',
    groupCreateSub: 'Start a clean single-stream workout chat with your training buddies.',
    groupNameLabel: 'Group Name',
    groupNamePh: 'e.g. Iron Squad',
    groupEmailsLabel: 'Friend Emails (optional)',
    groupEmailsPh: 'friend1@mail.com, friend2@mail.com',
    groupEmailsHint: 'Registered friends join immediately; unregistered emails auto-join the moment they sign up.',
    groupCreateBtn: 'Create Group',
    groupInvitedNote: 'If a friend already invited your email, tap below to refresh.',
    groupRefreshBtn: 'Refresh',
    groupMembersCount: '{n} members',
    groupInfoBtn: 'Members & Group Info',
    groupLoadMore: 'Load older messages',
    groupFeedEmpty: 'Chat is empty so far. Say hi or finish a workout to post the first card!',
    groupChatPh: 'Message the group...',
    groupSendBtn: 'Send',
    groupWorkoutTitle: 'finished a workout',
    groupShowMore: '+{n} more exercises',
    groupShowLess: 'Show less',
    groupMemberFallback: 'Member',
    groupMembersLabel: 'Members',
    groupInvitesLabel: 'Pending Invites',
    groupCancelInvite: 'Remove invite',
    groupAddFriendLabel: 'Add Friend by Email',
    groupAddEmailPh: 'friend@mail.com',
    groupAddBtn: 'Add',
    groupLeaveBtn: 'Leave Group',
    groupLeaveConfirm: 'Leave "{name}"?',
    groupNameErr: 'Enter a group name (at least 2 characters).',
    groupCreatedToast: 'Group "{name}" created!',
    groupAddedMsg: '{email} added to group.',
    groupInvitedMsg: '{email} invited (will auto-join upon signup).',
    groupAlreadyMemberErr: 'User is already in this group.',
    groupSendErr: 'Could not send message.',
    groupSysCreated: '{name} created the group',
    groupSysAdded: '{name} was added to the group',
    groupSysJoined: '{name} joined the group',
    groupSysLeft: '{name} left the group',
    groupOnlineCount: '{n} online',
    groupOnlineLabel: 'Online',
    groupOfflineLabel: 'Offline',
    groupReconnectingStatus: 'Reconnecting...',
    memberProfileLoading: 'Loading member profile...',
    memberProfileErr: 'Could not load member profile.',
    memberHistTitle: 'Workout History',
    memberHistPrivate: 'This member keeps their workout history private.',
    memberHistEmpty: 'No workouts logged yet.',
    memberActiveProgTitle: 'Active Program',
    memberActiveProgEmpty: 'No active program selected yet.',
    soreTitle: 'After yesterday\'s {day} session, where do you feel muscle soreness today?',
    soreSub: 'Your picks feed into AI Coach to spot form drift or unintended muscle strain.',
    soreSave: 'Save',
    soreNone: 'No soreness / Feeling good',
    soreSavedToast: 'Soreness check-in saved.',
    soreNoneToast: 'Nice! Pain-free recovery logged.',
    exercisesShort: 'ex',
    dayExercisesWord: 'Exercises',
    groupShareProgBtn: 'Share Program',
    groupShareProgTitle: 'Share Program',
    groupShareProgSub: 'Pick a program to share in chat so teammates can copy it in one tap.',
    groupShareProgEmpty: 'You have no saved programs to share.',
    groupProgSharedTitle: 'shared a program',
    groupWalkTitle: 'logged a walk/run',
    groupProgDetailsCue: 'Details',
    groupAddProgBtn: 'Add to My Programs',
    groupAddProgDone: 'Added ✓',
    groupProgCopiedToast: 'Added "{name}" to your programs!',
    groupGifSearchPh: 'Search GIFs... (e.g. gym, squat, win)',
    groupGifLoading: 'Loading GIFs...',
    groupGifEmpty: 'No GIFs found.',
    groupGifErr: 'Could not load GIFs.',
    groupSendGifErr: 'Could not send GIF.',
    keepDraft: 'Finish or cancel your current workout first.',
    invalidSet: 'Use positive whole reps and nonnegative kg with up to two decimals.',
    invalidDistance: 'Use a distance of 0-999.99 km.',
    moreRows: 'Show more',
    badSync: 'Sync failed. Retry in Settings.',
    pendingExit: 'Keep pending changes and any current workout on this device for this account and sign out?',
    importLocal: 'Backup restored on this device.',
    shareNote: 'Also include the note',
    notShared: 'Saved locally. Could not share to the group.',
    switchGroup: 'Select group',
    newActive: 'Activate this program now?',
    detailLabel: 'Workout details',
    prLabel: 'Highest weight or more reps at the same weight',
    exportJson: 'Download file',
    previousSave: 'Restored pending changes for this account.',
    close: 'Close',
    multToggleTitle: 'Double-side (2×) volume multiplier',
    multHint: 'Enter single-side weight & reps · volume ×2',
    kgCol: 'KG',
    kgDoubleCol: 'KG (×2)',
    repsCol: 'REPS',
    finishSummaryLine: '{sets} sets · {vol} kg total volume',
    freeWorkoutTitle: 'Free Workout',
    freeWorkoutSub: 'Keeps rotation · Pick any exercises',
    freeWorkoutPill: 'Free',
    freeEmptyTitle: 'Start by adding exercises',
    freeEmptySub: 'Pick from the catalog or add your own custom exercise.',
    freeDeskHint: 'Pick and log any exercises without affecting your active program rotation.',
    exPickerTitle: 'Pick Exercise',
    exPickerSubFree: 'Choose an exercise for your free workout',
    exPickerSubSession: 'Added for this session only (program unchanged)',
    exPickerSubEditor: 'Choose an exercise to add to this day',
    exPickerSearchPh: 'Search exercises (e.g. bench, squat, curl)...',
    exPickerCount: '{n} exercises',
    exPickerEmpty: 'No match found. Add it below as a custom exercise.',
    exPickerCustomPh: 'Not listed? Type a custom exercise name...',
    exPickerCustomAdd: 'Add',
    exAddedToast: '{name} added.',
    exAlreadyAdded: 'This exercise is already in your session.',
    exRemoveConfirm: 'Remove {name} from this workout?',
    exRemoveAria: 'Remove exercise',
    exLimitReached: 'Maximum 20 exercises per day.'
  }
};

function tr(key, vars) {
  const dict = I18N[lang] || I18N.tr;
  let s = dict[key] !== undefined ? dict[key] : (I18N.tr[key] !== undefined ? I18N.tr[key] : key);
  if (vars) {
    Object.keys(vars).forEach(k => { s = s.replaceAll('{' + k + '}', String(vars[k])); });
  }
  return s;
}

function translateAuthError(err) {
  const raw = err && err.message ? String(err.message).trim() : '';
  const lo = raw.toLowerCase();
  if (!raw) return tr('authGenericErr');
  if (lo.includes('signup requires a valid password')) return tr('authErrBadPw');
  if (lo.includes('password should be at least') || lo.includes('weak password') || lo.includes('valid password')) return tr('authMinPw');
  if (lo.includes('invalid email') || lo.includes('unable to validate email')) return tr('authValidEmail');
  if (lo.includes('already been registered') || lo.includes('user already registered') || lo.includes('already exists')) return tr('authErrAlreadyReg');
  if (lo.includes('invalid login credentials') || lo.includes('invalid_grant') || lo.includes('invalid username or password') || lo.includes('wrong password') || lo.includes('no user found')) return tr('authErrBadCreds');
  if (lo.includes('email not confirmed')) return tr('authErrUnconfirmed');
  if (lo.includes('user not found')) return tr('authErrNotFound');
  if (lo.includes('too many requests') || lo.includes('rate limit') || lo.includes('security purposes')) return tr('authErrRateLimit');
  if (lo.includes('timed out') || lo.includes('failed to fetch') || lo.includes('network')) return tr('authErrNetwork');
  return lang === 'en' ? raw : tr('authGenericErr');
}

function slugId(text, fallback) {
  const map = { ç:'c', Ç:'c', ğ:'g', Ğ:'g', ı:'i', İ:'i', ö:'o', Ö:'o', ş:'s', Ş:'s', ü:'u', Ü:'u' };
  const s = String(text || '')
    .replace(/[çÇğĞıİöÖşŞüÜ]/g, c => map[c] || c)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return (s || fallback || 'item').slice(0, 48);
}

const IC = {
  play: '<svg class="ic fill" viewBox="0 0 24 24"><path d="M7.5 5v14l11.5-7z"/></svg>',
  back: '<svg class="ic" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
  check: '<svg class="ic" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  close: '<svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  plus: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  trend: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M3 17l6-6 4 4 8-8M15 7h6v6"/></svg>',
  copy: '<svg class="ic" viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>',
  trash: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  cloud: '<svg class="ic" viewBox="0 0 24 24"><path d="M18 10h-1.26A7 7 0 1 0 9 20h9a4 4 0 0 0 0-8z"/></svg>',
  refresh: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6"/></svg>',
  walk: '<svg class="ic" viewBox="0 0 24 24"><circle cx="13" cy="4.5" r="1.8"/><path d="M10.5 21l1.5-5.5 2.5 2v3.5M14.5 9.5l-3.5 1-2.5 3M12 10.5l1.5 5M14.5 9.5l2.5 3.5 2 1"/></svg>',
  spark: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9z"/><path d="M19 3v3M20.5 4.5h-3"/></svg>',
  edit: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  chevL: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
  chevR: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
  chevD: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
  chevU: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>'
};

const syncState = { status: 'syncing', lastSync: null };
const authState = {
  configured: true,
  authenticated: false,
  user: null,
  mode: 'login', // 'login' | 'signup' | 'recovery' | 'reset_pw'
  email: '',
  name: '',
  pendingConfirmEmail: '',
  busy: false,
  error: '',
  notice: ''
};
const SORENESS_MUSCLES = [
  { key: 'chest', tr: 'Göğüs', en: 'Chest' },
  { key: 'back', tr: 'Sırt', en: 'Back' },
  { key: 'front_delt', tr: 'Ön Omuz', en: 'Front Delts' },
  { key: 'side_delt', tr: 'Yan Omuz', en: 'Side Delts' },
  { key: 'rear_delt', tr: 'Arka Omuz', en: 'Rear Delts' },
  { key: 'biceps', tr: 'Biceps', en: 'Biceps' },
  { key: 'triceps', tr: 'Triceps', en: 'Triceps' },
  { key: 'forearms', tr: 'Ön Kol', en: 'Forearms' },
  { key: 'quads', tr: 'Ön Bacak (Quad)', en: 'Quads' },
  { key: 'hamstrings', tr: 'Arka Bacak (Hamstring)', en: 'Hamstrings' },
  { key: 'glutes', tr: 'Kalça', en: 'Glutes' },
  { key: 'calves', tr: 'Kalf', en: 'Calves' },
  { key: 'core', tr: 'Karın / Core', en: 'Abs / Core' },
  { key: 'lower_back', tr: 'Alt Sırt / Bel', en: 'Lower Back' }
];

const groupState = {
  loaded: false,
  loading: false,
  loadingMore: false,
  creating: false,
  adding: false,
  leaving: false,
  sending: false,
  realtimeStatus: 'idle',
  onlineUserIds: new Set(),
  group: null,
  members: [],
  invites: [],
  feed: [],
  hasMore: false,
  unread: 0,
  draftName: '',
  draftEmails: '',
  chatDraft: '',
  addEmail: '',
  addMsg: '',
  addErr: '',
  createErr: '',
  gifPickerOpen: false,
  gifQuery: '',
  gifLoading: false,
  gifError: '',
  gifResults: []
};
const rankState = {
  myRank: store.get('at2_my_rank', null),
  leaderboard: Array.isArray(store.get('at2_leaderboard', [])) ? store.get('at2_leaderboard', []) : [],
  totalCount: Number(store.get('at2_leaderboard_total', 0)) || 0,
  loading: false,
  loaded: false,
  lastFetchAt: 0,
  error: ''
};
let leaderboardFetchPromise = null;
let myRankSyncGen = 0;

function clearRankState() {
  myRankSyncGen += 1;
  leaderboardFetchPromise = null;
  rankState.myRank = null;
  rankState.limit = 30;
  rankState.position = null;
  rankState.leaderboard = [];
  rankState.totalCount = 0;
  rankState.loading = false;
  rankState.loaded = false;
  rankState.lastFetchAt = 0;
  rankState.error = '';
}

function getEffectiveMyRank() {
  if (authState.authenticated && rankState.myRank) {
    return rankState.myRank;
  }
  if (window.LimeRanks && typeof window.LimeRanks.calculateLocalRank === 'function') {
    return window.LimeRanks.calculateLocalRank(sessions, profile, resolveExNameForSync);
  }
  return {
    user_id: authState.user ? authState.user.id : 'local',
    display_name: (profile && profile.displayName) || (authState.user && authState.user.name) || '',
    rank_points: 0,
    rank_tier: 1,
    scored_workouts: 0,
    pr_count: 0,
    weekly_bonuses: 0,
    isLocal: true
  };
}

function getMyGlobalPosition() {
  if (!authState.authenticated || !authState.user || !authState.user.id) return null;
  const uid = String(authState.user.id);
  const list = Array.isArray(rankState.leaderboard) ? rankState.leaderboard : [];
  const idx = list.findIndex(r => r && String(r.user_id) === uid);
  return idx >= 0 ? idx + 1 : rankState.position || null;
}

function getRankByUserIdMap() {
  const map = new Map();
  const list = Array.isArray(rankState.leaderboard) ? rankState.leaderboard : [];
  for (let i = 0; i < list.length; i++) {
    const row = list[i];
    if (row && row.user_id) map.set(String(row.user_id), row);
  }
  if (rankState.myRank && rankState.myRank.user_id) {
    map.set(String(rankState.myRank.user_id), rankState.myRank);
  }
  return map;
}

async function refreshMyRankSilent() {
  if (!authState.authenticated || !authState.user || !window.DataLayer || typeof window.DataLayer.syncMyRank !== 'function') {
    return null;
  }
  const gen = ++myRankSyncGen;
  try {
    const row = await window.DataLayer.syncMyRank();
    if (gen !== myRankSyncGen || !authState.authenticated) return null;
    if (row && row.user_id) {
      rankState.myRank = row;
      store.set('at2_my_rank', row);
      if (rankState.loaded) {
        rankState.lastFetchAt = 0;
        if (ui.tab === 'group' || ui.tab === 'profile') loadLeaderboard({ force:true });
      } else {
        loadLeaderboard({ force: true });
      }
      if ((ui.tab === 'profile' && !ui.editingProgram) || (ui.tab === 'group' && ui.onlineSubView === 'leaderboard')) {
        render();
      }
    }
    return row || null;
  } catch (err) {
    console.warn('refreshMyRankSilent error:', err);
    return null;
  }
}

async function loadLeaderboard(opts) {
  const force = !!(opts && opts.force);
  if (!authState.authenticated || !window.DataLayer || typeof window.DataLayer.fetchGlobalLeaderboard !== 'function') {
    return rankState.leaderboard;
  }
  if (leaderboardFetchPromise) {
    return leaderboardFetchPromise;
  }
  if (!force && rankState.loaded && rankState.leaderboard.length > 1 && (Date.now() - rankState.lastFetchAt) < 30000) {
    return rankState.leaderboard;
  }
  rankState.loading = true;
  rankState.error = '';
  if (ui.tab === 'group' && ui.onlineSubView === 'leaderboard' && !rankState.loaded) {
    render();
  }
  leaderboardFetchPromise = (async () => {
    try {
      const uidAtRequest = authState.user?.id;
      const res = await window.DataLayer.fetchGlobalLeaderboard(rankState.limit || 30);
      if (!uidAtRequest || authState.user?.id !== uidAtRequest) return [];
      rankState.position = res.position || null;
      const rawRows = Array.isArray(res && res.rows) ? res.rows : (Array.isArray(res) ? res : []);
      const clean = rawRows; // Preserve the database tie order.
      const totalCount =
        res && typeof res.totalCount === 'number' && Number.isFinite(res.totalCount)
          ? Math.max(res.totalCount, clean.length)
          : clean.length;
      rankState.leaderboard = clean;
      rankState.totalCount = totalCount;
      rankState.loaded = true;
      rankState.lastFetchAt = Date.now();
      rankState.error = '';
      store.set('at2_leaderboard', clean);
      store.set('at2_leaderboard_total', totalCount);
      if (authState.user && authState.user.id) {
        const uid = String(authState.user.id);
        const mine = clean.find(r => r && String(r.user_id) === uid);
        if (mine) {
          rankState.myRank = mine;
          store.set('at2_my_rank', mine);
        }
      }
      return clean;
    } catch (err) {
      console.warn('loadLeaderboard error:', err);
      rankState.error = (err && err.message) || tr('authGenericErr');
      return rankState.leaderboard;
    } finally {
      rankState.loading = false;
      leaderboardFetchPromise = null;
      if ((ui.tab === 'group' && ui.onlineSubView === 'leaderboard') || (ui.tab === 'profile' && !ui.editingProgram)) {
        render();
      }
    }
  })();
  return leaderboardFetchPromise;
}
let groupUnsub = null;
let subscribedGroupId = null;
let groupSubGen = 0;
let groupSyncPromise = null;
let groupCatchupPromise = null;
let lastGroupCatchupAt = 0;
let lastGroupFullLoadAt = 0;
let lastGroupPresenceSig = '';
let groupReconnectTimer = null;
let groupPinBottomOnOpen = false;
let groupPinBottomTimer = null;
let gifSearchTimer = null;

function pinGroupBottomBriefly() {
  groupPinBottomOnOpen = true;
  clearTimeout(groupPinBottomTimer);
  groupPinBottomTimer = setTimeout(() => {
    groupPinBottomTimer = null;
    groupPinBottomOnOpen = false;
  }, 1500);
}
let gifSearchGen = 0;
let copiedProgFeedIds = new Set((store.get('at2_copied_progs', []) || []).map(String));
let lastSessionUuidMap = Object.create(null);
let syncPromise = null;
let syncQueued = false;
let syncQueuedMode = null;
let toastTimer = null;
let sessionTimerId = null;
let pendingRestTimer = null;
let pendingRestSetKey = null;
let userPickedDay = false;

function formatElapsed(startedAt) {
  const ms = Math.max(0, Date.now() - (Number(startedAt) || Date.now()));
  const sec = Math.floor(ms / 1000);
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

function clearPendingRestTrigger() {
  if (pendingRestTimer) {
    clearTimeout(pendingRestTimer);
    pendingRestTimer = null;
  }
  pendingRestSetKey = null;
}

function updateRestTimerUI() {
  const btn = $('#rest-timer-btn');
  const valEl = $('#rest-timer');
  const started = active && Number(active.restStartedAt) > 0 ? Number(active.restStartedAt) : null;
  if (valEl) valEl.textContent = started ? formatElapsed(started) : '00:00';
  if (btn) {
    btn.classList.toggle('active', !!started);
    const title = started ? tr('restResetTitle') : tr('restStartTitle');
    btn.removeAttribute('aria-label');
    btn.setAttribute('title', title);
  }
}

function startRestTimer() {
  if (!active) return;
  clearPendingRestTrigger();
  active.restStartedAt = Date.now();
  saveActive();
  updateRestTimerUI();
}

function stopRestTimer() {
  if (!active) return;
  clearPendingRestTrigger();
  active.restStartedAt = null;
  saveActive();
  updateRestTimerUI();
}

function commitRestTimerIfPending(expectedKey) {
  if (!active || !pendingRestSetKey) return;
  if (expectedKey && pendingRestSetKey !== expectedKey) return;
  const key = pendingRestSetKey;
  clearPendingRestTrigger();
  const sep = key.lastIndexOf(':');
  if (sep < 0) return;
  const exId = key.slice(0, sep);
  const idx = Number(key.slice(sep + 1));
  const entry = active.sets && active.sets[exId] && active.sets[exId][idx];
  if (entry && num(entry.r) > 0) {
    startRestTimer();
  }
}

function updateSessionTimersDOM() {
  if (!(ui.tab === 'workout' && active && ui.inSession)) return;
  const el = $('#sess-timer');
  if (el) el.textContent = formatElapsed(active.startedAt);
  updateRestTimerUI();
}

function syncSessionTimer() {
  const activeSession = ui.tab === 'workout' && active && ui.inSession;
  if (!activeSession) {
    if (sessionTimerId) {
      clearInterval(sessionTimerId);
      sessionTimerId = null;
    }
    clearPendingRestTrigger();
    if (typeof releaseWakeLock === 'function') releaseWakeLock();
    return;
  }
  if (!sessionTimerId) {
    sessionTimerId = setInterval(() => {
      if (!(ui.tab === 'workout' && active && ui.inSession)) {
        clearInterval(sessionTimerId);
        sessionTimerId = null;
        return;
      }
      updateSessionTimersDOM();
    }, 1000);
  }
}

function isSetPR(wVal, rVal, best) {
  if (!best || !(rVal > 0)) return false;
  const bw = num(best.w) || 0;
  const br = num(best.r) || 0;
  if (wVal > 0 && wVal > bw) return true;
  if (wVal > 0 && wVal === bw && rVal > br) return true;
  if (!bw && wVal === 0 && rVal > br) return true;
  return false;
}
let aiLoading = false;
let aiError = '';

function updateGroupNavLabel() {
  const btn = document.querySelector('#tabs button[data-tab="group"]');
  if (!btn) return;
  const label = tr('tabGroup');
  btn.setAttribute('aria-label', label);
  const sp = btn.querySelector('span:not(.tab-badge)');
  if (sp) sp.textContent = label;
}

function updateGroupBadge() {
  const b = $('#group-badge');
  if (!b) return;
  const inGroupChat = ui.tab === 'group' && ui.onlineSubView === 'group';
  b.classList.toggle('hidden', !groupState.unread || inGroupChat);
}

function clearGroupState() {
  groupSubGen += 1;
  gifSearchGen += 1;
  clearTimeout(groupReconnectTimer);
  groupReconnectTimer = null;
  clearTimeout(groupPinBottomTimer);
  groupPinBottomTimer = null;
  groupPinBottomOnOpen = false;
  clearTimeout(gifSearchTimer);
  gifSearchTimer = null;
  if (groupUnsub) {
    try { groupUnsub.unsubscribe(); } catch {}
    groupUnsub = null;
  }
  subscribedGroupId = null;
  lastGroupCatchupAt = 0;
  lastGroupFullLoadAt = 0;
  lastGroupPresenceSig = '';
  groupState.cursor = null;
  groupState.groups = [];
  groupState.loaded = false;
  groupState.loading = false;
  groupState.loadingMore = false;
  groupState.creating = false;
  groupState.adding = false;
  groupState.leaving = false;
  groupState.sending = false;
  groupState.realtimeStatus = 'idle';
  groupState.onlineUserIds = new Set();
  groupState.group = null;
  groupState.members = [];
  groupState.invites = [];
  groupState.feed = [];
  groupState.hasMore = false;
  groupState.unread = 0;
  groupState.draftName = '';
  groupState.draftEmails = '';
  groupState.chatDraft = '';
  groupState.addEmail = '';
  groupState.addMsg = '';
  groupState.addErr = '';
  groupState.createErr = '';
  groupState.gifPickerOpen = false;
  groupState.gifQuery = '';
  groupState.gifLoading = false;
  groupState.gifError = '';
  groupState.gifResults = [];
  updateGroupNavLabel();
  updateGroupBadge();
}

function sortFeedAscending(list) {
  return [...list].sort((a, b) => {
    const na = Number(a.id), nb = Number(b.id);
    if (Number.isFinite(na) && Number.isFinite(nb) && na !== nb) return na - nb;
    const ca = String(a.created_at || a.createdAt || '');
    const cb = String(b.created_at || b.createdAt || '');
    return ca.localeCompare(cb) || String(a.id).localeCompare(String(b.id));
  });
}

function buildGroupChatCtx() {
  return {
    esc,
    tr,
    fmtNum,
    fmtDate,
    getFatigueMeta,
    IC,
    topbar,
    authState,
    groupState,
    rankState,
    rankByUserId: getRankByUserIdMap(),
    myRank: getEffectiveMyRank(),
    myGlobalPos: getMyGlobalPosition(),
    copiedProgIds: copiedProgFeedIds,
    ui,
    lang
  };
}

function isNearGroupBottom() {
  if (groupPinBottomOnOpen) return true;
  const docH = document.documentElement ? document.documentElement.scrollHeight : 0;
  const bodyH = document.body ? document.body.scrollHeight : 0;
  const maxH = Math.max(docH, bodyH);
  return (window.scrollY + window.innerHeight) >= (maxH - 140);
}

function bindGroupGifScroll() {
  if (window.GroupChatUI && typeof window.GroupChatUI.bindGifLoadHandlers === 'function') {
    window.GroupChatUI.bindGifLoadHandlers(() => ui.tab === 'group' && ui.onlineSubView === 'group' && isNearGroupBottom());
  }
}

function areSetsEqual(a, b) {
  if (a === b) return true;
  if (!(a instanceof Set) || !(b instanceof Set) || a.size !== b.size) return false;
  for (const v of a) {
    if (!b.has(v)) return false;
  }
  return true;
}

function getGroupPresenceSig() {
  const ids = groupState.onlineUserIds instanceof Set
    ? [...groupState.onlineUserIds].sort().join(',')
    : '';
  const gid = groupState.group ? String(groupState.group.id) : '';
  return `${gid}|${groupState.realtimeStatus}|${ids}`;
}

function patchGroupPresenceUI(opts) {
  const force = !!(opts && opts.force);
  const nextSig = getGroupPresenceSig();
  if (!force && nextSig === lastGroupPresenceSig) return;
  lastGroupPresenceSig = nextSig;

  if (ui.tab === 'group' && window.GroupChatUI) {
    const ctx = buildGroupChatCtx();
    if (ui.onlineSubView !== 'group') {
      if (typeof window.GroupChatUI.renderOnlineGateSubHtml === 'function') {
        const gateSub = $('#online-gate-sub');
        if (gateSub) gateSub.innerHTML = window.GroupChatUI.renderOnlineGateSubHtml(ctx);
      }
    } else if (groupState.group) {
      if (typeof window.GroupChatUI.renderGroupHeaderMeta === 'function') {
        const meta = window.GroupChatUI.renderGroupHeaderMeta(ctx);
        if (meta) {
          const subEl = $('#grp-topbar-sub');
          if (subEl) subEl.innerHTML = meta.subHtml;
          const dotSlot = $('#grp-info-dot-slot');
          if (dotSlot) dotSlot.innerHTML = meta.infoDotHtml;
        }
      }
      if (typeof window.GroupChatUI.renderGroupInfoBodyHtml === 'function') {
        const asideEl = $('.grp-desk-aside');
        if (asideEl) {
          const activeEl = document.activeElement;
          const restoreAsideEmail = activeEl && activeEl.matches && activeEl.matches('[data-grp-add-email]')
            ? { start: activeEl.selectionStart, end: activeEl.selectionEnd }
            : null;
          asideEl.innerHTML = window.GroupChatUI.renderGroupInfoBodyHtml(ctx, { isAside: true });
          if (restoreAsideEmail) {
            const nextEmailInp = asideEl.querySelector('[data-grp-add-email]');
            if (nextEmailInp) {
              nextEmailInp.focus({ preventScroll: true });
              if (typeof nextEmailInp.setSelectionRange === 'function' && restoreAsideEmail.start != null) {
                try { nextEmailInp.setSelectionRange(restoreAsideEmail.start, restoreAsideEmail.end); } catch {}
              }
            }
          }
        }
      }
    }
  }
  if (ui.groupInfoOpen) renderModal();
}

function setGifDrawerOpen(open) {
  const nextOpen = !!open;
  groupState.gifPickerOpen = nextOpen;
  if (!nextOpen) {
    clearTimeout(gifSearchTimer);
    gifSearchTimer = null;
  }
  const composeEl = $('.chat-compose');
  const gifBtn = $('#chat-gif-btn');
  if (gifBtn) gifBtn.classList.toggle('active', nextOpen);
  const existingDrawer = $('#gif-drawer');
  if (nextOpen) {
    if (!existingDrawer) {
      if (composeEl && window.GroupChatUI && typeof window.GroupChatUI.renderGifDrawerHtml === 'function') {
        composeEl.insertAdjacentHTML('afterbegin', window.GroupChatUI.renderGifDrawerHtml(buildGroupChatCtx()));
      } else {
        render();
        return;
      }
    }
    syncBodyScrollLock();
    if (!groupState.gifResults.length && !groupState.gifLoading) {
      loadGifsForDrawer(groupState.gifQuery);
    }
    const searchEl = $('#gif-search-input');
    if (searchEl) searchEl.focus({ preventScroll: true });
  } else {
    if (existingDrawer) existingDrawer.remove();
    syncBodyScrollLock();
  }
}

function refreshGroupFeedDOM(opts) {
  if (ui.tab !== 'group' || ui.onlineSubView !== 'group') return;
  const feedEl = $('#chat-feed');
  const uiMod = window.GroupChatUI;
  if (
    feedEl &&
    uiMod &&
    opts &&
    opts.appendOnly &&
    Array.isArray(opts.addedItems) &&
    opts.addedItems.length > 0 &&
    typeof uiMod.renderFeedItemHtml === 'function'
  ) {
    const emptyEl = feedEl.querySelector('.chat-empty');
    if (emptyEl) emptyEl.remove();
    const ctx = buildGroupChatCtx();
    const html = opts.addedItems.map(item => uiMod.renderFeedItemHtml(ctx, item)).join('');
    feedEl.insertAdjacentHTML('beforeend', html);
    bindGroupGifScroll();
    if (opts.stickToBottom && typeof uiMod.scrollFeedToBottom === 'function') {
      uiMod.scrollFeedToBottom({ instant: !!opts.instant });
    }
    return;
  }
  if (feedEl && uiMod && typeof uiMod.renderFeedItemsHtml === 'function') {
    feedEl.innerHTML = uiMod.renderFeedItemsHtml(buildGroupChatCtx());
    bindGroupGifScroll();
    if (opts && opts.stickToBottom && typeof uiMod.scrollFeedToBottom === 'function') {
      uiMod.scrollFeedToBottom({ instant: !!(opts && opts.instant) });
    }
    return;
  }
  render();
  if (opts && opts.stickToBottom && window.GroupChatUI) {
    window.GroupChatUI.scrollFeedToBottom({ instant: true });
  }
}

function mergeFeedItems(rows, opts) {
  const arr = Array.isArray(rows) ? rows : (rows ? [rows] : []);
  if (!arr.length) return 0;
  const shouldScroll = !!(opts && opts.shouldScroll);
  const forceBottom = !!(opts && opts.forceBottom);
  const trackUnread = !(opts && opts.trackUnread === false);
  const inGroupChat = ui.tab === 'group' && ui.onlineSubView === 'group';
  const wasNearBottom = inGroupChat ? isNearGroupBottom() : false;
  const hasPrevLast = groupState.feed.length > 0;
  const prevLastNum = hasPrevLast ? Number(groupState.feed[groupState.feed.length - 1].id) : -Infinity;
  const existingKeys = new Set(groupState.feed.map(x => String(x.id)));
  const addedItems = [];
  let newUnread = 0;

  for (let i = 0; i < arr.length; i++) {
    const item = arr[i];
    if (!item || item.id == null) continue;
    const key = String(item.id);
    if (existingKeys.has(key)) continue;
    existingKeys.add(key);
    addedItems.push(item);
    if (trackUnread && !inGroupChat && item.user_id && authState.user && item.user_id !== authState.user.id) {
      newUnread += 1;
    }
  }

  if (addedItems.length > 0) {
    const sortedAdded = sortFeedAscending(addedItems);
    const canAppendOnly =
      (!hasPrevLast || Number.isFinite(prevLastNum)) &&
      sortedAdded.every(it => {
        const n = Number(it.id);
        return Number.isFinite(n) && (!hasPrevLast || n > prevLastNum);
      });

    if (canAppendOnly) {
      groupState.feed.push(...sortedAdded);
    } else {
      groupState.feed = sortFeedAscending(groupState.feed.concat(sortedAdded));
    }

    if (inGroupChat) {
      const shouldStick = forceBottom || (shouldScroll && wasNearBottom);
      refreshGroupFeedDOM({
        appendOnly: canAppendOnly,
        addedItems: sortedAdded,
        stickToBottom: shouldStick,
        instant: forceBottom
      });
    } else if (newUnread > 0) {
      groupState.unread += newUnread;
      updateGroupBadge();
      if (ui.tab === 'group' && window.GroupChatUI && typeof window.GroupChatUI.renderOnlineGateSubHtml === 'function') {
        const gateSub = $('#online-gate-sub');
        if (gateSub) gateSub.innerHTML = window.GroupChatUI.renderOnlineGateSubHtml(buildGroupChatCtx());
      }
    }
  }
  return addedItems.length;
}

function appendFeedItem(item, shouldScroll) {
  return mergeFeedItems(item ? [item] : [], {
    shouldScroll: !!shouldScroll,
    forceBottom: !!shouldScroll,
    trackUnread: true
  }) > 0;
}

function subscribeToActiveGroup(gid) {
  if (!gid || !window.DataLayer) return;
  const subGen = ++groupSubGen;
  if (groupUnsub) {
    try { groupUnsub.unsubscribe(); } catch {}
    groupUnsub = null;
  }
  clearTimeout(groupReconnectTimer);
  groupReconnectTimer = null;
  subscribedGroupId = gid;
  groupState.realtimeStatus = 'connecting';
  groupState.onlineUserIds = new Set();

  groupUnsub = window.DataLayer.subscribeGroup(gid, {
    userId: authState.user ? authState.user.id : null,
    onPresenceChange: onlineIds => {
      if (subGen !== groupSubGen || subscribedGroupId !== gid) return;
      const nextSet = onlineIds instanceof Set ? onlineIds : new Set();
      if (areSetsEqual(groupState.onlineUserIds, nextSet)) return;
      groupState.onlineUserIds = nextSet;
      patchGroupPresenceUI();
    },
    onFeedInsert: row => {
      if (subGen !== groupSubGen) return;
      mergeFeedItems([row], { shouldScroll: true, trackUnread: true });
    },
    onFeedDelete: oldRow => {
      if (subGen !== groupSubGen) return;
      if (!oldRow || oldRow.id == null) return;
      const k = String(oldRow.id);
      const prevLen = groupState.feed.length;
      groupState.feed = groupState.feed.filter(x => String(x.id) !== k);
      if (ui.tab === 'group' && ui.onlineSubView === 'group' && groupState.feed.length !== prevLen) {
        const feedEl = $('#chat-feed');
        if (feedEl) {
          const node = feedEl.querySelector(`[data-feed-id="${CSS.escape(k)}"]`);
          if (node) node.remove();
          if (groupState.feed.length === 0 && !feedEl.querySelector('.chat-empty')) {
            feedEl.insertAdjacentHTML('beforeend', `<div class="bcard chat-empty">${tr('groupFeedEmpty')}</div>`);
          }
        } else {
          render();
        }
      }
    },
    onMemberChange: () => {
      if (subGen !== groupSubGen) return;
      catchUpGroupFeed({ includeMembers: true, force: true });
    },
    onStatusChange: status => {
      if (subGen !== groupSubGen || subscribedGroupId !== gid) return;
      if (status === 'SUBSCRIBED') {
        clearTimeout(groupReconnectTimer);
        groupReconnectTimer = null;
        groupState.realtimeStatus = 'live';
        patchGroupPresenceUI();
        if (Date.now() - lastGroupFullLoadAt >= 5000) {
          catchUpGroupFeed({ includeMembers: true, force: true });
        }
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
        if (!authState.authenticated || !groupState.group || groupState.group.id !== gid) return;
        groupState.realtimeStatus = 'reconnecting';
        groupState.onlineUserIds = new Set();
        patchGroupPresenceUI();
        clearTimeout(groupReconnectTimer);
        groupReconnectTimer = setTimeout(() => {
          groupReconnectTimer = null;
          if (subGen !== groupSubGen || !authState.authenticated || !groupState.group || groupState.group.id !== gid) return;
          subscribedGroupId = null;
          subscribeToActiveGroup(gid);
          catchUpGroupFeed({ includeMembers: true, force: true });
        }, 3000);
      }
    }
  });
}

async function catchUpGroupFeed(opts) {
  const force = !!(opts && opts.force);
  const includeMembers = !!(opts && opts.includeMembers);
  if (!authState.authenticated || !authState.user || !window.DataLayer) return;
  if (!groupState.loaded || !groupState.group) {
    return loadGroupData({ force });
  }
  if (groupSyncPromise) {
    try { await groupSyncPromise; } catch {}
    if (!groupState.group) return;
  }
  if (!force && Date.now() - lastGroupCatchupAt < 3000) return;
  if (groupCatchupPromise) return groupCatchupPromise;

  const targetGroupId = groupState.group.id;
  lastGroupCatchupAt = Date.now();

  groupCatchupPromise = (async () => {
    try {
      let after = groupState.cursor ?? groupState.feed.reduce((max,row) => Math.max(max,Number(row.id) || 0),0);
      const metaRes = includeMembers && typeof window.DataLayer.fetchGroupMeta === 'function'
        ? await window.DataLayer.fetchGroupMeta(targetGroupId) : null;
      let added = 0;
      // Realtime deliveries never advance this contiguous catch-up cursor.
      for (;;) {
        const reply = await window.DataLayer.fetchGroupFeedSince(targetGroupId,after,100);
        if (groupState.group?.id !== targetGroupId) return;
        const items = reply?.items || [];
        if (!items.length) break;
        const next = Number(items[items.length-1].id);
        if (!Number.isSafeInteger(next) || next <= after) throw new Error('Invalid feed cursor');
        added += mergeFeedItems(items,{shouldScroll:ui.tab === 'group' && ui.onlineSubView === 'group',trackUnread:true});
        groupState.cursor = after = next;
        if (items.length < 100) break;
      }
      let metaChanged = false;
      if (metaRes) {
        groupState.members = metaRes.members || groupState.members;
        groupState.invites = metaRes.invites || [];
        metaChanged = true;
      }

      if (metaChanged && added === 0) {
        patchGroupPresenceUI({ force: true });
      }
    } catch (err) {
      console.error('catchUpGroupFeed error:', err);
    } finally {
      groupCatchupPromise = null;
    }
  })();

  return groupCatchupPromise;
}

async function loadGroupData(opts) {
  const force = !!(opts && opts.force);
  if (!authState.authenticated || !authState.user || !window.DataLayer) return;
  while (groupSyncPromise) {
    if (!force) return groupSyncPromise;
    try { await groupSyncPromise; } catch {}
  }

  groupState.loading = true;
  if (ui.tab === 'group' && !groupState.loaded) render();

  groupSyncPromise = (async () => {
    try {
      const prevGid = groupState.group ? groupState.group.id : null;
      const uid = authState.user.id;
      const res = await window.DataLayer.fetchMyGroup(uid,opts?.groupId || prevGid);
      if (authState.user?.id !== uid) return;
      groupState.groups = res.groups || [];
      lastGroupFullLoadAt = Date.now();
      const nextGid = res.group ? res.group.id : null;

      groupState.group = res.group || null;
      groupState.members = res.members || [];
      groupState.invites = res.invites || [];
      groupState.hasMore = !!res.hasMore;

      if (nextGid && nextGid === prevGid && groupState.feed.length > 0) {
        // Mevcut akışı ezmeden eksik satırları birleştir
        mergeFeedItems(res.feed || [], { shouldScroll: false, trackUnread: true });
      } else {
        groupState.feed = sortFeedAscending(res.feed || []);
        groupState.cursor = Number(groupState.feed.at(-1)?.id || 0);
        groupState.unread = 0;
        groupState.chatDraft = '';
      }
      groupState.loaded = true;

      if (nextGid !== subscribedGroupId) {
        if (nextGid) {
          subscribeToActiveGroup(nextGid);
        } else {
          clearTimeout(groupReconnectTimer);
          groupReconnectTimer = null;
          if (groupUnsub) {
            try { groupUnsub.unsubscribe(); } catch {}
            groupUnsub = null;
          }
          subscribedGroupId = null;
          groupState.realtimeStatus = 'idle';
        }
      }
    } catch (err) {
      console.error('loadGroupData error:', err);
    } finally {
      groupState.loading = false;
      groupSyncPromise = null;
      updateGroupNavLabel();
      if (ui.tab === 'group') {
        const inGroupChat = ui.onlineSubView === 'group';
        if (inGroupChat && groupState.group) pinGroupBottomBriefly();
        render();
        if (inGroupChat && window.GroupChatUI && groupState.group) window.GroupChatUI.scrollFeedToBottom({ instant: true });
      }
      if (ui.groupInfoOpen) renderModal();
      updateGroupBadge();
    }
  })();

  return groupSyncPromise;
}

function showToast(msg) {
  let el = $('#toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.innerHTML = `${IC.check}<span>${esc(msg)}</span>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    const cur = $('#toast');
    if (cur) cur.remove();
  }, 3200);
}

function pendingCount() {
  return (
    pendingSaves.length +
    pendingDeletes.length +
    pendingWalkAdds.length +
    pendingWalkDels.length +
    pendingProgUpserts.length +
    pendingProgDeletes.length +
    (pendingProgActivate ? 1 : 0) +
    (pendingProfile ? 1 : 0)
  );
}

function syncStatusMeta() {
  const p = pendingCount();
  let cls = 'sync-ok', title = tr('syncOkTitle');
  if (syncState.status === 'syncing') { cls = 'sync-busy'; title = tr('syncBusyTitle'); }
  else if (syncState.status === 'auth') { cls = 'sync-err'; title = tr('syncAuthTitle'); }
  else if (syncState.status === 'guest') { cls = 'sync-guest'; title = tr('syncGuestTitle'); }
  else if (syncState.status === 'error') { cls = 'sync-err'; title = tr('badSync'); }
  else if (p > 0 || syncState.status === 'offline') { cls = 'sync-warn'; title = tr('syncWarnTitle'); }
  return { cls, title };
}

function updateSidebarSyncUI() {
  const sbBtn = $('#sidebar-sync-btn');
  if (!sbBtn) return;
  const meta = syncStatusMeta();
  sbBtn.className = `sidebar-sync ${meta.cls}`;
  sbBtn.setAttribute('aria-label', meta.title);
  sbBtn.setAttribute('title', meta.title);
  const lbl = $('#sidebar-sync-label');
  if (lbl) lbl.textContent = dbStatusLabel();
}

function syncBtnHTML() {
  const meta = syncStatusMeta();
  return `<button type="button" class="circle-btn ${meta.cls}" id="sync-btn" aria-label="${esc(meta.title)}" title="${esc(meta.title)}">${IC.cloud}<span class="sdot"></span></button>`;
}

function syncBannerHTML() {
  const p = pendingCount();
  if (syncState.status === 'auth') {
    return `<button type="button" class="sync-banner" id="sync-banner">
      <div><b>${tr('syncExpiredTitle')}</b><small>${tr('syncExpiredSub')}</small></div>
      <span class="sync-banner-act">${tr('refresh')}</span>
    </button>`;
  }
  if (syncState.status === 'guest' && ui.tab !== 'profile') {
    return `<button type="button" class="sync-banner" id="go-profile-login">
      <div><b>${tr('guestBannerTitle')}</b><small>${tr('guestBannerSub')}</small></div>
      <span class="sync-banner-act">${tr('tabProfile')}</span>
    </button>`;
  }
  if (p > 0 && syncState.status !== 'syncing' && syncState.status !== 'guest') {
    return `<button type="button" class="sync-banner" id="sync-banner">
      <div><b>${tr('pendingBannerTitle', { n: p })}</b><small>${tr('pendingBannerSub')}</small></div>
      <span class="sync-banner-act">${tr('send')}</span>
    </button>`;
  }
  return '';
}

function topbar(title, sub, opts) {
  const leftBtn = opts && opts.leftBtn ? opts.leftBtn : '';
  const rightBtn = opts && opts.rightBtn ? opts.rightBtn : '';
  const extraCls = opts && opts.className ? ' ' + opts.className : '';
  return `<header class="topbar${extraCls}">
    <div class="topbar-start">${leftBtn}<div class="topbar-left"><h1>${title}</h1>${sub ? '<p class="sub">' + sub + '</p>' : ''}</div></div>
    <div class="topbar-actions">${syncBtnHTML()}${rightBtn}</div>
  </header>${syncBannerHTML()}`;
}

function nextDayId() {
  const days = currentProgram().days;
  if (!days.length) return 'd1';
  const last = getSortedSessions().find(s => !isFreeSession(s));
  if (!last) return days[0].id;
  const idx = days.findIndex(d => d.id === last.dayId);
  if (idx < 0) return days[0].id;
  return days[(idx + 1) % days.length].id;
}
function normExMultKey(name) {
  return String(name || '').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ');
}
function normalizeWeightMult(v) {
  return Number(v) === 2 ? 2 : 1;
}
function getSessionExMult(s, exId) {
  return s && s.weightMults && Number(s.weightMults[exId]) === 2 ? 2 : 1;
}
function resolveInitialExMult(ex) {
  if (!ex) return 1;
  const k = normExMultKey(ex.name);
  if (k && Object.prototype.hasOwnProperty.call(exWeightMults, k)) {
    return normalizeWeightMult(exWeightMults[k]);
  }
  return ex.doubleWeight === true ? 2 : 1;
}
function calcSetVolume(setObj, weightMult) {
  if (!window.DataLayer.validSet(setObj)) return 0;
  return (num(setObj.w) || 0) * (num(setObj.r) || 0) * normalizeWeightMult(weightMult);
}
function calcSessionVolume(s) {
  let vol = 0;
  Object.entries((s && s.sets) || {}).forEach(([exId, arr]) => {
    const mult = getSessionExMult(s, exId);
    (Array.isArray(arr) ? arr : []).forEach(x => {
      vol += calcSetVolume(x, mult);
    });
  });
  return Math.round(vol);
}
function lastSetsMeta(dayId, exId) {
  const cacheKey = dayId + '::' + exId;
  if (lastSetsCache.has(cacheKey)) return lastSetsCache.get(cacheKey);
  const sorted = getSortedSessions();
  let found = sorted.find(s => s.dayId === dayId && s.sets[exId] && s.sets[exId].length);
  if (!found) found = sorted.find(s => s.sets[exId] && s.sets[exId].length);
  const res = found ? { sets: found.sets[exId], weightMult: getSessionExMult(found, exId) } : null;
  lastSetsCache.set(cacheKey, res);
  return res;
}
function lastSets(dayId, exId) {
  const meta = lastSetsMeta(dayId, exId);
  return meta ? meta.sets : null;
}
function bestSet(exId, targetMult) {
  const hasFilter = targetMult === 1 || targetMult === 2;
  const cacheKey = hasFilter ? (exId + '::' + targetMult) : exId;
  if (bestSetCache.has(cacheKey)) return bestSetCache.get(cacheKey);
  let best = null;
  let bestWeight = -1, bestReps = -1;
  for (let i = 0; i < sessions.length; i++) {
    const sess = sessions[i];
    const arr = sess.sets && sess.sets[exId];
    if (!arr) continue;
    if (hasFilter && getSessionExMult(sess, exId) !== targetMult) continue;
    for (let j = 0; j < arr.length; j++) {
      const x = arr[j];
      const r = num(x.r);
      if (!r) continue;
      const w = num(x.w) || 0;
      if (!window.DataLayer.validSet(x)) continue;
      if (w > bestWeight || (w === bestWeight && r > bestReps)) {
        bestWeight = w;
        bestReps = r;
        best = { w:x.w, r:x.r };
      }
    }
  }
  bestSetCache.set(cacheKey, best);
  return best;
}
function findDayInAllPrograms(dayId, programId) {
  if (dayId === FREE_DAY_ID) return null;
  if (programId) {
    const pObj = programs.find(p => p.id === programId);
    const d = pObj && pObj.program && pObj.program.days.find(x => x.id === dayId);
    if (d) return { day: d, idx: pObj.program.days.indexOf(d), progName: pObj.name };
  }
  const curDays = currentProgram().days;
  const idx = curDays.findIndex(d => d.id === dayId);
  if (idx >= 0) return { day: curDays[idx], idx, progName: currentProgramObj().name };
  for (const pObj of programs) {
    const i = pObj.program.days.findIndex(d => d.id === dayId);
    if (i >= 0) return { day: pObj.program.days[i], idx: i, progName: pObj.name };
  }
  return null;
}
function exName(id) {
  for (const pObj of programs) {
    for (const d of pObj.program.days) {
      const x = d.exercises.find(e => e.id === id);
      if (x) return x.name;
    }
  }
  for (const tpl of STARTER_TEMPLATES) {
    for (const d of tpl.program.days) {
      const x = d.exercises.find(e => e.id === id);
      if (x) return x.name;
    }
  }
  const catEx = window.ExerciseCatalog && typeof window.ExerciseCatalog.findById === 'function'
    ? window.ExerciseCatalog.findById(id)
    : null;
  if (catEx && catEx.name) return catEx.name;
  return id;
}
function sessionStats(s) {
  let sets = 0, ex = 0;
  Object.values((s && s.sets) || {}).forEach(arr => {
    let any = false;
    (Array.isArray(arr) ? arr : []).forEach(x => {
      if (window.DataLayer.validSet(x)) { sets++; any = true; }
    });
    if (any) ex++;
  });
  return { sets, vol: calcSessionVolume(s), ex };
}
function volumeSince(days) {
  const cut = daysAgoISO(days - 1);
  return sessions.filter(s => s.date >= cut).reduce((sum, s) => sum + sessionStats(s).vol, 0);
}

const nowInit = new Date();
const ui = {
  tab: 'workout',
  dayId: active ? active.dayId : nextDayId(),
  dayExercisesOpen: false,
  inSession: !!active,
  activeNoteOpen: false,
  open: null,
  calYear: nowInit.getFullYear(),
  calMonth: nowInit.getMonth(),
  calSelected: null,
  finishModal: null, // { fatigue: null | 1 | 2 | 3, notes: '', shareToGroup: boolean }
  walkModal: null, // { date, distanceInput, feeling, isEdit }
  noticeModal: null, // { title, message, cta, onCloseTab }
  groupInfoOpen: false,
  shareProgramModal: false,
  sharedProgramModal: null, // { itemId, senderName, mine, payload }
  memberProfileModal: null, // { userId, loading, error, data, openSessionId, fromGroupInfo }
  onlineSubView: 'leaderboard',
  rankGuideModal: false,
  userRankModal: null, // { row, globalPos, isMe }
  exercisePicker: null, // { mode: 'free'|'session'|'editor', dayIdx?, query, group, customName }
  soreness: { sessionId: null, selected: new Set(), saving: false },
  expandedWcards: new Set(),
  editingProgram: null, // { id, isNew, name, description, days, error }
  aiGen: { prompt: '', loading: false, error: '', preview: null, previewName: '' },
  profileMsg: ''
};

/* ================= SUPABASE AUTH ================= */
function mapSbUser(u) {
  if (!u) return null;
  const meta = u.user_metadata || {};
  return {
    id: u.id,
    email: u.email || '',
    name: meta.full_name || meta.name || (u.email ? u.email.split('@')[0] : ''),
    confirmedAt: u.email_confirmed_at || u.confirmed_at || null
  };
}

async function initAuth() {
  const sb = window.SupabaseBridge;
  if (!sb) {
    authState.configured = false;
    return;
  }

  try {
    const hashStr = window.location.hash || '';
    const searchStr = window.location.search || '';
    const isRecoveryLink = hashStr.includes('type=recovery') || searchStr.includes('type=recovery');

    await sb.init();
    authState.configured = sb.isConfigured();
    if (!authState.configured) {
      authState.authenticated = false;
      authState.user = null;
      syncState.status = 'guest';
      return;
    }

    if (isRecoveryLink) {
      authState.mode = 'reset_pw';
      authState.notice = tr('authRecNotice');
      ui.tab = 'profile';
    } else if (hashStr.includes('error_description=') || searchStr.includes('error_description=')) {
      const sp = new URLSearchParams((hashStr || searchStr).replace(/^[#?]/, ''));
      const errDesc = sp.get('error_description');
      if (errDesc) {
        authState.error = translateAuthError({ message: errDesc });
        ui.tab = 'profile';
      }
    }

    const sess = await sb.getSession();
    if (sess && sess.user) {
      authState.user = mapSbUser(sess.user);
      authState.authenticated = true;
    }

    sb.onAuthChange((event, session) => {
      const prevUserId = authState.user && authState.user.id ? authState.user.id : null;
      const wasAuthenticated = authState.authenticated;
      const nextUser = session && session.user ? mapSbUser(session.user) : null;
      authState.user = nextUser;
      authState.authenticated = !!nextUser;

      if (event === 'PASSWORD_RECOVERY') {
        authState.mode = 'reset_pw';
        authState.notice = tr('authRecNotice');
        ui.tab = 'profile';
        render();
        return;
      }
      if (event === 'SIGNED_OUT') {
        if (!holdForAccount(prevUserId || store.get('at2_last_uid', null))) {
          syncState.status = 'error';
          updateSyncUI();
          return;
        }
        resetLocalUserData();
        store.del('at2_last_uid');
        authState.authenticated = false;
        authState.user = null;
        syncState.status = 'guest';
        render();
        return;
      }
      if (event === 'SIGNED_IN' && !authState.busy) {
        if (window.location.hash && (window.location.hash.includes('access_token=') || window.location.hash.includes('type='))) {
          history.replaceState(null, '', window.location.pathname + window.location.search);
        }
        const sameUser = Boolean(wasAuthenticated && prevUserId && nextUser && nextUser.id === prevUserId);
        if (sameUser && pendingCount() === 0 && syncState.lastSync && (Date.now() - syncState.lastSync) < 15000) {
          return;
        }
        syncWithDb();
      }
    });
  } catch (err) {
    authState.error = err && err.message ? translateAuthError(err) : tr('authConnErr');
  }
}

/* ================= YÜRÜYÜŞ / KOŞU KAYIT ================= */
function findWalk(dateStr) {
  return walks.find(w => w && w.date === dateStr) || null;
}

function walkFeelingLabel(feeling) {
  if (feeling === 'energized') return tr('walkFeelEnergized');
  if (feeling === 'normal') return tr('walkFeelNormal');
  if (feeling === 'tired') return tr('walkFeelTired');
  return '';
}

function walkTempoLabel(tempo) {
  if (tempo === 'light') return tr('walkTempoLightTag');
  if (tempo === 'moderate') return tr('walkTempoModerateTag');
  if (tempo === 'high') return tr('walkTempoHighTag');
  return '';
}

function formatWalkTag(w) {
  if (!w) return '';
  const parts = [];
  if (w.distance_km != null && Number.isFinite(Number(w.distance_km)) && Number(w.distance_km) > 0) {
    parts.push(`${Number(w.distance_km).toLocaleString(lang === 'en' ? 'en-US' : 'tr-TR', { maximumFractionDigits: 2 })} km`);
  }
  const tl = walkTempoLabel(w.tempo);
  if (tl) parts.push(tl);
  const fl = walkFeelingLabel(w.feeling);
  if (fl) parts.push(fl);
  return parts.join(' · ');
}

function openWalkModal(dateStr) {
  const d = typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? dateStr : todayISO();
  const existing = findWalk(d);
  ui.walkModal = {
    date: d,
    distanceInput: existing && existing.distance_km != null ? String(existing.distance_km) : '',
    tempo: (existing && existing.tempo) ? existing.tempo : 'moderate',
    feeling: existing && existing.feeling ? existing.feeling : null,
    isEdit: !!existing,
    shareToGroup: false
  };
  renderModal();
}

function saveWalkEntry(dateStr, rawDistance, feeling, shouldShare, tempo) {
  const input = String(rawDistance ?? '').trim();
  if (!window.DataLayer.normalizeWalkEntry({ date:dateStr, distance_km:input })) {
    alert(tr('invalidDistance'));
    return;
  }
  const distNum = num(input);
  const distance_km = (distNum !== null && distNum >= 0 && distNum <= 999.99)
    ? Math.round(distNum * 100) / 100
    : null;
  const cleanFeel = (feeling === 'energized' || feeling === 'normal' || feeling === 'tired') ? feeling : null;
  const cleanTempo = (tempo === 'light' || tempo === 'moderate' || tempo === 'high') ? tempo : 'moderate';
  const entry = { date: dateStr, distance_km, feeling: cleanFeel, tempo: cleanTempo };
  const walkGroup = groupState.group?.id;
  const walkOwner = authState.user?.id;
  const doShare = !!(shouldShare && groupState.group && authState.authenticated && authState.user && window.DataLayer);

  const nextWalks = normalizeWalkList([...walks.filter(w => w.date !== dateStr), entry]);
  try {
    window.WorkoutJournal.write({
      at2_walks:nextWalks,
      at2_pending_walk_adds:[...new Set([...pendingWalkAdds,dateStr])],
      at2_pending_walk_dels:pendingWalkDels.filter(d => d !== dateStr)
    });
  } catch (err) { alert(tr('saveErr') + err.message); return; }
  walks = nextWalks;
  pendingWalkDels = pendingWalkDels.filter(d => d !== dateStr);
  if (!pendingWalkAdds.includes(dateStr)) pendingWalkAdds.push(dateStr);
  ui.walkModal = null;
  renderModal();
  render();
  showToast(tr('walkSavedToast'));

  syncWithDb({ pushOnly: true }).then(async () => {
    if (doShare && groupState.group?.id === walkGroup && authState.user?.id === walkOwner && window.DataLayer) {
      if (pendingWalkAdds.includes(dateStr)) { showToast(tr('notShared')); return; }
      try {
        const senderName = profile.displayName || authState.user.name || authState.user.email || tr('groupMemberFallback');
        const inserted = await window.DataLayer.shareWalkToGroup(
          groupState.group.id,
          authState.user.id,
          senderName,
          entry
        );
        if (inserted) appendFeedItem(inserted, false);
      } catch (err) {
        showToast(tr('notShared'));
        console.error('shareWalkToGroup error:', err);
      }
    }
  });
}

function removeWalkEntry(dateStr) {
  const next = walks.filter(w => w.date !== dateStr);
  const adds = pendingWalkAdds.filter(d => d !== dateStr);
  const dels = [...new Set([...pendingWalkDels,dateStr])];
  try {
    window.WorkoutJournal.write({at2_walks:next,at2_pending_walk_adds:adds,at2_pending_walk_dels:dels});
  } catch (err) { alert(tr('saveErr') + err.message); return; }
  walks = next;
  pendingWalkAdds = adds;
  pendingWalkDels = dels;
  ui.walkModal = null;
  renderModal();
  render();
  showToast(tr('walkDeletedToast'));
  syncWithDb({ pushOnly: true });
}

/* ================= AI KOÇ ANALİZİ ================= */
function formatAiBodyHTML(text) {
  return String(text || '')
    .split('\n')
    .map(raw => raw.trim())
    .filter(Boolean)
    .map(line => {
      const m = line.match(/^(?:[•\-]|\*(?!\*))\s+(.+)$/);
      if (m) {
        return `<span class="ai-line"><span class="ai-bullet" aria-hidden="true">•</span><span>${esc(m[1])}</span></span>`;
      }
      return `<span class="ai-line"><span>${esc(line)}</span></span>`;
    })
    .join('');
}

function aiCardHTML() {
  const updatedLabel = aiCache.updatedAt ? tr('aiUpdated', { t: fmtShortTime(aiCache.updatedAt) }) : tr('aiSubDefault');
  let bodyCls = 'ai-body';
  let bodyHtml = '';
  if (aiError) {
    bodyCls += ' err';
    bodyHtml = esc(aiError);
  } else if (aiCache.text) {
    bodyHtml = formatAiBodyHTML(aiCache.text);
  } else if (aiLoading) {
    bodyCls += ' empty';
    bodyHtml = tr('aiChecking');
  } else {
    bodyCls += ' empty';
    bodyHtml = tr('aiEmptyHint');
  }
  return `<div class="bcard ai-card">
    <div class="ai-head">
      <div class="ai-title-wrap">
        <div class="ai-icon">${IC.spark}</div>
        <div>
          <div class="ai-title">${tr('aiTitle')}</div>
          <div class="ai-meta" id="ai-meta">${aiLoading ? tr('aiWriting') : esc(updatedLabel)}</div>
        </div>
      </div>
      <button type="button" class="ghost" id="ai-run"${aiLoading ? ' disabled' : ''}>${IC.refresh}${aiCache.text ? tr('aiRefresh') : tr('aiAnalyze')}</button>
    </div>
    <div class="${bodyCls}" id="ai-body">${bodyHtml}</div>
  </div>`;
}

async function runAiAnalysis() {
  if (aiLoading) return;
  if (syncState.status === 'guest') {
    aiError = tr('aiGuestErr');
    render();
    return;
  }
  aiLoading = true;
  aiError = '';
  render();

  if (pendingCount() > 0) await syncWithDb({ force:true, pushOnly: true });
  if (pendingCount() || syncState.status !== 'ok') {
    aiLoading = false;
    aiError = tr('badSync');
    render();
    return;
  }

  const bodyEl = $('#ai-body');
  const metaEl = $('#ai-meta');
  if (bodyEl) { bodyEl.className = 'ai-body empty'; bodyEl.textContent = tr('aiChecking'); }
  if (metaEl) metaEl.textContent = tr('aiWriting');

  try {
    const full = await window.DataLayer.streamAnalysis(lang, (_chunk, acc) => {
      const el = $('#ai-body');
      if (el) { el.className = 'ai-body'; el.innerHTML = formatAiBodyHTML(acc); }
    });
    if (!full?.trim()) throw new Error(tr("aiGenErr"));
    if (full) {
      aiCache = { text: full, updatedAt: new Date().toISOString(), sessionCount: sessions.length };
      saveAiCache();
    }
  } catch (err) {
    if (err && (err.status === 401 || err.code === 'AUTH')) {
      syncState.status = 'auth';
      aiError = tr('sessionExpiredReload');
    } else {
      aiError = err && err.message ? err.message : tr('aiGenErr');
    }
  } finally {
    aiLoading = false;
    if (!(ui.tab === 'workout' && ui.inSession)) render();
    else updateSyncUI();
  }
}

/* ================= GERÇEK AYLIK TAKVİM ================= */
function calendarCardHTML() {
  const y = ui.calYear, m = ui.calMonth;
  const now = new Date();
  const isCurrentMonth = y === now.getFullYear() && m === now.getMonth();
  const today = todayISO();
  const prefix = y + '-' + pad(m + 1) + '-';

  const byDate = new Map();
  getSortedSessions().forEach(s => {
    const list = byDate.get(s.date) || [];
    list.push(s);
    byDate.set(s.date, list);
  });
  const walkByDate = new Map(walks.map(w => [w.date, w]));

  let monthGym = 0, monthWalk = 0;
  const firstDow = (new Date(y, m, 1).getDay() + 6) % 7;
  const totalDays = new Date(y, m + 1, 0).getDate();

  let cells = '';
  for (let i = 0; i < firstDow; i++) cells += '<span class="cday cal-pad" aria-hidden="true"></span>';
  for (let d = 1; d <= totalDays; d++) {
    const iso = prefix + pad(d);
    const hasGym = byDate.has(iso);
    const hasWalk = walkByDate.has(iso);
    if (hasGym) monthGym++;
    if (hasWalk) monthWalk++;

    if (iso > today) {
      cells += `<span class="cday future">${d}</span>`;
    } else {
      let cls = 'cday';
      if (hasGym && hasWalk) cls += ' both';
      else if (hasGym) cls += ' hit';
      else if (hasWalk) cls += ' walk';
      else if (iso === today) cls += ' today';
      if (ui.calSelected === iso) cls += ' active-day';
      cells += `<button type="button" class="${cls}" data-caldate="${iso}" aria-label="${d} · ${fmtDate(iso)}">${d}</button>`;
    }
  }

  let detail = '';
  if (ui.calSelected) {
    const iso = ui.calSelected;
    const daySess = byDate.has(iso) ? byDate.get(iso)[0] : null;
    const walkEntry = walkByDate.get(iso) || null;
    const walkTag = formatWalkTag(walkEntry);
    let titleTxt = fmtDate(iso);
    let subTxt = tr('noRecord');
    if (daySess) {
      const freeSess = isFreeSession(daySess);
      const found = freeSess ? null : findDayInAllPrograms(daySess.dayId, daySess.programId);
      const dayTitle = freeSess
        ? (daySess.dayName || tr('freeWorkoutTitle'))
        : (found ? found.day.name : (daySess.dayName || daySess.dayId));
      const st = sessionStats(daySess);
      const fm = daySess.fatigue ? getFatigueMeta(daySess.fatigue) : null;
      const fat = fm ? ' · ' + fm.label : '';
      titleTxt += ` · ${dayTitle}${walkEntry ? tr('walkSuffix') : ''}`;
      subTxt = `${st.sets} ${tr('setsWord')} · ${fmtNum(st.vol)} kg${daySess.dur ? ' · ' + daySess.dur + ' ' + tr('minUnit') : ''}${fat}${walkTag ? ' · ' + walkTag : ''}`;
    } else if (walkEntry) {
      titleTxt += tr('walkTitle');
      subTxt = walkTag || tr('walkMarkedSub');
    }
    detail = `<div class="cal-detail">
      <div class="cal-detail-info"><b>${esc(titleTxt)}</b><small>${esc(subTxt)}</small></div>
      <div class="cal-detail-btns">
        ${daySess ? `<button type="button" class="ghost" data-openhist="${esc(daySess.id)}">${tr('detail')}</button>` : ''}
        <button type="button" class="ghost walk-pill" data-openwalk="${iso}">${walkEntry ? tr('editWalk') : tr('addWalk')}</button>
        ${walkEntry ? `<button type="button" class="ghost danger" data-delwalk="${iso}">${tr('delWalk')}</button>` : ''}
      </div>
    </div>`;
  }

  const mNames = MONTHS_FULL[lang] || MONTHS_FULL.tr;
  const dowNames = DOW_LABELS[lang] || DOW_LABELS.tr;

  return `<div class="bcard cal-card">
    <div class="cal-head">
      <div class="cal-title-wrap">
        <span class="cal-title">${mNames[m]} ${y}</span>
        <span class="cal-count">${tr('calCount', { gym: monthGym, walk: monthWalk })}</span>
      </div>
      <div class="cal-nav">
        <button type="button" class="cal-nav-btn" id="cal-prev" aria-label="${tr('prevMonth')}">${IC.chevL}</button>
        <button type="button" class="cal-nav-btn" id="cal-next" aria-label="${tr('nextMonth')}"${isCurrentMonth ? ' disabled' : ''}>${IC.chevR}</button>
      </div>
    </div>
    <div class="cal-dow">${dowNames.map(w => `<span>${w}</span>`).join('')}</div>
    <div class="cal-days">${cells}</div>
    <div class="cal-legend">
      <span class="leg-item"><span class="leg-dot gym"></span>${tr('legGym')}</span>
      <span class="leg-item"><span class="leg-dot walk"></span>${tr('legWalk')}</span>
      <span class="leg-item"><span class="leg-dot both"></span>${tr('legBoth')}</span>
    </div>
    ${detail}
  </div>`;
}

/* ================= CLOUD SYNC (SUPABASE) ================= */
function resolveDayNameForSync(dayId, programClientId) {
  if (dayId === FREE_DAY_ID) return tr('freeWorkoutTitle');
  const found = findDayInAllPrograms(dayId, programClientId);
  return found && found.day ? found.day.name : dayId;
}
function resolveExNameForSync(exId, programClientId) {
  if (programClientId) {
    const pObj = programs.find(p => p.id === programClientId);
    if (pObj && pObj.program && Array.isArray(pObj.program.days)) {
      for (const d of pObj.program.days) {
        const x = (d.exercises || []).find(e => e.id === exId);
        if (x) return x.name;
      }
    }
  }
  return exName(exId);
}

function dbStatusLabel() {
  if (!authState.configured) return tr('sbNotConfiguredTitle');
  if (syncState.status === 'syncing') return tr('dbSyncing');
  if (syncState.status === 'guest') return tr('dbGuest');
  if (syncState.status === 'auth') return tr('dbAuth');
  if (syncState.status === 'offline') return tr('dbOffline');
  if (syncState.status === 'error') return tr('badSync');
  if (pendingCount()) return tr('syncWarnTitle');
  return tr('dbOk');
}

function updateSyncUI() {
  const btn = $('#sync-btn');
  if (btn) {
    const tmp = document.createElement('div');
    tmp.innerHTML = syncBtnHTML();
    btn.replaceWith(tmp.firstElementChild);
  }
  const existingBanner = $('#sync-banner') || $('#go-profile-login');
  const nextBanner = syncBannerHTML();
  if (existingBanner && !nextBanner) existingBanner.remove();
  else if (!existingBanner && nextBanner) {
    const tb = $('.topbar');
    if (tb) tb.insertAdjacentHTML('afterend', nextBanner);
  } else if (existingBanner && nextBanner) {
    const tmp = document.createElement('div');
    tmp.innerHTML = nextBanner;
    existingBanner.replaceWith(tmp.firstElementChild);
  }
  const dbDot = $('#db-status-dot');
  if (dbDot) dbDot.className = 'db-sdot ' + syncStatusMeta().cls;
  const dbStatus = $('#db-status-text');
  if (dbStatus) dbStatus.textContent = dbStatusLabel();
  const dbPending = $('#db-pending-text');
  if (dbPending) dbPending.textContent = String(pendingCount());
  const dbCount = $('#db-count-text');
  if (dbCount) dbCount.textContent = String(sessions.length);
  const dbWalks = $('#db-walks-text');
  if (dbWalks) dbWalks.textContent = String(walks.length);
  updateSidebarSyncUI();
  updateGroupBadge();
}

function syncWithDb(opts) {
  const force = !!(opts && opts.force);
  const pushOnly = !!(opts && opts.pushOnly);
  if (syncPromise) {
    if (force || pendingCount() > 0) {
      syncQueued = true;
      syncQueuedMode = (!pushOnly || syncQueuedMode === 'full') ? 'full' : 'push';
      return syncPromise.then(() => syncPromise || undefined);
    }
    return syncPromise;
  }
  syncPromise = _runSyncWithDb({ pushOnly }).finally(() => {
    syncPromise = null;
    if (syncQueued) {
      const nextMode = syncQueuedMode || 'full';
      syncQueued = false;
      syncQueuedMode = null;
      syncWithDb({ pushOnly: nextMode === 'push' });
    }
  });
  return syncPromise;
}

async function _runSyncWithDb(opts) {
  const pushOnly = !!(opts && opts.pushOnly);
  syncState.status = 'syncing';
  updateSyncUI();

  try {
    const sb = window.SupabaseBridge;
    const dl = window.DataLayer;
    if (!sb || !dl || !authState.configured) {
      authState.authenticated = false;
      authState.user = null;
      syncState.status = 'guest';
      updateSyncUI();
      return;
    }

    const sess = await sb.getSession();
    if (!sess || !sess.user) {
      authState.authenticated = false;
      authState.user = null;
      syncState.status = 'guest';
      updateSyncUI();
      return;
    }

    const userObj = mapSbUser(sess.user);
    const uid = userObj.id;
    const lastUid = store.get('at2_last_uid', null);
    const accountSwitched = Boolean(lastUid && uid && lastUid !== uid);
    if (accountSwitched) {
      if (!holdForAccount(lastUid)) throw new Error('Cannot save previous account');
      resetLocalUserData();
    }
    if (uid && restoreForAccount(uid)) {
      alert(tr('previousSave'));
      window.location.reload();
      return;
    }
    if (uid) store.set('at2_last_uid', uid);

    authState.authenticated = true;
    authState.user = userObj;

    if (pendingProfile) {
      const sentProfile = profile;
      await dl.saveProfile(uid, sentProfile);
      if (authState.user?.id !== uid) return;
      if (sentProfile === profile) pendingProfile = false;
      saveQueue();
    }

    if (pendingProgDeletes.length || pendingProgUpserts.length || pendingProgActivate) {
      const deletes = [...pendingProgDeletes];
      const ids = new Set(pendingProgUpserts);
      const batch = programs.filter(p => ids.has(p.id));
      const activation = pendingProgActivate;
      const activeId = activeProgramId;
      if (batch.length || deletes.length) {
        await dl.upsertPrograms(uid, batch, activeId, deletes);
      } else if (activation) await dl.setActiveProgram(uid, activation);
      if (authState.user?.id !== uid) return;
      pendingProgDeletes = pendingProgDeletes.filter(id => !deletes.includes(id));
      pendingProgUpserts = pendingProgUpserts.filter(id => !batch.some(p => p.id === id && programs.includes(p)));
      if (activeProgramId === activeId && pendingProgActivate === activation) pendingProgActivate = null;
      saveQueue();
    }

    if (pendingDeletes.length) {
      const toDel = [...pendingDeletes];
      for (const cid of toDel) {
        await dl.deleteSession(uid, cid);
        if (authState.user?.id !== uid) return;
        pendingDeletes = pendingDeletes.filter(x => x !== cid);
        saveQueue();
      }
    }

    if (pendingSaves.length) {
      const ids = new Set(pendingSaves.map(String));
      const batch = sessions.filter(s => ids.has(String(s.id)));
      const snapshots = new Map(batch.map(s => [String(s.id),JSON.stringify(s)]));
      if (batch.length !== ids.size) throw new Error('Missing queued workout');
      if (batch.length) {
        const uuidMap = await dl.saveSessions(uid, batch, resolveExNameForSync, resolveDayNameForSync);
        if (authState.user?.id !== uid) return;
        Object.assign(lastSessionUuidMap, uuidMap || {});
      }
      pendingSaves = pendingSaves.filter(id => {
        if (!ids.has(String(id))) return true;
        const current = sessions.find(s => String(s.id) === String(id));
        return !current || JSON.stringify(current) !== snapshots.get(String(id));
      });
      rankState.myRank = null;
      void refreshMyRankSilent();
      store.set('at2_db_migrated', true);
      saveQueue();
    } else if (!store.get('at2_db_migrated', false)) {
      store.set('at2_db_migrated', true);
    }

    if (pendingWalkDels.length) {
      const toDel = [...pendingWalkDels];
      for (const d of toDel) {
        await dl.deleteWalk(uid, d);
        if (authState.user?.id !== uid) return;
        pendingWalkDels = pendingWalkDels.filter(x => x !== d);
        saveQueue();
      }
    }

    if (pendingWalkAdds.length) {
      const dateList = [...new Set(pendingWalkAdds.map(x => String(typeof x === 'string' ? x : (x && x.date) || '').slice(0, 10)).filter(Boolean))];
      const payloadList = dateList.map(d => findWalk(d) || { date: d, distance_km: null, feeling: null, tempo: null });
      if (payloadList.length) await dl.addWalks(uid, payloadList);
      if (authState.user?.id !== uid) return;
      const addedSet = new Set(payloadList.filter(w =>
        JSON.stringify(w) === JSON.stringify(findWalk(w.date))).map(w => w.date));
      pendingWalkAdds = pendingWalkAdds.filter(x => !addedSet.has(String(typeof x === 'string' ? x : (x && x.date) || '').slice(0, 10)));
      saveQueue();
    }

    if (pendingCount() > 0) {
      syncState.status = 'pending';
      updateSyncUI();
      return;
    }
    if (pushOnly && syncState.lastSync && !accountSwitched) {
      syncState.status = 'ok';
      syncState.lastSync = Date.now();
      updateSyncUI();
      return;
    }

    const beforeRead = localStorage.getItem('at2_sessions');
    const remote = await dl.loadAllUserData(uid);
    // A write from a second tab can finish while this request is in flight.
    if (beforeRead !== localStorage.getItem('at2_sessions')) {
      syncQueued = true;
      syncQueuedMode = 'full';
      return;
    }
    if (authState.user?.id !== uid) return;

    if ((remote.programs || []).some(p => !dl.validProgram(p.program))) {
      throw new Error('Invalid remote program');
    }
    if (remote.profile && !pendingProfile) {
      profile = {
        displayName: remote.profile.displayName || profile.displayName || userObj.name || '',
        goalText: remote.profile.goalText || '',
        heightCm: remote.profile.heightCm ?? null,
        weightKg: remote.profile.weightKg ?? null,
        shareHistoryWithGroup: !!remote.profile.shareHistoryWithGroup
      };
      saveProfileLocal();
    }

    const delSet = new Set(pendingDeletes.map(String));
    const saveSet = new Set(pendingSaves.map(String));
    const localById = new Map(sessions.map(s => [String(s.id), s]));
    const mergedMap = new Map();
    (remote.sessions || []).forEach(s => {
      if (!delSet.has(s.id)) {
        const localPrev = localById.get(String(s.id));
        const merged = !s.weightMults && localPrev && localPrev.weightMults
          ? { ...s, weightMults: localPrev.weightMults }
          : s;
        mergedMap.set(s.id, merged);
        if (s.dbId) lastSessionUuidMap[s.id] = s.dbId;
      }
    });
    sessions.forEach(s => {
      if (saveSet.has(String(s.id)) && !delSet.has(String(s.id))) mergedMap.set(String(s.id), s);
    });
    const nextSessions = sortSessions([...mergedMap.values()]);
    if (!store.set('at2_sessions', nextSessions)) throw new Error('Storage full');
    sessions = nextSessions;
    invalidateSessionCaches();

    const prevTempoByDate = new Map(walks.filter(w => w && w.tempo).map(w => [w.date, w.tempo]));
    const wDel = new Set(pendingWalkDels);
    const wMergedMap = new Map();
    (remote.walks || []).forEach(item => {
      const w = normalizeWalk(item);
      if (w && !wDel.has(w.date)) {
        if (!w.tempo && prevTempoByDate.has(w.date)) w.tempo = prevTempoByDate.get(w.date);
        wMergedMap.set(w.date, w);
      }
    });
    const wPendingSet = new Set(pendingWalkAdds.map(x => String(typeof x === 'string' ? x : (x && x.date) || '').slice(0, 10)));
    walks.forEach(w => {
      if (w && wPendingSet.has(w.date) && !wDel.has(w.date)) wMergedMap.set(w.date, w);
    });
    const nextWalks = normalizeWalkList([...wMergedMap.values()]);
    if (!store.set('at2_walks',nextWalks)) throw new Error('Storage full');
    walks = nextWalks;

    const serverProgs = Array.isArray(remote.programs) ? remote.programs : [];
    if (serverProgs.length > 0) {
      const pDel = new Set(pendingProgDeletes);
      const pUp = new Set(pendingProgUpserts);
      const pMap = new Map();
      serverProgs.forEach(p => { if (!pDel.has(p.id)) pMap.set(p.id, p); });
      programs.forEach(p => { if (pUp.has(p.id) && !pDel.has(p.id)) pMap.set(p.id, p); });
      programs = [...pMap.values()];
      if (!pendingProgActivate) {
        const srvAct = programs.find(p => p.isActive) || programs[0];
        if (srvAct) activeProgramId = srvAct.id;
      }
      onboarded = true;
      store.set('at2_onboarded', true);
      saveProgramsLocal();
    } else if (programs.length > 0 && onboarded && pendingProgUpserts.length === 0) {
      await dl.upsertPrograms(uid, programs, activeProgramId);
    } else if (serverProgs.length === 0 && !onboarded) {
      programs = [];
      activeProgramId = null;
      saveProgramsLocal();
    }

    if (remote.aiCache && remote.aiCache.text && !aiLoading) {
      aiCache = { text: remote.aiCache.text, updatedAt: remote.aiCache.updatedAt, sessionCount: remote.aiCache.sessionCount || 0 };
      saveAiCache();
    }

    if (!active && !userPickedDay) ui.dayId = nextDayId();
    if (ui.dayId !== FREE_DAY_ID && !dayById(ui.dayId)) ui.dayId = (currentProgram().days[0] && currentProgram().days[0].id) || 'd1';

    syncState.status = 'ok';
    syncState.lastSync = Date.now();

    if ((ui.tab === 'workout' && ui.inSession) || ui.tab === 'settings' || ui.editingProgram || ui.finishModal || ui.noticeModal || ui.groupInfoOpen || aiLoading) {
      updateSyncUI();
    } else {
      render();
    }

    if (!groupState.loaded && !groupState.loading) {
      loadGroupData();
    } else if (groupState.loaded) {
      catchUpGroupFeed({ includeMembers: true });
    }
    if ((!rankState.loaded || rankState.leaderboard.length <= 1) && !rankState.loading) {
      loadLeaderboard({ force: !rankState.loaded || rankState.leaderboard.length <= 1 });
    }
    if (!rankState.myRank) {
      refreshMyRankSilent();
    }
  } catch (err) {
    if (err && (err.status === 401 || err.code === 'AUTH')) syncState.status = 'auth';
    else syncState.status = !navigator.onLine || err instanceof TypeError && /fetch|network/i.test(err.message)
      ? 'offline' : 'error';
    console.warn('Sync failed',err?.code || err?.status || syncState.status);
    updateSyncUI();
  }
}

/* ================= PROGRAM KÜTÜPHANESİ İŞLEMLERİ ================= */
function addOrSaveProgram(progObj, setActive, existingId) {
  if (!window.DataLayer.validProgram(progObj)) { alert(tr('progStructErr')); return null; }
  const id = existingId || ('prog-' + Date.now());
  if (active && id === activeProgramId) { alert(tr('keepDraft')); return null; }
  if (active && setActive) {
    setActive = false;
    showToast(tr('keepDraft'));
  }
  const cleanName = (progObj.name || tr('newProgDefault')).trim().slice(0, 80);
  const cleanDesc = (progObj.description || '').trim().slice(0, 240);
  const entry = {
    id,
    name: cleanName,
    description: cleanDesc,
    isActive: !!setActive,
    program: { ...clone(progObj), version: 4, name: cleanName, ...(cleanDesc ? { description: cleanDesc } : {}) }
  };
  const idx = programs.findIndex(p => p.id === id);
  if (idx >= 0) programs[idx] = entry;
  else programs.push(entry);

  if (setActive) {
    activeProgramId = id;
    userPickedDay = false;
    ui.dayId = entry.program.days[0].id;
  }

  onboarded = true;
  store.set('at2_onboarded', true);
  saveProgramsLocal();
  if (!pendingProgUpserts.includes(id)) pendingProgUpserts.push(id);
  pendingProgDeletes = pendingProgDeletes.filter(x => x !== id);
  saveQueue();
  syncWithDb({ pushOnly: true });
  return id;
}

function switchActiveProgram(id) {
  const target = programs.find(p => p.id === id);
  if (!target || id === activeProgramId) return;
  if (active) { alert(tr('keepDraft')); return; }
  activeProgramId = id;
  userPickedDay = false;
  ui.dayId = target.program.days[0].id;
  saveProgramsLocal();
  pendingProgActivate = id;
  saveQueue();
  render();
  syncWithDb({ pushOnly: true });
}

function deleteProgramById(id) {
  if (programs.length <= 1) return alert(tr('minOneProgAlert'));
  const target = programs.find(p => p.id === id);
  if (!target) return;
  if (active && id === activeProgramId) { alert(tr('keepDraft')); return; }
  if (!confirm(tr('delProgConfirm', { name: target.name }))) return;

  programs = programs.filter(p => p.id !== id);
  pendingProgUpserts = pendingProgUpserts.filter(x => x !== id);
  if (!pendingProgDeletes.includes(id)) pendingProgDeletes.push(id);

  if (activeProgramId === id) {
    activeProgramId = programs[0].id;
    userPickedDay = false;
    ui.dayId = programs[0].program.days[0].id;
    pendingProgActivate = activeProgramId;
  }
  saveProgramsLocal();
  saveQueue();
  render();
  syncWithDb({ pushOnly: true });
}

/* ================= ANTRENMAN ================= */
function startWorkout() {
  const isFreeTarget = ui.dayId === FREE_DAY_ID;
  const progObj = isFreeTarget ? null : currentProgramObj();
  const targetDay = isFreeTarget ? null : (dayById(ui.dayId) || progObj.program.days[0]);
  if (active) {
    const curFree = isFreeSession(active);
    const isSame = isFreeTarget
      ? curFree
      : (!curFree && active.dayId === targetDay.id && (!active.programId || active.programId === progObj.id));
    if (isSame) {
      ui.inSession = true;
      render(); window.scrollTo(0, 0); keepAwake();
      return;
    }
    const curDay = curFree ? null : dayById(active.dayId);
    const st = sessionStats(active);
    const msg = tr('activeOverlapConfirm', {
      cur: curFree ? tr('freeWorkoutTitle') : (curDay ? curDay.name : active.dayId),
      sets: st.sets,
      next: isFreeTarget ? tr('freeWorkoutTitle') : targetDay.name
    });
    if (!confirm(msg)) return;
  }

  clearPendingRestTrigger();
  if (isFreeTarget) {
    active = {
      isFreeWorkout: true,
      dayId: FREE_DAY_ID,
      programId: null,
      date: todayISO(),
      startedAt: Date.now(),
      restStartedAt: null,
      note: '',
      exercises: [],
      sets: {},
      weightMults: {}
    };
  } else {
    const sets = {};
    const weightMults = {};
    targetDay.exercises.forEach(ex => {
      const prev = lastSets(targetDay.id, ex.id);
      sets[ex.id] = [];
      for (let i = 0; i < ex.sets; i++) {
        const p = prev && (prev[i] || prev[prev.length - 1]);
        sets[ex.id].push({ w: p && p.w !== undefined ? String(p.w) : '', r: '' });
      }
      const mult = resolveInitialExMult(ex);
      if (mult === 2) weightMults[ex.id] = 2;
    });
    active = { dayId: targetDay.id, programId: progObj.id, date: todayISO(), startedAt: Date.now(), restStartedAt: null, note: '', sets, weightMults };
  }
  ui.inSession = true;
  ui.activeNoteOpen = false;
  saveActive(); render(); window.scrollTo(0, 0); keepAwake();
}

function openFinishModal() {
  flushActiveSave();
  const exList = getActiveExercises(active);
  const dirtySets = Object.values(active.sets || {}).flat().filter(item => String(item.r ?? '').trim());
  if (dirtySets.some(item => !window.DataLayer.validSet(item))) return alert(tr('invalidSet'));
  let anyReps = false;
  exList.forEach(ex => {
    if ((active.sets[ex.id] || []).some(x => num(x.r))) anyReps = true;
  });
  if (!anyReps) return alert(tr('noRepsAlert'));
  ui.finishModal = { fatigue:null, notes:String((active && active.note) || '').slice(0, 300), shareToGroup:false, shareNote:false, id:String(Date.now()) };
  renderModal();
}

function buildWorkoutSummaryPayload(s, dayOrExercises) {
  const st = sessionStats(s);
  const free = isFreeSession(s);
  const progObj = free ? null : currentProgramObj();
  const exList = Array.isArray(dayOrExercises)
    ? dayOrExercises
    : (dayOrExercises && Array.isArray(dayOrExercises.exercises) ? dayOrExercises.exercises : []);
  const exercises = exList
    .map(ex => {
      const arr = s.sets && s.sets[ex.id];
      if (!arr || !arr.length) return null;
      let best = arr[0];
      let bestSc = -1;
      arr.forEach(x => {
        const w = num(x.w) || 0;
        const r = num(x.r) || 0;
        const sc = (w > 0 ? w * r : r) + r * 0.001;
        if (sc > bestSc) { bestSc = sc; best = x; }
      });
      const mult = getSessionExMult(s, ex.id);
      const setsSummary = best
        ? `${arr.length}×${best.r}${best.w ? ' · ' + best.w + 'kg' + (mult === 2 ? ' (2×)' : '') : ''}`
        : `${arr.length} ${tr('setsWord')}`;
      return { name: ex.name, setsSummary, ...(mult === 2 ? { weightMult: 2 } : {}) };
    })
    .filter(Boolean);

  const dayName = free
    ? (s.dayName || tr('freeWorkoutTitle'))
    : ((dayOrExercises && !Array.isArray(dayOrExercises) && dayOrExercises.name) || s.dayName || s.dayId);

  return {
    dayName,
    ...(free ? { isFreeWorkout: true } : { programName: (progObj && progObj.name) || '' }),
    sets: st.sets,
    vol: st.vol,
    dur: s.dur,
    fatigue: s.fatigue,
    ...(s.notes ? { notes: s.notes } : {}),
    exercises
  };
}

let finishing = false;
async function commitFinishWorkout() {
  if (finishing || !ui.finishModal || !active) return;
  finishing = true;
  try {
    await window.WorkoutJournal.locked(finishWorkoutLocked);
  } catch (err) {
    alert(tr('saveErr') + err.message);
  } finally {
    finishing = false;
  }
}

function finishWorkoutLocked() {
  if (!ui.finishModal || !ui.finishModal.fatigue) return;
  flushActiveSave();
  const free = isFreeSession(active);
  const day = free ? null : (dayById(active.dayId) || currentProgram().days[0]);
  const exList = getActiveExercises(active);
  const out = {};
  const sessionMults = {};
  exList.forEach(ex => {
    const arr = (active.sets[ex.id] || []).filter(x => num(x.r)).map(x => ({ w: x.w, r: x.r }));
    if (arr.length) {
      out[ex.id] = arr;
      if (getSessionExMult(active, ex.id) === 2) sessionMults[ex.id] = 2;
    }
  });
  const dur = Math.max(1, Math.round((Date.now() - active.startedAt) / 60000));
  const toSave = Object.values(out).flat();
  if (!toSave.length || !toSave.every(window.DataLayer.validSet)) throw new Error(tr('invalidSet'));
  const id = ui.finishModal.id;
  const noteText = (ui.finishModal.notes || '').trim().slice(0, 300);
  const shareTarget = groupState.group?.id;
  const shareOwner = authState.user?.id;
  const shouldShare = !!(ui.finishModal.shareToGroup && groupState.group && authState.authenticated);
  const s = {
    id,
    date: active.date,
    dayId: free ? FREE_DAY_ID : active.dayId,
    ...(free ? { isFreeWorkout: true } : {}),
    dayName: free ? tr('freeWorkoutTitle') : ((day && day.name) || active.dayId),
    exerciseNames: Object.fromEntries(exList.map(ex => [ex.id, ex.name])),
    ...(Object.keys(sessionMults).length ? { weightMults: sessionMults } : {}),
    programId: free ? undefined : (active.programId || activeProgramId),
    sets: out,
    dur,
    fatigue: ui.finishModal.fatigue,
    createdAt: new Date().toISOString(),
    soreMuscles: [],
    sorenessLoggedAt: null,
    ...(noteText ? { notes: noteText } : {})
  };
  const summaryPayload = shouldShare
    ? buildWorkoutSummaryPayload({ ...s, notes: ui.finishModal.shareNote ? noteText : '' }, free ? exList : { name: s.dayName, exercises: exList })
    : null;
  const disk = store.get('at2_sessions',sessions);
  const queue = store.get('at2_pending_saves',pendingSaves).map(String);
  const byId = new Map(disk.map(row => [String(row.id),row]));
  if (byId.has(id)) throw new Error(tr('badSync'));
  byId.set(id,s);
  const next = sortSessions([...byId.values()]);
  const nextQueue = [...new Set([...queue,id])];
  // Write the queue first. On a quota failure the rollback leaves the draft in place.
  window.WorkoutJournal.write({at2_pending_saves:nextQueue,at2_sessions:next});
  sessions = next;
  pendingSaves = nextQueue;
  invalidateSessionCaches();
  clearPendingRestTrigger();
  active = null; ui.inSession = false; ui.activeNoteOpen = false; ui.finishModal = null; saveActive();
  releaseWakeLock();
  userPickedDay = false;
  ui.historyFilter = {}; ui.historyLimit = 30;
  ui.dayId = nextDayId(); ui.tab = 'history'; ui.open = id;
  renderModal();
  render(); window.scrollTo(0, 0);

  syncWithDb({ force: true }).then(async () => {
    if (shouldShare && summaryPayload && groupState.group?.id === shareTarget && shareOwner && authState.user?.id === shareOwner && window.DataLayer) {
      if (pendingSaves.includes(s.id) || !lastSessionUuidMap[s.id]) { showToast(tr('notShared')); return; }
      try {
        const senderName = profile.displayName || authState.user.name || authState.user.email || tr('groupMemberFallback');
        const inserted = await window.DataLayer.shareWorkoutToGroup(
          groupState.group.id,
          authState.user.id,
          senderName,
          lastSessionUuidMap[s.id] || null,
          summaryPayload
        );
        if (inserted) appendFeedItem(inserted, false);
      } catch (err) {
        showToast(tr('notShared'));
        console.error('shareWorkoutToGroup error:', err);
      }
    }
  });
}

function formatBestSetTag(best, mult) {
  if (!best || (!best.w && !best.r)) return '';
  const txt = best.w
    ? (mult === 2 ? `${best.w} kg (2×) × ${best.r}` : `${best.w}×${best.r}`)
    : String(best.r);
  return tr('bestTag', { v: txt });
}

function updateActiveVolumeDOM() {
  if (!active) return;
  const volCard = $('.vol-card[data-total-sets]');
  let totalSets = volCard ? Number(volCard.dataset.totalSets) : NaN;
  if (!Number.isFinite(totalSets)) {
    totalSets = getActiveExercises(active).reduce((sum, ex) => sum + (Number(ex.sets) || 0), 0);
  }
  const st = sessionStats(active);
  const pct = totalSets ? Math.min(100, Math.round((st.sets / totalSets) * 100)) : 0;
  const setsEl = $('#s-sets'), volEl = $('#s-vol'), fillEl = $('#a-fill');
  if (setsEl) setsEl.textContent = tr('setsProgress', { sets: st.sets, total: totalSets, ex: st.ex });
  if (volEl) volEl.textContent = fmtNum(st.vol);
  if (fillEl) fillEl.style.width = pct + '%';
}

function exerciseCard(ex) {
  const cur = active.sets[ex.id] || [];
  const curMult = getSessionExMult(active, ex.id);
  const isDouble = curMult === 2;
  const prevMeta = lastSetsMeta(active.dayId, ex.id);
  const prev = prevMeta ? prevMeta.sets : null;
  const prevMult = prevMeta ? prevMeta.weightMult : 1;
  const best = bestSet(ex.id, curMult);
  let rows = '';
  cur.forEach((c, i) => {
    const p = prev && (prev[i] || prev[prev.length - 1]);
    const done = window.DataLayer.validSet(c);
    const pr = done && isSetPR(num(c.w) || 0, num(c.r) || 0, best);
    rows += `<div class="set ${done ? 'done' : ''}${pr ? ' is-pr' : ''}" data-i="${i}">
      <span class="n">${i + 1}</span>
      <input class="w" inputmode="decimal" placeholder="kg" value="${esc(c.w)}" aria-label="kg">
      <span class="x">×</span>
      <div class="set-r-wrap"><input class="r" inputmode="numeric" placeholder="${esc(p && p.r ? p.r : tr('repsShort'))}" value="${esc(c.r)}" aria-label="${tr('repsAria')}"><span class="set-pr-badge" title="${tr('prLabel')}" aria-label="PR">PR</span></div></div>`;
  });
  let last;
  if (prev) {
    const top = topReps(ex.reps);
    const hit = prev.length >= ex.sets && prev.slice(0, ex.sets).every(x => (num(x.r) || 0) >= top);
    const prLabel = formatBestSetTag(best, curMult);
    const prTxt = `<span class="pr-tag" data-pr-tag="${esc(ex.id)}">${esc(prLabel)}</span>`;
    const prevStr = prev.map(x => {
      if (!x.w) return x.r;
      return prevMult === 2 ? `${x.w} kg (2×) × ${x.r}` : `${x.w}×${x.r}`;
    }).join(' · ');
    last = `<div class="last">${tr('lastLine', { v: esc(prevStr) })}${prTxt}${hit ? '<br><span class="up">' + IC.trend + tr('upHint') + '</span>' : ''}</div>`;
  } else {
    last = `<div class="last">${tr('firstTimeHint')}</div>`;
  }
  const canRemove = isFreeSession(active) || !!ex.isExtra;
  return `<div class="card" data-ex="${esc(ex.id)}">
    <div class="ex-head">
      <h3>${esc(ex.name)}</h3>
      <div class="ex-head-right">
        <button type="button" class="mult-toggle${isDouble ? ' active' : ''}" data-mult-toggle="${esc(ex.id)}" aria-pressed="${isDouble ? 'true' : 'false'}" title="${esc(tr('multToggleTitle'))}">2×</button>
        <span class="chip ${ex.type}">${ex.sets} × ${esc(ex.reps)}</span>
        ${canRemove ? `<button type="button" class="ex-remove-btn" data-ex-remove="${esc(ex.id)}" aria-label="${esc(tr('exRemoveAria'))}" title="${esc(tr('exRemoveAria'))}">✕</button>` : ''}
      </div>
    </div>
    <div class="mult-hint${isDouble ? '' : ' hidden'}" data-mult-hint="${esc(ex.id)}">${esc(tr('multHint'))}</div>
    ${ex.note ? `<p class="note">${esc(ex.note)}</p>` : ''}${last}
    <div class="set-cols">
      <span>#</span>
      <span class="set-kg-head${isDouble ? ' active' : ''}" data-mult-kg-head="${esc(ex.id)}">${esc(tr(isDouble ? 'kgDoubleCol' : 'kgCol'))}</span>
      <span></span>
      <span>${esc(tr('repsCol'))}</span>
    </div>
    ${rows}</div>`;
}

function renderOnboarding() {
  const recCards = STARTER_TEMPLATES.map(tpl => {
    const p = buildTemplateProgram(tpl);
    const totalSets = p.days.reduce((s, d) => s + d.exercises.reduce((a, x) => a + x.sets, 0), 0);
    const tName = lang === 'en' ? (tpl.nameEn || tpl.name) : tpl.name;
    const tTag = lang === 'en' ? (tpl.tagEn || tpl.tag) : tpl.tag;
    const tDesc = lang === 'en' ? (tpl.descEn || tpl.desc) : tpl.desc;
    const dayChips = p.days.map(d => `<span class="onb-chip">${esc(d.name)}</span>`).join('');
    return `<div class="onb-card">
      <div class="onb-top">
        <div>
          <b>${esc(tName)}</b>
          <div class="onb-meta">${tr('daysCount', { n: p.days.length })} · ${tr('setsPerCycle', { n: totalSets })}</div>
        </div>
        ${tTag ? `<span class="onb-badge">${esc(tTag)}</span>` : ''}
      </div>
      ${tDesc ? `<p class="onb-desc">${esc(tDesc)}</p>` : ''}
      <div class="onb-days">${dayChips}</div>
      <button type="button" class="btn sm" data-onb-tpl="${tpl.key}">${IC.play}${tr('onbPickBtn')}</button>
    </div>`;
  }).join('');

  const aiSection = authState.authenticated
    ? renderAiGeneratorCard({ onboarding: true })
    : `<div class="bcard">
        <div class="ai-title-wrap" style="margin-bottom:8px">
          <div class="ai-icon">${IC.spark}</div>
          <div>
            <div class="ai-title">${tr('onbAiGuestTitle')}</div>
            <div class="ai-meta">${tr('onbAiGuestDesc')}</div>
          </div>
        </div>
        <button type="button" class="btn sm" id="go-onb-ai-login" style="margin-top:8px">${IC.spark}${tr('onbAiLoginBtn')}</button>
      </div>`;

  return topbar(tr('onbTitle'), tr('onbSub')) + `
    <div class="bcard onb-hero">
      <h2>${tr('onbHeroTitle')}</h2>
      <p>${tr('onbHeroDesc')}</p>
    </div>
    <div class="sec-head"><h2>${tr('onbRecHead')}</h2><span>${STARTER_TEMPLATES.length}</span></div>
    <div class="onb-list">${recCards}</div>
    <div class="sec-head"><h2>${tr('onbAiHead')}</h2><span>AI</span></div>
    ${aiSection}
    <button type="button" class="btn sec" id="onb-custom" style="margin-top:12px">${IC.plus}${tr('onbManualBtn')}</button>`;
}

function getPendingSorenessSession() {
  const now = Date.now();
  return getSortedSessions().find(s => {
    if (s.sorenessLoggedAt) return false;
    const age = (now - Date.parse(s.createdAt || (s.date + 'T12:00:00'))) / 3600000;
    return age >= 12 && age <= 48;
  }) || null;
}

function sorenessCardHTML() {
  const sess = getPendingSorenessSession();
  if (!sess) return '';
  if (ui.soreness.sessionId !== sess.id) {
    ui.soreness.sessionId = sess.id;
    ui.soreness.selected = new Set();
    ui.soreness.saving = false;
  }
  const freeSess = isFreeSession(sess);
  const found = freeSess ? null : findDayInAllPrograms(sess.dayId, sess.programId);
  const dayLabel = freeSess
    ? (sess.dayName || tr('freeWorkoutTitle'))
    : ((found && found.day && found.day.name) || sess.dayName || sess.dayId || tr('tabWorkout'));
  const chips = SORENESS_MUSCLES.map(m => {
    const sel = ui.soreness.selected.has(m.key);
    const lbl = lang === 'en' ? m.en : m.tr;
    return `<button type="button" class="sore-chip${sel ? ' selected' : ''}" data-sore-muscle="${m.key}" aria-pressed="${sel ? 'true' : 'false'}">${esc(lbl)}</button>`;
  }).join('');

  return `<section class="bcard sore-card" aria-label="${esc(tr('soreTitle', { day: dayLabel }))}">
    <div class="sore-head">
      <p class="bcard-title">${esc(tr('soreTitle', { day: dayLabel }))}</p>
      <p class="bcard-sub">${esc(tr('soreSub'))}</p>
    </div>
    <div class="sore-chips">${chips}</div>
    <div class="sore-actions">
      <button type="button" class="btn sm" id="sore-save"${ui.soreness.saving || ui.soreness.selected.size === 0 ? ' disabled' : ''}>${IC.check}${esc(tr('soreSave'))}</button>
      <button type="button" class="btn sm sec" id="sore-none"${ui.soreness.saving ? ' disabled' : ''}>${esc(tr('soreNone'))}</button>
    </div>
  </section>`;
}

async function saveSorenessCheckin(muscles) {
  const sess = getPendingSorenessSession();
  if (!sess || ui.soreness.saving) return;
  const list = Array.isArray(muscles) ? [...new Set(muscles.map(String).filter(Boolean))] : [];
  const loggedAt = new Date().toISOString();

  ui.soreness.saving = true;
  render();

  const prior = {soreMuscles:sess.soreMuscles, sorenessLoggedAt:sess.sorenessLoggedAt};
  sess.soreMuscles = list;
  sess.sorenessLoggedAt = loggedAt;
  invalidateSessionCaches();
  if (!saveSessions()) {
    Object.assign(sess,prior);
    ui.soreness.saving = false;
    render();
    return;
  }

  if (authState.authenticated && authState.user && window.DataLayer) {
    try {
      await window.DataLayer.saveSessionSoreness(authState.user.id, sess.id, list, loggedAt);
    } catch (err) {
      console.error('saveSessionSoreness error:', err);
      if (!pendingSaves.includes(sess.id)) pendingSaves.push(sess.id);
      saveQueue();
    }
  } else {
    if (!pendingSaves.includes(sess.id)) pendingSaves.push(sess.id);
    saveQueue();
  }

  ui.soreness.saving = false;
  ui.soreness.selected = new Set();
  showToast(list.length > 0 ? tr('soreSavedToast') : tr('soreNoneToast'));
  render();
}

function capWordLocale(w) {
  const s = String(w || '').trim();
  if (!s) return '';
  return s[0].toLocaleUpperCase(lang === 'en' ? 'en-US' : 'tr-TR') + s.slice(1);
}

function formatShortDayFocus(day) {
  if (!day) return '';
  let raw = String(day.focus || '').trim();
  if (!raw) {
    const nm = String(day.name || '').trim();
    if (!nm || /^(\d+\.\s*G[üu]n|Day\s*\d+)$/i.test(nm)) return '';
    raw = nm;
  }
  const slashHead = raw.split('/')[0].trim();
  const parts = slashHead.split(/[·•,+|]+/).map(s => s.trim()).filter(Boolean);
  if (parts.length >= 2) {
    const w1 = parts[0].split(/\s+/)[0];
    const w2 = parts[1].split(/\s+/)[0];
    return `${capWordLocale(w1)} · ${capWordLocale(w2)}`;
  }
  const words = (parts[0] || slashHead).split(/\s+/).filter(Boolean).slice(0, 2);
  return words.map(capWordLocale).join(' ');
}

function renderWorkout() {
  const progObj = currentProgramObj();
  if ((!active && (!onboarded || programs.length === 0)) || !progObj) {
    return renderOnboarding();
  }
  const prog = progObj.program;

  if (active && ui.inSession) {
    const free = isFreeSession(active);
    const day = free ? null : (dayById(active.dayId) || prog.days[0]);
    const exList = getActiveExercises(active);
    const totalSets = exList.reduce((sum, ex) => sum + (Number(ex.sets) || 0), 0);
    const st = sessionStats(active);
    const pct = totalSets ? Math.min(100, Math.round((st.sets / totalSets) * 100)) : 0;
    const backBtn = `<button type="button" class="circle-btn" id="back-home" aria-label="${tr('backAria')}" title="${tr('backBtnTitle')}">${IC.back}</button>`;
    const restActive = !!(active.restStartedAt && Number(active.restStartedAt) > 0);
    const restVal = restActive ? formatElapsed(active.restStartedAt) : '00:00';
    const restTitle = restActive ? tr('restResetTitle') : tr('restStartTitle');
    const activeNote = String(active.note || '');
    const hasActiveNote = activeNote.trim().length > 0;
    const notePreview = hasActiveNote ? activeNote.trim().replace(/\s+/g, ' ') : '';
    const noteBoxHtml = `<div class="sess-note-box${hasActiveNote ? ' has-note' : ''}${ui.activeNoteOpen ? ' open' : ''}">
      <button type="button" class="sess-note-toggle" id="active-note-toggle" aria-expanded="${ui.activeNoteOpen ? 'true' : 'false'}">
        <span class="sess-note-left">
          <span class="sess-note-dot" aria-hidden="true"></span>
          <span class="sess-note-label">${tr('activeNoteLabel')}</span>
          ${!ui.activeNoteOpen && notePreview ? `<span class="sess-note-preview" id="active-note-preview">${esc(notePreview)}</span>` : ''}
        </span>
        <span class="sess-note-chev" aria-hidden="true">${IC.chevD}</span>
      </button>
      ${ui.activeNoteOpen ? `<div class="sess-note-body">
        <textarea class="inp sess-note-ta" id="active-note-input" rows="2" maxlength="300" placeholder="${esc(tr('modalNotePh'))}">${esc(activeNote)}</textarea>
        <div class="sess-note-meta">
          <span class="sess-note-hint">${tr('activeNoteAutoSaved')}</span>
          <span class="sess-note-count" id="active-note-count">${activeNote.length}/300</span>
        </div>
      </div>` : ''}
    </div>`;
    const headTitle = free ? tr('freeWorkoutTitle') : ((day && day.name) || active.dayId);
    const headSub = free ? tr('freeWorkoutSub') : ((day && day.focus) || progObj.name);
    const bodyHtml = free && exList.length === 0
      ? `<div class="sess-empty-card">
          <h3>${esc(tr('freeEmptyTitle'))}</h3>
          <p>${esc(tr('freeEmptySub'))}</p>
          <button type="button" class="btn sm lime" data-open-ex-picker="free">${IC.plus}${esc(tr('addExBtn'))}</button>
        </div>`
      : `${exList.map(exerciseCard).join('')}
        <button type="button" class="btn sec sess-add-ex-btn" data-open-ex-picker="${free ? 'free' : 'session'}">${IC.plus}${esc(tr('addExBtn'))}</button>`;
    return `<div class="sess-sticky-head">` +
      topbar(esc(headTitle), `${esc(headSub)} · <span class="sess-timer" id="sess-timer">${formatElapsed(active.startedAt)}</span>`, { leftBtn: backBtn }) +
      `<div class="sess-vol-row">
        <div class="vol-card" data-total-sets="${totalSets}">
          <div class="vol-fill" id="a-fill" style="width:${pct}%"></div>
          <div class="vol-left">
            <div class="vol-title">${tr('workoutVol')}</div>
            <div class="vol-sub" id="s-sets">${tr('setsProgress', { sets: st.sets, total: totalSets, ex: st.ex })}</div>
          </div>
          <div class="vol-right"><span class="vol-num" id="s-vol">${fmtNum(st.vol)}</span><span class="vol-unit">kg</span></div>
        </div>
        <button type="button" class="rest-pill${restActive ? ' active' : ''}" id="rest-timer-btn" title="${esc(restTitle)}">
          <span class="rest-pill-head"><span class="rest-dot" aria-hidden="true"></span><span>${esc(tr('restLabel'))}</span></span>
          <span class="rest-val" id="rest-timer">${restVal}</span>
        </button>
      </div>` +
    `</div>
      <div class="desk-sess-grid">
        <div class="desk-sess-exercises">${noteBoxHtml}${bodyHtml}</div>
        <div class="desk-sess-actions">
          <button type="button" class="btn big" id="finish">${IC.check}${tr('finishBtn')}</button>
          <button type="button" class="btn danger" id="cancel">${IC.close}${tr('cancelBtn')}</button>
        </div>
      </div>`;
  }

  const next = nextDayId();
  const days = prog.days;
  const isFreeSelected = ui.dayId === FREE_DAY_ID;
  const selected = isFreeSelected ? null : (dayById(ui.dayId) || days[0]);
  const today = todayISO();
  const todayWalk = findWalk(today);
  const todayWalkTag = formatWalkTag(todayWalk);

  let resumeBar = '';
  if (active) {
    const aFree = isFreeSession(active);
    const found = aFree ? null : findDayInAllPrograms(active.dayId, active.programId);
    const aDayName = aFree ? tr('freeWorkoutTitle') : (found ? found.day.name : active.dayId);
    const aTotal = getActiveExercises(active).reduce((sum, ex) => sum + (Number(ex.sets) || 0), 0);
    const aSt = sessionStats(active);
    resumeBar = `<button type="button" class="resume-bar" id="resume-active">
      <div class="resume-left">
        <span class="live-dot"></span>
        <div><b>${tr('activeResumeTitle', { name: esc(aDayName) })}</b><small>${tr('activeResumeSets', { done: aSt.sets, total: aTotal ? ' / ' + aTotal : '' })}</small></div>
      </div>
      <span class="resume-cta">${tr('resumeWord')}</span>
    </button>`;
  }

  const gridCols = days.length === 1 ? 'c1' : (days.length === 2 || days.length === 4 ? 'c2' : 'c3');
  const dayTiles = days.map((d, idx) => {
    const isSel = !isFreeSelected && d.id === selected.id;
    const isNext = d.id === next;
    const setsCount = d.exercises.reduce((s, ex) => s + ex.sets, 0);
    const focusTag = formatShortDayFocus(d);
    return `<button type="button" class="day-tile ${isSel ? 'selected' : ''}" data-day="${esc(d.id)}" aria-pressed="${isSel}" title="${esc(d.name)}">
      <div class="day-num">${idx + 1}</div>
      ${focusTag ? `<div class="day-focus">${esc(focusTag)}</div>` : ''}
      <div class="day-tile-meta">${isNext ? `<span class="next-tag">${tr('nextTag')}</span>` : `${setsCount} ${tr('setsWord')}`}</div>
    </button>`;
  }).join('');

  const freeTile = `<button type="button" class="day-tile free-day-tile${isFreeSelected ? ' selected' : ''}" data-day="${FREE_DAY_ID}" aria-pressed="${isFreeSelected ? 'true' : 'false'}" title="${esc(tr('freeWorkoutTitle'))}">
    <div class="day-num free-day-icon" aria-hidden="true">✦</div>
    <div class="free-day-body">
      <div class="free-day-title">${esc(tr('freeWorkoutTitle'))}</div>
      <div class="free-day-sub">${esc(tr('freeWorkoutSub'))}</div>
    </div>
    <span class="free-day-pill">${esc(tr('freeWorkoutPill'))}</span>
  </button>`;

  const isSelectedActive = isFreeSelected
    ? !!(active && isFreeSession(active))
    : !!(active && !isFreeSession(active) && active.dayId === selected.id && (!active.programId || active.programId === progObj.id));
  const selBtnName = isFreeSelected ? tr('freeWorkoutPill') : selected.name;
  const mainBtnLabel = isSelectedActive
    ? `${IC.play}${tr('resumeBtn', { name: esc(selBtnName) })}`
    : `${IC.play}${tr('startBtn', { name: esc(selBtnName) })}`;

  const walkBtnLabel = todayWalk
    ? `${tr('walkDoneBtn')}${todayWalkTag ? ' · ' + todayWalkTag : ''}`
    : tr('walkAddBtn');
  const walkBtn = `<button type="button" class="btn walk-btn${todayWalk ? ' done' : ''}" id="walk-today">
    ${todayWalk ? IC.check : IC.walk}${esc(walkBtnLabel)}
  </button>`;

  const totalSetsSel = selected ? selected.exercises.reduce((s, ex) => s + ex.sets, 0) : 0;
  const preview = selected
    ? selected.exercises.map(ex =>
        `<div class="ex-row"><span class="ex-row-name">${esc(ex.name)}</span><span class="ex-row-meta">${ex.sets} × ${esc(ex.reps)}</span></div>`
      ).join('')
    : '';

  const mobExSectionHtml = selected
    ? `<div class="mob-ex-section">
        <button type="button" class="mob-ex-toggle" data-toggle-day-ex="1" aria-expanded="${ui.dayExercisesOpen ? 'true' : 'false'}">
          <span class="mob-ex-toggle-txt">
            <b>${esc(selected.name)} ${esc(tr('dayExercisesWord'))}</b>
            <span class="mob-ex-toggle-meta">· ${selected.exercises.length} ${esc(tr('exercisesShort'))} (${totalSetsSel} ${esc(tr('setsWord'))})</span>
          </span>
          <span class="mob-ex-chev" aria-hidden="true">${ui.dayExercisesOpen ? IC.chevU : IC.chevD}</span>
        </button>
        ${ui.dayExercisesOpen ? `<div class="mob-ex-body">${preview}</div>` : ''}
      </div>`
    : '';

  const deskWkListHtml = selected
    ? `<div class="sec-head"><h2>${esc(selected.name)}${selected.focus ? ' · ' + esc(selected.focus) : ''}</h2><span>${totalSetsSel} ${tr('setsWord')}</span></div>
       <div class="list-card">${preview}</div>`
    : `<div class="sec-head"><h2>${esc(tr('freeWorkoutTitle'))}</h2><span>${esc(tr('freeWorkoutPill'))}</span></div>
       <div class="list-card"><div class="empty">${esc(tr('freeDeskHint'))}</div></div>`;

  const vol7 = volumeSince(7);
  const volTarget = Math.max(12000, vol7);
  const volPct = vol7 > 0 ? Math.max(12, Math.min(100, Math.round((vol7 / volTarget) * 100))) : 0;

  const volBar = `<div class="vol-card">
    <div class="vol-fill" style="width:${volPct}%"></div>
    <div class="vol-left">
      <div class="vol-title">${tr('weeklyVol')}</div>
      <div class="vol-sub">${tr('last7Days')}</div>
    </div>
    <div class="vol-right"><span class="vol-num">${fmtNum(vol7)}</span><span class="vol-unit">kg</span></div>
  </div>`;

  const subTitle = programs.length > 1 ? progObj.name : null;

  return topbar(tr('tabWorkout'), subTitle ? esc(subTitle) : null) +
    `<div class="desk-workout-grid">
      <div class="desk-wk-controls">
        ${resumeBar}
        ${sorenessCardHTML()}
        <div class="start-panel">
          <div class="day-grid ${gridCols}">${dayTiles}</div>
          ${freeTile}
          <button type="button" class="btn big lime" id="start">${mainBtnLabel}</button>
          ${mobExSectionHtml}
        </div>
        <div class="action-stack">${walkBtn}</div>
      </div>
      <div class="desk-wk-list">
        ${deskWkListHtml}
      </div>
      <div class="desk-wk-coach">
        ${aiCardHTML()}
        ${volBar}
      </div>
    </div>`;
}

/* ================= GEÇMİŞ ================= */
async function replaceHistoryRow(original, replacement) {
  const key = String(original.id);
  await window.WorkoutJournal.locked(() => {
    const disk = store.get('at2_sessions',sessions);
    const index = disk.findIndex(row => String(row.id) === key);
    if (index === -1 || JSON.stringify(disk[index]) !== JSON.stringify(original)) {
      throw new Error(window.HistoryTools.conflict(lang));
    }
    const next = disk.slice();
    const saves = new Set(store.get('at2_pending_saves',pendingSaves).map(String));
    const deletes = new Set(store.get('at2_pending_deletes',pendingDeletes).map(String));
    if (replacement) {
      next[index] = replacement;
      saves.add(key);
      deletes.delete(key);
    } else {
      next.splice(index,1);
      saves.delete(key);
      deletes.add(key);
    }
    window.WorkoutJournal.write({
      at2_pending_saves:[...saves], at2_pending_deletes:[...deletes], at2_sessions:next
    });
    pendingSaves = [...saves];
    pendingDeletes = [...deletes];
    sessions = next;
    invalidateSessionCaches();
  });
  ui.open = replacement ? key : null;
  ui.dayId = nextDayId();
  render();
  void syncWithDb().then(() => refreshMyRankSilent());
}
function renderHistory() {
  const list = getSortedSessions();
  const vol30 = volumeSince(30);
  const calHtml = calendarCardHTML();
  const statsRow = `<div class="bento-2">
    <div class="bcard">
      <div class="stat-num">${list.length}</div>
      <div class="bcard-title">${tr('tabWorkout')}</div>
      <div class="bcard-sub">${tr('walkDaysSub', { n: walks.length })}</div>
    </div>
    <div class="bcard">
      <div class="stat-num">${fmtNum(vol30)}<small>kg</small></div>
      <div class="bcard-title">${tr('totalVol')}</div>
      <div class="bcard-sub">${tr('last30Days')}</div>
    </div>
  </div>`;

  if (!list.length && !walks.length) {
    return topbar(tr('tabHistory')) +
      `<div class="desk-split">
        <div class="desk-col-side">${calHtml}${statsRow}</div>
        <div class="desk-col-main"><div class="bcard"><div class="empty">${tr('noHistory')}</div></div></div>
      </div>`;
  }

  const walkByDate = new Map(walks.map(w => [w.date, w]));
  const sessionDateSet = new Set(list.map(s => s.date));

  let timeline = [];
  list.forEach(s => timeline.push({ kind: 'session', date: s.date, session: s }));
  walks.forEach(w => {
    if (!sessionDateSet.has(w.date)) timeline.push({ kind: 'walk', date: w.date, walk: w });
  });
  timeline.sort((a, b) => {
    const cmp = b.date.localeCompare(a.date);
    if (cmp !== 0) return cmp;
    if (a.kind !== b.kind) return a.kind === 'session' ? -1 : 1;
    return Number(b.session?.id || 0) - Number(a.session?.id || 0);
  });

  timeline = window.HistoryTools.filter(timeline,ui.historyFilter);
  const filters = window.HistoryTools.controls(list,timeline,ui.historyFilter,lang,esc,exName);
  const limit = ui.historyLimit || 30;
  const items = timeline.slice(0,limit).map(entry => {
    if (entry.kind === 'walk') {
      const w = entry.walk;
      const wTag = formatWalkTag(w);
      return `<div class="hist-item">
        <div class="hist-top">
          <div class="hist-badge walk-badge">${IC.walk}</div>
          <div class="hist-meta">
            <div class="hist-meta-top"><b>${fmtDate(w.date)} · ${esc(tr('walkHistTitle'))}</b>${wTag ? `<span class="walk-meta-pill">${esc(wTag)}</span>` : ''}</div>
            <div class="mini">${esc(wTag || tr('walkMarkedSub'))}</div>
          </div>
          <button type="button" class="ghost" data-openwalk="${w.date}">${tr('editWalk')}</button>
        </div>
      </div>`;
    }

    const s = entry.session;
    const freeSess = isFreeSession(s);
    const found = freeSess ? null : findDayInAllPrograms(s.dayId, s.programId);
    const day = found ? found.day : null;
    const idx = found ? found.idx : -1;
    const st = sessionStats(s);
    const key = String(s.id);
    const isPending = pendingSaves.includes(key);
    const isOpen = ui.open === key;
    const fMeta = s.fatigue ? getFatigueMeta(s.fatigue) : null;
    const fatBadge = fMeta ? `<span class="fat-pill ${fMeta.cls}">${fMeta.label}</span>` : '';
    const sameDayWalk = walkByDate.get(s.date) || null;
    const sameDayWalkTag = formatWalkTag(sameDayWalk);
    const walkPill = sameDayWalk
      ? `<span class="walk-meta-pill">${esc(tr('legWalk'))}${sameDayWalkTag ? ' · ' + esc(sameDayWalkTag) : ''}</span>`
      : '';

    let det = '';
    if (isOpen) {
      const order = (day ? day.exercises.map(e => e.id) : []).filter(id => s.sets[id]);
      Object.keys(s.sets).forEach(id => { if (!order.includes(id)) order.push(id); });
      det = '<div class="hist-det">' +
        (s.notes ? `<div class="hist-note"><b>${tr('noteLabel')}</b> ${esc(s.notes)}</div>` : '') +
        order.map(id => {
          const arr = s.sets[id]; if (!arr || !arr.length) return '';
          const mult = getSessionExMult(s, id);
          const formatted = arr.map(x => {
            if (!x.w) return x.r;
            return mult === 2 ? `${x.w} kg (2×) × ${x.r}` : `${x.w}×${x.r}`;
          }).join(' · ');
          return `<div><b>${esc(s.exerciseNames?.[id] || exName(id))}</b>: ${esc(formatted)}</div>`;
        }).join('') +
        `<button type="button" class="ghost edit-sess" data-key="${esc(key)}">${window.HistoryTools.editLabel(lang)}</button>
        <button type="button" class="ghost danger del-sess"  data-key="${esc(key)}">${IC.trash}${tr('delSessBtn')}</button></div>`;
    }
    return `<div class="hist-item" data-hist-id="${esc(key)}">
      <div class="hist-top">
        ${freeSess ? '<div class="hist-badge free-badge">✦</div>' : `<div class="hist-badge">${idx >= 0 ? idx + 1 : '•'}</div>`}
        <div class="hist-meta">
          <div class="hist-meta-top"><b>${fmtDate(s.date)} · ${esc(freeSess ? (s.dayName || tr('freeWorkoutTitle')) : (s.dayName || (day ? day.name : s.dayId)))}</b>${fatBadge}${walkPill}</div>
          <div class="mini">${st.sets} ${tr('setsWord')} · ${fmtNum(st.vol)} kg${s.dur ? ' · ' + s.dur + ' ' + tr('minUnit') : ''}${isPending ? ' · ' + tr('pendingTag') : ''}</div>
        </div>
        <button type="button" class="ghost toggle-hist" aria-label="${tr('detailLabel')} ${fmtDate(s.date)}" aria-expanded="${isOpen}" data-key="${esc(key)}">${isOpen ? IC.chevU : IC.chevD}</button>
      </div>${det}
    </div>`;
  }).join('');

  return topbar(tr('tabHistory')) +
    `<div class="desk-split">
      <div class="desk-col-side">${calHtml}${statsRow}</div>
      <div class="desk-col-main">${filters}<div class="sec-head"><h2>${tr('recordsTitle')}</h2><span>${timeline.length}</span></div>${items}
        ${timeline.length > limit ? `<button type="button" class="btn sec" id="history-more">${tr('moreRows')}</button>` : ''}</div>
    </div>`;
}

/* ================= GRUP (TEK AKIŞLI SOHBET) ================= */
function renderGroup() {
  if (!window.GroupChatUI) {
    return topbar(tr('tabGroup')) + `<div class="bcard"><p class="bcard-sub">${tr('groupLoading')}</p></div>`;
  }
  const picker = ui.onlineSubView === 'group' && groupState.groups?.length>1
    ? `<label class="fl">${tr('switchGroup')}<select id="group-selector" class="inp">${groupState.groups.map(g =>
      `<option value="${esc(g.id)}" ${g.id === groupState.group?.id ? 'selected' : ''}>${esc(g.name)}</option>`
    ).join('')}</select></label>` : '';
  return picker + window.GroupChatUI.renderGroupTab(buildGroupChatCtx());
}

function refreshGifGridDOM() {
  const body = $('#gif-grid-body');
  if (!body || !window.GroupChatUI || typeof window.GroupChatUI.renderGifGridHtml !== 'function') {
    if (ui.tab === 'group') render();
    return;
  }
  body.innerHTML = window.GroupChatUI.renderGifGridHtml({
    esc,
    tr,
    groupState,
    lang
  });
}

async function loadGifsForDrawer(query) {
  if (!window.DataLayer || !authState.authenticated) return;
  const gen = ++gifSearchGen;
  groupState.gifLoading = true;
  groupState.gifError = '';
  refreshGifGridDOM();
  try {
    const gifs = await window.DataLayer.searchGifs(query);
    if (gen !== gifSearchGen) return;
    groupState.gifResults = Array.isArray(gifs) ? gifs : [];
  } catch (err) {
    if (gen !== gifSearchGen) return;
    groupState.gifResults = [];
    groupState.gifError = (err && err.message) || tr('groupGifErr');
  } finally {
    if (gen === gifSearchGen) {
      groupState.gifLoading = false;
      refreshGifGridDOM();
    }
  }
}

/* ================= AYARLAR ================= */
function renderSettings() {
  const cur = currentProgramObj();
  return topbar(tr('tabSettings')) + `
    <div class="desk-split">
      <div class="desk-col-side">
        <div class="sec-head" style="margin-top:4px"><h2>${tr('langHead')}</h2><span>${lang.toUpperCase()}</span></div>
        <div class="bcard">
          <div class="seg" style="margin-bottom:0">
            <button type="button" class="${lang === 'tr' ? 'active' : ''}" data-lang="tr">Türkçe</button>
            <button type="button" class="${lang === 'en' ? 'active' : ''}" data-lang="en">English</button>
          </div>
        </div>

        <div class="sec-head"><h2>${tr('dbHead')}</h2><span>Supabase</span></div>
        <div class="bcard">
          <div class="db-row"><span>${tr('dbStatus')}</span><b class="db-status-wrap"><span class="db-sdot ${syncStatusMeta().cls}" id="db-status-dot"></span><span id="db-status-text">${esc(dbStatusLabel())}</span></b></div>
          <div class="db-row"><span>${tr('dbSavedWorkouts')}</span><b id="db-count-text">${sessions.length}</b></div>
          <div class="db-row"><span>${tr('dbSavedWalks')}</span><b id="db-walks-text">${walks.length}</b></div>
          <div class="db-row"><span>${tr('dbPending')}</span><b id="db-pending-text">${pendingCount()}</b></div>
          <button type="button" class="btn" id="sync-now">${IC.refresh}${tr('syncNow')}</button>
        </div>
      </div>

      <div class="desk-col-main">
        <div class="sec-head"><h2>${tr('activeJsonHead')}</h2><span>${esc(cur ? cur.name : '-')}</span></div>
        <div class="bcard">
          ${cur ? `<p class="bcard-sub" style="margin:0 0 10px">${tr('activeJsonHint')}</p>
          <textarea class="mono" id="prog-box" aria-label="${tr('activeJsonHead')}">${esc(JSON.stringify(cur.program, null, 1))}</textarea>
          <div class="grid2" style="margin-top:12px">
            <button type="button" class="btn" id="prog-save">${IC.check}${tr('save')}</button>
            <button type="button" class="btn danger" id="prog-reset">${tr('defaultBtn')}</button>
          </div>` : `<p class="bcard-sub" style="margin:0">${tr('settingsNoProg')}</p>`}
        </div>

        <div class="sec-head"><h2>${tr('backupHead')}</h2><span>JSON</span></div>
        <p class="bcard-sub" id="backup-preview">${programs.length} ${lang==='tr'?'program':'programs'} · ${sessions.length} ${tr('tabWorkout')} · ${tr('walkDaysSub',{n:walks.length})}</p>
        <div class="bcard">
          <button type="button" class="btn sec" id="exp">${IC.copy}${tr('copyAllJson')}</button>
          <button type="button" class="btn sec" id="export-file" style="margin-top:10px">${tr('exportJson')}</button>
          <textarea class="mono hidden" id="exp-box"  readonly></textarea>
          <textarea class="mono" id="imp-box" placeholder="${tr('impPlaceholder')}" style="margin-top:12px;min-height:110px"></textarea>
          <button type="button" class="btn sec" id="imp" style="margin-top:10px">${tr('impBtn')}</button>
        </div>
        <p class="foot-note">${tr('footNote')} · GymBr0 <span data-build>20261216.1</span></p>
      </div>
    </div>`;
}

/* ================= PROFİL & PROGRAM OLUŞTURUCU ================= */
function openProgramEditor(progObj) {
  if (progObj) {
    ui.editingProgram = {
      id: progObj.id,
      isNew: false,
      name: progObj.name,
      description: progObj.description || '',
      days: clone(progObj.program.days),
      error: ''
    };
  } else {
    ui.editingProgram = {
      id: 'prog-' + Date.now(),
      isNew: true,
      name: tr('newProgDefault'),
      description: '',
      days: [
        { id: 'd1', name: tr('dayN', { n: 1 }), focus: '', exercises: [E('bench_press', 'Bench Press', 3, '8-12', 'compound', '')] }
      ],
      error: ''
    };
  }
  render();
  window.scrollTo(0, 0);
}

function renderProgramEditor() {
  const ed = ui.editingProgram;
  const backBtn = `<button type="button" class="circle-btn" id="ed-cancel-top" aria-label="${tr('backAria')}">${IC.back}</button>`;
  const daysHTML = ed.days.map((d, di) => {
    const exHTML = d.exercises.map((ex, ei) => `
      <div class="ed-ex" data-di="${di}" data-ei="${ei}">
        <div class="ed-ex-top">
          <span class="mini" style="font-size:12px;color:var(--sub)">${tr('exN', { n: ei + 1 })}</span>
          <div style="display:flex;gap:6px">
            <button type="button" class="icon-sm ed-ex-up" data-di="${di}" data-ei="${ei}" aria-label="${tr('moveUp')}">↑</button>
            <button type="button" class="icon-sm ed-ex-dn" data-di="${di}" data-ei="${ei}" aria-label="${tr('moveDown')}">↓</button>
            <button type="button" class="icon-sm danger ed-ex-del" data-di="${di}" data-ei="${ei}" aria-label="${tr('delBtn')}">✕</button>
          </div>
        </div>
        <input class="inp ed-ex-name" data-di="${di}" data-ei="${ei}" placeholder="${tr('exNamePh')}" value="${esc(ex.name)}">
        <div class="ed-ex-grid">
          <input class="inp ed-ex-sets" data-di="${di}" data-ei="${ei}" inputmode="numeric" placeholder="${tr('setPh')}" value="${esc(ex.sets)}">
          <input class="inp ed-ex-reps" data-di="${di}" data-ei="${ei}" placeholder="${tr('repsPh')}" value="${esc(ex.reps)}">
          <select class="inp ed-ex-type" data-di="${di}" data-ei="${ei}">
            <option value="compound"${ex.type === 'compound' ? ' selected' : ''}>${tr('compoundOpt')}</option>
            <option value="iso"${ex.type !== 'compound' ? ' selected' : ''}>${tr('isoOpt')}</option>
          </select>
        </div>
        <input class="inp ed-ex-note" data-di="${di}" data-ei="${ei}" placeholder="${tr('notePh')}" value="${esc(ex.note || '')}" style="margin-top:8px;font-size:13.5px">
      </div>
    `).join('');

    return `<div class="ed-day" data-di="${di}">
      <div class="ed-day-top">
        <b>${tr('dayN', { n: di + 1 })}</b>
        <button type="button" class="ghost danger ed-day-del" data-di="${di}">${tr('delDayBtn')}</button>
      </div>
      <div class="grid2">
        <input class="inp ed-day-name" data-di="${di}" placeholder="${tr('dayNamePh')}" value="${esc(d.name)}">
        <input class="inp ed-day-focus" data-di="${di}" placeholder="${tr('focusPh')}" value="${esc(d.focus || '')}">
      </div>
      ${exHTML}
      <button type="button" class="btn sec sm ed-ex-add" data-di="${di}" style="margin-top:8px">${IC.plus}${tr('addExBtn')}</button>
    </div>`;
  }).join('');

  return topbar(ed.isNew ? tr('newProgTitle') : tr('editProgTitle'), esc(ed.name), { leftBtn: backBtn }) + `
    <div class="bcard">
      <label class="fl">${tr('progNameLabel')}
        <input class="inp" id="ed-prog-name" value="${esc(ed.name)}" placeholder="${tr('progNamePh')}">
      </label>
      <label class="fl">${tr('shortDescLabel')}
        <input class="inp" id="ed-prog-desc" value="${esc(ed.description)}" placeholder="${tr('shortDescPh')}">
      </label>
    </div>
    ${daysHTML}
    ${ed.error ? `<p class="msg-err">${esc(ed.error)}</p>` : ''}
    <button type="button" class="btn sec" id="ed-day-add" style="margin-top:10px">${IC.plus}${tr('addDayBtn')}</button>
    <div class="grid2" style="margin-top:12px">
      <button type="button" class="btn" id="ed-save">${IC.check}${tr('save')}</button>
      <button type="button" class="btn danger" id="ed-cancel">${tr('discard')}</button>
    </div>`;
}

function renderAccountCard() {
  if (!authState.configured) {
    return `<div class="bcard">
      <div class="bcard-title">${tr('sbNotConfiguredTitle')}</div>
      <p class="bcard-sub" style="margin-top:6px">${tr('sbNotConfiguredDesc')}</p>
    </div>`;
  }

  if (authState.authenticated && authState.user) {
    const u = authState.user;
    const shownName = profile.displayName || u.name || u.email || tr('athleteFallback');
    const initial = String(shownName).trim().slice(0, 1).toUpperCase() || 'A';
    const subTxt = u.email || tr('linkedAccount');
    return `<div class="bcard">
      <div class="prof-head">
        <div class="avatar">${esc(initial)}</div>
        <div class="prof-meta">
          <b>${esc(shownName)}</b>
          <small>${esc(subTxt)}</small>
        </div>
        <button type="button" class="ghost danger" id="auth-logout">${tr('logoutBtn')}</button>
      </div>
      <label class="fl">${tr('nameLabel')}
        <input class="inp" id="prof-name" placeholder="${tr('namePh')}" value="${esc(profile.displayName)}">
      </label>
      <div class="prof-metrics-grid">
        <label class="fl">${tr('heightLabel')}
          <input class="inp" id="prof-height" type="number" inputmode="numeric" min="100" max="250" placeholder="${tr('heightPh')}" value="${profile.heightCm != null ? esc(profile.heightCm) : ''}">
        </label>
        <label class="fl">${tr('weightLabel')}
          <input class="inp" id="prof-weight" type="number" inputmode="decimal" step="0.1" min="25" max="350" placeholder="${tr('weightPh')}" value="${profile.weightKg != null ? esc(profile.weightKg) : ''}">
        </label>
      </div>
      <label class="fl">${tr('goalLabel')}
        <textarea id="prof-goal" placeholder="${tr('goalPh')}">${esc(profile.goalText)}</textarea>
      </label>
      <label class="privacy-toggle${profile.shareHistoryWithGroup ? ' checked' : ''}" for="prof-share-hist">
        <div>
          <div style="font-size:13.5px;font-weight:600">${tr('shareHistLabel')}</div>
          <span class="toggle-sub">${tr('shareHistSub')}</span>
        </div>
        <input type="checkbox" id="prof-share-hist"${profile.shareHistoryWithGroup ? ' checked' : ''}>
      </label>
      <button type="button" class="btn sm" id="prof-save" style="margin-top:12px">${IC.check}${tr('saveProfileBtn')}</button>
      ${ui.profileMsg ? `<p class="msg-ok">${esc(ui.profileMsg)}</p>` : ''}
    </div>`;
  }

  if (authState.mode === 'reset_pw') {
    return `<div class="bcard">
      <div class="bcard-title">${tr('newPwTitle')}</div>
      ${authState.notice ? `<p class="msg-ok">${esc(authState.notice)}</p>` : ''}
      ${authState.error ? `<p class="msg-err">${esc(authState.error)}</p>` : ''}
      <form id="auth-form" novalidate>
        <label class="fl">${tr('newPwLabel')}
          <input class="inp" type="password" id="auth-new-pw" placeholder="${tr('min6Ph')}" autocomplete="new-password">
        </label>
        <button type="button" class="btn sm" id="auth-update-pw" style="margin-top:12px"${authState.busy ? ' disabled' : ''}>${authState.busy ? tr('saving') : tr('savePwBtn')}</button>
      </form>
    </div>`;
  }

  const segHTML = `<div class="seg">
    <button type="button" class="${authState.mode === 'login' ? 'active' : ''}" data-authmode="login">${tr('loginTab')}</button>
    <button type="button" class="${authState.mode === 'signup' ? 'active' : ''}" data-authmode="signup">${tr('signupTab')}</button>
  </div>`;

  const isRecovery = authState.mode === 'recovery';
  const isSignup = authState.mode === 'signup';

  return `<div class="bcard">
    ${segHTML}
    ${authState.notice ? `<p class="msg-ok" style="margin:0 0 8px">${esc(authState.notice)}</p>` : ''}
    ${authState.error ? `<p class="msg-err" style="margin:0 0 8px">${esc(authState.error)}</p>` : ''}
    <form id="auth-form" novalidate>
      ${isSignup ? `<label class="fl">${tr('yourNameLabel')}<input class="inp" id="auth-name" placeholder="${tr('yourNamePh')}" autocomplete="name" value="${esc(authState.name)}"></label>` : ''}
      <label class="fl">${tr('emailLabel')}
        <input class="inp" type="email" id="auth-email" placeholder="${tr('emailPh')}" autocomplete="email" value="${esc(authState.email)}">
      </label>
      ${!isRecovery ? `<label class="fl">${tr('pwLabel')}
        <input class="inp" type="password" id="auth-pw" placeholder="${isSignup ? tr('min6Ph') : '••••••'}" autocomplete="${isSignup ? 'new-password' : 'current-password'}">
      </label>` : ''}
      <button type="button" class="btn sm" id="${isRecovery ? 'auth-send-rec' : (isSignup ? 'auth-signup' : 'auth-login')}" style="margin-top:12px"${authState.busy ? ' disabled' : ''}>
        ${authState.busy ? tr('wait') : (isRecovery ? tr('sendResetBtn') : (isSignup ? tr('createAccBtn') : tr('loginTab')))}
      </button>
    </form>
    ${!isSignup ? `<div class="auth-links">
      <button type="button" class="link-btn" id="auth-toggle-rec">${isRecovery ? tr('backToLogin') : tr('forgotPw')}</button>
      ${authState.pendingConfirmEmail && !isRecovery ? `<button type="button" class="link-btn" id="auth-resend-confirm">${tr('resendConfirmBtn')}</button>` : ''}
    </div>` : ''}
  </div>`;
}

function renderAiGeneratorCard(opts) {
  const isOnb = !!(opts && opts.onboarding);
  const g = ui.aiGen;
  let previewHTML = '';
  if (g.preview) {
    const daysPreview = g.preview.days.map(d =>
      `<div class="ai-preview-day"><b>${esc(d.name)}${d.focus ? ' · ' + esc(d.focus) : ''}</b>${d.exercises.map(x => `${esc(x.name)} (${x.sets}×${esc(x.reps)})`).join(', ')}</div>`
    ).join('');
    previewHTML = `<div class="ai-preview">
      <label class="fl">${tr('progNameLabel')}
        <input class="inp" id="aigen-name" value="${esc(g.previewName)}">
      </label>
      ${daysPreview}
      <div class="${isOnb ? '' : 'grid2'}" style="margin-top:12px">
        <button type="button" class="btn sm" id="aigen-add-act">${isOnb ? tr('onbStartThis') : tr('aiGenAddAct')}</button>
        ${isOnb ? '' : `<button type="button" class="btn sec sm" id="aigen-add-only">${tr('aiGenAddOnly')}</button>`}
      </div>
      <button type="button" class="btn danger sm" id="aigen-discard" style="margin-top:8px">${tr('discard')}</button>
    </div>`;
  }

  const chipsList = (AI_PROMPT_EXAMPLES[lang] || AI_PROMPT_EXAMPLES.tr)
    .map((ex, idx) => `<button type="button" class="ai-chip${g.prompt === ex.prompt ? ' active' : ''}" data-ai-chip="${idx}">${esc(ex.label)}</button>`)
    .join('');

  return `<div class="bcard">
    <div class="ai-title-wrap" style="margin-bottom:10px">
      <div class="ai-icon">${IC.spark}</div>
      <div>
        <div class="ai-title">${tr('aiGenTitle')}</div>
        <div class="ai-meta">${tr('aiGenSub')}</div>
      </div>
    </div>
    <textarea id="aigen-prompt" placeholder="${tr('aiGenPh')}">${esc(g.prompt)}</textarea>
    <div class="ai-chips-label">${tr('aiGenExamplesLabel')}</div>
    <div class="ai-chips">${chipsList}</div>
    ${g.error ? `<p class="msg-err">${esc(g.error)}</p>` : ''}
    <button type="button" class="btn sm" id="aigen-run" style="margin-top:10px"${g.loading ? ' disabled' : ''}>
      ${IC.spark}${g.loading ? tr('aiGenWait') : tr('aiGenRun')}
    </button>
    ${previewHTML}
  </div>`;
}

function renderProfile() {
  if (ui.editingProgram) return renderProgramEditor();

  const progRows = programs.length
    ? programs.map(p => {
        const isAct = p.id === activeProgramId;
        const totalSets = p.program.days.reduce((s, d) => s + d.exercises.reduce((a, x) => a + x.sets, 0), 0);
        return `<div class="prog-row">
          <div class="prog-row-top">
            <div>
              <b>${esc(p.name)}</b>
              <small>${tr('daysCount', { n: p.program.days.length })} · ${tr('setsPerCycle', { n: totalSets })}${p.description ? ' · ' + esc(p.description) : ''}</small>
            </div>
            ${isAct ? `<span class="active-pill">${tr('activePill')}</span>` : ''}
          </div>
          <div class="prog-btns">
            ${!isAct ? `<button type="button" class="ghost" data-prog-act="${esc(p.id)}">${tr('switchBtn')}</button>` : ''}
            <button type="button" class="ghost" data-prog-edit="${esc(p.id)}">${IC.edit}${tr('editBtn')}</button>
            ${programs.length > 1 ? `<button type="button" class="ghost danger" data-prog-del="${esc(p.id)}">${IC.trash}${tr('delBtn')}</button>` : ''}
          </div>
        </div>`;
      }).join('')
    : `<p class="bcard-sub" style="margin:0">${tr('noProgsYet')}</p>`;

  const tplBtns = STARTER_TEMPLATES.map(tpl => {
    const already = programs.some(p => p.name === (tpl.program.name || tpl.name));
    const tName = lang === 'en' ? (tpl.nameEn || tpl.name) : tpl.name;
    const tSub = lang === 'en' ? (tpl.subtitleEn || tpl.subtitle) : tpl.subtitle;
    return `<button type="button" class="tpl-btn" data-tpl="${tpl.key}">
      <div class="tpl-btn-top"><b>${esc(tName)}</b>${already ? `<span class="tpl-mark">${tr('existsPill')}</span>` : ''}</div>
      <small>${esc(tSub)}</small>
    </button>`;
  }).join('');

  const rankCardHtml = (window.LimeRanks && typeof window.LimeRanks.renderProfileRankCardHtml === 'function')
    ? window.LimeRanks.renderProfileRankCardHtml(getEffectiveMyRank(), {
        lang,
        fmtNum,
        esc,
        globalPos: getMyGlobalPosition(),
        isLocal: !(authState.authenticated && rankState.myRank)
      })
    : '';

  return topbar(tr('tabProfile')) +
    `<div class="desk-split">
      <div class="desk-col-side">${renderAccountCard()}${rankCardHtml}</div>
      <div class="desk-col-main">
        <div class="sec-head"><h2>${tr('myProgs', { n: programs.length })}</h2><button type="button" class="ghost" id="new-prog">${IC.plus}${tr('newBtn')}</button></div>
        <div class="bcard">${progRows}</div>
        <div class="sec-head"><h2>${tr('aiGenHead')}</h2><span>AI</span></div>
        ${renderAiGeneratorCard()}
        <div class="sec-head"><h2>${tr('templatesHead')}</h2><span>${tr('templatesSub')}</span></div>
        <div class="bcard"><div class="tpl-grid">${tplBtns}</div></div>
      </div>
    </div>`;
}

async function openMemberProfile(userId, fromGroupInfo) {
  if (!userId || !authState.authenticated || !window.DataLayer) return;
  const uid = String(userId);
  ui.groupInfoOpen = false;
  ui.memberProfileModal = {
    userId: uid,
    loading: true,
    error: '',
    data: null,
    openSessionId: null,
    openProgDayIdx: null,
    fromGroupInfo: !!fromGroupInfo
  };
  renderModal();
  try {
    const res = await window.DataLayer.fetchMemberProfile(uid, authState.user ? authState.user.id : null);
    if (!ui.memberProfileModal || ui.memberProfileModal.userId !== uid) return;
    const firstSessId = res && res.canViewHistory && Array.isArray(res.sessions) && res.sessions.length
      ? String(res.sessions[0].id)
      : null;
    ui.memberProfileModal = {
      ...ui.memberProfileModal,
      loading: false,
      data: res,
      openSessionId: firstSessId
    };
  } catch (err) {
    if (!ui.memberProfileModal || ui.memberProfileModal.userId !== uid) return;
    ui.memberProfileModal = {
      ...ui.memberProfileModal,
      loading: false,
      error: (err && err.message) || tr('memberProfileErr')
    };
  }
  renderModal();
}

/* ================= MERKEZİ MODAL SCROLL LOCK ================= */
const scrollLockState = {
  locked: false,
  scrollY: 0,
  innerScrolls: []
};
let lockTouchStartY = 0;

function isAnyOverlayOpen() {
  return Boolean(document.querySelector('#modal-root .sheet-bg, #modal-root [role="dialog"], .gif-drawer'));
}

function syncBodyScrollLock() {
  const open = isAnyOverlayOpen();
  const rootEl = document.documentElement;
  const bodyEl = document.body;
  if (!rootEl || !bodyEl) return;

  if (open && !scrollLockState.locked) {
    scrollLockState.scrollY = window.scrollY || window.pageYOffset || 0;
    const saved = [];
    ['#chat-feed', '.grp-desk-aside', '.lb-scroll'].forEach(sel => {
      const el = document.querySelector(sel);
      if (el && el.scrollHeight > el.clientHeight) {
        saved.push({ sel, top: el.scrollTop });
      }
    });
    scrollLockState.innerScrolls = saved;
    bodyEl.style.top = `-${scrollLockState.scrollY}px`;
    rootEl.classList.add('scroll-locked');
    bodyEl.classList.add('scroll-locked');
    scrollLockState.locked = true;
    return;
  }

  if (!open && scrollLockState.locked) {
    rootEl.classList.remove('scroll-locked');
    bodyEl.classList.remove('scroll-locked');
    bodyEl.style.top = '';
    const restoreY = scrollLockState.scrollY;
    const saved = scrollLockState.innerScrolls.slice();
    scrollLockState.locked = false;
    scrollLockState.innerScrolls = [];
    window.scrollTo(0, restoreY);
    saved.forEach(item => {
      const el = document.querySelector(item.sel);
      if (el) el.scrollTop = item.top;
    });
  }
}

document.addEventListener('touchstart', e => {
  if (!scrollLockState.locked) return;
  lockTouchStartY = e.touches && e.touches[0] ? e.touches[0].clientY : 0;
}, { passive: true });

document.addEventListener('touchmove', e => {
  if (!scrollLockState.locked) return;
  const scroller = e.target && e.target.closest
    ? e.target.closest('.sheet, .gif-grid-scroll, .ex-picker-list, .ex-picker-chips, textarea')
    : null;
  if (!scroller) {
    e.preventDefault();
    return;
  }
  if (scroller.classList && scroller.classList.contains('ex-picker-chips')) {
    if (scroller.scrollWidth <= scroller.clientWidth + 1) e.preventDefault();
    return;
  }
  const maxScroll = scroller.scrollHeight - scroller.clientHeight;
  if (maxScroll <= 1) {
    e.preventDefault();
    return;
  }
  const curY = e.touches && e.touches[0] ? e.touches[0].clientY : lockTouchStartY;
  const dy = curY - lockTouchStartY;
  lockTouchStartY = curY;
  if ((scroller.scrollTop <= 0 && dy > 0) || (scroller.scrollTop >= maxScroll - 1 && dy < 0)) {
    e.preventDefault();
  }
}, { passive: false });

if (typeof MutationObserver === 'function') {
  const scrollLockObserver = new MutationObserver(() => {
    syncBodyScrollLock();
  });
  const mRootEl = $('#modal-root');
  if (mRootEl) scrollLockObserver.observe(mRootEl, { childList: true });
}

/* ================= ORTAK HAREKET SEÇİCİ ================= */
function getExerciseCatalogSafe() {
  const cat = window.ExerciseCatalog;
  if (cat && Array.isArray(cat.GROUPS) && typeof cat.search === 'function') return cat;
  return {
    GROUPS: [{ id: 'all', tr: 'Tümü', en: 'All' }],
    EXERCISES: [],
    search: () => [],
    getGroupLabel: (g, l) => (g === 'all' ? (l === 'en' ? 'All' : 'Tümü') : String(g || '')),
    findById: () => null
  };
}

function getPickerExistingIds(mode, dayIdx) {
  const set = new Set();
  if (mode === 'editor') {
    const ed = ui.editingProgram;
    const d = ed && ed.days && ed.days[dayIdx];
    if (d && Array.isArray(d.exercises)) {
      d.exercises.forEach(x => { if (x && x.id) set.add(x.id); });
    }
    return set;
  }
  if (active) {
    getActiveExercises(active).forEach(x => { if (x && x.id) set.add(x.id); });
  }
  return set;
}

function openExercisePicker(mode, dayIdx) {
  ui.exercisePicker = {
    mode: mode === 'free' ? 'free' : (mode === 'editor' ? 'editor' : 'session'),
    dayIdx: mode === 'editor' ? dayIdx : undefined,
    query: '',
    group: 'all',
    customName: ''
  };
  renderModal();
}

function renderExercisePickerListData(picker) {
  const cat = getExerciseCatalogSafe();
  const list = cat.search({ query: picker.query || '', group: picker.group || 'all', limit: 200 });
  const existing = getPickerExistingIds(picker.mode, picker.dayIdx);
  if (!list || !list.length) {
    return {
      count: 0,
      html: `<div class="ex-picker-empty">${esc(tr('exPickerEmpty'))}</div>`
    };
  }
  const html = list.map(ex => {
    const isAdded = picker.mode !== 'editor' && existing.has(ex.id);
    const grpLabel = typeof cat.getGroupLabel === 'function' ? cat.getGroupLabel(ex.group, lang) : ex.group;
    const typeLabel = ex.type === 'compound' ? tr('compoundOpt') : tr('isoOpt');
    const eqText = ex.equipment ? String(ex.equipment) : '';
    const metaParts = [grpLabel, eqText, typeLabel].filter(Boolean).join(' · ');
    return `<button type="button" class="ex-picker-item${isAdded ? ' is-added' : ''}" data-ex-pick="${esc(ex.id)}">
      <div class="ex-picker-item-main">
        <div class="ex-picker-item-name">${esc(ex.name)}</div>
        <div class="ex-picker-item-meta">${esc(metaParts)}${ex.doubleWeight === true ? ' <span class="ex-picker-item-badge">2×</span>' : ''}</div>
      </div>
      <span class="ex-picker-item-act">${isAdded ? esc(tr('existsPill')) : '+'}</span>
    </button>`;
  }).join('');
  return { count: list.length, html };
}

function updateExercisePickerListDOM() {
  const picker = ui.exercisePicker;
  if (!picker) return;
  const listEl = $('#ex-picker-list');
  const countEl = $('#ex-picker-count');
  const data = renderExercisePickerListData(picker);
  if (listEl) {
    listEl.innerHTML = data.html;
    listEl.scrollTop = 0;
  }
  if (countEl) countEl.textContent = tr('exPickerCount', { n: data.count });
  document.querySelectorAll('#modal-root .ex-picker-chip[data-ex-group]').forEach(ch => {
    const activeChip = ch.dataset.exGroup === (picker.group || 'all');
    ch.classList.toggle('active', activeChip);
    ch.setAttribute('aria-selected', activeChip ? 'true' : 'false');
  });
}

function addExerciseFromPicker(exMeta) {
  const picker = ui.exercisePicker;
  if (!picker || !exMeta || !exMeta.name) return;
  const cleanName = String(exMeta.name).trim().slice(0, 80);
  if (!cleanName) return;
  const cleanType = exMeta.type === 'compound' ? 'compound' : 'iso';
  const isDouble = exMeta.doubleWeight === true;

  if (picker.mode === 'editor') {
    const ed = ui.editingProgram;
    const d = ed && ed.days && ed.days[picker.dayIdx];
    if (!d) return;
    if (d.exercises.length >= 20) {
      showToast(tr('exLimitReached'));
      return;
    }
    const used = new Set(d.exercises.map(x => x.id));
    let finalId = slugId(exMeta.id || cleanName, 'ex');
    if (used.has(finalId)) {
      let k = 2;
      while (used.has(finalId + '_' + k)) k++;
      finalId = finalId + '_' + k;
    }
    d.exercises.push(E(finalId, cleanName, 3, '8-12', cleanType, '', isDouble));
    ui.exercisePicker = null;
    renderModal();
    render();
    showToast(tr('exAddedToast', { name: cleanName }));
    return;
  }

  if (!active) {
    ui.exercisePicker = null;
    renderModal();
    return;
  }
  const exId = String(exMeta.id || slugId(cleanName, 'ex'));
  if (getActiveExercises(active).some(x => x && x.id === exId)) {
    showToast(tr('exAlreadyAdded'));
    return;
  }
  const exObj = {
    id: exId,
    name: cleanName,
    sets: 3,
    reps: '8-12',
    type: cleanType,
    doubleWeight: isDouble,
    ...(picker.mode === 'session' ? { isExtra: true } : {})
  };
  if (picker.mode === 'free') {
    if (!Array.isArray(active.exercises)) active.exercises = [];
    active.exercises.push(exObj);
  } else {
    if (!Array.isArray(active.extraExercises)) active.extraExercises = [];
    active.extraExercises.push(exObj);
  }
  if (!active.sets || typeof active.sets !== 'object') active.sets = {};
  const prev = lastSets(active.dayId, exObj.id);
  active.sets[exObj.id] = [];
  for (let i = 0; i < 3; i++) {
    const p = prev && (prev[i] || prev[prev.length - 1]);
    active.sets[exObj.id].push({ w: p && p.w !== undefined ? String(p.w) : '', r: '' });
  }
  if (!active.weightMults || typeof active.weightMults !== 'object') active.weightMults = {};
  const mult = resolveInitialExMult(exObj);
  if (mult === 2) active.weightMults[exObj.id] = 2;
  saveActive();
  ui.exercisePicker = null;
  renderModal();
  render();
  showToast(tr('exAddedToast', { name: cleanName }));
}

function handleCustomExerciseAdd() {
  const picker = ui.exercisePicker;
  if (!picker) return;
  const inp = $('#ex-picker-custom-input');
  const raw = (inp ? inp.value : picker.customName) || '';
  const cleanName = raw.trim().slice(0, 80);
  if (!cleanName) {
    if (inp) inp.focus();
    return;
  }
  const id = 'custom_' + slugId(cleanName, 'ex') + '_' + Date.now().toString(36).slice(-4);
  addExerciseFromPicker({ id, name: cleanName, type: 'iso', doubleWeight: false });
}

/* ================= BİTİRME YORGUNLUK MODALI ================= */
function renderModal() {
  const root = $('#modal-root');
  if (!root) return;
  try {
    renderModalContent(root);
  } finally {
    syncBodyScrollLock();
  }
}

function renderModalContent(root) {
  if (ui.exercisePicker) {
    const p = ui.exercisePicker;
    const cat = getExerciseCatalogSafe();
    const groups = Array.isArray(cat.GROUPS) ? cat.GROUPS : [{ id: 'all', tr: 'Tümü', en: 'All' }];
    const chipsHtml = groups.map(g => {
      const gid = typeof g === 'string' ? g : g.id;
      const lbl = typeof cat.getGroupLabel === 'function'
        ? cat.getGroupLabel(gid, lang)
        : (typeof g === 'string' ? g : (lang === 'en' ? (g.en || g.tr || gid) : (g.tr || g.en || gid)));
      const activeChip = gid === (p.group || 'all');
      return `<button type="button" class="ex-picker-chip${activeChip ? ' active' : ''}" role="tab" aria-selected="${activeChip ? 'true' : 'false'}" data-ex-group="${esc(gid)}">${esc(lbl)}</button>`;
    }).join('');
    const listData = renderExercisePickerListData(p);
    const pickerSub = p.mode === 'free'
      ? tr('exPickerSubFree')
      : (p.mode === 'editor' ? tr('exPickerSubEditor') : tr('exPickerSubSession'));
    root.innerHTML = `<div class="sheet-bg" id="sheet-bg">
      <div class="sheet ex-picker-sheet" role="dialog" aria-modal="true" aria-label="${esc(tr('exPickerTitle'))}">
        <div class="ex-picker-top">
          <div class="sheet-head">
            <div>
              <h3>${esc(tr('exPickerTitle'))}</h3>
              <p class="sub">${esc(pickerSub)}</p>
            </div>
            <button type="button" class="circle-btn" id="ex-picker-close" aria-label="${esc(tr('close'))}">${IC.close}</button>
          </div>
          <div class="ex-picker-search-wrap">
            <input class="inp ex-picker-search" id="ex-picker-search" type="search" autocomplete="off" placeholder="${esc(tr('exPickerSearchPh'))}" value="${esc(p.query || '')}">
          </div>
          <div class="ex-picker-count" id="ex-picker-count">${esc(tr('exPickerCount', { n: listData.count }))}</div>
        </div>
        <div class="ex-picker-chips" role="tablist">${chipsHtml}</div>
        <div class="ex-picker-list" id="ex-picker-list">${listData.html}</div>
        <div class="ex-picker-custom">
          <input class="inp" id="ex-picker-custom-input" type="text" maxlength="80" placeholder="${esc(tr('exPickerCustomPh'))}" value="${esc(p.customName || '')}">
          <button type="button" class="btn sm" id="ex-picker-custom-add">${IC.plus}${esc(tr('exPickerCustomAdd'))}</button>
        </div>
      </div>
    </div>`;
    return;
  }
  if (ui.finishModal) {
    const m = ui.finishModal;
    const opts = [1, 2, 3].map(level => {
      const meta = getFatigueMeta(level);
      const sel = m.fatigue === level ? ` sel ${meta.cls}` : '';
      return `<button type="button" class="fatigue-opt${sel}" data-fat="${level}">
        <b>${meta.label}</b>
        <small>${meta.desc}</small>
      </button>`;
    }).join('');

    const shareToggle = groupState.group
      ? `<label class="share-toggle${m.shareToGroup ? ' checked' : ''}" for="finish-share">
          <input type="checkbox" id="finish-share"${m.shareToGroup ? ' checked' : ''}>
          <span>${tr('shareToGroupLabel', { name: esc(groupState.group.name) })}</span>
        </label>`
      : '';

    const stSummary = active ? sessionStats(active) : { sets: 0, vol: 0 };
    root.innerHTML = `<div class="sheet-bg" id="sheet-bg">
      <div class="sheet" role="dialog" aria-modal="true" aria-label="${tr('modalAria')}">
        <h3>${tr('modalTitle')}</h3>
        <div class="finish-summary">${esc(tr('finishSummaryLine', { sets: stSummary.sets, vol: fmtNum(stSummary.vol) }))}</div>
        <p class="sub">${tr('modalSub')}</p>
        <div class="fat-grid">${opts}</div>
        <textarea class="inp finish-note-ta" id="finish-note" rows="2" maxlength="300" placeholder="${esc(tr('modalNotePh'))}">${esc(m.notes)}</textarea>
        ${shareToggle}
        ${groupState.group ? `<label class="share-toggle" id="note-choice" ${m.shareToGroup ? '' : 'hidden'} style="display:${m.shareToGroup ? 'flex' : 'none'}">
          <input type="checkbox" id="finish-share-note"${m.shareNote ? ' checked' : ''}> ${tr('shareNote')}</label>` : ''}
        <div class="grid2" style="margin-top:14px">
          <button type="button" class="btn" id="finish-confirm"${m.fatigue ? '' : ' disabled'}>${IC.check}${tr('save')}</button>
          <button type="button" class="btn sec" id="finish-cancel">${tr('backBtn')}</button>
        </div>
      </div>
    </div>`;
    return;
  }
  if (ui.rankGuideModal && window.LimeRanks && typeof window.LimeRanks.renderRankGuideModalHtml === 'function') {
    const myRank = getEffectiveMyRank();
    root.innerHTML = window.LimeRanks.renderRankGuideModalHtml({
      lang,
      fmtNum,
      esc,
      IC,
      currentTier: myRank ? myRank.rank_tier : 1
    });
    return;
  }
  if (ui.userRankModal && window.LimeRanks && typeof window.LimeRanks.renderUserRankDetailModalHtml === 'function') {
    const m = ui.userRankModal;
    root.innerHTML = window.LimeRanks.renderUserRankDetailModalHtml(m.row, {
      lang,
      fmtNum,
      esc,
      IC,
      globalPos: m.globalPos,
      isMe: !!m.isMe
    });
    return;
  }
  if (ui.memberProfileModal && window.GroupChatUI && typeof window.GroupChatUI.renderMemberProfileModal === 'function') {
    root.innerHTML = window.GroupChatUI.renderMemberProfileModal({
      esc,
      tr,
      fmtNum,
      fmtDate,
      getFatigueMeta,
      IC,
      authState,
      groupState,
      rankState,
      rankByUserId: getRankByUserIdMap(),
      copiedProgIds: copiedProgFeedIds,
      memberProfileModal: ui.memberProfileModal,
      lang
    });
    return;
  }
  if (ui.sharedProgramModal && window.GroupChatUI && typeof window.GroupChatUI.renderSharedProgramDetailModal === 'function') {
    root.innerHTML = window.GroupChatUI.renderSharedProgramDetailModal({
      esc,
      tr,
      IC,
      sharedProgramModal: ui.sharedProgramModal,
      copiedProgIds: copiedProgFeedIds,
      lang
    });
    return;
  }
  if (ui.shareProgramModal && window.GroupChatUI && typeof window.GroupChatUI.renderShareProgramModal === 'function' && groupState.group) {
    root.innerHTML = window.GroupChatUI.renderShareProgramModal({
      esc,
      tr,
      IC,
      programs,
      lang
    });
    return;
  }
  if (ui.groupInfoOpen && window.GroupChatUI && groupState.group) {
    root.innerHTML = window.GroupChatUI.renderGroupInfoModal({
      esc,
      tr,
      IC,
      authState,
      groupState,
      rankState,
      rankByUserId: getRankByUserIdMap(),
      lang
    });
    return;
  }
  if (ui.walkModal) {
    const wm = ui.walkModal;
    const curTempo = (wm.tempo === 'light' || wm.tempo === 'moderate' || wm.tempo === 'high') ? wm.tempo : 'moderate';
    const tempoOpts = [
      { key: 'light', label: tr('walkTempoLight'), sub: tr('walkTempoLightSub') },
      { key: 'moderate', label: tr('walkTempoModerate'), sub: tr('walkTempoModerateSub') },
      { key: 'high', label: tr('walkTempoHigh'), sub: tr('walkTempoHighSub') }
    ].map(opt => {
      const sel = curTempo === opt.key ? ' sel' : '';
      return `<button type="button" class="walk-feel-opt walk-tempo-opt${sel}" data-walk-tempo="${opt.key}"><b>${esc(opt.label)}</b><small>${esc(opt.sub)}</small></button>`;
    }).join('');
    const feelOpts = [
      { key: 'energized', label: tr('walkFeelEnergized') },
      { key: 'normal', label: tr('walkFeelNormal') },
      { key: 'tired', label: tr('walkFeelTired') }
    ].map(opt => {
      const sel = wm.feeling === opt.key ? ` sel ${opt.key}` : '';
      return `<button type="button" class="walk-feel-opt${sel}" data-walk-feel="${opt.key}"><b>${esc(opt.label)}</b></button>`;
    }).join('');

    const shareToggle = groupState.group && authState.authenticated
      ? `<label class="share-toggle${wm.shareToGroup ? ' checked' : ''}" for="walk-share">
          <input type="checkbox" id="walk-share"${wm.shareToGroup ? ' checked' : ''}>
          <span>${tr('shareToGroupLabel', { name: esc(groupState.group.name) })}</span>
        </label>`
      : '';

    root.innerHTML = `<div class="sheet-bg" id="sheet-bg">
      <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(tr('walkModalTitle'))}">
        <div class="sheet-head">
          <div>
            <h3>${esc(tr('walkModalTitle'))}</h3>
            <p class="sub">${esc(tr('walkModalSub', { date: fmtDate(wm.date) }))}</p>
          </div>
          <button type="button" class="circle-btn" id="walk-cancel" aria-label="${esc(tr('close'))}">${IC.close}</button>
        </div>
        <label class="fl" for="walk-dist">${esc(tr('walkDistLabel'))}</label>
        <input class="inp" id="walk-dist" type="number" inputmode="decimal" step="0.1" min="0" max="999" placeholder="${esc(tr('walkDistPh'))}" value="${esc(wm.distanceInput)}">
        <label class="fl" style="margin-top:14px">${esc(tr('walkTempoLabel'))}</label>
        <div class="fat-grid" style="margin-top:6px">${tempoOpts}</div>
        <label class="fl" style="margin-top:14px">${esc(tr('walkFeelLabel'))}</label>
        <div class="fat-grid" style="margin-top:6px">${feelOpts}</div>
        ${shareToggle}
        <div class="${wm.isEdit ? 'grid2' : ''}" style="margin-top:14px">
          <button type="button" class="btn" id="walk-save">${IC.check}${esc(tr('save'))}</button>
          ${wm.isEdit ? `<button type="button" class="btn danger" id="walk-delete" style="margin-top:0">${IC.trash}${esc(tr('walkDelBtn'))}</button>` : ''}
        </div>
      </div>
    </div>`;
    return;
  }
  if (ui.noticeModal) {
    const n = ui.noticeModal;
    root.innerHTML = `<div class="sheet-bg" id="sheet-bg">
      <div class="sheet notice-sheet" role="dialog" aria-modal="true" aria-label="${esc(n.title)}">
        <div class="notice-icon">${IC.check}</div>
        <h3>${esc(n.title)}</h3>
        <p class="sub">${esc(n.message)}</p>
        <button type="button" class="btn" id="notice-ok">${esc(n.cta || tr('okBtn'))}</button>
      </div>
    </div>`;
    return;
  }
  root.innerHTML = '';
}

/* ================= RENDER ROOT ================= */
const view = $('#view');
function render() {
  const y = scrollLockState.locked ? scrollLockState.scrollY : window.scrollY;
  const activeEl = document.activeElement;
  const restoreChatInput = activeEl && activeEl.id === 'chat-input'
    ? { start: activeEl.selectionStart, end: activeEl.selectionEnd }
    : null;
  document.documentElement.lang = lang;
  document.title = 'GymBr0';
  view.innerHTML = ({
    workout: renderWorkout,
    history: renderHistory,
    group: renderGroup,
    settings: renderSettings,
    profile: renderProfile
  })[ui.tab]();
  const isOnlineHub = ui.tab === 'group' && ui.onlineSubView !== 'group';
  document.documentElement.classList.toggle('online-hub-mode', isOnlineHub);
  document.body.classList.toggle('online-hub-mode', isOnlineHub);
  syncBodyScrollLock();
  const navLabels = {
    workout: tr('tabWorkout'),
    history: tr('tabHistory'),
    group: tr('tabGroup'),
    settings: tr('tabSettings'),
    profile: tr('tabProfile')
  };
  document.querySelectorAll('#tabs button[data-tab]').forEach(b => {
    const key = b.dataset.tab;
    b.classList.toggle('active', key === ui.tab);
    if (navLabels[key]) {
      b.setAttribute('aria-label', navLabels[key]);
      const sp = b.querySelector('span:not(.tab-badge)');
      if (sp) sp.textContent = navLabels[key];
    }
  });
  updateGroupNavLabel();
  updateGroupBadge();
  if (ui.tab === 'group' && ui.onlineSubView === 'group' && groupState.group) {
    lastGroupPresenceSig = getGroupPresenceSig();
    bindGroupGifScroll();
  }
  if (!scrollLockState.locked) {
    if (ui.tab === 'group' && ui.onlineSubView === 'group' && groupState.group && groupPinBottomOnOpen) {
      const docH = document.documentElement ? document.documentElement.scrollHeight : 0;
      const bodyH = document.body ? document.body.scrollHeight : 0;
      window.scrollTo(0, Math.max(0, Math.max(docH, bodyH) - window.innerHeight));
      if (window.GroupChatUI) window.GroupChatUI.scrollFeedToBottom({ instant: true });
    } else {
      window.scrollTo(0, y);
    }
  }
  if (restoreChatInput) {
    const nextInp = $('#chat-input');
    if (nextInp) {
      nextInp.focus({ preventScroll: true });
      if (typeof nextInp.setSelectionRange === 'function' && restoreChatInput.start != null) {
        try { nextInp.setSelectionRange(restoreChatInput.start, restoreChatInput.end); } catch {}
      }
    }
  }
  syncSessionTimer();
  updateSidebarSyncUI();
}

async function handleGroupAddMember(rawEmail) {
  if (!groupState.group || groupState.adding || !window.DataLayer) return;
  const em = String(rawEmail || '').trim().toLowerCase();
  groupState.addEmail = em;
  if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
    groupState.addErr = tr('authValidEmail');
    groupState.addMsg = '';
    if (ui.groupInfoOpen) renderModal();
    if (ui.tab === 'group') render();
    return;
  }
  groupState.adding = true;
  groupState.addErr = '';
  groupState.addMsg = '';
  if (ui.groupInfoOpen) renderModal();
  if (ui.tab === 'group') render();
  try {
    const res = await window.DataLayer.addMemberByEmail(groupState.group.id, em);
    if (res && res.status === 'already_member') {
      groupState.addErr = tr('groupAlreadyMemberErr');
    } else if (res && res.status === 'added') {
      groupState.addEmail = '';
      groupState.addMsg = tr('groupAddedMsg', { email: em });
      await loadGroupData({ force: true });
    } else {
      groupState.addEmail = '';
      groupState.addMsg = tr('groupInvitedMsg', { email: em });
      await loadGroupData({ force: true });
    }
  } catch (err) {
    groupState.addErr = (err && err.message) || tr('authGenericErr');
  } finally {
    groupState.adding = false;
    if (ui.groupInfoOpen) renderModal();
    if (ui.tab === 'group') render();
  }
}

async function handleGroupCancelInvite(invId) {
  if (!window.DataLayer) return;
  try {
    await window.DataLayer.cancelInvite(invId);
    groupState.invites = groupState.invites.filter(x => String(x.id) !== String(invId));
    if (ui.groupInfoOpen) renderModal();
    if (ui.tab === 'group') render();
  } catch (err) {
    groupState.addErr = (err && err.message) || tr('authGenericErr');
    if (ui.groupInfoOpen) renderModal();
    if (ui.tab === 'group') render();
  }
}

async function handleGroupLeave() {
  if (!groupState.group || groupState.leaving || !window.DataLayer) return;
  if (!confirm(tr('groupLeaveConfirm', { name: groupState.group.name }))) return;
  groupState.leaving = true;
  if (ui.groupInfoOpen) renderModal();
  if (ui.tab === 'group') render();
  try {
    await window.DataLayer.leaveGroup(groupState.group.id);
    ui.groupInfoOpen = false;
    clearGroupState();
    groupState.loaded = true;
    renderModal();
    render();
  } catch (err) {
    groupState.leaving = false;
    groupState.addErr = (err && err.message) || tr('authGenericErr');
    if (ui.groupInfoOpen) renderModal();
    if (ui.tab === 'group') render();
  }
}

/* ================= EVENTS ================= */
const sidebarSyncBtn = $('#sidebar-sync-btn');
if (sidebarSyncBtn) {
  sidebarSyncBtn.onclick = () => {
    if (syncState.status === 'auth') window.location.reload();
    else syncWithDb();
  };
}
document.querySelectorAll('#tabs button[data-tab]').forEach(b => b.onclick = () => {
  commitRestTimerIfPending();
  flushActiveSave();
  const nextTab = b.dataset.tab;
  if (nextTab === 'workout' && ui.tab === 'workout' && ui.inSession) {
    ui.inSession = false;
  }
  if (nextTab === 'group' && ui.tab === 'group' && ui.onlineSubView === 'group') {
    if (groupState.gifPickerOpen) setGifDrawerOpen(false);
    ui.onlineSubView = 'leaderboard';
  }
  ui.tab = nextTab;
  if (!active || !ui.inSession || ui.tab !== 'workout') {
    clearPendingRestTrigger();
    releaseWakeLock();
  }
  const inGroupChat = ui.tab === 'group' && ui.onlineSubView === 'group';
  if (inGroupChat) {
    groupState.unread = 0;
    pinGroupBottomBriefly();
  }
  render();
  if (ui.tab === 'group') {
    if (inGroupChat) {
      if (window.GroupChatUI && groupState.group) window.GroupChatUI.scrollFeedToBottom({ instant: true });
      if (authState.authenticated) {
        if (!groupState.loaded) loadGroupData();
        else catchUpGroupFeed({ includeMembers: true });
      }
    } else {
      window.scrollTo(0, 0);
      if (authState.authenticated) {
        loadLeaderboard({ force: rankState.leaderboard.length <= 1 });
        if (!groupState.loaded) loadGroupData();
      }
    }
  } else {
    window.scrollTo(0, 0);
  }
  if (ui.tab === 'history') {
    if (pendingCount() > 0 || !syncState.lastSync || (Date.now() - syncState.lastSync) > 30000) {
      syncWithDb();
    }
  }
});

view.addEventListener('input', e => {
  const t = e.target;

  if (ui.tab === 'workout' && active && ui.inSession) {
    if (t.id === 'active-note-input') {
      active.note = t.value.slice(0, 300);
      saveActiveDebounced();
      const box = t.closest('.sess-note-box');
      if (box) box.classList.toggle('has-note', active.note.trim().length > 0);
      const cnt = $('#active-note-count');
      if (cnt) cnt.textContent = `${active.note.length}/300`;
      return;
    }
    if (!t.classList.contains('w') && !t.classList.contains('r')) return;
    const row = t.closest('.set'), card = t.closest('.card');
    const arr = active.sets[card.dataset.ex]; if (!arr) return;
    const i = +row.dataset.i;
    arr[i][t.classList.contains('w') ? 'w' : 'r'] = t.value.trim().replace(',', '.');
    const rValid = window.DataLayer.validSet(arr[i]) ? num(arr[i].r) : null;
    const curMult = getSessionExMult(active, card.dataset.ex);
    row.classList.toggle('done', !!rValid);
    row.classList.toggle('is-pr', isSetPR(num(arr[i].w) || 0, rValid || 0, bestSet(card.dataset.ex, curMult)));
    saveActiveDebounced();
    const setKey = card.dataset.ex + ':' + i;
    if (rValid > 0) {
      pendingRestSetKey = setKey;
      if (pendingRestTimer) clearTimeout(pendingRestTimer);
      pendingRestTimer = setTimeout(() => commitRestTimerIfPending(setKey), 1200);
    } else if (pendingRestSetKey === setKey) {
      clearPendingRestTrigger();
    }
    updateActiveVolumeDOM();
    return;
  }

  if (t.id === 'aigen-prompt') { ui.aiGen.prompt = t.value; return; }
  if (t.id === 'aigen-name') { ui.aiGen.previewName = t.value; return; }

  if (ui.tab === 'group') {
    if (t.id === 'grp-create-name') { groupState.draftName = t.value; return; }
    if (t.id === 'grp-create-emails') { groupState.draftEmails = t.value; return; }
    if (t.matches && t.matches('[data-grp-add-email]')) { groupState.addEmail = t.value; return; }
    if (t.id === 'chat-input') { groupState.chatDraft = t.value; return; }
    if (t.id === 'gif-search-input') {
      groupState.gifQuery = t.value;
      clearTimeout(gifSearchTimer);
      gifSearchTimer = setTimeout(() => {
        if (groupState.gifPickerOpen) loadGifsForDrawer(groupState.gifQuery);
      }, 350);
      return;
    }
  }

  if (ui.tab === 'profile') {
    if (t.id === 'auth-email') { authState.email = t.value; return; }
    if (t.id === 'auth-name') { authState.name = t.value; return; }

    const ed = ui.editingProgram;
    if (!ed) return;
    if (t.id === 'ed-prog-name') { ed.name = t.value; return; }
    if (t.id === 'ed-prog-desc') { ed.description = t.value; return; }
    const di = t.dataset.di !== undefined ? +t.dataset.di : -1;
    const ei = t.dataset.ei !== undefined ? +t.dataset.ei : -1;
    if (di >= 0 && ed.days[di]) {
      if (t.classList.contains('ed-day-name')) ed.days[di].name = t.value;
      else if (t.classList.contains('ed-day-focus')) ed.days[di].focus = t.value;
      else if (ei >= 0 && ed.days[di].exercises[ei]) {
        const ex = ed.days[di].exercises[ei];
        if (t.classList.contains('ed-ex-name')) ex.name = t.value;
        else if (t.classList.contains('ed-ex-sets')) ex.sets = t.value;
        else if (t.classList.contains('ed-ex-reps')) ex.reps = t.value;
        else if (t.classList.contains('ed-ex-note')) ex.note = t.value;
      }
    }
  }
});

view.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'group-selector') {
    loadGroupData({force:true,groupId:t.value});
    return;
  }
  if (ui.tab === 'workout' && active && ui.inSession && (t.classList.contains('w') || t.classList.contains('r'))) {
    commitRestTimerIfPending();
    flushActiveSave();
    return;
  }
  if (t.id === 'prof-share-hist') {
    const lbl = t.closest('.privacy-toggle');
    if (lbl) lbl.classList.toggle('checked', !!t.checked);
    return;
  }
  if (ui.tab === 'profile' && ui.editingProgram && t.classList.contains('ed-ex-type')) {
    const di = +t.dataset.di, ei = +t.dataset.ei;
    if (ui.editingProgram.days[di] && ui.editingProgram.days[di].exercises[ei]) {
      ui.editingProgram.days[di].exercises[ei].type = t.value === 'compound' ? 'compound' : 'iso';
    }
  }
});

view.addEventListener('focusout', e => {
  const t = e.target;
  if (ui.tab === 'workout' && active && ui.inSession && t && (t.classList.contains('w') || t.classList.contains('r'))) {
    const row = t.closest('.set');
    const sameRow = row && e.relatedTarget && row.contains(e.relatedTarget);
    if (!sameRow) commitRestTimerIfPending();
    flushActiveSave();
  }
});

view.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  const t = e.target;
  if (ui.tab === 'workout' && active && ui.inSession && t && (t.classList.contains('w') || t.classList.contains('r'))) {
    commitRestTimerIfPending();
    flushActiveSave();
  }
});

view.addEventListener('submit', async e => {
  if (e.target.id === 'history-filter') {
    e.preventDefault();
    const filter = Object.fromEntries(new FormData(e.target));
    if (filter.start && filter.end && filter.start > filter.end) return alert(window.HistoryTools.dateError(lang));
    ui.historyFilter = filter;
    ui.historyLimit = 30;
    ui.open = null;
    render();
    return;
  }
  if (e.target && e.target.id === 'auth-form') {
    e.preventDefault();
    const btn = $('#auth-login, #auth-signup, #auth-send-rec, #auth-update-pw');
    if (btn && !btn.disabled) btn.click();
    return;
  }
  if (e.target && e.target.id === 'chat-form') {
    e.preventDefault();
    if (!groupState.group || !authState.user || groupState.sending || !window.DataLayer) return;
    const inp = $('#chat-input');
    const text = ((inp && inp.value) || groupState.chatDraft || '').trim();
    if (!text) return;
    pinGroupBottomBriefly();
    groupState.sending = true;
    groupState.chatDraft = '';
    if (inp) inp.value = '';
    const sendBtn = $('#chat-send');
    if (sendBtn) sendBtn.disabled = true;
    try {
      const senderName = profile.displayName || authState.user.name || authState.user.email || tr('groupMemberFallback');
      const inserted = await window.DataLayer.sendChatMessage(groupState.group.id, authState.user.id, senderName, text);
      if (inserted) appendFeedItem(inserted, true);
    } catch (err) {
      groupState.chatDraft = text;
      const curInp = $('#chat-input');
      if (curInp && !curInp.value) curInp.value = text;
      showToast((err && err.message) || tr('groupSendErr'));
    } finally {
      groupState.sending = false;
      const feedEl = $('#chat-feed');
      const curSendBtn = $('#chat-send');
      if (feedEl && curSendBtn) {
        curSendBtn.disabled = false;
      } else {
        render();
      }
      const nextInp = $('#chat-input');
      if (nextInp) nextInp.focus({ preventScroll: true });
      if (window.GroupChatUI) {
        requestAnimationFrame(() => window.GroupChatUI.scrollFeedToBottom({ instant: true }));
      }
    }
  }
});

view.addEventListener('click', async e => {
  const t = e.target.closest('button') || e.target;

  if (t.id === 'sync-btn' || t.id === 'sync-banner') {
    if (syncState.status === 'auth') window.location.reload();
    else syncWithDb();
    return;
  }
  if (t.id === 'go-profile-login' || t.id === 'online-go-login') {
    ui.tab = 'profile';
    render(); window.scrollTo(0, 0);
    return;
  }
  if (t.id === 'go-onb-ai-login') {
    if (authState.mode !== 'recovery') {
      authState.mode = 'signup';
    }
    ui.tab = 'profile';
    render(); window.scrollTo(0, 0);
    return;
  }
  if (t.id === 'rank-guide-open' || t.id === 'lb-my-rank-btn') {
    ui.rankGuideModal = true;
    renderModal();
    return;
  }

  // AI Program Oluşturucu (hem Onboarding hem Profil ekranından çalışır)
  if (t.id === 'aigen-run') {
    const prompt = ($('#aigen-prompt')?.value || '').trim();
    ui.aiGen.prompt = prompt;
    if (prompt.length < 3) { ui.aiGen.error = tr('aiGenPromptErr'); render(); return; }
    if (syncState.status === 'guest' || !authState.authenticated) { ui.aiGen.error = tr('aiGenGuestErr'); render(); return; }
    ui.aiGen.loading = true; ui.aiGen.error = ''; ui.aiGen.preview = null;
    render();
    try {
      const prog = await window.DataLayer.generateProgram(prompt, profile.goalText, lang);
      ui.aiGen.preview = prog;
      ui.aiGen.previewName = prog.name || tr('aiProgDefault');
    } catch (err) {
      ui.aiGen.error = err && err.message ? err.message : tr('aiGenFail');
    } finally {
      ui.aiGen.loading = false;
      render();
    }
    return;
  }
  if (t.id === 'aigen-add-act' || t.id === 'aigen-add-only') {
    if (!ui.aiGen.preview) return;
    const p = clone(ui.aiGen.preview);
    p.name = (ui.aiGen.previewName || p.name || tr('aiProgDefault')).trim();
    const act = t.id === 'aigen-add-act' && !active;
    if (!addOrSaveProgram(p, act, null)) return;
    ui.aiGen = { prompt: '', loading: false, error: '', preview: null, previewName: '' };
    if (act) {
      ui.tab = 'workout';
      showToast(tr('progStartedToast', { name: p.name }));
    }
    render(); window.scrollTo(0, 0);
    return;
  }
  if (t.id === 'aigen-discard') {
    ui.aiGen.preview = null; ui.aiGen.previewName = '';
    render(); return;
  }
  const aiChip = t.closest('[data-ai-chip]');
  if (aiChip) {
    const idx = +aiChip.dataset.aiChip;
    const list = AI_PROMPT_EXAMPLES[lang] || AI_PROMPT_EXAMPLES.tr;
    if (list[idx]) {
      ui.aiGen.prompt = list[idx].prompt;
      ui.aiGen.error = '';
      render();
      const ta = $('#aigen-prompt');
      if (ta) ta.focus({ preventScroll: true });
    }
    return;
  }

  if (ui.tab === 'workout') {
    const onbTpl = t.closest('[data-onb-tpl]');
    if (onbTpl) {
      const tpl = STARTER_TEMPLATES.find(x => x.key === onbTpl.dataset.onbTpl);
      if (!tpl) return;
      const p = buildTemplateProgram(tpl);
      addOrSaveProgram(p, true, null);
      showToast(tr('progStartedToast', { name: p.name }));
      render(); window.scrollTo(0, 0);
      return;
    }
    if (t.id === 'onb-custom') {
      ui.tab = 'profile';
      openProgramEditor(null);
      return;
    }
    if (t.id === 'back-home') { commitRestTimerIfPending(); flushActiveSave(); ui.inSession = false; releaseWakeLock(); render(); window.scrollTo(0, 0); return; }
    if (t.id === 'rest-timer-btn' && active) {
      if (active.restStartedAt) stopRestTimer();
      else startRestTimer();
      return;
    }
    const multBtn = t.closest('[data-mult-toggle]');
    if (multBtn && active && ui.inSession) {
      const exId = multBtn.dataset.multToggle;
      if (!active.weightMults || typeof active.weightMults !== 'object') active.weightMults = {};
      const nextMult = getSessionExMult(active, exId) === 2 ? 1 : 2;
      if (nextMult === 2) active.weightMults[exId] = 2;
      else delete active.weightMults[exId];
      saveActive();

      const free = isFreeSession(active);
      const progObj = free ? null : (programs.find(p => p.id === (active.programId || activeProgramId)) || currentProgramObj());
      const dayObj = !free && progObj && progObj.program && progObj.program.days
        ? (progObj.program.days.find(d => d.id === active.dayId) || progObj.program.days[0])
        : (free ? null : dayById(active.dayId));
      const progExObj = dayObj && Array.isArray(dayObj.exercises) ? dayObj.exercises.find(e => e.id === exId) : null;
      const activeExObj = getActiveExercises(active).find(e => e.id === exId) || null;
      const resolvedName = (activeExObj && activeExObj.name) || (progExObj && progExObj.name) || exName(exId);
      const multKey = normExMultKey(resolvedName);
      if (multKey) {
        if (nextMult === 2) exWeightMults[multKey] = 2;
        else exWeightMults[multKey] = 1;
        store.set('at2_ex_mults', exWeightMults);
      }
      if (progExObj && progObj) {
        if (nextMult === 2) progExObj.doubleWeight = true;
        else delete progExObj.doubleWeight;
        saveProgramsLocal();
        if (!pendingProgUpserts.includes(progObj.id)) pendingProgUpserts.push(progObj.id);
        saveQueue();
        syncWithDb({ pushOnly: true });
      }

      const isDouble = nextMult === 2;
      multBtn.classList.toggle('active', isDouble);
      multBtn.setAttribute('aria-pressed', isDouble ? 'true' : 'false');
      const card = multBtn.closest('.card');
      if (card) {
        const hintEl = card.querySelector('[data-mult-hint]');
        if (hintEl) hintEl.classList.toggle('hidden', !isDouble);
        const kgHead = card.querySelector('[data-mult-kg-head]');
        if (kgHead) {
          kgHead.textContent = tr(isDouble ? 'kgDoubleCol' : 'kgCol');
          kgHead.classList.toggle('active', isDouble);
        }
        const nextBest = bestSet(exId, nextMult);
        const prTagEl = card.querySelector('[data-pr-tag]');
        if (prTagEl) prTagEl.textContent = formatBestSetTag(nextBest, nextMult);
        const arr = active.sets[exId] || [];
        card.querySelectorAll('.set[data-i]').forEach(rowEl => {
          const idx = +rowEl.dataset.i;
          const entry = arr[idx];
          const rValid = entry && window.DataLayer.validSet(entry) ? num(entry.r) : null;
          rowEl.classList.toggle('is-pr', !!(rValid && isSetPR(num(entry.w) || 0, rValid, nextBest)));
        });
      }
      updateActiveVolumeDOM();
      return;
    }
    if (t.id === 'resume-active' && active) { ui.inSession = true; render(); window.scrollTo(0, 0); keepAwake(); return; }
    const soreChip = t.closest('[data-sore-muscle]');
    if (soreChip) {
      const mKey = soreChip.dataset.soreMuscle;
      const isSel = ui.soreness.selected.has(mKey);
      if (isSel) ui.soreness.selected.delete(mKey);
      else ui.soreness.selected.add(mKey);
      soreChip.classList.toggle('selected', !isSel);
      soreChip.setAttribute('aria-pressed', !isSel ? 'true' : 'false');
      const saveBtn = $('#sore-save');
      if (saveBtn) saveBtn.disabled = ui.soreness.saving || ui.soreness.selected.size === 0;
      return;
    }
    if (t.id === 'sore-save') { saveSorenessCheckin([...ui.soreness.selected]); return; }
    if (t.id === 'sore-none') { saveSorenessCheckin([]); return; }
    const dayBtn = t.closest('[data-day]');
    if (dayBtn) { userPickedDay = true; ui.dayId = dayBtn.dataset.day; render(); return; }
    const toggleExBtn = t.closest('[data-toggle-day-ex]');
    if (toggleExBtn) {
      ui.dayExercisesOpen = !ui.dayExercisesOpen;
      toggleExBtn.setAttribute('aria-expanded', ui.dayExercisesOpen ? 'true' : 'false');
      const chev = toggleExBtn.querySelector('.mob-ex-chev');
      if (chev) chev.innerHTML = ui.dayExercisesOpen ? IC.chevU : IC.chevD;
      const sec = toggleExBtn.closest('.mob-ex-section');
      if (sec) {
        const bodyEl = sec.querySelector('.mob-ex-body');
        if (ui.dayExercisesOpen) {
          if (!bodyEl) {
            const selected = ui.dayId === FREE_DAY_ID ? null : (dayById(ui.dayId) || (currentProgram().days && currentProgram().days[0]));
            if (!selected) return;
            const preview = selected && Array.isArray(selected.exercises)
              ? selected.exercises.map(ex =>
                  `<div class="ex-row"><span class="ex-row-name">${esc(ex.name)}</span><span class="ex-row-meta">${ex.sets} × ${esc(ex.reps)}</span></div>`
                ).join('')
              : '';
            sec.insertAdjacentHTML('beforeend', `<div class="mob-ex-body">${preview}</div>`);
          } else {
            bodyEl.classList.remove('hidden');
          }
        } else if (bodyEl) {
          bodyEl.remove();
        }
        return;
      }
      render();
      return;
    }
    if (t.id === 'active-note-toggle') {
      flushActiveSave();
      ui.activeNoteOpen = !ui.activeNoteOpen;
      render();
      if (ui.activeNoteOpen) {
        requestAnimationFrame(() => {
          const ta = $('#active-note-input');
          if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
        });
      }
      return;
    }
    const openPickerBtn = t.closest('[data-open-ex-picker]');
    if (openPickerBtn && active && ui.inSession) {
      const mode = openPickerBtn.dataset.openExPicker === 'free' ? 'free' : 'session';
      openExercisePicker(mode);
      return;
    }
    const remExBtn = t.closest('[data-ex-remove]');
    if (remExBtn && active && ui.inSession) {
      const exId = remExBtn.dataset.exRemove;
      const list = isFreeSession(active) ? active.exercises : active.extraExercises;
      if (!Array.isArray(list)) return;
      const idx = list.findIndex(x => x && x.id === exId);
      if (idx < 0) return;
      const ex = list[idx];
      const setsArr = (active.sets && active.sets[exId]) || [];
      const hasReps = setsArr.some(s => num(s.r) > 0);
      if (hasReps && !confirm(tr('exRemoveConfirm', { name: ex.name }))) return;
      list.splice(idx, 1);
      if (active.sets) delete active.sets[exId];
      if (active.weightMults) delete active.weightMults[exId];
      if (pendingRestSetKey && pendingRestSetKey.startsWith(exId + ':')) clearPendingRestTrigger();
      saveActive();
      render();
      return;
    }
    if (t.id === 'start') return startWorkout();
    if (t.id === 'finish') return openFinishModal();
    if (t.id === 'cancel') {
      if (confirm(tr('cancelConfirm'))) {
        clearPendingRestTrigger();
        flushActiveSave();
        active = null; ui.inSession = false; ui.activeNoteOpen = false; saveActive(); releaseWakeLock(); render(); window.scrollTo(0, 0);
      }
      return;
    }
    if (t.id === 'walk-today') {
      openWalkModal(todayISO());
      return;
    }
    if (t.id === 'ai-run') return runAiAnalysis();
  }

  if (ui.tab === 'history') {
    if (t.id === 'cal-prev') {
      ui.calMonth--;
      if (ui.calMonth < 0) { ui.calMonth = 11; ui.calYear--; }
      ui.calSelected = null;
      render(); return;
    }
    if (t.id === 'cal-next') {
      const now = new Date();
      if (ui.calYear < now.getFullYear() || (ui.calYear === now.getFullYear() && ui.calMonth < now.getMonth())) {
        ui.calMonth++;
        if (ui.calMonth > 11) { ui.calMonth = 0; ui.calYear++; }
        ui.calSelected = null;
        render();
      }
      return;
    }
    const calBtn = t.closest('[data-caldate]');
    if (calBtn) {
      const dt = calBtn.dataset.caldate;
      ui.calSelected = ui.calSelected === dt ? null : dt;
      render(); return;
    }
    const openWalkBtn = t.closest('[data-openwalk]');
    if (openWalkBtn) { openWalkModal(openWalkBtn.dataset.openwalk); return; }
    const delWalkBtn = t.closest('[data-delwalk]');
    if (delWalkBtn) {
      if (confirm(tr('walkRemoveConfirm'))) removeWalkEntry(delWalkBtn.dataset.delwalk);
      return;
    }
    if (t.id === 'history-clear') {
      ui.historyFilter = {};
      ui.historyLimit = 30;
      render();
      return;
    }
    if (t.id === 'history-more') {
      ui.historyLimit = (ui.historyLimit || 30) + 30;
      render();
      return;
    }
    const openHist = t.closest('[data-openhist]');
    if (openHist) {
      ui.historyFilter = {};
      ui.open = openHist.dataset.openhist;
      const targetDate = sessions.find(row => String(row.id) === ui.open)?.date;
      if (targetDate) ui.historyLimit = Math.max(ui.historyLimit || 30,
        sessions.filter(row => row.date >= targetDate).length + walks.filter(row => row.date >= targetDate).length);
      render();
      const targetCard = view.querySelector(`[data-hist-id="${CSS.escape(String(ui.open))}"]`);
      if (targetCard && typeof targetCard.scrollIntoView === 'function') {
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }
    const tg = t.closest('.toggle-hist');
    if (tg) { ui.open = ui.open === tg.dataset.key ? null : tg.dataset.key; render(); return; }
    const action = t.closest('.edit-sess, .del-sess');
    if (action) {
      const row = sessions.find(item=>String(item.id)===action.dataset.key);
      if (!row) return;
      if (action.matches('.edit-sess')) {
        window.HistoryTools.edit(row,lang,esc,exName,tr('invalidSet'),next=>replaceHistoryRow(row,next));
      } else if (confirm(tr('delSessConfirm'))) {
        try { await replaceHistoryRow(row,null); }
        catch (error) { alert(error.message); }
      }
      return;
    }
  }

  if (ui.tab === 'group') {
    if (t.id === 'online-go-group') {
      ui.onlineSubView = 'group';
      groupState.unread = 0;
      pinGroupBottomBriefly();
      render();
      if (window.GroupChatUI && groupState.group) window.GroupChatUI.scrollFeedToBottom({ instant: true });
      if (authState.authenticated) catchUpGroupFeed({ includeMembers: true });
      return;
    }
    if (t.id === 'online-back-btn') {
      if (groupState.gifPickerOpen) setGifDrawerOpen(false);
      ui.onlineSubView = 'leaderboard';
      render();
      window.scrollTo(0, 0);
      if (authState.authenticated) loadLeaderboard({ force: rankState.leaderboard.length <= 1 });
      return;
    }
    if (t.id === 'lb-more') {
      const top = $('.lb-scroll')?.scrollTop || 0;
      rankState.limit = (rankState.limit || 30) + 30;
      if (rankState.limit > rankState.leaderboard.length && rankState.leaderboard.length < rankState.totalCount) {
        await loadLeaderboard({force:true});
      } else render();
      const pane = $('.lb-scroll');
      if (pane) pane.scrollTop = top;
      return;
    }
    if (t.id === 'lb-refresh') {
      rankState.limit = 30;
      loadLeaderboard({ force: true });
      return;
    }
    const lbBtn = t.closest('[data-lb-user]');
    if (lbBtn) {
      const targetUid = String(lbBtn.dataset.lbUser || '');
      const myUid = authState.authenticated && authState.user && authState.user.id ? String(authState.user.id) : null;
      const list = Array.isArray(rankState.leaderboard) ? rankState.leaderboard : [];
      const idx = list.findIndex(r => r && String(r.user_id) === targetUid);
      let row = idx >= 0 ? list[idx] : null;
      let globalPos = idx >= 0 ? idx + 1 : null;
      const isMe = Boolean((myUid && targetUid === myUid) || targetUid === 'local');
      if (!row && isMe) {
        row = getEffectiveMyRank();
        globalPos = getMyGlobalPosition();
      }
      if (row) {
        ui.userRankModal = { row, globalPos, isMe };
        renderModal();
      }
      return;
    }
    if (t.id === 'grp-create-btn') {
      if (groupState.creating || !window.DataLayer) return;
      const gName = ($('#grp-create-name')?.value || groupState.draftName || '').trim();
      const rawEmails = $('#grp-create-emails')?.value || groupState.draftEmails || '';
      groupState.draftName = gName;
      groupState.draftEmails = rawEmails;
      if (gName.length < 2) { groupState.createErr = tr('groupNameErr'); render(); return; }
      const emails = rawEmails.split(/[\s,;]+/).map(x => x.trim().toLowerCase()).filter(Boolean);
      groupState.creating = true; groupState.createErr = '';
      render();
      try {
        await window.DataLayer.createGroup(gName, emails);
        groupState.draftName = '';
        groupState.draftEmails = '';
        await loadGroupData({ force: true });
        showToast(tr('groupCreatedToast', { name: gName }));
      } catch (err) {
        groupState.createErr = (err && err.message) || tr('authGenericErr');
      } finally {
        groupState.creating = false;
        render();
        if (ui.tab === 'group' && ui.onlineSubView === 'group' && window.GroupChatUI && groupState.group) {
          window.GroupChatUI.scrollFeedToBottom({ instant: true });
        }
      }
      return;
    }
    if (t.id === 'grp-refresh') {
      loadGroupData({ force: true });
      return;
    }
    if ((t.id === 'grp-info-open' || t.closest('[data-grp-info-trigger]')) && groupState.group) {
      groupState.addErr = '';
      groupState.addMsg = '';
      ui.groupInfoOpen = true;
      renderModal();
      return;
    }
    const memberBtn = t.closest('[data-member-profile]');
    if (memberBtn) {
      openMemberProfile(memberBtn.dataset.memberProfile, false);
      return;
    }
    if (t.id === 'grp-load-more' && groupState.group && !groupState.loadingMore && window.DataLayer) {
      const oldest = groupState.feed[0];
      if (!oldest) return;
      clearTimeout(groupPinBottomTimer);
      groupPinBottomTimer = null;
      groupPinBottomOnOpen = false;
      groupState.loadingMore = true;
      const loadMoreBtn = $('#grp-load-more');
      if (loadMoreBtn) loadMoreBtn.disabled = true;
      try {
        const res = await window.DataLayer.fetchOlderFeed(groupState.group.id, oldest.id, 40);
        const existingIds = new Set(groupState.feed.map(x => String(x.id)));
        const prepend = (res.items || []).filter(x => !existingIds.has(String(x.id)));
        groupState.feed = [...prepend, ...groupState.feed];
        groupState.hasMore = !!res.hasMore;
      } catch (err) {
        console.error('fetchOlderFeed error:', err);
      } finally {
        groupState.loadingMore = false;
        const feedEl = $('#chat-feed');
        if (ui.tab === 'group' && feedEl && window.GroupChatUI && typeof window.GroupChatUI.renderFeedItemsHtml === 'function') {
          const docEl = document.documentElement;
          const prevScrollHeight = Math.max(docEl ? docEl.scrollHeight : 0, document.body ? document.body.scrollHeight : 0);
          const prevFeedScrollHeight = feedEl.scrollHeight;
          const prevFeedScrollTop = feedEl.scrollTop;
          feedEl.innerHTML = window.GroupChatUI.renderFeedItemsHtml(buildGroupChatCtx());
          bindGroupGifScroll();
          const newScrollHeight = Math.max(docEl ? docEl.scrollHeight : 0, document.body ? document.body.scrollHeight : 0);
          const delta = newScrollHeight - prevScrollHeight;
          if (delta > 0) window.scrollBy(0, delta);
          if (feedEl.scrollHeight > feedEl.clientHeight) {
            const feedDelta = feedEl.scrollHeight - prevFeedScrollHeight;
            if (feedDelta > 0) feedEl.scrollTop = prevFeedScrollTop + feedDelta;
          }
        } else {
          render();
        }
      }
      return;
    }
    const wToggle = t.closest('[data-wcard-toggle]');
    if (wToggle) {
      const cid = String(wToggle.dataset.wcardToggle);
      if (ui.expandedWcards.has(cid)) ui.expandedWcards.delete(cid);
      else ui.expandedWcards.add(cid);
      const item = groupState.feed.find(x => String(x.id) === cid);
      const feedEl = $('#chat-feed');
      const existingEl = feedEl && feedEl.querySelector(`[data-feed-id="${CSS.escape(cid)}"]`);
      if (item && existingEl && window.GroupChatUI && typeof window.GroupChatUI.renderFeedItemHtml === 'function') {
        const tmp = document.createElement('div');
        tmp.innerHTML = window.GroupChatUI.renderFeedItemHtml(buildGroupChatCtx(), item);
        if (tmp.firstElementChild) {
          existingEl.replaceWith(tmp.firstElementChild);
          return;
        }
      }
      render();
      return;
    }
    if (t.id === 'chat-gif-btn' && groupState.group) {
      setGifDrawerOpen(!groupState.gifPickerOpen);
      return;
    }
    if (t.id === 'gif-picker-close') {
      setGifDrawerOpen(false);
      return;
    }
    const gifTile = t.closest('[data-gif-idx]');
    if (gifTile && groupState.group && authState.user && window.DataLayer && !groupState.sending) {
      const idx = Number(gifTile.dataset.gifIdx);
      const chosen = groupState.gifResults[idx];
      if (!chosen) return;
      pinGroupBottomBriefly();
      setGifDrawerOpen(false);
      groupState.sending = true;
      const sendBtn = $('#chat-send');
      if (sendBtn) sendBtn.disabled = true;
      try {
        const senderName = profile.displayName || authState.user.name || authState.user.email || tr('groupMemberFallback');
        const inserted = await window.DataLayer.sendGifToGroup(
          groupState.group.id,
          authState.user.id,
          senderName,
          chosen
        );
        if (inserted) appendFeedItem(inserted, true);
      } catch (err) {
        showToast((err && err.message) || tr('groupSendGifErr'));
      } finally {
        groupState.sending = false;
        const curSendBtn = $('#chat-send');
        if (curSendBtn) curSendBtn.disabled = false;
        else if (ui.tab === 'group') render();
        if (ui.tab === 'group' && ui.onlineSubView === 'group' && window.GroupChatUI) {
          window.GroupChatUI.scrollFeedToBottom({ instant: true });
        }
      }
      return;
    }
    if (t.id === 'chat-prog-btn' && groupState.group) {
      setGifDrawerOpen(false);
      ui.shareProgramModal = true;
      renderModal();
      return;
    }
    const copyProgBtn = t.closest('[data-copy-shared-prog]');
    if (copyProgBtn) {
      copySharedProgramByItemId(copyProgBtn.dataset.copySharedProg);
      return;
    }
    const viewProgBtn = t.closest('[data-view-shared-prog]');
    if (viewProgBtn) {
      const itemId = String(viewProgBtn.dataset.viewSharedProg);
      const feedItem = groupState.feed.find(x => String(x.id) === itemId);
      if (!feedItem || !feedItem.payload || typeof feedItem.payload !== 'object') return;
      const myUid = authState.user && authState.user.id ? authState.user.id : null;
      const itemUid = feedItem.user_id || feedItem.userId || null;
      ui.sharedProgramModal = {
        itemId,
        senderName: feedItem.sender_name || feedItem.senderName || tr('groupMemberFallback'),
        mine: Boolean(myUid && itemUid && myUid === itemUid),
        payload: feedItem.payload
      };
      renderModal();
      return;
    }
    const asideAddBtn = t.closest('[data-grp-add-btn]');
    if (asideAddBtn) {
      const row = asideAddBtn.closest('.grp-add-row');
      const em = (row && row.querySelector('[data-grp-add-email]')?.value) || groupState.addEmail;
      handleGroupAddMember(em);
      return;
    }
    const asideCancelInv = t.closest('[data-cancel-invite]');
    if (asideCancelInv) {
      handleGroupCancelInvite(asideCancelInv.dataset.cancelInvite);
      return;
    }
    const asideLeaveBtn = t.closest('[data-grp-leave-btn]');
    if (asideLeaveBtn) {
      handleGroupLeave();
      return;
    }
  }

  if (ui.tab === 'settings') {
    if (t.dataset.lang) {
      const nextLang = t.dataset.lang === 'en' ? 'en' : 'tr';
      if (nextLang !== lang) {
        lang = nextLang;
        store.set('at2_lang', lang);
        render();
        if (ui.finishModal || ui.walkModal || ui.groupInfoOpen || ui.shareProgramModal || ui.sharedProgramModal || ui.memberProfileModal || ui.noticeModal || ui.rankGuideModal || ui.userRankModal || ui.exercisePicker) renderModal();
      }
      return;
    }
    if (t.id === 'sync-now') {
      if (syncState.status === 'auth') window.location.reload();
      else syncWithDb();
      return;
    }
    if (t.id === 'exp' || t.id === 'export-file') {
      const data = JSON.stringify({ backupVersion:2, programs, activeProgramId, sessions, walks, profile });
      if (t.id === 'export-file') {
        const link = document.createElement('a');
        link.download = 'GymBr0-' + todayISO() + '.json';
        link.href = URL.createObjectURL(new Blob([data], {type:'application/json'}));
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
        return;
      }
      const box = $('#exp-box'); box.classList.remove('hidden');
      box.value = data;
      box.focus(); box.select();
      try { navigator.clipboard.writeText(box.value).then(() => alert(tr('copiedAlert'))).catch(() => {}); } catch {}
    }
    if (t.id === 'imp') {
      try {
        const d = JSON.parse($('#imp-box').value);
        if (!window.WorkoutJournal.validBackup(d)) throw new Error(tr('invalidBackup'));
        if (active) throw new Error(tr('keepDraft'));
        if (!confirm(tr('impConfirm') + '\n' + d.sessions.length + ' ' + tr('tabWorkout') +
                    ' · ' + (d.walks || []).length + ' ' + tr('legWalk'))) return;
        await window.WorkoutJournal.locked(() => {
          const incoming = d.programs || [{ id: activeProgramId || 'legacy-default', name: d.program.name, program: d.program }];
          const mergedPrograms = new Map(programs.map(p => [p.id,p]));
          for (const row of incoming) {
            const id = String(row.id);
            mergedPrograms.set(id,{id, name:String(row.name || row.program.name || 'Program'),
              program:row.program, description:String(row.description || '')});
          }
          const activeId = [d.activeProgramId, incoming.find(p => p.isActive)?.id, activeProgramId, incoming[0]?.id]
            .map(x => x == null ? null : String(x)).find(x => mergedPrograms.has(x));
          const nextPrograms = [...mergedPrograms.values()].map(p => ({...p, isActive:p.id === activeId}));
          const map = new Map(store.get('at2_sessions', sessions).map(row => [String(row.id),row]));
          d.sessions.forEach(row => map.set(String(row.id),{...row,id:String(row.id)}));
          const nextSessions = sortSessions([...map.values()]);
          const newWalks = (d.walks || []).map(normalizeWalk);
          const nextWalks = normalizeWalkList([...walks,...newWalks]);
          const nextProfile = d.profile ? {
            displayName:String(d.profile.displayName || '').slice(0,80),
            goalText:String(d.profile.goalText || '').slice(0,500),
            heightCm:num(d.profile.heightCm), weightKg:num(d.profile.weightKg),
            shareHistoryWithGroup:d.profile.shareHistoryWithGroup === true
          } : profile;
          const saves = [...new Set([...store.get('at2_pending_saves',pendingSaves),...d.sessions.map(x=>String(x.id))])];
          const walkAdds = [...new Set([...pendingWalkAdds,...newWalks.map(x=>x.date)])];
          const upserts = [...new Set([...pendingProgUpserts,...incoming.map(p=>String(p.id))])];
          const changes = {
            at2_programs:nextPrograms, at2_active_prog_id:activeId,
            at2_program:mergedPrograms.get(activeId)?.program, at2_onboarded:nextPrograms.length>0,
            at2_sessions:nextSessions, at2_walks:nextWalks, at2_profile:nextProfile,
            at2_pending_saves:saves, at2_pending_deletes:pendingDeletes.filter(k=>!saves.includes(k)),
            at2_pending_walk_adds:walkAdds, at2_pending_walk_dels:pendingWalkDels.filter(k=>!walkAdds.includes(k)),
            at2_pending_prog_upserts:upserts, at2_pending_prog_deletes:pendingProgDeletes.filter(k=>!upserts.includes(k)),
            at2_pending_prog_activate:activeId, at2_pending_profile:pendingProfile || !!d.profile
          };
          window.WorkoutJournal.write(changes,true);
          programs=nextPrograms; activeProgramId=activeId || null; onboarded=nextPrograms.length>0;
          sessions=nextSessions; walks=nextWalks; profile=nextProfile;
          pendingSaves=saves; pendingDeletes=changes.at2_pending_deletes;
          pendingWalkAdds=walkAdds; pendingWalkDels=changes.at2_pending_walk_dels;
          pendingProgUpserts=upserts; pendingProgDeletes=changes.at2_pending_prog_deletes;
          pendingProgActivate=activeId || null; pendingProfile=changes.at2_pending_profile;
          invalidateSessionCaches();
        });
        ui.dayId=nextDayId();
        render();
        syncWithDb({force:true});
        showToast(tr('importLocal'));
      } catch (err) { alert(tr('errPrefix') + err.message); }
      return;
    }


    if (t.id === 'prog-save') {
      try {
        const p = JSON.parse($('#prog-box').value);
        if (!Array.isArray(p.days) || !p.days.length || p.days.some(d => !d.id || !Array.isArray(d.exercises) || d.exercises.some(x => !x.id || !x.name || !x.sets))) {
          throw new Error(tr('progStructErr'));
        }
        if (!addOrSaveProgram(p, true, activeProgramId)) return;
        render();
        alert(tr('progSavingAlert'));
      } catch (err) { alert(tr('errPrefix') + err.message); }
    }
    if (t.id === 'prog-reset' && confirm(tr('progResetConfirm'))) {
      addOrSaveProgram(clone(DEFAULT_PROGRAM), true, activeProgramId);
      render();
    }
  }

  if (ui.tab === 'profile') {
    const ed = ui.editingProgram;
    if (ed) {
      if (t.id === 'ed-cancel' || t.id === 'ed-cancel-top') { ui.editingProgram = null; render(); window.scrollTo(0, 0); return; }
      if (t.id === 'ed-day-add') {
        if (ed.days.length >= 7) return;
        const n = ed.days.length + 1;
        ed.days.push({ id: 'd' + n, name: tr('dayN', { n }), focus: '', exercises: [E('hareket_' + n, tr('newExDefault'), 3, '8-12', 'iso', '')] });
        render(); return;
      }
      if (t.classList.contains('ed-day-del')) {
        if (ed.days.length <= 1) return alert(tr('minOneDayAlert'));
        ed.days.splice(+t.dataset.di, 1);
        render(); return;
      }
      if (t.classList.contains('ed-ex-add')) {
        const di = +t.dataset.di;
        const d = ed.days[di];
        if (!d) return;
        if (d.exercises.length >= 20) { showToast(tr('exLimitReached')); return; }
        openExercisePicker('editor', di);
        return;
      }
      if (t.classList.contains('ed-ex-del')) {
        const d = ed.days[+t.dataset.di];
        if (d.exercises.length <= 1) return alert(tr('minOneExAlert'));
        d.exercises.splice(+t.dataset.ei, 1);
        render(); return;
      }
      if (t.classList.contains('ed-ex-up')) {
        const d = ed.days[+t.dataset.di], ei = +t.dataset.ei;
        if (ei > 0) { const tmp = d.exercises[ei - 1]; d.exercises[ei - 1] = d.exercises[ei]; d.exercises[ei] = tmp; render(); }
        return;
      }
      if (t.classList.contains('ed-ex-dn')) {
        const d = ed.days[+t.dataset.di], ei = +t.dataset.ei;
        if (ei < d.exercises.length - 1) { const tmp = d.exercises[ei + 1]; d.exercises[ei + 1] = d.exercises[ei]; d.exercises[ei] = tmp; render(); }
        return;
      }
      if (t.id === 'ed-save') {
        const name = (ed.name || '').trim();
        if (!name) { ed.error = tr('edNameEmpty'); render(); return; }
        const usedDay = new Set();
        const cleanDays = [];
        for (let di = 0; di < ed.days.length; di++) {
          const d = ed.days[di];
          const dName = (d.name || '').trim() || tr('dayN', { n: di + 1 });
          let dId = slugId(d.id || dName, 'd' + (di + 1));
          if (usedDay.has(dId)) dId = 'd' + (di + 1);
          while (usedDay.has(dId)) dId += '_' + (di + 1);
          usedDay.add(dId);

          const usedEx = new Set();
          const cleanEx = [];
          for (let ei = 0; ei < d.exercises.length; ei++) {
            const ex = d.exercises[ei];
            const exN = (ex.name || '').trim();
            if (!exN) { ed.error = tr('edExEmpty', { day: dName, n: ei + 1 }); render(); return; }
            let exId = (ex.id && !String(ex.id).startsWith('hareket_')) ? slugId(ex.id) : slugId(exN, 'ex_' + (ei + 1));
            if (usedEx.has(exId)) {
              let k = 2;
              while (usedEx.has(exId + '_' + k)) k++;
              exId += '_' + k;
            }
            usedEx.add(exId);
            const setsNum = Math.max(1, Math.min(10, Math.round(Number(ex.sets) || 3)));
            cleanEx.push({
              id: exId,
              name: exN,
              sets: setsNum,
              reps: (ex.reps || '').trim() || '8-12',
              type: ex.type === 'compound' ? 'compound' : 'iso',
              note: (ex.note || '').trim(),
              ...(ex.doubleWeight === true ? { doubleWeight: true } : {})
            });
          }
          cleanDays.push({ id: dId, name: dName, focus: (d.focus || '').trim(), exercises: cleanEx });
        }
        const wasOnboarded = onboarded;
        const built = { version: 4, name, description: (ed.description || '').trim(), days: cleanDays };
        if (!addOrSaveProgram(built, ed.isNew || ed.id === activeProgramId || !wasOnboarded, ed.isNew ? null : ed.id)) return;
        ui.editingProgram = null;
        if (!wasOnboarded) {
          ui.tab = 'workout';
          showToast(tr('progStartedToast', { name }));
        }
        render(); window.scrollTo(0, 0);
        return;
      }
      return;
    }

    // Profil & Hesap & Auth aksiyonları
    if (t.id === 'prof-save') {
      const rawH = num($('#prof-height')?.value);
      const rawW = num($('#prof-weight')?.value);
      profile = {
        displayName: ($('#prof-name')?.value || '').trim().slice(0, 80),
        goalText: ($('#prof-goal')?.value || '').trim().slice(0, 500),
        heightCm: rawH !== null && rawH >= 100 && rawH <= 250 ? Math.round(rawH) : null,
        weightKg: rawW !== null && rawW >= 25 && rawW <= 350 ? Math.round(rawW * 10) / 10 : null,
        shareHistoryWithGroup: !!$('#prof-share-hist')?.checked
      };
      saveProfileLocal();
      pendingProfile = true;
      saveQueue();
      ui.profileMsg = tr('profileSaving');
      render();
      await syncWithDb({ force: true, pushOnly: true });
      refreshMyRankSilent();
      ui.profileMsg = syncState.status === 'ok' ? tr('profileSavedSync') : tr('profileSavedLocal');
      render();
      return;
    }

    if (t.dataset.authmode) {
      authState.mode = t.dataset.authmode;
      authState.error = ''; authState.notice = '';
      render(); return;
    }
    if (t.id === 'auth-toggle-rec') {
      authState.mode = authState.mode === 'recovery' ? 'login' : 'recovery';
      authState.error = ''; authState.notice = '';
      render(); return;
    }

    const sb = window.SupabaseBridge;
    if (sb && authState.configured) {
      if (t.id === 'auth-logout') {
        const leavingId = authState.user?.id || store.get('at2_last_uid', null);
        if (pendingCount() || active) {
          if (pendingCount()) await syncWithDb({ force:true, pushOnly:true });
          if (pendingCount() || active) {
            if (!leavingId || !confirm(tr('pendingExit')) || !holdForAccount(leavingId)) return;
          }
        }
        try { await sb.signOut(); }
        catch (err) { alert(translateAuthError(err)); return; }
        resetLocalUserData();
        store.del('at2_last_uid');
        authState.authenticated = false;
        authState.user = null;
        authState.pendingConfirmEmail = '';
        syncState.status = 'guest';
        showToast(tr('logoutToast'));
        render(); return;
      }
      if (t.id === 'auth-resend-confirm') {
        const em = authState.pendingConfirmEmail || ($('#auth-email')?.value || authState.email || '').trim();
        if (!em || authState.busy) return;
        authState.busy = true; authState.error = ''; authState.notice = '';
        render();
        try {
          await sb.resendConfirmation(em);
          authState.notice = tr('resendConfirmOk');
        } catch (err) {
          authState.error = translateAuthError(err);
        } finally {
          authState.busy = false;
          render();
        }
        return;
      }
      if (t.id === 'auth-login' || t.id === 'auth-signup' || t.id === 'auth-send-rec' || t.id === 'auth-update-pw') {
        if (authState.busy) return;
        const name = ($('#auth-name')?.value || authState.name || '').trim();
        const email = ($('#auth-email')?.value || authState.email || '').trim();
        const pw = $('#auth-pw')?.value || '';
        const newPw = $('#auth-new-pw')?.value || '';
        if ($('#auth-name')) authState.name = name;
        if ($('#auth-email')) authState.email = email;

        if (t.id === 'auth-login' || t.id === 'auth-signup' || t.id === 'auth-send-rec') {
          if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            authState.error = tr('authValidEmail');
            authState.notice = '';
            render();
            return;
          }
        }
        if (t.id === 'auth-login' && !pw) {
          authState.error = tr('authEnterPw');
          authState.notice = '';
          render();
          return;
        }
        if (t.id === 'auth-signup' && pw.length < 6) {
          authState.error = tr('authMinPw');
          authState.notice = '';
          render();
          return;
        }
        if (t.id === 'auth-update-pw' && newPw.length < 6) {
          authState.error = tr('authMinPw');
          authState.notice = '';
          render();
          return;
        }

        authState.busy = true;
        authState.error = ''; authState.notice = '';
        render();
        try {
          if (t.id === 'auth-login') {
            await sb.signIn(email, pw);
            authState.pendingConfirmEmail = '';
            await syncWithDb({ force: true });
            if (authState.authenticated) {
              showToast(tr('loginOkToast'));
              if (!onboarded || programs.length === 0) {
                ui.tab = 'workout';
                window.scrollTo(0, 0);
              }
            }
          } else if (t.id === 'auth-signup') {
            const res = await sb.signUp(email, pw, name);
            if (res.alreadyRegistered) {
              authState.error = tr('authErrAlreadyReg');
            } else if (res.session) {
              authState.pendingConfirmEmail = '';
              await syncWithDb({ force: true });
              if (authState.authenticated) {
                if (name && !profile.displayName) {
                  profile.displayName = name.slice(0, 80);
                  saveProfileLocal();
                  pendingProfile = true;
                  saveQueue();
                  syncWithDb({ pushOnly: true });
                }
                authState.mode = 'login';
                const needsOnb = !onboarded || programs.length === 0;
                ui.noticeModal = {
                  title: tr('signupOkTitle'),
                  message: needsOnb ? tr('signupOkOnbMsg') : tr('signupOkMsg'),
                  cta: tr('continueBtn'),
                  onCloseTab: needsOnb ? 'workout' : null
                };
                renderModal();
              }
            } else {
              authState.mode = 'login';
              authState.pendingConfirmEmail = email;
              authState.notice = tr('authConfirmSent');
              ui.noticeModal = {
                title: tr('signupVerifyTitle'),
                message: tr('authConfirmSent'),
                cta: tr('okBtn'),
                onCloseTab: null
              };
              renderModal();
            }
          } else if (t.id === 'auth-send-rec') {
            await sb.resetPassword(email);
            authState.mode = 'login';
            authState.notice = tr('authRecSent');
          } else if (t.id === 'auth-update-pw') {
            await sb.updatePassword(newPw);
            authState.mode = 'login';
            authState.notice = tr('authPwUpdated');
            await syncWithDb({ force: true });
          }
        } catch (err) {
          if (t.id === 'auth-login' && String(err && err.message || '').toLowerCase().includes('email not confirmed')) {
            authState.pendingConfirmEmail = email;
          }
          authState.error = translateAuthError(err);
        } finally {
          authState.busy = false;
          render();
        }
        return;
      }
    }

    // Programlarım & Şablonlar
    if (t.id === 'new-prog') return openProgramEditor(null);
    const actBtn = t.closest('[data-prog-act]');
    if (actBtn) return switchActiveProgram(actBtn.dataset.progAct);
    const edBtn = t.closest('[data-prog-edit]');
    if (edBtn) {
      const target = programs.find(p => p.id === edBtn.dataset.progEdit);
      if (target) openProgramEditor(target);
      return;
    }
    const delBtn = t.closest('[data-prog-del]');
    if (delBtn) return deleteProgramById(delBtn.dataset.progDel);
    const tplBtn = t.closest('[data-tpl]');
    if (tplBtn) {
      const tpl = STARTER_TEMPLATES.find(x => x.key === tplBtn.dataset.tpl);
      if (!tpl) return;
      const tName = lang === 'en' ? (tpl.nameEn || tpl.name) : tpl.name;
      if (!confirm(tr('tplAddConfirm', { name:tName }))) return;
      const makeActive = !active && confirm(tr('newActive'));
      const built = buildTemplateProgram(tpl);
      addOrSaveProgram(built, makeActive, null);
      if (makeActive) {
        ui.tab = 'workout';
        showToast(tr('progStartedToast', { name: built.name }));
      }
      render(); window.scrollTo(0, 0);
      return;
    }
  }
});

/* ================= MODAL EVENTS ================= */
function copySharedProgramByItemId(rawItemId) {
  const itemId = String(rawItemId || '');
  if (!itemId || copiedProgFeedIds.has(itemId)) return;
  const feedItem = groupState.feed.find(x => String(x.id) === itemId);
  const payload =
    (feedItem && feedItem.payload && typeof feedItem.payload === 'object' ? feedItem.payload : null) ||
    (ui.sharedProgramModal && String(ui.sharedProgramModal.itemId) === itemId ? ui.sharedProgramModal.payload : null);
  const rawProg = payload && payload.program_json && typeof payload.program_json === 'object' ? payload.program_json : payload;
  if (!rawProg || !Array.isArray(rawProg.days) || rawProg.days.length === 0) return;
  const pCopy = clone(rawProg);
  pCopy.name = (payload.name || pCopy.name || tr('newProgDefault')).trim().slice(0, 80);
  if (payload.description && !pCopy.description) pCopy.description = String(payload.description).slice(0, 240);
  if (!addOrSaveProgram(pCopy, false, null)) return;
  copiedProgFeedIds.add(itemId);
  store.set('at2_copied_progs', [...copiedProgFeedIds].slice(-100));
  showToast(tr('groupProgCopiedToast', { name: pCopy.name }));
  render();
  if (ui.sharedProgramModal) renderModal();
}

const modalRoot = $('#modal-root');
modalRoot.addEventListener('input', e => {
  if (e.target.id === 'ex-picker-search' && ui.exercisePicker) {
    ui.exercisePicker.query = e.target.value;
    updateExercisePickerListDOM();
    return;
  }
  if (e.target.id === 'ex-picker-custom-input' && ui.exercisePicker) {
    ui.exercisePicker.customName = e.target.value;
    return;
  }
  if (e.target.id === 'finish-note' && ui.finishModal) {
    const val = e.target.value.slice(0, 300);
    ui.finishModal.notes = val;
    if (active) {
      active.note = val;
      saveActiveDebounced();
    }
    return;
  }
  if (e.target.id === 'walk-dist' && ui.walkModal) {
    ui.walkModal.distanceInput = e.target.value;
    return;
  }
  if (e.target.id === 'grp-add-email') {
    groupState.addEmail = e.target.value;
  }
});
modalRoot.addEventListener('change', e => {
  if (e.target.id === 'finish-share-note' && ui.finishModal) {
    ui.finishModal.shareNote = e.target.checked;
    return;
  }
  if (e.target.id === 'finish-share' && ui.finishModal) {
    if (!e.target.checked) {
      ui.finishModal.shareNote = false;
      $('#finish-share-note').checked = false;
    }
    $('#note-choice').hidden = !e.target.checked;
    $('#note-choice').style.display = e.target.checked ? 'flex' : 'none';
    ui.finishModal.shareToGroup = !!e.target.checked;
    const lbl = e.target.closest('.share-toggle');
    if (lbl) lbl.classList.toggle('checked', ui.finishModal.shareToGroup);
    return;
  }
  if (e.target.id === 'walk-share' && ui.walkModal) {
    ui.walkModal.shareToGroup = !!e.target.checked;
    const lbl = e.target.closest('.share-toggle');
    if (lbl) lbl.classList.toggle('checked', ui.walkModal.shareToGroup);
  }
});
modalRoot.addEventListener('keydown', e => {
  if (!ui.exercisePicker) return;
  if (e.key === 'Enter' && e.target && e.target.id === 'ex-picker-custom-input') {
    e.preventDefault();
    handleCustomExerciseAdd();
  } else if (e.key === 'Escape') {
    ui.exercisePicker = null;
    renderModal();
  }
});
modalRoot.addEventListener('click', async e => {
  if (ui.exercisePicker) {
    const t = e.target.closest('button') || e.target;
    if (e.target.id === 'sheet-bg' || t.id === 'ex-picker-close') {
      ui.exercisePicker = null;
      renderModal();
      return;
    }
    const chipBtn = t.closest('[data-ex-group]');
    if (chipBtn) {
      ui.exercisePicker.group = chipBtn.dataset.exGroup || 'all';
      updateExercisePickerListDOM();
      return;
    }
    if (t.id === 'ex-picker-custom-add') {
      handleCustomExerciseAdd();
      return;
    }
    const pickBtn = t.closest('[data-ex-pick]');
    if (pickBtn) {
      const cat = getExerciseCatalogSafe();
      const catEx = typeof cat.findById === 'function' ? cat.findById(pickBtn.dataset.exPick) : null;
      if (catEx) {
        addExerciseFromPicker({
          id: catEx.id,
          name: catEx.name,
          type: catEx.type || 'iso',
          doubleWeight: catEx.doubleWeight === true
        });
      }
      return;
    }
    return;
  }
  if (ui.rankGuideModal) {
    const t = e.target.closest('button') || e.target;
    if (e.target.id === 'sheet-bg' || t.id === 'rank-guide-close') {
      ui.rankGuideModal = false;
      renderModal();
    }
    return;
  }
  if (ui.userRankModal) {
    const t = e.target.closest('button') || e.target;
    if (e.target.id === 'sheet-bg' || t.id === 'urank-close') {
      ui.userRankModal = null;
      renderModal();
    }
    return;
  }
  if (ui.walkModal) {
    const t = e.target.closest('button') || e.target;
    if (e.target.id === 'sheet-bg' || t.id === 'walk-cancel') {
      ui.walkModal = null;
      renderModal();
      return;
    }
    const tempoBtn = t.closest('[data-walk-tempo]');
    if (tempoBtn) {
      if ($('#walk-dist')) ui.walkModal.distanceInput = $('#walk-dist').value;
      const tp = tempoBtn.dataset.walkTempo;
      if (tp === 'light' || tp === 'moderate' || tp === 'high') {
        ui.walkModal.tempo = tp;
      }
      renderModal();
      return;
    }
    const feelBtn = t.closest('[data-walk-feel]');
    if (feelBtn) {
      if ($('#walk-dist')) ui.walkModal.distanceInput = $('#walk-dist').value;
      const f = feelBtn.dataset.walkFeel;
      ui.walkModal.feeling = ui.walkModal.feeling === f ? null : f;
      renderModal();
      return;
    }
    if (t.id === 'walk-save') {
      const distVal = $('#walk-dist') ? $('#walk-dist').value : ui.walkModal.distanceInput;
      saveWalkEntry(ui.walkModal.date, distVal, ui.walkModal.feeling, ui.walkModal.shareToGroup, ui.walkModal.tempo);
      return;
    }
    if (t.id === 'walk-delete') {
      if (confirm(tr('walkRemoveConfirm'))) {
        removeWalkEntry(ui.walkModal.date);
      }
      return;
    }
    return;
  }
  if (ui.memberProfileModal) {
    const t = e.target.closest('button') || e.target;
    if (e.target.id === 'sheet-bg' || t.id === 'mprof-close') {
      ui.memberProfileModal = null;
      renderModal();
      return;
    }
    if (t.id === 'mprof-back') {
      ui.memberProfileModal = null;
      ui.groupInfoOpen = true;
      renderModal();
      return;
    }
    const sessBtn = t.closest('[data-mprof-sess]');
    if (sessBtn) {
      const sid = String(sessBtn.dataset.mprofSess);
      ui.memberProfileModal.openSessionId = ui.memberProfileModal.openSessionId === sid ? null : sid;
      renderModal();
      return;
    }
    const progDayBtn = t.closest('[data-mprof-prog-day]');
    if (progDayBtn) {
      const dIdx = Number(progDayBtn.dataset.mprofProgDay);
      ui.memberProfileModal.openProgDayIdx = ui.memberProfileModal.openProgDayIdx === dIdx ? null : dIdx;
      renderModal();
      return;
    }
    const copyMemberProgBtn = t.closest('[data-copy-member-prog]');
    if (copyMemberProgBtn && ui.memberProfileModal.data && ui.memberProfileModal.data.activeProgram) {
      const ap = ui.memberProfileModal.data.activeProgram;
      const key = 'mprog:' + String(ap.id);
      if (copiedProgFeedIds.has(key)) return;
      const rawProg = ap.program_json;
      if (!rawProg || !Array.isArray(rawProg.days) || rawProg.days.length === 0) return;
      const pCopy = clone(rawProg);
      pCopy.name = (ap.name || pCopy.name || tr('newProgDefault')).trim().slice(0, 80);
      if (ap.description && !pCopy.description) pCopy.description = String(ap.description).slice(0, 240);
      if (!addOrSaveProgram(pCopy, false, null)) return;
      copiedProgFeedIds.add(key);
      store.set('at2_copied_progs', [...copiedProgFeedIds].slice(-100));
      showToast(tr('groupProgCopiedToast', { name: pCopy.name }));
      renderModal();
      return;
    }
    return;
  }
  if (ui.sharedProgramModal) {
    const t = e.target.closest('button') || e.target;
    if (e.target.id === 'sheet-bg' || t.id === 'pdetail-close') {
      ui.sharedProgramModal = null;
      renderModal();
      return;
    }
    const copyBtn = t.closest('[data-copy-shared-prog]');
    if (copyBtn) {
      copySharedProgramByItemId(copyBtn.dataset.copySharedProg);
      return;
    }
    return;
  }
  if (ui.shareProgramModal) {
    const t = e.target.closest('button') || e.target;
    if (e.target.id === 'sheet-bg' || t.id === 'share-prog-close') {
      ui.shareProgramModal = false;
      renderModal();
      return;
    }
    const shareBtn = t.closest('[data-share-prog-id]');
    if (shareBtn && groupState.group && authState.user && window.DataLayer && !groupState.sending) {
      const progId = String(shareBtn.dataset.shareProgId);
      const progObj = programs.find(p => String(p.id) === progId);
      if (!progObj || !progObj.program) return;
      pinGroupBottomBriefly();
      ui.shareProgramModal = false;
      groupState.sending = true;
      renderModal();
      const sendBtn = $('#chat-send');
      if (sendBtn) sendBtn.disabled = true;
      try {
        const senderName = profile.displayName || authState.user.name || authState.user.email || tr('groupMemberFallback');
        const snapshot = {
          name: progObj.name || progObj.program.name || tr('newProgDefault'),
          description: progObj.description || progObj.program.description || '',
          program_json: clone(progObj.program)
        };
        const inserted = await window.DataLayer.shareProgramToGroup(
          groupState.group.id,
          authState.user.id,
          senderName,
          snapshot
        );
        if (inserted) appendFeedItem(inserted, true);
      } catch (err) {
        showToast((err && err.message) || tr('groupSendErr'));
      } finally {
        groupState.sending = false;
        const curSendBtn = $('#chat-send');
        if (curSendBtn) curSendBtn.disabled = false;
        else if (ui.tab === 'group') render();
        if (ui.tab === 'group' && ui.onlineSubView === 'group' && window.GroupChatUI) {
          window.GroupChatUI.scrollFeedToBottom({ instant: true });
        }
      }
      return;
    }
    return;
  }
  if (ui.groupInfoOpen) {
    const t = e.target.closest('button') || e.target;
    if (e.target.id === 'sheet-bg' || t.id === 'grp-info-close') {
      ui.groupInfoOpen = false;
      renderModal();
      return;
    }
    const memberBtn = t.closest('[data-member-profile]');
    if (memberBtn) {
      openMemberProfile(memberBtn.dataset.memberProfile, true);
      return;
    }
    if (t.id === 'grp-add-btn') {
      const em = ($('#grp-add-email')?.value || groupState.addEmail || '');
      handleGroupAddMember(em);
      return;
    }
    const cancelInv = t.closest('[data-cancel-invite]');
    if (cancelInv) {
      handleGroupCancelInvite(cancelInv.dataset.cancelInvite);
      return;
    }
    if (t.id === 'grp-leave-btn') {
      handleGroupLeave();
      return;
    }
    return;
  }
  if (ui.noticeModal) {
    const t = e.target.closest('button') || e.target;
    if (e.target.id === 'sheet-bg' || t.id === 'notice-ok') {
      const nextTab = ui.noticeModal.onCloseTab;
      ui.noticeModal = null;
      renderModal();
      if (nextTab) {
        ui.tab = nextTab;
        render();
        window.scrollTo(0, 0);
      }
    }
    return;
  }
  if (!ui.finishModal) return;
  if (e.target.id === 'sheet-bg') { ui.finishModal = null; renderModal(); return; }
  const t = e.target.closest('button') || e.target;
  if (t.id === 'finish-cancel') { flushActiveSave(); ui.finishModal = null; renderModal(); if (ui.tab === 'workout' && ui.inSession) render(); return; }
  if (t.id === 'finish-confirm') { commitFinishWorkout(); return; }
  const fatBtn = t.closest('[data-fat]');
  if (fatBtn) {
    ui.finishModal.fatigue = +fatBtn.dataset.fat;
    renderModal();
  }
});

/* ================= EKRAN UYUMASIN + OTO SENKRON + SW ================= */
let wakeLockSentinel = null;
let wakeLockPending = false;

function releaseWakeLock() {
  const sentinel = wakeLockSentinel;
  wakeLockSentinel = null;
  if (sentinel && typeof sentinel.release === 'function') {
    sentinel.release().catch(() => {});
  }
}

async function keepAwake() {
  if (!('wakeLock' in navigator) || document.visibilityState !== 'visible' || !active || !ui.inSession || ui.tab !== 'workout') {
    releaseWakeLock();
    return;
  }
  if (wakeLockSentinel || wakeLockPending) return;
  wakeLockPending = true;
  try {
    const sentinel = await navigator.wakeLock.request('screen');
    if (!active || !ui.inSession || ui.tab !== 'workout' || document.visibilityState !== 'visible') {
      if (sentinel && typeof sentinel.release === 'function') sentinel.release().catch(() => {});
      return;
    }
    wakeLockSentinel = sentinel;
    if (sentinel && typeof sentinel.addEventListener === 'function') {
      sentinel.addEventListener('release', () => {
        if (wakeLockSentinel === sentinel) wakeLockSentinel = null;
      }, { once: true });
    }
  } catch {
    // ignore wakeLock errors
  } finally {
    wakeLockPending = false;
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    commitRestTimerIfPending();
    flushActiveSave();
    releaseWakeLock();
    if (groupUnsub && typeof groupUnsub.untrack === 'function') groupUnsub.untrack();
    return;
  }
  if (document.visibilityState === 'visible') {
    keepAwake();
    updateSessionTimersDOM();
    if (groupUnsub && typeof groupUnsub.track === 'function') groupUnsub.track();
    if (!syncState.lastSync || Date.now() - syncState.lastSync > 30000) {
      syncWithDb();
    } else if (authState.authenticated) {
      catchUpGroupFeed({ includeMembers: true });
    }
  }
});
window.addEventListener('focus', () => {
  if (groupUnsub && typeof groupUnsub.track === 'function') groupUnsub.track();
  if (authState.authenticated && ui.tab === 'group' && (Date.now() - lastGroupCatchupAt >= 35000)) {
    catchUpGroupFeed({ includeMembers: true });
  }
});
window.addEventListener('pageshow', () => {
  updateSessionTimersDOM();
  if (groupUnsub && typeof groupUnsub.track === 'function') groupUnsub.track();
  if (authState.authenticated && ui.tab === 'group' && (Date.now() - lastGroupCatchupAt >= 35000)) {
    catchUpGroupFeed({ includeMembers: true });
  }
});
window.addEventListener('pagehide', () => {
  commitRestTimerIfPending();
  flushActiveSave();
  if (groupUnsub && typeof groupUnsub.untrack === 'function') groupUnsub.untrack();
});
window.addEventListener('beforeunload', () => {
  if (groupUnsub && typeof groupUnsub.untrack === 'function') groupUnsub.untrack();
});
window.addEventListener('online', () => {
  syncWithDb({ force: true });
  if (authState.authenticated) catchUpGroupFeed({ includeMembers: true, force: true });
});
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

if (ui.dayId !== FREE_DAY_ID && !dayById(ui.dayId)) ui.dayId = (currentProgram().days[0] && currentProgram().days[0].id) || 'd1';
render();
keepAwake();
initAuth().then(() => syncWithDb());
