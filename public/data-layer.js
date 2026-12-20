'use strict';

window.DataLayer = (function () {
  function getBridge() {
    if (!window.SupabaseBridge) {
      throw new Error('SupabaseBridge is not initialized');
    }
    return window.SupabaseBridge;
  }

  function getClient() {
    const client = getBridge().getClient();
    if (!client) {
      throw new Error('Supabase client is not available');
    }
    return client;
  }

  function apiUrl(path) {
    return typeof window.getApiUrl === 'function' ? window.getApiUrl(path) : path;
  }

  async function getAccessToken() {
    const token = await getBridge().getAccessToken();
    if (!token) {
      const err = new Error('Authentication required');
      err.status = 401;
      err.code = 'AUTH';
      throw err;
    }
    return token;
  }

  const DOUBLE_SUFFIX_RE = /\s*\(2×\)\s*$/;
  const FREE_DAY_ID = 'free';
  function stripDoubleSuffix(name) {
    return String(name || '').replace(DOUBLE_SUFFIX_RE, '').trim();
  }
  function getSessionExMult(s, exId) {
    return s && s.weightMults && Number(s.weightMults[exId]) === 2 ? 2 : 1;
  }

  function parseNumber(val) {
    if (val === null || val === undefined || val === '') return null;
    const n = parseFloat(String(val).replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  }

  function normalizeDate(val) {
    const d = typeof val === 'string' ? val.trim().slice(0, 10) : '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return null;
    const date = new Date(d + 'T00:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10) === d ? d : null;
  }

  function validSet(entry) {
    if (!entry || !/^\d+$/.test(String(entry.r ?? '').trim())) return false;
    const reps = Number(entry.r);
    if (!Number.isSafeInteger(reps) || reps < 1 || reps > 2147483647) return false;
    const weight = String(entry.w ?? '').trim().replace(',', '.');
    return !weight || (/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(weight) && Number(weight) <= 99999.99);
  }

  function validProgram(program) {
    if (!Array.isArray(program?.days) || !program.days.length) return false;
    const days = new Set();
    const key = id => typeof id === 'string' && !!id.trim() && !['__proto__','constructor','prototype'].includes(id);
    return program.days.every(d => {
      if (!key(d?.id) || days.has(d.id) || !Array.isArray(d.exercises) || !d.exercises.length) return false;
      days.add(d.id);
      const ids = new Set();
      return d.exercises.every(ex => {
        if (!key(ex?.id) || ids.has(ex.id) || typeof ex.name !== 'string' || !ex.name.trim() ||
            !Number.isInteger(ex.sets) || ex.sets < 1 || ex.sets > 10) return false;
        ids.add(ex.id);
        return true;
      });
    });
  }

  const VALID_WALK_FEELINGS = new Set(['energized', 'normal', 'tired']);
  const VALID_WALK_TEMPOS = new Set(['light', 'moderate', 'high']);

  function normalizeWalkEntry(item) {
    if (!item) return null;
    let rawDate = '';
    let rawDist = null;
    let rawFeel = null;
    let rawTempo = null;

    if (typeof item === 'string') {
      rawDate = item.trim().slice(0, 10);
    } else if (typeof item === 'object') {
      const dCandidate = item.date || item.walk_date || item.walkDate || '';
      rawDate = typeof dCandidate === 'string' ? dCandidate.trim().slice(0, 10) : '';
      rawDist = item.distance_km !== undefined ? item.distance_km : item.distanceKm;
      rawFeel = item.feeling;
      rawTempo = item.tempo;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) return null;

    if (!normalizeDate(rawDate)) return null;
    const distNum = parseNumber(rawDist);
    if (rawDist != null && String(rawDist).trim() &&
        (!/^\d+(?:[.,]\d{1,2})?$/.test(String(rawDist).trim()) || distNum === null || distNum < 0 || distNum > 999.99)) return null;
    const distance_km =
      distNum !== null && Number.isFinite(distNum) && distNum >= 0 && distNum <= 999.99
        ? Math.round(distNum * 100) / 100
        : null;

    const feelStr = typeof rawFeel === 'string' ? rawFeel.trim().toLowerCase() : '';
    const feeling = VALID_WALK_FEELINGS.has(feelStr) ? feelStr : null;

    const tempoStr = typeof rawTempo === 'string' ? rawTempo.trim().toLowerCase() : '';
    const tempo = VALID_WALK_TEMPOS.has(tempoStr) ? tempoStr : null;

    return { date: rawDate, distance_km, feeling, tempo };
  }

  function chunkArray(arr, size) {
    const out = [];
    for (let i = 0; i < arr.length; i += size) {
      out.push(arr.slice(i, i + size));
    }
    return out;
  }

  async function fetchSetsForSessions(client, sessionIds) {
    if (!sessionIds.length) return [];
    const chunks = chunkArray(sessionIds, 50);
    const pageSize = 1000;
    const CONCURRENCY = 4;

    async function fetchChunk(chunk) {
      const rowsOut = [];
      let from = 0;
      while (true) {
        const { data, error, count } = await client
          .from('workout_sets')
          .select('session_id, exercise_id, exercise_name, set_index, weight_kg, reps', { count: 'exact' })
          .in('session_id', chunk)
          .order('session_id', { ascending: true })
          .order('exercise_id', { ascending: true })
          .order('set_index', { ascending: true })
          .range(from, from + pageSize - 1);

        if (error) throw error;
        const rows = data || [];
        for (let i = 0; i < rows.length; i++) rowsOut.push(rows[i]);
        if (count != null ? rowsOut.length >= count : rows.length < pageSize) break;
        if (!rows.length) throw new Error('Incomplete set page');
        from += rows.length;
      }
      return rowsOut;
    }

    const allSets = [];
    for (let i = 0; i < chunks.length; i += CONCURRENCY) {
      const batch = chunks.slice(i, i + CONCURRENCY);
      const batchResults = await Promise.all(batch.map(fetchChunk));
      for (let b = 0; b < batchResults.length; b++) {
        const chunkRows = batchResults[b];
        for (let r = 0; r < chunkRows.length; r++) {
          allSets.push(chunkRows[r]);
        }
      }
    }
    return allSets;
  }

  // A stable tie-breaker keeps sessions on the same date in a deterministic order.
  async function readPages(build) {
    const rows = [];
    const pageSize = 250;
    for (;;) {
      const offset = rows.length;
      const { data, error, count } = await build().range(offset, offset + pageSize - 1);
      if (error) throw error;
      if (!data?.length) {
        if (count != null && offset < count) throw new Error('Incomplete history');
        break;
      }
      rows.push(...data);
      if (count != null ? rows.length >= count : data.length < pageSize) break;
    }
    return { data: rows };
  }

  async function loadAllUserData(userId) {
    const client = getClient();

    const [profRes, progRes, sessRes, walkRes, aiRes] = await Promise.all([
      client
        .from('profiles')
        .select('id, email, display_name, goal_text, height_cm, weight_kg, share_history_with_group')
        .eq('id', userId)
        .maybeSingle(),
      readPages(() => client
        .from('programs')
        .select('id, client_id, name, description, program_json, is_active, created_at, updated_at', { count: 'exact' })
        .eq('user_id', userId)
        .order('is_active', { ascending: false })
        .order('updated_at', { ascending: false }).order('id')),
      readPages(() => client
        .from('workout_sessions')
        .select(
          'id, client_id, program_id, program_client_id, workout_date, day_id, day_name, duration_min, fatigue, notes, total_sets, total_volume_kg, sore_muscles, soreness_logged_at, created_at', { count: 'exact' }
        )
        .eq('user_id', userId)
        .order('workout_date', { ascending: false })
        .order('created_at', { ascending: false })
        .order('id')),
      readPages(() => client
        .from('walks')
        .select('walk_date, distance_km, feeling, tempo', { count: 'exact' })
        .eq('user_id', userId)
        .order('walk_date', { ascending: false })
        .order('id')),
      client
        .from('ai_analyses')
        .select('analysis_text, session_count, updated_at')
        .eq('user_id', userId)
        .maybeSingle(),
    ]);

    if (profRes.error) throw profRes.error;
    if (progRes.error) throw progRes.error;
    if (sessRes.error) throw sessRes.error;
    if (walkRes.error) throw walkRes.error;
    if (aiRes.error) throw aiRes.error;

    const sessionRows = sessRes.data || [];
    const sessionIds = sessionRows.map((r) => r.id);
    const setRows = await fetchSetsForSessions(client, sessionIds);

    const counts = new Map();
    for (const row of setRows) counts.set(row.session_id, (counts.get(row.session_id) || 0) + 1);
    if (sessionRows.some(row => row.total_sets != null && Number(row.total_sets) !== (counts.get(row.id) || 0))) {
      throw new Error('Incomplete workout snapshot');
    }
    const namesBySession = Object.create(null);
    const setsBySession = Object.create(null);
    const weightMultsBySession = Object.create(null);
    for (let i = 0; i < setRows.length; i++) {
      const row = setRows[i];
      const sid = row.session_id;
      if (!setsBySession[sid]) setsBySession[sid] = Object.create(null);
      if (!namesBySession[sid]) namesBySession[sid] = Object.create(null);
      const rawExName = row.exercise_name || row.exercise_id;
      if (DOUBLE_SUFFIX_RE.test(String(rawExName))) {
        if (!weightMultsBySession[sid]) weightMultsBySession[sid] = Object.create(null);
        weightMultsBySession[sid][row.exercise_id] = 2;
      }
      namesBySession[sid][row.exercise_id] = stripDoubleSuffix(rawExName) || row.exercise_id;
      if (!setsBySession[sid][row.exercise_id]) setsBySession[sid][row.exercise_id] = [];
      setsBySession[sid][row.exercise_id].push({
        w: row.weight_kg == null ? '' : String(Number(row.weight_kg)),
        r: String(row.reps),
      });
    }

    const profile = {
      displayName: (profRes.data && profRes.data.display_name) || '',
      goalText: (profRes.data && profRes.data.goal_text) || '',
      heightCm: profRes.data?.height_cm ?? null,
      weightKg: profRes.data?.weight_kg != null ? Number(profRes.data.weight_kg) : null,
      shareHistoryWithGroup: !!(profRes.data && profRes.data.share_history_with_group),
    };

    const programs = (progRes.data || []).map((r) => ({
      id: r.client_id,
      dbId: r.id,
      name: r.name,
      description: r.description || '',
      program: r.program_json,
      isActive: !!r.is_active,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));

    const sessions = sessionRows.map((r) => {
      const isFree = r.day_id === FREE_DAY_ID;
      return {
        id: r.client_id,
        dbId: r.id,
        date: r.workout_date,
        dayId: r.day_id,
        ...(isFree ? { isFreeWorkout: true } : {}),
        dayName: r.day_name || (isFree ? 'Serbest Antrenman' : ''),
        dur: r.duration_min ?? undefined,
        fatigue: r.fatigue ?? undefined,
        notes: r.notes ?? undefined,
        programId: isFree ? undefined : (r.program_client_id ?? undefined),
        createdAt: r.created_at || undefined,
        soreMuscles: Array.isArray(r.sore_muscles) ? r.sore_muscles : [],
        sorenessLoggedAt: r.soreness_logged_at || null,
        exerciseNames: namesBySession[r.id] || {},
        ...(weightMultsBySession[r.id] ? { weightMults: weightMultsBySession[r.id] } : {}),
        sets: setsBySession[r.id] || {},
      };
    });

    const walks = (walkRes.data || [])
      .map((r) => normalizeWalkEntry(r))
      .filter(Boolean);

    const aiCache = {
      text: (aiRes.data && aiRes.data.analysis_text) || null,
      updatedAt: (aiRes.data && aiRes.data.updated_at) || null,
      sessionCount: (aiRes.data && aiRes.data.session_count) || 0,
    };

    return { profile, programs, sessions, walks, aiCache };
  }

  async function saveProfile(userId, payload) {
    const client = getClient();
    const displayName = payload && typeof payload.displayName === 'string' ? payload.displayName.trim() : '';
    const goalText = payload && typeof payload.goalText === 'string' ? payload.goalText.trim() : '';
    const rawHeight = parseNumber(payload && payload.heightCm);
    const heightCm = rawHeight !== null && Number.isFinite(rawHeight) && rawHeight >= 100 && rawHeight <= 250
      ? Math.round(rawHeight)
      : null;
    const rawWeight = parseNumber(payload && payload.weightKg);
    const weightKg = rawWeight !== null && Number.isFinite(rawWeight) && rawWeight >= 25 && rawWeight <= 350
      ? Math.round(rawWeight * 10) / 10
      : null;
    const shareHistoryWithGroup = !!(payload && payload.shareHistoryWithGroup);
    const now = new Date().toISOString();

    const { data: updated, error: upErr } = await client
      .from('profiles')
      .update({
        display_name: displayName,
        goal_text: goalText,
        height_cm: heightCm,
        weight_kg: weightKg,
        share_history_with_group: shareHistoryWithGroup,
        updated_at: now,
      })
      .eq('id', userId)
      .select('id');

    if (upErr) throw upErr;

    if (!updated || updated.length === 0) {
      let email = '';
      try {
        const authRes = await client.auth.getUser();
        email = (authRes && authRes.data && authRes.data.user && authRes.data.user.email) || '';
      } catch {
        email = '';
      }
      const { error: insErr } = await client.from('profiles').upsert(
        {
          id: userId,
          email: email,
          display_name: displayName,
          goal_text: goalText,
          height_cm: heightCm,
          weight_kg: weightKg,
          share_history_with_group: shareHistoryWithGroup,
          updated_at: now,
        },
        { onConflict: 'id' }
      );
      if (insErr) throw insErr;
    }

    return { displayName, goalText, heightCm, weightKg, shareHistoryWithGroup };
  }

  async function upsertPrograms(userId, list, activeClientId, remove = []) {
    const client = getClient();
    if (!Array.isArray(list)) throw new Error("Invalid programs");

    // Deduplicate by client_id (last write wins) to avoid Postgres upsert conflicts
    const dedupMap = new Map();
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (!p || p.id == null) continue;
      dedupMap.set(String(p.id), p);
    }
    const items = Array.from(dedupMap.values());
    if (!items.length && !activeClientId && !remove.length) return [];

    let targetActiveId = activeClientId ? String(activeClientId) : null;
    if (!targetActiveId) {
      const flagged = items.find((p) => p.setActive || p.isActive);
      if (flagged) targetActiveId = String(flagged.id);
    }

    const now = new Date().toISOString();
    const rows = items.map((p) => {
      const cid = String(p.id);
      const progJson = p.program || p.program_json || p;
      if (!validProgram(progJson)) throw new Error('Invalid program');
      const isAct = targetActiveId ? cid === targetActiveId : !!(p.setActive || p.isActive);
      return {
        user_id: userId,
        client_id: cid,
        name: String(p.name || (progJson && progJson.name) || 'Program').slice(0, 120),
        description: String(p.description || (progJson && progJson.description) || '').slice(0, 500),
        program_json: progJson,
        is_active: isAct,
        updated_at: now,
      };
    });

    const { data, error } = await client.rpc('save_programs_v2', {
      p_programs: rows, p_active: targetActiveId, p_remove: remove.map(String)
    });
    if (error) throw error;
    return data || [];
  }

  async function setActiveProgram(userId, clientId) {
    return upsertPrograms(userId, [], String(clientId));
  }

  async function saveSessions(userId, sessionList, resolveExerciseNameFn, resolveDayNameFn) {
    const client = getClient();
    if (!Array.isArray(sessionList) || sessionList.length === 0) return {};

    // Deduplicate by client_id (last write wins)
    const dedupMap = new Map();
    for (let i = 0; i < sessionList.length; i++) {
      const s = sessionList[i];
      if (!s || s.id == null) continue;
      dedupMap.set(String(s.id), s);
    }
    const items = Array.from(dedupMap.values());
    if (!items.length) return {};

    const sessionRows = [];

    for (let i = 0; i < items.length; i++) {
      const s = items[i];
      const clientId = String(s.id);
      const rawDayId = String(s.dayId || 'd1');
      const isFree = !!(s.isFreeWorkout || rawDayId === FREE_DAY_ID);
      const dayId = isFree ? FREE_DAY_ID : rawDayId;
      const progClientId = isFree ? null : (s.programId ? String(s.programId) : null);

      let dayName = typeof s.dayName === 'string' ? s.dayName.trim() : '';
      if (!dayName && !isFree && typeof resolveDayNameFn === 'function') {
        dayName = resolveDayNameFn(dayId, progClientId || undefined) || '';
      }
      if (!dayName) dayName = isFree ? 'Serbest Antrenman' : dayId;

      const durNum = parseNumber(s.dur);
      const durationMin = durNum !== null && durNum >= 0 ? Math.round(durNum) : null;

      const fatNum = parseNumber(s.fatigue);
      const fatigue = fatNum !== null && fatNum >= 1 && fatNum <= 3 ? Math.round(fatNum) : null;

      const notes = typeof s.notes === 'string' && s.notes.trim() ? s.notes.trim().slice(0, 2000) : null;

      let totalSets = 0;
      let totalVolume = 0;
      const flatSets = [];

      const setsObj = s.sets && typeof s.sets === 'object' ? s.sets : {};
      const exIds = Object.keys(setsObj);
      for (let e = 0; e < exIds.length; e++) {
        const exId = exIds[e];
        const arr = Array.isArray(setsObj[exId]) ? setsObj[exId] : [];
        const rawBaseName = s.exerciseNames?.[exId] || (!isFree && typeof resolveExerciseNameFn === 'function'
          ? resolveExerciseNameFn(exId, progClientId || undefined, dayId) : null) || exId;
        const baseName = stripDoubleSuffix(rawBaseName) || String(exId);
        const mult = getSessionExMult(s, exId);
        const storedExName = mult === 2
          ? baseName.slice(0, 134) + ' (2×)'
          : baseName.slice(0, 140);

        let setIdx = 0;
        for (let k = 0; k < arr.length; k++) {
          const entry = arr[k];
          if (!validSet(entry)) throw new Error('Invalid set');
          const reps = Number(entry.r);
          const wNum = parseNumber(entry.w);
          const weightKg = wNum !== null && wNum >= 0 ? Math.round(wNum * 100) / 100 : null;

          totalSets += 1;
          totalVolume += (weightKg || 0) * reps * mult;

          flatSets.push({
            exercise_id: exId,
            exercise_name: storedExName,
            set_index: setIdx,
            weight_kg: weightKg,
            reps: reps,
          });
          setIdx += 1;
        }
      }

      if (!flatSets.length || !normalizeDate(s.date)) throw new Error('Invalid workout');

      sessionRows.push({
        user_id: userId,
        sets: flatSets,
        program_client_id: progClientId,
        client_id: clientId,
        workout_date: normalizeDate(s.date),
        day_id: dayId,
        day_name: dayName.slice(0, 120),
        duration_min: durationMin,
        fatigue: fatigue,
        notes: notes,
        total_sets: totalSets,
        total_volume_kg: Math.round(totalVolume * 100) / 100,
        sore_muscles: Array.isArray(s.soreMuscles) ? s.soreMuscles : [],
        soreness_logged_at: s.sorenessLoggedAt || null,
      });
    }

    const ids = Object.create(null);
    for (const chunk of chunkArray(sessionRows, 50)) {
      const { data, error } = await client.rpc('save_workouts_v2', { p_sessions: chunk });
      if (error) throw error;
      if (chunk.some(row => !data?.[row.client_id])) throw new Error('Incomplete workout receipt');
      Object.assign(ids, data);
    }
    return ids;
  }

  async function saveSessionSoreness(userId, clientId, soreMuscles, loggedAtIso) {
    const client = getClient();
    const muscles = Array.isArray(soreMuscles)
      ? soreMuscles.map((m) => String(m || '').trim()).filter(Boolean)
      : [];
    const loggedAt = loggedAtIso || new Date().toISOString();

    const { error } = await client
      .from('workout_sessions')
      .update({
        sore_muscles: muscles,
        soreness_logged_at: loggedAt,
      })
      .eq('user_id', userId)
      .eq('client_id', String(clientId));

    if (error) throw error;
    return { soreMuscles: muscles, sorenessLoggedAt: loggedAt };
  }

  async function deleteSession(userId, clientId) {
    const client = getClient();
    const { error } = await client
      .from('workout_sessions')
      .delete()
      .eq('user_id', userId)
      .eq('client_id', String(clientId));
    if (error) throw error;
  }

  async function addWalks(userId, items) {
    const client = getClient();
    if (!Array.isArray(items) || items.length === 0) return;

    const byDate = new Map();
    for (let i = 0; i < items.length; i++) {
      const norm = normalizeWalkEntry(items[i]);
      if (!norm) throw new Error('Invalid walk');
      byDate.set(norm.date, {
        user_id: userId,
        walk_date: norm.date,
        distance_km: norm.distance_km,
        feeling: norm.feeling,
        tempo: norm.tempo,
      });
    }
    const rows = Array.from(byDate.values());
    if (!rows.length) return;

    const { error } = await client
      .from('walks')
      .upsert(rows, { onConflict: 'user_id,walk_date' });
    if (error) throw error;
  }

  async function deleteWalk(userId, walkDate) {
    const client = getClient();
    const d = typeof walkDate === 'string' ? walkDate.trim().slice(0, 10) : '';
    if (!d) return;

    const { error } = await client
      .from('walks')
      .delete()
      .eq('user_id', userId)
      .eq('walk_date', d);
    if (error) throw error;
  }

  const GROUP_MEMBER_SELECT =
    'group_id, user_id, role, joined_at, profiles:user_id (id, display_name, email, height_cm, weight_kg, goal_text, share_history_with_group)';

  function normalizeGroupMembers(rows) {
    return (rows || []).map((m) => {
      const prof = m && m.profiles && typeof m.profiles === 'object' ? m.profiles : {};
      const wVal = prof.weight_kg != null ? prof.weight_kg : m.weight_kg;
      return {
        ...m,
        display_name: m.display_name || prof.display_name || '',
        email: m.email || prof.email || '',
        height_cm: prof.height_cm ?? m.height_cm ?? null,
        weight_kg: wVal != null ? Number(wVal) : null,
        goal_text: prof.goal_text || m.goal_text || '',
        share_history_with_group: !!(prof.share_history_with_group ?? m.share_history_with_group),
      };
    });
  }

  async function fetchMyGroup(userId, preferredId) {
    const client = getClient();

    const { data: memRows, error: memErr } = await client
      .from('group_members')
      .select('group_id, role, joined_at, groups:group_id (id, name)')
      .eq('user_id', userId)
      .order('joined_at', { ascending: false });

    if (memErr) throw memErr;
    if (!memRows || memRows.length === 0) {
      return { group: null, members: [], invites: [], feed: [], hasMore: false };
    }

    const groupId = (memRows.find(m => m.group_id === preferredId) || memRows[0]).group_id;
    const groups = memRows.map(m => ({id:m.group_id, name:m.groups?.name || 'Group'}));

    const [groupRes, membersRes, invitesRes, feedRes] = await Promise.all([
      client
        .from('groups')
        .select('id, name, created_by, created_at')
        .eq('id', groupId)
        .single(),
      client
        .from('group_members')
        .select(GROUP_MEMBER_SELECT)
        .eq('group_id', groupId)
        .order('joined_at', { ascending: true }),
      client
        .from('group_invites')
        .select('id, group_id, email, invited_by, created_at')
        .eq('group_id', groupId)
        .order('created_at', { ascending: false }),
      client
        .from('group_feed_items')
        .select('id, group_id, user_id, sender_name, item_type, body, session_id, payload, created_at')
        .eq('group_id', groupId)
        .order('id', { ascending: false })
        .limit(61),
    ]);

    if (groupRes.error) throw groupRes.error;
    if (membersRes.error) throw membersRes.error;
    if (invitesRes.error) throw invitesRes.error;
    if (feedRes.error) throw feedRes.error;

    const rawFeed = feedRes.data || [];
    const hasMore = rawFeed.length > 60;
    const feed = rawFeed.slice(0, 60).reverse();
    const members = normalizeGroupMembers(membersRes.data);

    return {
      group: groupRes.data,
      groups,
      members: members,
      invites: invitesRes.data || [],
      feed: feed,
      hasMore: hasMore,
    };
  }

  async function fetchGroupFeedSince(groupId, afterId, limit) {
    const client = getClient();
    const pageSize = typeof limit === 'number' && limit > 0 ? limit : 100;

    let query = client
      .from('group_feed_items')
      .select('id, group_id, user_id, sender_name, item_type, body, session_id, payload, created_at')
      .eq('group_id', groupId);

    if (Number(afterId) > 0) {
      query = query.gt('id', afterId);
    }

    const { data, error } = await query
      .order('id', { ascending: true })
      .limit(pageSize);

    if (error) throw error;
    return { items: data || [] };
  }

  async function fetchGroupMeta(groupId) {
    const client = getClient();
    const [membersRes, invitesRes] = await Promise.all([
      client
        .from('group_members')
        .select(GROUP_MEMBER_SELECT)
        .eq('group_id', groupId)
        .order('joined_at', { ascending: true }),
      client
        .from('group_invites')
        .select('id, group_id, email, invited_by, created_at')
        .eq('group_id', groupId)
        .order('created_at', { ascending: false }),
    ]);

    if (membersRes.error) throw membersRes.error;
    if (invitesRes.error) throw invitesRes.error;

    return {
      members: normalizeGroupMembers(membersRes.data),
      invites: invitesRes.data || [],
    };
  }

  async function fetchMemberProfile(memberUserId, currentUserId) {
    const client = getClient();

    const [profRes, activeProgRes] = await Promise.all([
      client
        .from('profiles')
        .select('id, display_name, email, height_cm, weight_kg, goal_text, share_history_with_group')
        .eq('id', memberUserId)
        .maybeSingle(),
      client
        .from('programs')
        .select('id, name, description, program_json, updated_at')
        .eq('user_id', memberUserId)
        .eq('is_active', true)
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    if (profRes.error) throw profRes.error;
    const prof = profRes.data;
    const activeProgram = activeProgRes.error ? null : (activeProgRes.data || null);

    const canViewHistory = Boolean(
      prof && (prof.share_history_with_group === true || (currentUserId && memberUserId === currentUserId))
    );

    let sessions = [];
    if (canViewHistory) {
      const { data: sessRows, error: sessErr } = await client
        .from('workout_sessions')
        .select(
          'id, workout_date, day_id, day_name, duration_min, fatigue, notes, total_sets, total_volume_kg, created_at'
        )
        .eq('user_id', memberUserId)
        .order('workout_date', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(15);

      if (sessErr) throw sessErr;

      const rows = sessRows || [];
      const sessionIds = rows.map((r) => r.id);
      const setRows = await fetchSetsForSessions(client, sessionIds);

      const exBySession = Object.create(null);
      const exMapBySession = Object.create(null);
      for (let i = 0; i < setRows.length; i++) {
        const row = setRows[i];
        const sid = row.session_id;
        if (!exBySession[sid]) {
          exBySession[sid] = [];
          exMapBySession[sid] = Object.create(null);
        }
        let exEntry = exMapBySession[sid][row.exercise_id];
        if (!exEntry) {
          exEntry = {
            exerciseId: row.exercise_id,
            exerciseName: row.exercise_name || row.exercise_id,
            sets: [],
          };
          exMapBySession[sid][row.exercise_id] = exEntry;
          exBySession[sid].push(exEntry);
        }
        exEntry.sets.push({
          weightKg: row.weight_kg != null ? Number(row.weight_kg) : null,
          reps: row.reps,
        });
      }

      sessions = rows.map((r) => {
        const isFree = r.day_id === FREE_DAY_ID;
        return {
          ...r,
          ...(isFree ? { isFreeWorkout: true } : {}),
          day_name: r.day_name || (isFree ? 'Serbest Antrenman' : r.day_name),
          exercises: exBySession[r.id] || [],
        };
      });
    }

    return {
      profile: prof || null,
      activeProgram: activeProgram,
      canViewHistory: canViewHistory,
      sessions: sessions,
    };
  }

  async function fetchOlderFeed(groupId, beforeId, limit) {
    const client = getClient();
    const pageSize = typeof limit === 'number' && limit > 0 ? limit : 40;

    const { data, error } = await client
      .from('group_feed_items')
      .select('id, group_id, user_id, sender_name, item_type, body, session_id, payload, created_at')
      .eq('group_id', groupId)
      .lt('id', beforeId)
      .order('id', { ascending: false })
      .limit(pageSize + 1);

    if (error) throw error;

    const rows = data || [];
    const hasMore = rows.length > pageSize;
    const items = rows.slice(0, pageSize).reverse();

    return { items, hasMore };
  }

  async function createGroup(name, emails) {
    const client = getClient();
    const cleanEmails = Array.isArray(emails)
      ? emails.map((e) => String(e).trim().toLowerCase()).filter(Boolean)
      : [];

    const { data, error } = await client.rpc('create_group_with_members', {
      p_name: String(name || '').trim(),
      p_emails: cleanEmails,
    });
    if (error) throw error;
    return data;
  }

  async function addMemberByEmail(groupId, email) {
    const client = getClient();
    const { data, error } = await client.rpc('add_group_member_by_email', {
      p_group_id: groupId,
      p_email: String(email || '').trim().toLowerCase(),
    });
    if (error) throw error;
    return data;
  }

  async function cancelInvite(inviteId) {
    const client = getClient();
    const { error } = await client.from('group_invites').delete().eq('id', inviteId);
    if (error) throw error;
  }

  async function leaveGroup(groupId) {
    const client = getClient();
    const { data, error } = await client.rpc('leave_group', {
      p_group_id: groupId,
    });
    if (error) throw error;
    return data;
  }

  async function sendChatMessage(groupId, userId, senderName, body) {
    const client = getClient();
    const text = typeof body === 'string' ? body.trim() : '';
    if (!text) throw new Error('Message cannot be empty');

    const { data, error } = await client
      .from('group_feed_items')
      .insert({
        group_id: groupId,
        user_id: userId,
        sender_name: senderName || 'User',
        item_type: 'message',
        body: text,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async function shareWorkoutToGroup(groupId, userId, senderName, sessionUuid, summaryPayload) {
    const client = getClient();
    const { data, error } = await client
      .from('group_feed_items')
      .insert({
        group_id: groupId,
        user_id: userId,
        sender_name: senderName || 'User',
        item_type: 'workout_summary',
        body: null,
        session_id: sessionUuid || null,
        payload: summaryPayload || {},
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async function shareWalkToGroup(groupId, userId, senderName, walkPayload) {
    const client = getClient();
    const norm = normalizeWalkEntry(walkPayload);
    const { data, error } = await client
      .from('group_feed_items')
      .insert({
        group_id: groupId,
        user_id: userId,
        sender_name: senderName || 'User',
        item_type: 'walk_summary',
        body: null,
        payload: norm || {},
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  const GIF_CACHE_TTL_MS = 5 * 60 * 1000;
  const GIF_CACHE_MAX_ENTRIES = 20;
  const gifSearchCache = new Map();

  async function sendGifToGroup(groupId, userId, senderName, gifPayload) {
    const client = getClient();
    const p = gifPayload && typeof gifPayload === 'object' ? gifPayload : {};
    const payload = {
      gif_url: p.gif_url || '',
      preview_url: p.preview_url || p.gif_url || '',
      title: p.title || 'GIF',
    };
    const w = Number(p.width);
    const h = Number(p.height);
    if (Number.isInteger(w) && w > 0) payload.width = w;
    if (Number.isInteger(h) && h > 0) payload.height = h;

    const { data, error } = await client
      .from('group_feed_items')
      .insert({
        group_id: groupId,
        user_id: userId,
        sender_name: senderName || 'User',
        item_type: 'gif',
        body: null,
        payload: payload,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async function shareProgramToGroup(groupId, userId, senderName, programSnapshot) {
    const client = getClient();
    const snap = programSnapshot && typeof programSnapshot === 'object' ? programSnapshot : {};
    const { data, error } = await client
      .from('group_feed_items')
      .insert({
        group_id: groupId,
        user_id: userId,
        sender_name: senderName || 'User',
        item_type: 'program_share',
        body: null,
        payload: snap,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async function searchGifs(query) {
    const token = await getAccessToken();
    const q = typeof query === 'string' ? query.trim() : '';
    const cacheKey = q.toLowerCase();
    const cached = gifSearchCache.get(cacheKey);
    if (cached && (Date.now() - cached.ts) < GIF_CACHE_TTL_MS) {
      gifSearchCache.delete(cacheKey);
      gifSearchCache.set(cacheKey, cached);
      return cached.gifs;
    }
    if (cached) gifSearchCache.delete(cacheKey);

    const url = apiUrl('/api/gifs' + (q ? '?q=' + encodeURIComponent(q) : ''));
    const res = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        Authorization: 'Bearer ' + token,
      },
    });
    if (!res.ok) {
      throw await buildApiError(res, 'GIF search failed (' + res.status + ')');
    }
    const data = await res.json();
    const gifs = Array.isArray(data && data.gifs) ? data.gifs : [];
    if (gifSearchCache.size >= GIF_CACHE_MAX_ENTRIES) {
      const oldestKey = gifSearchCache.keys().next().value;
      if (oldestKey !== undefined) gifSearchCache.delete(oldestKey);
    }
    gifSearchCache.set(cacheKey, { gifs: gifs, ts: Date.now() });
    return gifs;
  }

  function subscribeGroup(groupId, handlers) {
    const client = getClient();
    const opts = handlers || {};

    if (!groupId || typeof client.channel !== 'function') {
      return {
        unsubscribe: function () {},
        track: function () {},
        untrack: function () {},
      };
    }

    let disposed = false;
    let isSubscribed = false;
    let isTracked = false;
    let lastTrackAt = 0;
    const presenceKey = opts.userId ? String(opts.userId) : '';
    const channelName = 'group:' + groupId;
    const realtimeTopic = 'realtime:' + channelName;

    if (typeof client.getChannels === 'function') {
      try {
        const existing = client.getChannels() || [];
        for (let i = 0; i < existing.length; i++) {
          const ch = existing[i];
          const topic = ch && (ch.topic || ch.subTopic);
          if (topic === realtimeTopic || topic === channelName) {
            if (typeof client.removeChannel === 'function') {
              Promise.resolve(client.removeChannel(ch)).catch(function () {});
            } else if (typeof ch.unsubscribe === 'function') {
              Promise.resolve(ch.unsubscribe()).catch(function () {});
            }
          }
        }
      } catch {
        // ignore channel cleanup errors
      }
    }

    const channelOpts = presenceKey
      ? { config: { presence: { key: presenceKey } } }
      : undefined;

    const channel = client.channel(channelName, channelOpts);

    function extractOnlineIds() {
      const ids = new Set();
      if (!channel || typeof channel.presenceState !== 'function') return ids;
      const state = channel.presenceState() || {};
      const keys = Object.keys(state);
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        const metas = Array.isArray(state[key]) ? state[key] : [];
        if (metas.length === 0) continue;
        for (let j = 0; j < metas.length; j++) {
          const meta = metas[j];
          const uid = meta && meta.user_id ? String(meta.user_id) : String(key);
          if (uid) ids.add(uid);
        }
      }
      return ids;
    }

    function emitPresence() {
      if (disposed) return;
      if (typeof opts.onPresenceChange === 'function') {
        opts.onPresenceChange(extractOnlineIds());
      }
    }

    function trackPresence() {
      if (disposed || !isSubscribed || !presenceKey || typeof channel.track !== 'function') return;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      const now = Date.now();
      if (isTracked && (now - lastTrackAt) < 2000) return;
      isTracked = true;
      lastTrackAt = now;
      try {
        Promise.resolve(
          channel.track({
            user_id: presenceKey,
            online_at: new Date().toISOString(),
          })
        ).catch(function () {
          isTracked = false;
        });
      } catch {
        isTracked = false;
      }
    }

    function untrackPresence() {
      isTracked = false;
      lastTrackAt = 0;
      if (!channel || typeof channel.untrack !== 'function') return;
      try {
        Promise.resolve(channel.untrack()).catch(function () {});
      } catch {
        // ignore untrack errors
      }
    }

    channel
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'group_feed_items', filter: 'group_id=eq.' + groupId },
        function (payload) {
          if (disposed) return;
          if (typeof opts.onFeedInsert === 'function' && payload && payload.new) {
            opts.onFeedInsert(payload.new);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'group_feed_items', filter: 'group_id=eq.' + groupId },
        function (payload) {
          if (disposed) return;
          if (typeof opts.onFeedDelete === 'function' && payload && payload.old) {
            opts.onFeedDelete(payload.old);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'group_members', filter: 'group_id=eq.' + groupId },
        function (payload) {
          if (disposed) return;
          if (typeof opts.onMemberChange === 'function') {
            opts.onMemberChange(payload);
          }
        }
      )
      .on('presence', { event: 'sync' }, emitPresence)
      .on('presence', { event: 'join' }, emitPresence)
      .on('presence', { event: 'leave' }, emitPresence)
      .subscribe(function (status, err) {
        if (disposed) return;
        isSubscribed = status === 'SUBSCRIBED';
        if (isSubscribed) {
          trackPresence();
        } else {
          isTracked = false;
        }
        if (typeof opts.onStatusChange === 'function') {
          opts.onStatusChange(status, err);
        }
      });

    return {
      track: trackPresence,
      untrack: untrackPresence,
      unsubscribe: function () {
        disposed = true;
        isSubscribed = false;
        untrackPresence();
        try {
          if (typeof client.removeChannel === 'function') {
            client.removeChannel(channel);
          } else if (channel && typeof channel.unsubscribe === 'function') {
            channel.unsubscribe();
          }
        } catch {
          // ignore cleanup errors
        }
      },
    };
  }

  async function buildApiError(res, fallbackMsg) {
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    let msg = fallbackMsg;
    let code = res.status === 401 ? 'AUTH' : undefined;

    if (ct.includes('application/json')) {
      const json = await res.json().catch(() => null);
      if (json) {
        if (json.error) msg = json.error;
        if (json.code) code = json.code;
      }
    }

    const err = new Error(msg);
    err.status = res.status;
    if (code) err.code = code;
    return err;
  }

  async function streamAnalysis(lang, onChunk) {
    const token = await getAccessToken();
    const res = await fetch(apiUrl('/api/analyze'), {
      method: 'POST',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token,
      },
      body: JSON.stringify({ lang: lang === 'en' ? 'en' : 'tr' }),
    });

    if (!res.ok) {
      throw await buildApiError(res, 'Analysis request failed (' + res.status + ')');
    }

    let full = '';
    if (res.body && typeof res.body.getReader === 'function') {
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      while (true) {
        const step = await reader.read();
        if (step.done) break;
        const chunk = dec.decode(step.value, { stream: true });
        if (chunk) {
          full += chunk;
          if (typeof onChunk === 'function') onChunk(chunk, full);
        }
      }
      const tail = dec.decode();
      if (tail) {
        full += tail;
        if (typeof onChunk === 'function') onChunk(tail, full);
      }
    } else {
      full = await res.text();
      if (full && typeof onChunk === 'function') onChunk(full, full);
    }

    return full.trim();
  }

  async function generateProgram(prompt, goalText, lang) {
    const token = await getAccessToken();
    const res = await fetch(apiUrl('/api/generate-program'), {
      method: 'POST',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token,
      },
      body: JSON.stringify({
        prompt: prompt,
        goalText: goalText || '',
        lang: lang === 'en' ? 'en' : 'tr',
      }),
    });

    if (!res.ok) {
      throw await buildApiError(res, 'Program generation failed (' + res.status + ')');
    }

    const data = await res.json();
    if (!data || !data.program) {
      throw new Error('Invalid program response');
    }
    return data.program;
  }

  async function syncMyRank() {
    const client = getClient();
    const { data, error } = await client.rpc('sync_my_rank');
    if (error) throw error;
    if (Array.isArray(data)) {
      return data.length > 0 ? data[0] : null;
    }
    return data || null;
  }

  async function fetchGlobalLeaderboard(limit) {
    const client = getClient();
    const { data: sessData, error: sessErr } = await client.auth.getSession();
    if (sessErr || !sessData || !sessData.session || !sessData.session.access_token) {
      const authErr = new Error('Oturum doğrulanamadı. Global sıralama için giriş yap.');
      authErr.code = 'AUTH';
      throw authErr;
    }

    const maxRows = Math.max(1, Math.round(Number(limit) || 30));
    const rows = [];
    let totalCount = null;
    do {
      const end = Math.min(maxRows, rows.length + 250);
      const {data,count,error} = await client.from('user_ranks')
        .select('user_id, display_name, rank_points, rank_tier, scored_workouts, pr_count, weekly_bonuses, updated_at', { count: 'exact' })
        .order('rank_points', { ascending:false }).order('scored_workouts', { ascending:false })
        .order('display_name').order('updated_at').order('user_id')
        .range(rows.length,end-1);
      if (error) throw error;
      if (count != null) totalCount = count;
      if (!data?.length) break;
      rows.push(...data);
    } while (rows.length < Math.min(maxRows,totalCount ?? maxRows));
    const { data: position, error } = await client.rpc('my_rank_position_v2');

    if (error) {
      console.warn('[DataLayer.fetchGlobalLeaderboard] error:', error);
      throw error;
    }

    return {rows, totalCount:totalCount ?? rows.length,position:Number(position) || null};
  }

  return {
    loadAllUserData: loadAllUserData,
    saveProfile: saveProfile,
    upsertPrograms: upsertPrograms,
    setActiveProgram: setActiveProgram,
    validProgram, validSet, normalizeDate,
    saveSessions: saveSessions,
    saveSessionSoreness: saveSessionSoreness,
    deleteSession: deleteSession,
    addWalks: addWalks,
    deleteWalk: deleteWalk,
    normalizeWalkEntry: normalizeWalkEntry,
    fetchMyGroup: fetchMyGroup,
    fetchGroupFeedSince: fetchGroupFeedSince,
    fetchGroupMeta: fetchGroupMeta,
    fetchMemberProfile: fetchMemberProfile,
    fetchOlderFeed: fetchOlderFeed,
    createGroup: createGroup,
    addMemberByEmail: addMemberByEmail,
    cancelInvite: cancelInvite,
    leaveGroup: leaveGroup,
    sendChatMessage: sendChatMessage,
    shareWorkoutToGroup: shareWorkoutToGroup,
    shareWalkToGroup: shareWalkToGroup,
    sendGifToGroup: sendGifToGroup,
    shareProgramToGroup: shareProgramToGroup,
    searchGifs: searchGifs,
    subscribeGroup: subscribeGroup,
    syncMyRank: syncMyRank,
    fetchGlobalLeaderboard: fetchGlobalLeaderboard,
    streamAnalysis: streamAnalysis,
    generateProgram: generateProgram,
  };
})();
