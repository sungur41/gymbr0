'use strict';

window.LimeRanks = (function () {
  const TIERS = [
    {
      tier: 1,
      min: 0,
      max: 299,
      nameTr: 'Çelimsiz Lime',
      nameEn: 'Scrawny Lime',
      descTr: 'Salona yeni adım atan zayıf ama azimli lime.',
      descEn: 'A skinny but determined lime just starting the grind.',
    },
    {
      tier: 2,
      min: 300,
      max: 1199,
      nameTr: 'Fit Lime',
      nameEn: 'Fit Lime',
      descTr: 'Düzenli antrenmanla şekillenmeye başlayan atletik lime.',
      descEn: 'An athletic lime building real consistency and tone.',
    },
    {
      tier: 3,
      min: 1200,
      max: 3499,
      nameTr: 'Sağlam Lime',
      nameEn: 'Solid Lime',
      descTr: 'Geniş omuzlu, güçlü kollara sahip oturaklı sporcu lime.',
      descEn: 'A solid lifter with broad shoulders and strong arms.',
    },
    {
      tier: 4,
      min: 3500,
      max: 7999,
      nameTr: 'Yarma Lime',
      nameEn: 'Unit Lime',
      descTr: 'V-üçgen gövde, kalın trapez ve damarlı güç makinesi.',
      descEn: 'V-tapered powerhouse with thick traps and serious mass.',
    },
    {
      tier: 5,
      min: 8000,
      max: 17999,
      nameTr: 'Giga Lime',
      nameEn: 'Giga Lime',
      descTr: 'Keskin çene hattı ve neon #CCFF00 aurasıyla alfa lime.',
      descEn: 'Chiseled jawline and glowing #CCFF00 neon aura.',
    },
    {
      tier: 6,
      min: 18000,
      max: null,
      nameTr: 'Tanrı Lime',
      nameEn: 'God Lime',
      descTr: 'Altın-lime halesi ve yıldırımlarıyla efsanevi zirve.',
      descEn: 'Ascended deity crowned with a golden-lime halo and lightning.',
    },
  ];

  let svgSeq = 0;

  function defaultEsc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (ch) {
      if (ch === '&') return '&amp;';
      if (ch === '<') return '&lt;';
      if (ch === '>') return '&gt;';
      if (ch === '"') return '&quot;';
      return '&#39;';
    });
  }

  function defaultFmtNum(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return '0';
    return Math.round(n).toLocaleString('tr-TR');
  }

  function parseNum(val) {
    if (val === null || val === undefined || val === '') return null;
    if (typeof val === 'number') return Number.isFinite(val) ? val : null;
    const n = parseFloat(String(val).replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  }

  function getTierMeta(tierNum) {
    const n = Math.round(Number(tierNum) || 1);
    const idx = Math.max(1, Math.min(6, n)) - 1;
    return TIERS[idx];
  }

  function getTierByPoints(points) {
    const pts = Math.max(0, Math.round(Number(points) || 0));
    for (let i = TIERS.length - 1; i >= 0; i--) {
      if (pts >= TIERS[i].min) return TIERS[i];
    }
    return TIERS[0];
  }

  function getProgress(points) {
    const pts = Math.max(0, Math.round(Number(points) || 0));
    const meta = getTierByPoints(pts);
    const nextMeta = meta.tier < 6 ? TIERS[meta.tier] : null;
    const remaining = nextMeta ? Math.max(0, nextMeta.min - pts) : 0;
    let pct = 100;
    if (nextMeta) {
      const span = Math.max(1, nextMeta.min - meta.min);
      pct = Math.max(0, Math.min(100, Math.round(((pts - meta.min) / span) * 100)));
    }
    return {
      tier: meta.tier,
      meta: meta,
      nextMeta: nextMeta,
      points: pts,
      pct: pct,
      remaining: remaining,
    };
  }

  function getIsoWeekKey(dateStr) {
    const parts = String(dateStr).split('-');
    const y = Number(parts[0]);
    const m = Number(parts[1]);
    const d = Number(parts[2]);
    const dt = new Date(Date.UTC(y, m - 1, d));
    const dayNum = dt.getUTCDay() || 7;
    dt.setUTCDate(dt.getUTCDate() + 4 - dayNum);
    const isoYear = dt.getUTCFullYear();
    const yearStart = new Date(Date.UTC(isoYear, 0, 1));
    const isoWeek = Math.ceil((((dt - yearStart) / 86400000) + 1) / 7);
    return isoYear + '-' + (isoWeek < 10 ? '0' + isoWeek : String(isoWeek));
  }

  function parseCreatedAtMs(val) {
    if (!val) return Number.MAX_SAFE_INTEGER;
    const ms = Date.parse(String(val));
    return Number.isFinite(ms) ? ms : Number.MAX_SAFE_INTEGER;
  }

  function compareTie(a, b) {
    if (a.createdAtMs !== b.createdAtMs) return a.createdAtMs - b.createdAtMs;
    if (a.createdAtRaw !== b.createdAtRaw) return a.createdAtRaw < b.createdAtRaw ? -1 : 1;
    if (a.id !== b.id) return a.id < b.id ? -1 : 1;
    return 0;
  }

  function calculateLocalRank(sessions, profile, resolveExNameFn) {
    const list = Array.isArray(sessions) ? sessions : [];
    const prof = profile && typeof profile === 'object' ? profile : {};
    const rawW = prof.weightKg != null ? prof.weightKg : prof.weight_kg;
    const wNum = parseNum(rawW);
    const vWeight = wNum !== null && wNum >= 25 ? wNum : 80;
    const displayName =
      String(prof.displayName || prof.display_name || '').trim() || 'Sporcu';

    const dailyBest = Object.create(null);

    for (let i = 0; i < list.length; i++) {
      const s = list[i];
      if (!s || typeof s !== 'object' || s.isWalk || s.type === 'walk') continue;

      const rawDate = typeof s.date === 'string'
        ? s.date
        : (typeof s.workout_date === 'string' ? s.workout_date : '');
      const dateStr = rawDate.trim().slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) continue;

      const setsObj = s.sets && typeof s.sets === 'object' ? s.sets : {};
      const exIds = Object.keys(setsObj);

      let validSets = 0;
      let volumeKg = 0;
      const exMax1Rm = Object.create(null);

      for (let e = 0; e < exIds.length; e++) {
        const exId = exIds[e];
        const arr = Array.isArray(setsObj[exId]) ? setsObj[exId] : [];
        const resolved = typeof resolveExNameFn === 'function'
          ? resolveExNameFn(exId, s.programId || s.program_client_id || undefined, s.dayId)
          : '';
        const exKey = String(resolved || exId || '').trim().toLowerCase() || 'ex';

        for (let k = 0; k < arr.length; k++) {
          const entry = arr[k];
          if (!entry) continue;
          const rRaw = entry.r !== undefined ? entry.r : entry.reps;
          const rNum = parseNum(rRaw);
          const reps = rNum !== null ? Math.round(rNum) : 0;
          if (!Number.isFinite(reps) || reps <= 0) continue;

          const wRaw = entry.w !== undefined
            ? entry.w
            : (entry.weight_kg !== undefined ? entry.weight_kg : entry.weightKg);
          const wtNum = parseNum(wRaw);
          const weightKg = wtNum !== null && wtNum >= 0 ? Math.round(wtNum * 100) / 100 : 0;

          validSets += 1;
          volumeKg += weightKg * reps;

          if (weightKg > 0 && reps > 0) {
            const est1rm = weightKg * (1 + Math.min(reps, 30) / 30);
            if (!exMax1Rm[exKey] || est1rm > exMax1Rm[exKey]) {
              exMax1Rm[exKey] = est1rm;
            }
          }
        }
      }

      if (validSets < 6) continue;

      const basePts =
        20 +
        Math.min(35, validSets) * 1.5 +
        Math.min(45, (volumeKg / vWeight) * 0.25);

      const cand = {
        date: dateStr,
        createdAtMs: parseCreatedAtMs(s.createdAt || s.created_at),
        createdAtRaw: String(s.createdAt || s.created_at || ''),
        id: String(s.id || s.client_id || ''),
        basePts: basePts,
        exMax1Rm: exMax1Rm,
      };

      const cur = dailyBest[dateStr];
      if (
        !cur ||
        cand.basePts > cur.basePts + 1e-9 ||
        (Math.abs(cand.basePts - cur.basePts) <= 1e-9 && compareTie(cand, cur) < 0)
      ) {
        dailyBest[dateStr] = cand;
      }
    }

    const ordered = Object.keys(dailyBest)
      .sort()
      .map(function (k) { return dailyBest[k]; });
    ordered.sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      return compareTie(a, b);
    });

    const bestMap = Object.create(null);
    const weekMap = Object.create(null);
    let totalPts = 0;
    let scoredWorkouts = 0;
    let prCount = 0;
    let weeklyBonuses = 0;

    for (let i = 0; i < ordered.length; i++) {
      const sess = ordered[i];
      scoredWorkouts += 1;
      let sessPrs = 0;

      const exKeys = Object.keys(sess.exMax1Rm);
      for (let j = 0; j < exKeys.length; j++) {
        const key = exKeys[j];
        const max1rm = sess.exMax1Rm[key];
        if (Object.prototype.hasOwnProperty.call(bestMap, key)) {
          if (max1rm > bestMap[key] + 0.01) {
            sessPrs += 1;
            bestMap[key] = max1rm;
          }
        } else {
          bestMap[key] = max1rm;
        }
      }

      sessPrs = Math.min(3, sessPrs);
      prCount += sessPrs;
      totalPts += sess.basePts + sessPrs * 15;

      const wk = getIsoWeekKey(sess.date);
      const wkCount = (weekMap[wk] || 0) + 1;
      weekMap[wk] = wkCount;
      if (wkCount === 3) {
        weeklyBonuses += 1;
        totalPts += 30;
      }
    }

    const rankPoints = Math.max(0, Math.round(totalPts));
    const rankTier = getTierByPoints(rankPoints).tier;

    return {
      user_id: 'local',
      display_name: displayName,
      rank_points: rankPoints,
      rank_tier: rankTier,
      scored_workouts: scoredWorkouts,
      pr_count: prCount,
      weekly_bonuses: weeklyBonuses,
      isLocal: true,
    };
  }

  function renderSvg(tier, opts) {
    const t = getTierMeta(tier).tier;
    const o = opts && typeof opts === 'object' ? opts : {};
    const size = typeof o.size === 'number' && o.size > 0 ? Math.round(o.size) : 48;
    const extraCls = o.className ? ' ' + defaultEsc(o.className) : '';
    svgSeq += 1;
    const uid = svgSeq;
    const gBody = 'lr_b_' + uid;
    const gLeaf = 'lr_l_' + uid;
    const gGold = 'lr_g_' + uid;
    const gAura = 'lr_a_' + uid;
    const fGlow = 'lr_f_' + uid;

    let defs =
      '<defs>' +
        '<linearGradient id="' + gBody + '" x1="20%" y1="10%" x2="85%" y2="95%">' +
          (t === 6
            ? '<stop offset="0%" stop-color="#FFE875"/><stop offset="48%" stop-color="#CCFF00"/><stop offset="100%" stop-color="#4D7C0F"/>'
            : t === 5
              ? '<stop offset="0%" stop-color="#E4FF66"/><stop offset="55%" stop-color="#A3E635"/><stop offset="100%" stop-color="#3F6212"/>'
              : '<stop offset="0%" stop-color="#D9F99D"/><stop offset="52%" stop-color="#9BE61C"/><stop offset="100%" stop-color="#4D7C0F"/>') +
        '</linearGradient>' +
        '<linearGradient id="' + gLeaf + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="#CCFF00"/><stop offset="100%" stop-color="#365314"/>' +
        '</linearGradient>';

    if (t >= 5) {
      defs +=
        '<radialGradient id="' + gAura + '" cx="50%" cy="50%" r="50%">' +
          (t === 6
            ? '<stop offset="0%" stop-color="#FFE875" stop-opacity="0.52"/><stop offset="60%" stop-color="#CCFF00" stop-opacity="0.22"/><stop offset="100%" stop-color="#CCFF00" stop-opacity="0"/>'
            : '<stop offset="0%" stop-color="#CCFF00" stop-opacity="0.48"/><stop offset="70%" stop-color="#CCFF00" stop-opacity="0.14"/><stop offset="100%" stop-color="#CCFF00" stop-opacity="0"/>') +
        '</radialGradient>' +
        '<filter id="' + fGlow + '" x="-20%" y="-20%" width="140%" height="140%">' +
          '<feGaussianBlur stdDeviation="2.2" result="blur"/>' +
          '<feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>' +
        '</filter>';
    }
    if (t === 6) {
      defs +=
        '<linearGradient id="' + gGold + '" x1="0%" y1="0%" x2="100%" y2="0%">' +
          '<stop offset="0%" stop-color="#FACC15"/><stop offset="50%" stop-color="#FEF08A"/><stop offset="100%" stop-color="#CCFF00"/>' +
        '</linearGradient>';
    }
    defs += '</defs>';

    let art = '';
    if (t === 1) {
      // Çelimsiz Lime: slim lime, white sweatband, stick arms & legs, tiny dumbbell
      art =
        '<circle cx="32" cy="34" r="25" fill="#14161A" stroke="rgba(255,255,255,0.08)" stroke-width="1.2"/>' +
        '<path d="M32 13 C33 9 38 8 41 10 C38 13 35 14 32 13 Z" fill="url(#' + gLeaf + ')"/>' +
        '<line x1="25" y1="47" x2="24" y2="56" stroke="#84CC16" stroke-width="2.4" stroke-linecap="round"/>' +
        '<line x1="39" y1="47" x2="40" y2="56" stroke="#84CC16" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M21 31 L12 36 L14 41" fill="none" stroke="#84CC16" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M43 31 L51 35 L49 41" fill="none" stroke="#84CC16" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<line x1="10" y1="41" x2="18" y2="41" stroke="#A1A1AA" stroke-width="2" stroke-linecap="round"/>' +
        '<rect x="9" y="38.5" width="2.4" height="5" rx="1" fill="#D4D4D8"/>' +
        '<rect x="16.6" y="38.5" width="2.4" height="5" rx="1" fill="#D4D4D8"/>' +
        '<ellipse cx="32" cy="33" rx="12.5" ry="16" fill="url(#' + gBody + ')" stroke="#1E293B" stroke-width="1.4"/>' +
        '<path d="M20.5 25 Q32 23 43.5 25 L43 28.5 Q32 26.8 21 28.5 Z" fill="#F4F4F5"/>' +
        '<circle cx="27.5" cy="33" r="1.8" fill="#0D0E10"/>' +
        '<circle cx="36.5" cy="33" r="1.8" fill="#0D0E10"/>' +
        '<path d="M29 39.5 Q32 37.5 35 39.5" fill="none" stroke="#0D0E10" stroke-width="1.7" stroke-linecap="round"/>' +
        '<path d="M45 21 C46.8 23.2 46.8 25.5 45 25.5 C43.2 25.5 43.2 23.2 45 21 Z" fill="#38BDF8"/>';
    } else if (t === 2) {
      // Fit Lime: balanced toned lime, neon headband, dumbbell curl
      art =
        '<circle cx="32" cy="33" r="26" fill="#14161A" stroke="rgba(163,230,53,0.22)" stroke-width="1.2"/>' +
        '<path d="M32 10 C34 6 40 5 43 8 C39 11 35 12 32 10 Z" fill="url(#' + gLeaf + ')"/>' +
        '<path d="M18 32 Q12 36 16 42" fill="none" stroke="#84CC16" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M46 31 Q53 33 51 25" fill="none" stroke="#84CC16" stroke-width="4.2" stroke-linecap="round"/>' +
        '<line x1="47" y1="23" x2="55" y2="23" stroke="#71717A" stroke-width="2.4" stroke-linecap="round"/>' +
        '<rect x="45" y="19.5" width="3.5" height="7" rx="1.2" fill="#E4E4E7"/>' +
        '<rect x="53.5" y="19.5" width="3.5" height="7" rx="1.2" fill="#E4E4E7"/>' +
        '<ellipse cx="32" cy="33" rx="15" ry="17.5" fill="url(#' + gBody + ')" stroke="#1A2E05" stroke-width="1.5"/>' +
        '<path d="M18 24.5 Q32 22 46 24.5 L45.5 28.2 Q32 26 18.5 28.2 Z" fill="#CCFF00"/>' +
        '<circle cx="27" cy="33" r="2" fill="#0D0E10"/>' +
        '<circle cx="37" cy="33" r="2" fill="#0D0E10"/>' +
        '<path d="M27.5 39 Q32 42.5 36.5 39" fill="none" stroke="#0D0E10" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M26 45 L25 54 M38 45 L39 54" stroke="#65A30D" stroke-width="4" stroke-linecap="round"/>';
    } else if (t === 3) {
      // Sağlam Lime: broad shoulders, double flexed biceps, sporty wristbands
      art =
        '<circle cx="32" cy="33" r="27" fill="#14161A" stroke="rgba(204,255,0,0.32)" stroke-width="1.3"/>' +
        '<path d="M32 9 C34 5 41 4 44 7 C39 10 35 11 32 9 Z" fill="url(#' + gLeaf + ')"/>' +
        '<path d="M16 32 Q8 31 9 22 Q10 17 15 19" fill="none" stroke="#84CC16" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M48 32 Q56 31 55 22 Q54 17 49 19" fill="none" stroke="#84CC16" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="15" cy="19" r="3" fill="#A3E635" stroke="#1A2E05" stroke-width="1"/>' +
        '<circle cx="49" cy="19" r="3" fill="#A3E635" stroke="#1A2E05" stroke-width="1"/>' +
        '<rect x="7" y="23.5" width="4.5" height="2.6" rx="1" fill="#CCFF00"/>' +
        '<rect x="52.5" y="23.5" width="4.5" height="2.6" rx="1" fill="#CCFF00"/>' +
        '<path d="M16 27 C16 17 48 17 48 27 C49 41 42 50 32 50 C22 50 15 41 16 27 Z" fill="url(#' + gBody + ')" stroke="#1A2E05" stroke-width="1.5"/>' +
        '<path d="M23 26 L29 28 M41 26 L35 28" stroke="#0D0E10" stroke-width="2" stroke-linecap="round"/>' +
        '<circle cx="26.5" cy="30.5" r="2" fill="#0D0E10"/>' +
        '<circle cx="37.5" cy="30.5" r="2" fill="#0D0E10"/>' +
        '<path d="M27 36.5 Q32 39.5 37 36.5" fill="none" stroke="#0D0E10" stroke-width="2.1" stroke-linecap="round"/>' +
        '<path d="M24 41 Q32 43.5 40 41" fill="none" stroke="#365314" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>';
    } else if (t === 4) {
      // Yarma Lime: V-taper, traps, pecs/abs, forearm veins
      art =
        '<circle cx="32" cy="32" r="28" fill="#14161A" stroke="rgba(204,255,0,0.48)" stroke-width="1.5"/>' +
        '<path d="M32 7 C34 3 41 2 44 5 C39 8 35 9 32 7 Z" fill="url(#' + gLeaf + ')"/>' +
        '<path d="M14 27 Q5 24 7 15 Q9 11 14 14" fill="none" stroke="#84CC16" stroke-width="6.8" stroke-linecap="round"/>' +
        '<path d="M50 27 Q59 24 57 15 Q55 11 50 14" fill="none" stroke="#84CC16" stroke-width="6.8" stroke-linecap="round"/>' +
        '<path d="M7 18 L10 21 M57 18 L54 21" stroke="#365314" stroke-width="1.2" stroke-linecap="round"/>' +
        '<path d="M21 17 L27 12 L37 12 L43 17" fill="#84CC16" stroke="#1A2E05" stroke-width="1.2" stroke-linejoin="round"/>' +
        '<path d="M13 24 C13 15 51 15 51 24 C50 38 42 52 32 54 C22 52 14 38 13 24 Z" fill="url(#' + gBody + ')" stroke="#1A2E05" stroke-width="1.6"/>' +
        '<path d="M21 21 L29 24 M43 21 L35 24" stroke="#0D0E10" stroke-width="2.2" stroke-linecap="round"/>' +
        '<circle cx="26" cy="26" r="2" fill="#0D0E10"/>' +
        '<circle cx="38" cy="26" r="2" fill="#0D0E10"/>' +
        '<path d="M27.5 31.5 L36.5 31.5" stroke="#0D0E10" stroke-width="2.1" stroke-linecap="round"/>' +
        '<path d="M20 36 Q26 39 32 36 Q38 39 44 36" fill="none" stroke="#365314" stroke-width="1.6" stroke-linecap="round"/>' +
        '<path d="M32 36 L32 49 M27 42 L37 42 M28 46.5 L36 46.5" stroke="#365314" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>';
    } else if (t === 5) {
      // Giga Lime: chiseled jaw + #CCFF00 neon aura
      art =
        '<circle cx="32" cy="32" r="30" fill="url(#' + gAura + ')"/>' +
        '<circle cx="32" cy="32" r="26" fill="#0F1215" stroke="#CCFF00" stroke-width="1.8" filter="url(#' + fGlow + ')"/>' +
        '<path d="M32 7 C35 3 42 2 45 5 C40 8 36 9 32 7 Z" fill="url(#' + gLeaf + ')"/>' +
        '<path d="M13 26 Q5 21 8 13" fill="none" stroke="#A3E635" stroke-width="6.5" stroke-linecap="round"/>' +
        '<path d="M51 26 Q59 21 56 13" fill="none" stroke="#A3E635" stroke-width="6.5" stroke-linecap="round"/>' +
        '<path d="M19 16 L26 11 L38 11 L45 16" fill="#A3E635" stroke="#1A2E05" stroke-width="1.2"/>' +
        '<path d="M15 23 L17 15 L47 15 L49 23 L46 37 L38 47 L26 47 L18 37 Z" fill="url(#' + gBody + ')" stroke="#CCFF00" stroke-width="1.3"/>' +
        '<path d="M20 22 L29 24.5 L21 26 Z" fill="#0D0E10"/>' +
        '<path d="M44 22 L35 24.5 L43 26 Z" fill="#0D0E10"/>' +
        '<circle cx="25.5" cy="24.2" r="1.4" fill="#CCFF00" filter="url(#' + fGlow + ')"/>' +
        '<circle cx="38.5" cy="24.2" r="1.4" fill="#CCFF00" filter="url(#' + fGlow + ')"/>' +
        '<path d="M21 31 L25 36 M43 31 L39 36" stroke="#365314" stroke-width="1.5" stroke-linecap="round"/>' +
        '<path d="M27 38.5 Q32 37 37 38.5" fill="none" stroke="#0D0E10" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M27 47 L32 51 L37 47" fill="none" stroke="#365314" stroke-width="1.6" stroke-linecap="round"/>';
    } else {
      // Tanrı Lime: golden-lime halo + lightning + cosmic muscular silhouette
      art =
        '<circle cx="32" cy="33" r="30" fill="url(#' + gAura + ')"/>' +
        '<circle cx="32" cy="33" r="26.5" fill="#11130F" stroke="url(#' + gGold + ')" stroke-width="1.8" filter="url(#' + fGlow + ')"/>' +
        '<ellipse cx="32" cy="8.5" rx="11.5" ry="3.2" fill="none" stroke="url(#' + gGold + ')" stroke-width="2.4" filter="url(#' + fGlow + ')"/>' +
        '<path d="M11 22 L6 28 L10 29 L7 36" fill="none" stroke="#CCFF00" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" filter="url(#' + fGlow + ')"/>' +
        '<path d="M53 22 L58 28 L54 29 L57 36" fill="none" stroke="#FDE047" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" filter="url(#' + fGlow + ')"/>' +
        '<path d="M15 29 Q9 22 13 15" fill="none" stroke="#BEF264" stroke-width="6.5" stroke-linecap="round"/>' +
        '<path d="M49 29 Q55 22 51 15" fill="none" stroke="#BEF264" stroke-width="6.5" stroke-linecap="round"/>' +
        '<path d="M15 24 C15 14 49 14 49 24 L45 41 L32 53 L19 41 Z" fill="url(#' + gBody + ')" stroke="#FEF08A" stroke-width="1.5"/>' +
        '<path d="M20 22.5 L29.5 25.2 L22 27 Z" fill="#FFFFFF" filter="url(#' + fGlow + ')"/>' +
        '<path d="M44 22.5 L34.5 25.2 L42 27 Z" fill="#FFFFFF" filter="url(#' + fGlow + ')"/>' +
        '<path d="M27.5 34 Q32 36 36.5 34" fill="none" stroke="#1A2E05" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M23 39 L32 43 L41 39 M32 43 L32 51" fill="none" stroke="#365314" stroke-width="1.6" stroke-linecap="round"/>' +
        '<circle cx="16" cy="12" r="1.3" fill="#FEF08A"/><circle cx="49" cy="12" r="1.3" fill="#CCFF00"/>';
    }

    return (
      '<svg class="lime-svg lime-tier-' + t + extraCls + '" viewBox="0 0 64 64" width="' + size + '" height="' + size + '" aria-hidden="true">' +
        defs +
        art +
      '</svg>'
    );
  }

  function tierDisplayName(meta, lang) {
    return lang === 'en' ? meta.nameEn : meta.nameTr;
  }

  function tierDisplayDesc(meta, lang) {
    return lang === 'en' ? meta.descEn : meta.descTr;
  }

  function renderRankBadgeHtml(rankRow, opts) {
    const o = opts && typeof opts === 'object' ? opts : {};
    const esc = typeof o.esc === 'function' ? o.esc : defaultEsc;
    const fmtNum = typeof o.fmtNum === 'function' ? o.fmtNum : defaultFmtNum;
    const lang = o.lang === 'en' ? 'en' : 'tr';
    const size = typeof o.size === 'number' && o.size > 0 ? o.size : 20;

    const pts = Math.max(0, Math.round(Number(rankRow && rankRow.rank_points) || 0));
    const meta = rankRow && rankRow.rank_tier ? getTierMeta(rankRow.rank_tier) : getTierByPoints(pts);
    const name = tierDisplayName(meta, lang);
    const ptsLabel = lang === 'en' ? 'pts' : 'puan';

    return (
      '<span class="rank-badge rank-tier-' + meta.tier + '">' +
        renderSvg(meta.tier, { size: size }) +
        '<span class="rank-badge-name">' + esc(name) + '</span>' +
        (o.showPoints ? '<span class="rank-badge-pts">' + esc(fmtNum(pts)) + ' ' + esc(ptsLabel) + '</span>' : '') +
      '</span>'
    );
  }

  function renderProfileRankCardHtml(rankRow, opts) {
    const o = opts && typeof opts === 'object' ? opts : {};
    const esc = typeof o.esc === 'function' ? o.esc : defaultEsc;
    const fmtNum = typeof o.fmtNum === 'function' ? o.fmtNum : defaultFmtNum;
    const lang = o.lang === 'en' ? 'en' : 'tr';
    const compact = Boolean(o.compact);
    const isLocal = Boolean(o.isLocal || (rankRow && rankRow.isLocal));
    const globalPos = o.globalPos != null && Number(o.globalPos) > 0 ? Number(o.globalPos) : null;

    const pts = Math.max(0, Math.round(Number(rankRow && rankRow.rank_points) || 0));
    const prog = getProgress(pts);
    const meta = rankRow && rankRow.rank_tier ? getTierMeta(rankRow.rank_tier) : prog.meta;
    const nextMeta = meta.tier < 6 ? TIERS[meta.tier] : null;
    const scoredWorkouts = Math.max(0, Math.round(Number(rankRow && rankRow.scored_workouts) || 0));
    const prCount = Math.max(0, Math.round(Number(rankRow && rankRow.pr_count) || 0));
    const weeklyBonuses = Math.max(0, Math.round(Number(rankRow && rankRow.weekly_bonuses) || 0));

    const tierLabel = lang === 'en' ? 'Tier ' + meta.tier + '/6' : 'Seviye ' + meta.tier + '/6';
    const ptsWord = lang === 'en' ? 'pts' : 'Puan';
    const nextLabel = nextMeta
      ? (lang === 'en'
          ? fmtNum(prog.remaining) + ' pts to ' + nextMeta.nameEn
          : nextMeta.nameTr + ' için ' + fmtNum(prog.remaining) + ' puan')
      : (lang === 'en' ? 'Max tier reached' : 'Maksimum seviye!');

    const posPill = globalPos
      ? '<span class="rank-pos-pill">#' + esc(fmtNum(globalPos)) + '</span>'
      : (isLocal && !compact
          ? '<span class="rank-local-pill">' + esc(lang === 'en' ? 'Local' : 'Yerel') + '</span>'
          : '');

    const guideBtn = !compact
      ? '<button type="button" class="rank-guide-btn" id="rank-guide-open">' +
          esc(lang === 'en' ? 'How Rank Works' : 'Rank Sistemi Nasıl Çalışır?') +
        '</button>'
      : '';

    return (
      '<section class="rank-card rank-tier-' + meta.tier + (compact ? ' is-compact' : '') + '">' +
        '<div class="rank-card-top">' +
          '<div class="rank-card-hero">' +
            renderSvg(meta.tier, { size: compact ? 52 : 68 }) +
            '<div class="rank-card-info">' +
              '<div class="rank-card-pills">' +
                '<span class="rank-tier-pill">' + esc(tierLabel) + '</span>' +
                posPill +
              '</div>' +
              '<h3 class="rank-title">' + esc(tierDisplayName(meta, lang)) + '</h3>' +
              (!compact ? '<p class="rank-desc">' + esc(tierDisplayDesc(meta, lang)) + '</p>' : '') +
            '</div>' +
          '</div>' +
          guideBtn +
        '</div>' +
        '<div class="rank-prog">' +
          '<div class="rank-prog-head">' +
            '<b class="rank-prog-pts">' + esc(fmtNum(pts)) + ' <span>' + esc(ptsWord) + '</span></b>' +
            '<span class="rank-prog-next">' + esc(nextLabel) + '</span>' +
          '</div>' +
          '<div class="rank-prog-bar" role="progressbar" aria-valuenow="' + prog.pct + '" aria-valuemin="0" aria-valuemax="100">' +
            '<div class="rank-prog-fill" style="width:' + prog.pct + '%"></div>' +
          '</div>' +
        '</div>' +
        '<div class="rank-stats">' +
          '<div class="rank-stat"><b>' + esc(fmtNum(scoredWorkouts)) + '</b><span>' + esc(lang === 'en' ? 'Workouts' : 'Antrenman') + '</span></div>' +
          '<div class="rank-stat"><b>' + esc(fmtNum(prCount)) + '</b><span>PR</span></div>' +
          '<div class="rank-stat"><b>' + esc(fmtNum(weeklyBonuses)) + '</b><span>' + esc(lang === 'en' ? 'Weekly Bonus' : 'Haftalık Bonus') + '</span></div>' +
        '</div>' +
      '</section>'
    );
  }

  function renderRankGuideModalHtml(opts) {
    const o = opts && typeof opts === 'object' ? opts : {};
    const esc = typeof o.esc === 'function' ? o.esc : defaultEsc;
    const fmtNum = typeof o.fmtNum === 'function' ? o.fmtNum : defaultFmtNum;
    const IC = o.IC || {};
    const lang = o.lang === 'en' ? 'en' : 'tr';
    const currentTier = o.currentTier ? getTierMeta(o.currentTier).tier : 0;
    const closeIcon = IC.close || '<svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';

    const title = lang === 'en' ? 'How Lime Ranks Work' : 'Rank Sistemi Nasıl Çalışır?';
    const sub = lang === 'en'
      ? 'Earn points with every qualifying gym workout, PR, and weekly streak.'
      : 'Her nitelikli salon antrenmanı, PR ve haftalık seri ile Lime seviyeni yükselt.';
    const closeLabel = lang === 'en' ? 'Close' : 'Kapat';

    const tiersHtml = TIERS.map(function (t) {
      const rangeStr = t.max !== null
        ? fmtNum(t.min) + ' – ' + fmtNum(t.max)
        : fmtNum(t.min) + '+';
      const isCur = t.tier === currentTier;
      return (
        '<div class="rguide-row rank-tier-' + t.tier + (isCur ? ' is-current' : '') + '">' +
          renderSvg(t.tier, { size: 42 }) +
          '<div class="rguide-row-meta">' +
            '<div class="rguide-row-top">' +
              '<b>' + esc(tierDisplayName(t, lang)) + '</b>' +
              '<span class="rguide-range">' + esc(rangeStr) + ' ' + esc(lang === 'en' ? 'pts' : 'puan') + '</span>' +
            '</div>' +
            '<small>' + esc(tierDisplayDesc(t, lang)) + '</small>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    const formulaHtml = lang === 'en'
      ? '<div class="rguide-formula">' +
          '<b>Scoring Formula</b>' +
          '<ul>' +
            '<li><b>Base workout (min 6 valid sets):</b> <code>20 + min(35, sets) × 1.5 + min(45, (volume_kg / weight_kg) × 0.25)</code></li>' +
            '<li><b>PR bonus:</b> +15 pts per exercise Epley 1RM PR (max 3 PRs / +45 pts per workout).</li>' +
            '<li><b>Weekly streak:</b> +30 pts on the 3rd scored workout in any Monday–Sunday ISO week.</li>' +
          '</ul>' +
        '</div>' +
        '<div class="rguide-rule">' +
          '<b>Fair Play Rule:</b> Max 1 gym workout counts per calendar day (only your highest base-point session of that day is scored; walks are excluded).' +
        '</div>'
      : '<div class="rguide-formula">' +
          '<b>Puanlama Formülü</b>' +
          '<ul>' +
            '<li><b>Temel antrenman (en az 6 geçerli set):</b> <code>20 + min(35, set) × 1.5 + min(45, (hacim_kg / kilo_kg) × 0.25)</code></li>' +
            '<li><b>PR bonusu:</b> Epley 1RM rekoru kırılan her egzersiz için +15 puan (antrenman başına en fazla 3 PR / +45 puan).</li>' +
            '<li><b>Haftalık seri:</b> Pazartesi–Pazar arası haftada 3. puanlı antrenmana ulaştığında +30 puan.</li>' +
          '</ul>' +
        '</div>' +
        '<div class="rguide-rule">' +
          '<b>Adil Oyun Kuralı:</b> Günde en fazla 1 salon antrenmanı puanlanır (o günkü en yüksek baz puanlı antrenman seçilir; yürüyüşler dahil edilmez).' +
        '</div>';

    return (
      '<div class="sheet-bg" id="sheet-bg">' +
        '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
          '<div class="sheet-head">' +
            '<div>' +
              '<h3>' + esc(title) + '</h3>' +
              '<p class="sub">' + esc(sub) + '</p>' +
            '</div>' +
            '<button type="button" class="circle-btn" id="rank-guide-close" aria-label="' + esc(closeLabel) + '">' +
              closeIcon +
            '</button>' +
          '</div>' +
          '<div class="rguide-list">' + tiersHtml + '</div>' +
          formulaHtml +
        '</div>' +
      '</div>'
    );
  }

  function renderUserRankDetailModalHtml(row, opts) {
    const o = opts && typeof opts === 'object' ? opts : {};
    const esc = typeof o.esc === 'function' ? o.esc : defaultEsc;
    const fmtNum = typeof o.fmtNum === 'function' ? o.fmtNum : defaultFmtNum;
    const IC = o.IC || {};
    const lang = o.lang === 'en' ? 'en' : 'tr';
    const isMe = Boolean(o.isMe);
    const globalPos = o.globalPos != null && Number(o.globalPos) > 0 ? Number(o.globalPos) : null;
    const closeIcon = IC.close || '<svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';

    const safeRow = row && typeof row === 'object' ? row : {};
    const dispName = String(safeRow.display_name || '').trim() || (lang === 'en' ? 'Athlete' : 'Sporcu');
    const pts = Math.max(0, Math.round(Number(safeRow.rank_points) || 0));
    const prog = getProgress(pts);
    const meta = safeRow.rank_tier ? getTierMeta(safeRow.rank_tier) : prog.meta;
    const nextMeta = meta.tier < 6 ? TIERS[meta.tier] : null;
    const scoredWorkouts = Math.max(0, Math.round(Number(safeRow.scored_workouts) || 0));
    const prCount = Math.max(0, Math.round(Number(safeRow.pr_count) || 0));
    const weeklyBonuses = Math.max(0, Math.round(Number(safeRow.weekly_bonuses) || 0));

    const closeLabel = lang === 'en' ? 'Close' : 'Kapat';
    const youTag = isMe ? (lang === 'en' ? ' (You)' : ' (Sen)') : '';
    const ptsWord = lang === 'en' ? 'pts' : 'Puan';
    const nextText = nextMeta
      ? (lang === 'en'
          ? fmtNum(prog.remaining) + ' pts to ' + nextMeta.nameEn
          : nextMeta.nameTr + ' için ' + fmtNum(prog.remaining) + ' puan')
      : (lang === 'en' ? 'Max tier!' : 'Maksimum seviye!');

    return (
      '<div class="sheet-bg" id="sheet-bg">' +
        '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(dispName) + '">' +
          '<div class="sheet-head">' +
            '<div style="min-width:0;flex:1">' +
              '<h3>' + esc(dispName) + (youTag ? '<span class="urank-you">' + esc(youTag) + '</span>' : '') + '</h3>' +
              '<p class="sub">' +
                (globalPos ? '#' + esc(fmtNum(globalPos)) + ' · ' : '') +
                esc(tierDisplayName(meta, lang)) +
              '</p>' +
            '</div>' +
            '<button type="button" class="circle-btn" id="urank-close" aria-label="' + esc(closeLabel) + '">' +
              closeIcon +
            '</button>' +
          '</div>' +
          '<div class="urank-hero rank-tier-' + meta.tier + '">' +
            renderSvg(meta.tier, { size: 72 }) +
            '<div class="urank-hero-meta">' +
              '<span class="rank-tier-pill">' + esc((lang === 'en' ? 'Tier ' : 'Seviye ') + meta.tier + '/6') + '</span>' +
              '<b class="urank-pts">' + esc(fmtNum(pts)) + ' <span>' + esc(ptsWord) + '</span></b>' +
              '<small>' + esc(nextText) + '</small>' +
            '</div>' +
          '</div>' +
          '<div class="rank-prog-bar" style="margin:12px 0 14px" role="progressbar" aria-valuenow="' + prog.pct + '" aria-valuemin="0" aria-valuemax="100">' +
            '<div class="rank-prog-fill" style="width:' + prog.pct + '%"></div>' +
          '</div>' +
          '<div class="urank-stats">' +
            '<div class="rank-stat"><b>' + esc(fmtNum(scoredWorkouts)) + '</b><span>' + esc(lang === 'en' ? 'Scored Workouts' : 'Puanlı Antrenman') + '</span></div>' +
            '<div class="rank-stat"><b>' + esc(fmtNum(prCount)) + '</b><span>' + esc(lang === 'en' ? 'PR Count' : 'PR Sayısı') + '</span></div>' +
            '<div class="rank-stat"><b>' + esc(fmtNum(weeklyBonuses)) + '</b><span>' + esc(lang === 'en' ? 'Weekly Bonuses' : 'Haftalık Bonus') + '</span></div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  return {
    TIERS: TIERS,
    getTierByPoints: getTierByPoints,
    getTierMeta: getTierMeta,
    getProgress: getProgress,
    calculateLocalRank: calculateLocalRank,
    renderSvg: renderSvg,
    renderRankBadgeHtml: renderRankBadgeHtml,
    renderProfileRankCardHtml: renderProfileRankCardHtml,
    renderRankGuideModalHtml: renderRankGuideModalHtml,
    renderUserRankDetailModalHtml: renderUserRankDetailModalHtml,
  };
})();
