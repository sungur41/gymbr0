// Durable checkpoints for a multi-key update, with recovery after an interrupted import.
window.WorkoutJournal = (() => {
  'use strict';
  const key = 'at2_restore_in_progress';
  function put(k, data) {
    if (data == null) localStorage.removeItem(k);
    else localStorage.setItem(k, data);
  }
  function rollback(before) {
    for (const k of Object.keys(before)) localStorage.removeItem(k);
    for (const [k, value] of Object.entries(before)) put(k, value);
  }
  function recover() {
    const raw = localStorage.getItem(key);
    if (raw) {
      rollback(JSON.parse(raw));
      localStorage.removeItem(key);
    }
  }
  function write(entries, checkpoint = false) {
    const before = {};
    for (const k of Object.keys(entries)) before[k] = localStorage.getItem(k);
    if (checkpoint) localStorage.setItem(key, JSON.stringify(before));
    const changed = {};
    try {
      for (const [k, value] of Object.entries(entries)) {
        const raw = value === undefined ? null : JSON.stringify(value);
        if (before[k] === raw) continue;
        put(k, raw);
        changed[k] = before[k];
      }
      if (checkpoint) localStorage.removeItem(key);
    } catch (error) {
      rollback(changed);
      if (checkpoint) localStorage.removeItem(key);
      throw error;
    }
  }
  function locked(fn) {
    return navigator.locks?.request
      ? navigator.locks.request('gymbr0:local-write', fn)
      : Promise.resolve().then(fn);
  }
  function validBackup(d) {
    const dl = window.DataLayer;
    if (!d || !Array.isArray(d.sessions) || (d.backupVersion != null && d.backupVersion !== 2)) return false;
    const list = d.programs;
    if (Array.isArray(list)) {
      if (!list.every(p => p && p.id != null && String(p.id).trim() && dl.validProgram(p.program))) return false;
      if (new Set(list.map(p => String(p.id))).size !== list.length) return false;
    } else if (!dl.validProgram(d.program)) return false;
    if (d.profile != null && (Array.isArray(d.profile) || typeof d.profile !== 'object')) return false;
    if (d.walks != null && (!Array.isArray(d.walks) || !d.walks.every(w => dl.normalizeWalkEntry(w)))) return false;
    const ids = new Set();
    return d.sessions.every(row => {
      if (!row || row.id == null || !String(row.id).trim() || ids.has(String(row.id)) ||
          typeof row.dayId !== 'string' || !row.dayId || !dl.normalizeDate(row.date) ||
          row.date !== dl.normalizeDate(row.date) || !row.sets || Array.isArray(row.sets)) return false;
      if (row.exerciseNames != null && (typeof row.exerciseNames !== 'object' || Array.isArray(row.exerciseNames)
          || Object.values(row.exerciseNames).some(label=>typeof label!=='string'))) return false;
      if (row.notes != null && typeof row.notes !== 'string') return false;
      ids.add(String(row.id));
      const sets = Object.values(row.sets);
      return sets.length > 0 && sets.every(a => Array.isArray(a) && a.length && a.every(dl.validSet));
    });
  }
  return { write, locked, recover, validBackup };
})();
