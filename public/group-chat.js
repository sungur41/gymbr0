window.GroupChatUI = (function () {
  'use strict';

  function t(ctx, key, fallbackTr, fallbackEn, vars) {
    if (ctx && typeof ctx.tr === 'function') {
      const val = ctx.tr(key, vars);
      if (val && val !== key) return val;
    }
    let s = ctx && ctx.lang === 'en' ? fallbackEn : fallbackTr;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.replaceAll('{' + k + '}', String(vars[k]));
      });
    }
    return s;
  }

  function formatTime(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return hh + ':' + mm;
  }

  function initialChar(name) {
    const clean = String(name || '').trim();
    return clean ? clean.charAt(0).toUpperCase() : '?';
  }

  function isSafeHttpsUrl(url) {
    return typeof url === 'string' && /^https:\/\//i.test(url.trim());
  }

  function isWcardExpanded(ui, id) {
    if (!ui || !ui.expandedWcards || !id) return false;
    if (typeof ui.expandedWcards.has === 'function') return ui.expandedWcards.has(id);
    return Boolean(ui.expandedWcards[id]);
  }

  function formatExSets(ex, fmtNum) {
    if (!ex) return '';
    if (ex.setsSummary) return String(ex.setsSummary);
    if (ex.summary) return String(ex.summary);
    if (Array.isArray(ex.sets) && ex.sets.length) {
      return ex.sets
        .map(function (s) {
          const w = s.w != null ? s.w : s.weight;
          const r = s.r != null ? s.r : s.reps;
          if (w && r) return fmtNum(w) + 'kg×' + r;
          if (r) return r + '×';
          return '';
        })
        .filter(Boolean)
        .join(', ');
    }
    const setsN = ex.sets != null ? ex.sets : '';
    const repsN = ex.reps != null ? ex.reps : '';
    const weightN = ex.weight != null ? ex.weight : ex.w;
    let out = '';
    if (setsN && repsN) out = setsN + '×' + repsN;
    else if (setsN) out = String(setsN);
    if (weightN) out += (out ? ' · ' : '') + fmtNum(weightN) + 'kg';
    return out;
  }

  function formatSystemText(ctx, item, payload, senderName) {
    const esc = ctx.esc;
    const ev = payload && payload.event;
    const rawName = (payload && payload.name) || senderName || '';
    const name = esc(rawName);
    if (ev === 'created') {
      return t(ctx, 'groupSysCreated', '{name} grubu kurdu', '{name} created the group', { name: name });
    }
    if (ev === 'added') {
      return t(ctx, 'groupSysAdded', '{name} gruba eklendi', '{name} was added to the group', { name: name });
    }
    if (ev === 'joined') {
      return t(ctx, 'groupSysJoined', '{name} gruba katıldı', '{name} joined the group', { name: name });
    }
    if (ev === 'left') {
      return t(ctx, 'groupSysLeft', '{name} gruptan ayrıldı', '{name} left the group', { name: name });
    }
    return esc(item.body || '');
  }

  function renderWorkoutCard(ctx, item, payload, senderName, timeStr, mine) {
    const esc = ctx.esc;
    const tr = ctx.tr;
    const fmtNum = ctx.fmtNum || function (n) { return String(n); };
    const id = item.id != null ? String(item.id) : '';
    const fMeta = payload.fatigue && ctx.getFatigueMeta ? ctx.getFatigueMeta(payload.fatigue) : null;
    const fatBadge = fMeta ? '<span class="fat-pill ' + esc(fMeta.cls) + '">' + esc(fMeta.label) + '</span>' : '';

    const dayName = payload.dayName || payload.dayTitle || payload.day || '';
    const setsCount = Number(payload.sets || 0);
    const volStr = fmtNum(Number(payload.vol != null ? payload.vol : (payload.volume || 0)));
    const statsParts = [setsCount + ' ' + tr('setsWord')];
    if (payload.dur != null || payload.duration != null) {
      const durVal = Number(payload.dur != null ? payload.dur : payload.duration);
      statsParts.push(durVal + ' ' + tr('minUnit'));
    }

    const exercises = Array.isArray(payload.exercises) ? payload.exercises : [];
    const expanded = isWcardExpanded(ctx.ui, id);
    const visible = expanded ? exercises : exercises.slice(0, 4);
    const extraCount = exercises.length - 4;

    const exHtml = visible.length
      ? '<div class="wcard-exlist">' +
          visible
            .map(function (ex) {
              const summary = formatExSets(ex, fmtNum);
              return (
                '<div class="wcard-ex">' +
                  '<span class="wcard-ex-name">' + esc(ex.name || '') + '</span>' +
                  (summary ? '<span class="wcard-ex-sets">' + esc(summary) + '</span>' : '') +
                '</div>'
              );
            })
            .join('') +
        '</div>'
      : '';

    const toggleHtml = extraCount > 0
      ? '<button type="button" class="wcard-toggle" data-wcard-toggle="' + esc(id) + '">' +
          (expanded
            ? t(ctx, 'groupShowLess', 'Gizle', 'Show less')
            : t(ctx, 'groupShowMore', '+{n} daha', '+{n} more', { n: extraCount })) +
        '</button>'
      : '';

    const notePrefix = t(ctx, 'noteLabel', 'Not:', 'Note:');
    const noteHtml = payload.notes
      ? '<div class="wcard-note"><span class="share-note-label">' + esc(notePrefix) + '</span> ' + esc(payload.notes) + '</div>'
      : '';

    const itemUserId = item.user_id || item.userId || null;
    const authorCore =
      '<div class="wcard-avatar">' + esc(initialChar(senderName)) + '</div>' +
      '<div class="wcard-head-meta">' +
        '<div class="wcard-who">' +
          '<b>' + esc(senderName) + '</b>' +
          '<span>' + tr('groupWorkoutTitle') + '</span>' +
        '</div>' +
        (timeStr ? '<div class="wcard-sub">' + esc(timeStr) + '</div>' : '') +
      '</div>';

    const authorHtml = itemUserId
      ? '<button type="button" class="wcard-author-btn" data-member-profile="' + esc(String(itemUserId)) + '" aria-label="' + esc(senderName) + '">' +
          authorCore +
        '</button>'
      : '<div class="wcard-author-static">' + authorCore + '</div>';

    const senderHtml = !mine
      ? (itemUserId
          ? '<button type="button" class="chat-sender chat-sender-btn" data-member-profile="' + esc(String(itemUserId)) + '">' + esc(senderName) + '</button>'
          : '<div class="chat-sender">' + esc(senderName) + '</div>')
      : '';

    return (
      '<article class="chat-wcard' + (mine ? ' mine' : '') + '">' +
        '<div class="wcard-head">' +
          authorHtml +
          fatBadge +
        '</div>' +
        '<div class="wcard-metrics">' +
          '<div class="wcard-metrics-top">' +
            '<span class="wcard-day">' + esc(dayName || tr('tabWorkout')) + '</span>' +
            '<span class="wcard-stats">' + esc(statsParts.join(' · ')) + '</span>' +
          '</div>' +
          '<div class="wcard-vol-row">' +
            '<span class="wcard-vol-num">' + esc(volStr) + '</span>' +
            '<span class="wcard-vol-unit">KG</span>' +
          '</div>' +
        '</div>' +
        exHtml +
        toggleHtml +
        noteHtml +
      '</article>'
    );
  }

  function renderGifItem(ctx, item, payload, senderName, timeStr, mine) {
    const esc = ctx.esc;
    const itemUserId = item.user_id || item.userId || null;
    const rawUrl = payload.gif_url || payload.preview_url || '';
    const safeUrl = isSafeHttpsUrl(rawUrl) ? rawUrl.trim() : '';
    const title = payload.title || 'GIF';

    const senderHtml = !mine
      ? (itemUserId
          ? '<button type="button" class="chat-sender chat-sender-btn" data-member-profile="' + esc(String(itemUserId)) + '">' + esc(senderName) + '</button>'
          : '<div class="chat-sender">' + esc(senderName) + '</div>')
      : '';

    const mediaHtml = safeUrl
      ? '<div class="chat-gif-wrap"><img class="chat-gif-img" src="' + esc(safeUrl) + '" alt="' + esc(title) + '" loading="lazy" decoding="async"></div>'
      : '<div class="chat-bubble">GIF</div>';

    return (
      '<div class="chat-msg' + (mine ? ' mine' : '') + '">' +
        senderHtml +
        mediaHtml +
        (timeStr ? '<div class="chat-time">' + esc(timeStr) + '</div>' : '') +
      '</div>'
    );
  }

  function renderProgramShareCard(ctx, item, payload, senderName, timeStr, mine) {
    const esc = ctx.esc;
    const tr = ctx.tr;
    const itemId = item.id != null ? String(item.id) : '';
    const itemUserId = item.user_id || item.userId || null;
    const prog = (payload.program_json && typeof payload.program_json === 'object') ? payload.program_json : payload;
    const progName = payload.name || prog.name || t(ctx, 'newProgDefault', 'Program', 'Program');
    const progDesc = payload.description || prog.description || '';
    const days = Array.isArray(prog.days) ? prog.days : [];
    const totalSets = days.reduce(function (sum, d) {
      const exs = Array.isArray(d && d.exercises) ? d.exercises : [];
      return sum + exs.reduce(function (s2, ex) { return s2 + (Number(ex && ex.sets) || 0); }, 0);
    }, 0);

    const copiedSet = ctx.copiedProgIds;
    const isCopied = Boolean(copiedSet && typeof copiedSet.has === 'function' && itemId && copiedSet.has(itemId));

    const authorCore =
      '<div class="wcard-avatar">' + esc(initialChar(senderName)) + '</div>' +
      '<div class="wcard-head-meta">' +
        '<div class="wcard-who">' +
          '<b>' + esc(senderName) + '</b>' +
          '<span>' + esc(t(ctx, 'groupProgSharedTitle', 'program paylaştı', 'shared a program')) + '</span>' +
        '</div>' +
        (timeStr ? '<div class="wcard-sub">' + esc(timeStr) + '</div>' : '') +
      '</div>';

    const authorHtml = itemUserId
      ? '<button type="button" class="wcard-author-btn" data-member-profile="' + esc(String(itemUserId)) + '" aria-label="' + esc(senderName) + '">' +
          authorCore +
        '</button>'
      : '<div class="wcard-author-static">' + authorCore + '</div>';

    const daysBadge = '<span class="pcard-badge">' + esc(tr('daysCount', { n: days.length })) + (totalSets > 0 ? ' · ' + totalSets + ' ' + esc(tr('setsWord')) : '') + '</span>';

    const visibleDays = days.slice(0, 6);
    const daysHtml = visibleDays.length
      ? '<div class="pcard-days">' +
          visibleDays.map(function (d, idx) {
            const dName = (d && d.name) || (ctx.lang === 'en' ? 'Day ' + (idx + 1) : (idx + 1) + '. Gün');
            const exCount = Array.isArray(d && d.exercises) ? d.exercises.length : 0;
            const focus = d && d.focus ? ' · ' + d.focus : '';
            return (
              '<div class="pcard-day-row">' +
                '<span class="pcard-day-name">' + esc(dName) + '</span>' +
                '<span class="pcard-day-meta">' + esc(exCount + ' ' + t(ctx, 'exercisesShort', 'hareket', 'ex') + focus) + '</span>' +
              '</div>'
            );
          }).join('') +
        '</div>'
      : '';

    const copyBtnHtml = !mine && itemId && days.length > 0
      ? '<div class="pcard-actions">' +
          '<button type="button" class="btn sm ' + (isCopied ? 'sec pcard-added' : 'pcard-add') + '" data-copy-shared-prog="' + esc(itemId) + '"' + (isCopied ? ' disabled' : '') + '>' +
            esc(isCopied ? t(ctx, 'groupAddProgDone', 'Eklendi ✓', 'Added ✓') : t(ctx, 'groupAddProgBtn', 'Programlarıma Ekle', 'Add to My Programs')) +
          '</button>' +
        '</div>'
      : '';

    const detailCue = t(ctx, 'groupProgDetailsCue', 'Detaylar', 'Details');
    const notePrefix = t(ctx, 'noteLabel', 'Not:', 'Note:');
    const progNoteHtml = payload.notes && payload.notes !== progDesc
      ? '<div class="wcard-note"><span class="share-note-label">' + esc(notePrefix) + '</span> ' + esc(payload.notes) + '</div>'
      : '';
    const bodyInnerHtml =
      '<div class="pcard-title-row">' +
        '<div class="pcard-title-top">' +
          '<b class="pcard-title">' + esc(progName) + '</b>' +
          '<span class="pcard-detail-cue">' + esc(detailCue) + ' ›</span>' +
        '</div>' +
        (progDesc ? '<p class="pcard-desc"><span class="share-note-label">' + esc(notePrefix) + '</span> ' + esc(progDesc) + '</p>' : '') +
      '</div>' +
      daysHtml;

    const bodyHtml = itemId && days.length > 0
      ? '<button type="button" class="pcard-body-btn" data-view-shared-prog="' + esc(itemId) + '">' + bodyInnerHtml + '</button>'
      : bodyInnerHtml;

    return (
      '<article class="chat-pcard' + (mine ? ' mine' : '') + '">' +
        '<div class="wcard-head">' +
          authorHtml +
          daysBadge +
        '</div>' +
        bodyHtml +
        progNoteHtml +
        copyBtnHtml +
      '</article>'
    );
  }

  function renderWalkCard(ctx, item, payload, senderName, timeStr, mine) {
    const esc = ctx.esc;
    const fmtDate = ctx.fmtDate || function (d) { return String(d || ''); };
    const itemUserId = item.user_id || item.userId || null;

    const authorCore =
      '<div class="wcard-avatar">' + esc(initialChar(senderName)) + '</div>' +
      '<div class="wcard-head-meta">' +
        '<div class="wcard-who">' +
          '<b>' + esc(senderName) + '</b>' +
          '<span>' + esc(t(ctx, 'groupWalkTitle', 'yürüyüş/koşu ekledi', 'logged a walk/run')) + '</span>' +
        '</div>' +
        (timeStr ? '<div class="wcard-sub">' + esc(timeStr) + '</div>' : '') +
      '</div>';

    const authorHtml = itemUserId
      ? '<button type="button" class="wcard-author-btn" data-member-profile="' + esc(String(itemUserId)) + '" aria-label="' + esc(senderName) + '">' +
          authorCore +
        '</button>'
      : '<div class="wcard-author-static">' + authorCore + '</div>';

    const feel = typeof payload.feeling === 'string' ? payload.feeling : '';
    let feelLabel = '';
    if (feel === 'energized') feelLabel = t(ctx, 'walkFeelEnergized', 'Enerjik / İyi', 'Energized / Good');
    else if (feel === 'normal') feelLabel = t(ctx, 'walkFeelNormal', 'Normal', 'Normal');
    else if (feel === 'tired') feelLabel = t(ctx, 'walkFeelTired', 'Yorgun', 'Tired');

    const feelBadge = feelLabel
      ? '<span class="walk-feel-pill ' + esc(feel) + '">' + esc(feelLabel) + '</span>'
      : '';

    const tempo = typeof payload.tempo === 'string' ? payload.tempo.trim().toLowerCase() : '';
    let tempoLabel = '';
    if (tempo === 'light') tempoLabel = t(ctx, 'walkTempoLightTag', 'Hafif Tempo', 'Light Pace');
    else if (tempo === 'moderate') tempoLabel = t(ctx, 'walkTempoModerateTag', 'Orta Tempo', 'Moderate Pace');
    else if (tempo === 'high') tempoLabel = t(ctx, 'walkTempoHighTag', 'Yüksek Tempo', 'High Pace');

    const dateLabel = payload.date ? fmtDate(payload.date) : t(ctx, 'walkHistTitle', 'Yürüyüş / Koşu', 'Walk / Run');
    const distNum = payload.distance_km != null ? Number(payload.distance_km) : null;
    const hasDist = distNum !== null && Number.isFinite(distNum) && distNum > 0;
    const distFormatted = hasDist
      ? distNum.toLocaleString(ctx.lang === 'en' ? 'en-US' : 'tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })
      : '';
    const tempoRowHtml = tempoLabel
      ? '<span class="wcard-tempo-sep" aria-hidden="true">·</span><span class="wcard-tempo-tag">' + esc(tempoLabel) + '</span>'
      : '';
    const metricsInner = hasDist
      ? '<div class="wcard-metrics-top"><span class="wcard-day">' + esc(dateLabel) + '</span></div>' +
        '<div class="wcard-vol-row">' +
          '<span class="wcard-vol-num">' + esc(distFormatted) + '</span>' +
          '<span class="wcard-vol-unit">KM</span>' +
          tempoRowHtml +
        '</div>'
      : '<div class="wcard-metrics-top">' +
          '<span class="wcard-day">' + esc(dateLabel) + '</span>' +
          '<span class="wcard-stats">' + esc(t(ctx, 'walkHistTitle', 'Yürüyüş / Koşu', 'Walk / Run') + (tempoLabel ? ' · ' + tempoLabel : '')) + '</span>' +
        '</div>';

    const walkNotePrefix = t(ctx, 'noteLabel', 'Not:', 'Note:');
    const walkNoteHtml = payload.notes
      ? '<div class="wcard-note"><span class="share-note-label">' + esc(walkNotePrefix) + '</span> ' + esc(payload.notes) + '</div>'
      : '';

    return (
      '<article class="chat-wcard' + (mine ? ' mine' : '') + '">' +
        '<div class="wcard-head">' +
          authorHtml +
          feelBadge +
        '</div>' +
        '<div class="wcard-metrics">' +
          metricsInner +
        '</div>' +
        walkNoteHtml +
      '</article>'
    );
  }

  function renderFeedItem(ctx, item, currentUserId) {
    const esc = ctx.esc;
    const kind = item.item_type || item.type || item.kind || 'message';
    const payload = item.payload && typeof item.payload === 'object' ? item.payload : {};
    const senderName = item.sender_name || item.senderName || payload.name || t(ctx, 'groupMemberFallback', 'Üye', 'Member');
    const timeStr = formatTime(item.created_at || item.createdAt);
    const itemUserId = item.user_id || item.userId || null;
    const mine = Boolean(currentUserId && itemUserId && itemUserId === currentUserId);

    if (kind === 'system') {
      return '<div class="chat-sys">' + formatSystemText(ctx, item, payload, senderName) + '</div>';
    }

    if (kind === 'workout_summary') {
      return renderWorkoutCard(ctx, item, payload, senderName, timeStr, mine);
    }

    if (kind === 'walk_summary') {
      return renderWalkCard(ctx, item, payload, senderName, timeStr, mine);
    }

    if (kind === 'gif') {
      return renderGifItem(ctx, item, payload, senderName, timeStr, mine);
    }

    if (kind === 'program_share') {
      return renderProgramShareCard(ctx, item, payload, senderName, timeStr, mine);
    }

    const senderHtml = !mine
      ? (itemUserId
          ? '<button type="button" class="chat-sender chat-sender-btn" data-member-profile="' + esc(String(itemUserId)) + '">' + esc(senderName) + '</button>'
          : '<div class="chat-sender">' + esc(senderName) + '</div>')
      : '';

    return (
      '<div class="chat-msg' + (mine ? ' mine' : '') + '">' +
        senderHtml +
        '<div class="chat-bubble">' + esc(item.body || item.text || '') + '</div>' +
        (timeStr ? '<div class="chat-time">' + esc(timeStr) + '</div>' : '') +
      '</div>'
    );
  }

  function renderGroupTab(ctx) {
    const esc = ctx.esc;
    const tr = ctx.tr;
    const topbar = ctx.topbar;
    const auth = ctx.authState || {};
    const g = ctx.groupState || {};

    // Case A: Guest (unauthenticated)
    if (!auth.authenticated) {
      return (
        topbar(tr('tabGroup')) +
        '<section class="bcard">' +
          '<p class="bcard-title">' + tr('groupGuestTitle') + '</p>' +
          '<p class="bcard-sub">' + tr('groupGuestDesc') + '</p>' +
          '<button type="button" class="btn" id="go-profile-login" style="margin-top:14px">' + tr('groupGuestBtn') + '</button>' +
        '</section>'
      );
    }

    // Case B: Initial loading
    if (g.loading && !g.loaded) {
      return (
        topbar(tr('tabGroup')) +
        '<section class="bcard">' +
          '<p class="bcard-sub" style="text-align:center;margin:10px 0">' +
            t(ctx, 'groupLoading', 'Grup bilgileri yükleniyor...', 'Loading group...') +
          '</p>' +
        '</section>'
      );
    }

    // Case C: Not in a group yet
    if (!g.group) {
      return (
        topbar(tr('tabGroup')) +
        '<section class="bcard">' +
          '<p class="bcard-title">' + t(ctx, 'groupCreateTitle', 'Grup Oluştur', 'Create a Group') + '</p>' +
          '<p class="bcard-sub">' + t(ctx, 'groupCreateSub', 'Arkadaşlarınla aynı antrenman sohbetinde buluş.', 'Train together in one shared group stream.') + '</p>' +
          '<label class="fl" for="grp-create-name">' + t(ctx, 'groupNameLabel', 'Grup Adı', 'Group Name') + '</label>' +
          '<input class="inp" id="grp-create-name" type="text" maxlength="60" value="' + esc(g.draftName || '') + '" placeholder="' + esc(t(ctx, 'groupNamePh', 'Örn: Demir Ekip', 'e.g. Iron Squad')) + '">' +
          '<label class="fl" for="grp-create-emails">' + t(ctx, 'groupEmailsLabel', 'Arkadaş E-postaları', 'Friend Emails') + '</label>' +
          '<textarea id="grp-create-emails" placeholder="' + esc(tr('groupEmailsPh')) + '">' + esc(g.draftEmails || '') + '</textarea>' +
          '<p class="bcard-sub">' + tr('groupEmailsHint') + '</p>' +
          (g.createErr ? '<p class="msg-err">' + esc(g.createErr) + '</p>' : '') +
          '<button type="button" class="btn" id="grp-create-btn" style="margin-top:14px"' + (g.creating ? ' disabled' : '') + '>' +
            tr('groupCreateBtn') +
          '</button>' +
        '</section>' +
        '<section class="bcard">' +
          '<p class="bcard-sub" style="margin-top:0">' + tr('groupInvitedNote') + '</p>' +
          '<button type="button" class="btn sec" id="grp-refresh" style="margin-top:12px"' + (g.loading ? ' disabled' : '') + '>' +
            tr('groupRefreshBtn') +
          '</button>' +
        '</section>'
      );
    }

    // Case D: Single-stream Clash Royale style group chat
    const members = Array.isArray(g.members) ? g.members : [];
    const feed = Array.isArray(g.feed) ? g.feed : [];
    const currentUserId = auth.user && auth.user.id ? auth.user.id : null;

    const infoSvg =
      '<svg class="ic" viewBox="0 0 24 24">' +
        '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>' +
        '<circle cx="9" cy="7" r="4"/>' +
        '<path d="M22 21v-2a4 4 0 0 0-3-3.87"/>' +
        '<path d="M16 3.13a4 4 0 0 1 0 7.75"/>' +
      '</svg>';

    const onlineSet = g.onlineUserIds instanceof Set ? g.onlineUserIds : new Set();
    let onlineCount = 0;
    let otherOnlineCount = 0;
    members.forEach(function (m) {
      const uid = m && (m.user_id || m.userId) ? String(m.user_id || m.userId) : '';
      if (uid && onlineSet.has(uid)) {
        onlineCount += 1;
        if (!currentUserId || uid !== String(currentUserId)) otherOnlineCount += 1;
      }
    });

    const infoDotHtml = g.realtimeStatus === 'reconnecting'
      ? '<span class="sdot" style="background:#f5c43a"></span>'
      : (otherOnlineCount > 0 ? '<span class="sdot" style="background:var(--lime)"></span>' : '');
    const infoBtn =
      '<button type="button" class="circle-btn" id="grp-info-open" aria-label="' + esc(tr('groupInfoBtn')) + '" title="' + esc(tr('groupInfoBtn')) + '">' +
        infoSvg +
        infoDotHtml +
      '</button>';

    const groupNameStr = g.group.name || tr('tabGroup');
    const titleBtn =
      '<button type="button" class="grp-title-btn" id="grp-head-info" data-grp-info-trigger="1" aria-label="' + esc(tr('groupInfoBtn')) + '">' +
        '<span class="grp-title-text">' + esc(groupNameStr) + '</span>' +
        '<span class="grp-title-chev" aria-hidden="true">›</span>' +
      '</button>';

    let subHtml = esc(tr('groupMembersCount', { n: members.length }));
    if (g.realtimeStatus === 'reconnecting') {
      subHtml += ' · <span class="grp-rt-reconn">' + esc(t(ctx, 'groupReconnectingStatus', 'Bağlanıyor...', 'Reconnecting...')) + '</span>';
    } else {
      const onlineText = esc(t(ctx, 'groupOnlineCount', '{n} çevrimiçi', '{n} online', { n: onlineCount }));
      subHtml += ' · <span class="' + (onlineCount > 0 ? 'grp-rt-live' : 'grp-rt-off') + '">' +
        (onlineCount > 0 ? '<span class="grp-online-dot" aria-hidden="true"></span>' : '') +
        onlineText +
      '</span>';
    }

    const feedInner = renderFeedItemsHtml(ctx);

    const sendSvg = '<svg class="ic" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    const progSvg = '<svg class="ic sm" viewBox="0 0 24 24"><rect x="4" y="3.5" width="16" height="17" rx="2.5"/><path d="M8 8.5h8M8 12.5h8M8 16.5h5"/></svg>';
    const gifDrawerHtml = g.gifPickerOpen ? renderGifDrawerHtml(ctx) : '';

    const asideHtml = renderGroupInfoBodyHtml(ctx, { isAside: true });

    return (
      topbar(titleBtn, subHtml, { rightBtn: infoBtn, className: 'topbar-sticky' }) +
      '<div class="grp-desk-layout">' +
        '<div class="grp-desk-main">' +
          '<div class="chat-shell">' +
            '<div id="chat-feed" class="chat-feed">' +
              feedInner +
            '</div>' +
            '<div class="chat-compose">' +
              gifDrawerHtml +
              '<form id="chat-form" class="chat-form">' +
                '<button type="button" class="compose-tool-btn' + (g.gifPickerOpen ? ' active' : '') + '" id="chat-gif-btn" aria-label="GIF">GIF</button>' +
                '<button type="button" class="compose-tool-btn" id="chat-prog-btn" aria-label="' + esc(t(ctx, 'groupShareProgBtn', 'Program Paylaş', 'Share Program')) + '" title="' + esc(t(ctx, 'groupShareProgBtn', 'Program Paylaş', 'Share Program')) + '">' +
                  progSvg +
                '</button>' +
                '<input class="inp" id="chat-input" value="' + esc(g.chatDraft || '') + '" placeholder="' + esc(tr('groupChatPh')) + '" autocomplete="off" maxlength="1000">' +
                '<button type="submit" class="send-btn" id="chat-send" aria-label="' + esc(tr('groupSendBtn')) + '"' + (g.sending ? ' disabled' : '') + '>' +
                  sendSvg +
                '</button>' +
              '</form>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<aside class="grp-desk-aside" aria-label="' + esc(tr('groupInfoBtn')) + '">' +
          asideHtml +
        '</aside>' +
      '</div>'
    );
  }

  function renderGifGridHtml(ctx) {
    const esc = ctx.esc;
    const g = ctx.groupState || {};
    if (g.gifLoading) {
      return '<div class="gif-state">' + esc(t(ctx, 'groupGifLoading', 'GIF\'ler yükleniyor...', 'Loading GIFs...')) + '</div>';
    }
    if (g.gifError) {
      return '<div class="gif-state err">' + esc(g.gifError) + '</div>';
    }
    const list = Array.isArray(g.gifResults) ? g.gifResults : [];
    if (list.length === 0) {
      return '<div class="gif-state">' + esc(t(ctx, 'groupGifEmpty', 'Sonuç bulunamadı.', 'No GIFs found.')) + '</div>';
    }
    return (
      '<div class="gif-grid">' +
        list.map(function (gif, idx) {
          const preview = isSafeHttpsUrl(gif && (gif.preview_url || gif.gif_url)) ? (gif.preview_url || gif.gif_url) : '';
          if (!preview) return '';
          return (
            '<button type="button" class="gif-tile" data-gif-idx="' + idx + '" aria-label="' + esc(gif.title || 'GIF') + '">' +
              '<img src="' + esc(preview) + '" alt="' + esc(gif.title || 'GIF') + '" loading="lazy">' +
            '</button>'
          );
        }).join('') +
      '</div>'
    );
  }

  function renderGifDrawerHtml(ctx) {
    const esc = ctx.esc;
    const IC = ctx.IC || {};
    const g = ctx.groupState || {};
    const closeIcon = IC.close || '<svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    return (
      '<div class="gif-drawer" id="gif-drawer">' +
        '<div class="gif-drawer-head">' +
          '<input class="inp" id="gif-search-input" type="search" value="' + esc(g.gifQuery || '') + '" placeholder="' + esc(t(ctx, 'groupGifSearchPh', 'GIF ara... (ör: gym, squat, win)', 'Search GIFs...')) + '" autocomplete="off">' +
          '<button type="button" class="icon-sm" id="gif-picker-close" aria-label="' + esc(t(ctx, 'close', 'Kapat', 'Close')) + '">' + closeIcon + '</button>' +
        '</div>' +
        '<div class="gif-grid-scroll" id="gif-grid-body">' +
          renderGifGridHtml(ctx) +
        '</div>' +
      '</div>'
    );
  }

  function renderShareProgramModal(ctx) {
    const esc = ctx.esc;
    const tr = ctx.tr;
    const IC = ctx.IC || {};
    const progs = Array.isArray(ctx.programs) ? ctx.programs : [];
    const closeIcon = IC.close || '<svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';

    const bodyHtml = progs.length === 0
      ? '<div class="mprof-private">' + esc(t(ctx, 'groupShareProgEmpty', 'Paylaşılacak kayıtlı programın yok.', 'You have no saved programs to share.')) + '</div>'
      : '<div class="share-prog-list">' +
          progs.map(function (p) {
            const pObj = p.program || p;
            const days = Array.isArray(pObj && pObj.days) ? pObj.days : [];
            const daySummary = days.map(function (d) { return d && d.name; }).filter(Boolean).join(' · ');
            return (
              '<button type="button" class="share-prog-item" data-share-prog-id="' + esc(String(p.id)) + '">' +
                '<div class="share-prog-top">' +
                  '<b>' + esc(p.name || (pObj && pObj.name) || 'Program') + '</b>' +
                  '<span class="pcard-badge">' + esc(tr('daysCount', { n: days.length })) + '</span>' +
                '</div>' +
                (daySummary ? '<small class="share-prog-sub">' + esc(daySummary) + '</small>' : '') +
              '</button>'
            );
          }).join('') +
        '</div>';

    return (
      '<div class="sheet-bg" id="sheet-bg">' +
        '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(t(ctx, 'groupShareProgTitle', 'Program Paylaş', 'Share Program')) + '">' +
          '<div class="sheet-head">' +
            '<div>' +
              '<h3>' + esc(t(ctx, 'groupShareProgTitle', 'Program Paylaş', 'Share Program')) + '</h3>' +
              '<p class="sub">' + esc(t(ctx, 'groupShareProgSub', 'Grup arkadaşlarının tek tıkla kopyalayabilmesi için bir program seç.', 'Pick a program to share in chat so teammates can copy it in one tap.')) + '</p>' +
            '</div>' +
            '<button type="button" class="circle-btn" id="share-prog-close" aria-label="' + esc(t(ctx, 'close', 'Kapat', 'Close')) + '">' + closeIcon + '</button>' +
          '</div>' +
          bodyHtml +
        '</div>' +
      '</div>'
    );
  }

  function renderSharedProgramDetailModal(ctx) {
    const esc = ctx.esc;
    const tr = ctx.tr;
    const IC = ctx.IC || {};
    const modal = ctx.sharedProgramModal || {};
    const payload = modal.payload && typeof modal.payload === 'object' ? modal.payload : {};
    const prog = payload.program_json && typeof payload.program_json === 'object' ? payload.program_json : payload;
    const progName = payload.name || prog.name || t(ctx, 'newProgDefault', 'Program', 'Program');
    const progDesc = payload.description || prog.description || '';
    const days = Array.isArray(prog.days) ? prog.days : [];
    const totalSets = days.reduce(function (sum, d) {
      const exs = Array.isArray(d && d.exercises) ? d.exercises : [];
      return sum + exs.reduce(function (s2, ex) { return s2 + (Number(ex && ex.sets) || 0); }, 0);
    }, 0);

    const itemId = modal.itemId != null ? String(modal.itemId) : '';
    const mine = Boolean(modal.mine);
    const copiedSet = ctx.copiedProgIds;
    const isCopied = Boolean(copiedSet && typeof copiedSet.has === 'function' && itemId && copiedSet.has(itemId));
    const closeIcon = IC.close || '<svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';

    const subParts = [];
    if (modal.senderName) subParts.push(modal.senderName);
    subParts.push(tr('daysCount', { n: days.length }));
    if (totalSets > 0) subParts.push(totalSets + ' ' + tr('setsWord'));

    const daysHtml = days.map(function (d, dIdx) {
      const dName = (d && d.name) || (ctx.lang === 'en' ? 'Day ' + (dIdx + 1) : (dIdx + 1) + '. Gün');
      const focus = d && d.focus ? d.focus : '';
      const exs = Array.isArray(d && d.exercises) ? d.exercises : [];
      const exHtml = exs.map(function (ex) {
        const setsVal = ex && ex.sets ? ex.sets : 3;
        const repsVal = ex && ex.reps ? ex.reps : '8-12';
        const noteVal = ex && ex.note ? ex.note : '';
        return (
          '<div class="pdetail-ex">' +
            '<div class="pdetail-ex-top">' +
              '<span class="pdetail-ex-name">' + esc((ex && ex.name) || '') + '</span>' +
              '<span class="chip">' + esc(setsVal + ' × ' + repsVal) + '</span>' +
            '</div>' +
            (noteVal ? '<div class="pdetail-ex-note">' + esc(noteVal) + '</div>' : '') +
          '</div>'
        );
      }).join('');

      return (
        '<div class="pdetail-day">' +
          '<div class="pdetail-day-head">' +
            '<b>' + esc(dName) + '</b>' +
            (focus ? '<span>' + esc(focus) + '</span>' : '') +
          '</div>' +
          exHtml +
        '</div>'
      );
    }).join('');

    const footerHtml = !mine && itemId && days.length > 0
      ? '<div class="pcard-actions" style="margin-top:14px">' +
          '<button type="button" class="btn ' + (isCopied ? 'sec pcard-added' : '') + '" data-copy-shared-prog="' + esc(itemId) + '"' + (isCopied ? ' disabled' : '') + '>' +
            esc(isCopied ? t(ctx, 'groupAddProgDone', 'Eklendi ✓', 'Added ✓') : t(ctx, 'groupAddProgBtn', 'Programlarıma Ekle', 'Add to My Programs')) +
          '</button>' +
        '</div>'
      : '';

    return (
      '<div class="sheet-bg" id="sheet-bg">' +
        '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(progName) + '">' +
          '<div class="sheet-head">' +
            '<div style="min-width:0;flex:1">' +
              '<h3>' + esc(progName) + '</h3>' +
              '<p class="sub">' + esc(subParts.join(' · ')) + '</p>' +
            '</div>' +
            '<button type="button" class="circle-btn" id="pdetail-close" aria-label="' + esc(t(ctx, 'close', 'Kapat', 'Close')) + '">' + closeIcon + '</button>' +
          '</div>' +
          (progDesc ? '<p class="pdetail-desc">' + esc(progDesc) + '</p>' : '') +
          daysHtml +
          footerHtml +
        '</div>' +
      '</div>'
    );
  }

  function renderGroupInfoBodyHtml(ctx, opts) {
    const isAside = Boolean(opts && opts.isAside);
    const esc = ctx.esc;
    const tr = ctx.tr;
    const IC = ctx.IC || {};
    const g = ctx.groupState || {};
    if (!g.group) return '';

    const auth = ctx.authState || {};
    const currentUserId = auth.user && auth.user.id ? auth.user.id : null;
    const members = Array.isArray(g.members) ? g.members : [];
    const invites = Array.isArray(g.invites) ? g.invites : [];

    const closeIcon = IC.close || '<svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    const trashIcon = IC.trash || '<svg class="ic sm" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
    const ownerLabel = ctx.lang === 'en' ? 'Owner' : 'Kurucu';
    const youTag = ctx.lang === 'en' ? ' (You)' : ' (Sen)';

    const onlineSet = g.onlineUserIds instanceof Set ? g.onlineUserIds : new Set();
    let onlineCount = 0;
    const onlineLabel = t(ctx, 'groupOnlineLabel', 'Çevrimiçi', 'Online');
    const offlineLabel = t(ctx, 'groupOfflineLabel', 'Çevrimdışı', 'Offline');

    const membersHtml = members.map(function (m) {
      const mUserId = m.user_id || m.userId || null;
      const mUidStr = mUserId ? String(mUserId) : '';
      const isMe = Boolean(currentUserId && mUserId && mUserId === currentUserId);
      const isOnline = Boolean(mUidStr && onlineSet.has(mUidStr));
      if (isOnline) onlineCount += 1;
      const prof = (m && m.profiles && typeof m.profiles === 'object') ? m.profiles : {};
      const disp =
        m.display_name || m.displayName ||
        prof.display_name || prof.displayName ||
        m.email || prof.email ||
        t(ctx, 'groupMemberFallback', 'Üye', 'Member');
      const rightBadges =
        '<span class="member-right">' +
          (m.role === 'owner' ? '<span class="role-pill">' + esc(ownerLabel) + '</span>' : '') +
          (mUserId ? '<span class="member-chev" aria-hidden="true">›</span>' : '') +
        '</span>';
      const inner =
        '<div class="member-left">' +
          '<div class="member-avatar-wrap">' +
            '<div class="member-avatar">' + esc(initialChar(disp)) + '</div>' +
            '<span class="presence-dot ' + (isOnline ? 'online' : 'offline') + '" title="' + esc(isOnline ? onlineLabel : offlineLabel) + '"></span>' +
          '</div>' +
          '<span class="member-name">' + esc(disp) + (isMe ? esc(youTag) : '') + '</span>' +
        '</div>' +
        rightBadges;

      if (mUserId) {
        return '<button type="button" class="member-row member-row-btn" data-member-profile="' + esc(mUidStr) + '">' + inner + '</button>';
      }
      return '<div class="member-row">' + inner + '</div>';
    }).join('');

    const invitesHtml = invites.length
      ? '<div class="grp-sec-label">' + t(ctx, 'groupInvitesLabel', 'Bekleyen Davetler', 'Pending Invites') + '</div>' +
        invites.map(function (inv) {
          return (
            '<div class="invite-row">' +
              '<span class="invite-email">' + esc(inv.email || '') + '</span>' +
              '<button type="button" class="icon-sm danger" data-cancel-invite="' + esc(String(inv.id)) + '" aria-label="' + esc(t(ctx, 'groupCancelInvite', 'Daveti kaldır', 'Remove invite')) + '">' +
                trashIcon +
              '</button>' +
            '</div>'
          );
        }).join('')
      : '';

    const addInputAttr = isAside ? 'data-grp-add-email="1"' : 'id="grp-add-email"';
    const addBtnAttr = isAside ? 'data-grp-add-btn="1"' : 'id="grp-add-btn"';
    const leaveBtnAttr = isAside ? 'data-grp-leave-btn="1"' : 'id="grp-leave-btn"';

    const headHtml = isAside
      ? '<div class="grp-aside-head">' +
          '<h3>' + esc(g.group.name || '') + '</h3>' +
          '<p class="sub">' + tr('groupMembersCount', { n: members.length }) + ' · ' + esc(t(ctx, 'groupOnlineCount', '{n} çevrimiçi', '{n} online', { n: onlineCount })) + '</p>' +
        '</div>'
      : '<div class="sheet-head">' +
          '<div>' +
            '<h3>' + esc(g.group.name || '') + '</h3>' +
            '<p class="sub">' + tr('groupMembersCount', { n: members.length }) + ' · ' + esc(t(ctx, 'groupOnlineCount', '{n} çevrimiçi', '{n} online', { n: onlineCount })) + '</p>' +
          '</div>' +
          '<button type="button" class="circle-btn" id="grp-info-close" aria-label="' + esc(t(ctx, 'close', 'Kapat', 'Close')) + '">' +
            closeIcon +
          '</button>' +
        '</div>';

    return (
      headHtml +
      '<div class="grp-sec-label">' + t(ctx, 'groupMembersLabel', 'Üyeler', 'Members') + '</div>' +
      membersHtml +
      invitesHtml +

      '<div class="grp-sec-label">' + t(ctx, 'groupAddFriendLabel', 'Arkadaş Ekle', 'Add Friend') + '</div>' +
      '<div class="grp-add-row">' +
        '<input class="inp" ' + addInputAttr + ' type="email" value="' + esc(g.addEmail || '') + '" placeholder="' + esc(t(ctx, 'groupAddEmailPh', 'arkadas@email.com', 'friend@email.com')) + '">' +
        '<button type="button" class="btn sm" ' + addBtnAttr + (g.adding ? ' disabled' : '') + '>' +
          t(ctx, 'groupAddBtn', 'Ekle', 'Add') +
        '</button>' +
      '</div>' +
      (g.addMsg ? '<p class="msg-ok">' + esc(g.addMsg) + '</p>' : '') +
      (g.addErr ? '<p class="msg-err">' + esc(g.addErr) + '</p>' : '') +

      '<div class="grp-leave-wrap">' +
        '<button type="button" class="btn danger" ' + leaveBtnAttr + (g.leaving ? ' disabled' : '') + '>' +
          tr('groupLeaveBtn') +
        '</button>' +
      '</div>'
    );
  }

  function renderGroupInfoModal(ctx) {
    const esc = ctx.esc;
    const tr = ctx.tr;
    const g = ctx.groupState || {};
    if (!g.group) return '';

    return (
      '<div class="sheet-bg" id="sheet-bg">' +
        '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(g.group.name || tr('groupInfoBtn')) + '">' +
          renderGroupInfoBodyHtml(ctx, { isAside: false }) +
        '</div>' +
      '</div>'
    );
  }

  function formatKg(val, lang) {
    const num = Number(val);
    if (!Number.isFinite(num)) return '';
    return num.toLocaleString(lang === 'en' ? 'en-US' : 'tr-TR', { maximumFractionDigits: 2 });
  }

  function formatMemberSetList(sets, lang) {
    if (!Array.isArray(sets) || !sets.length) return '';
    return sets
      .map(function (st) {
        const reps = st && (st.reps != null ? st.reps : st.r);
        if (reps == null) return '';
        const w = st.weightKg != null ? st.weightKg : st.weight_kg;
        if (w == null || Number(w) === 0) return 'BW×' + reps;
        return formatKg(w, lang) + '×' + reps;
      })
      .filter(Boolean)
      .join(' · ');
  }

  function renderMemberProfileModal(ctx) {
    const esc = ctx.esc;
    const fmtNum = ctx.fmtNum || function (n) { return String(n); };
    const fmtDate = ctx.fmtDate || function (d) { return String(d || ''); };
    const IC = ctx.IC || {};
    const g = ctx.groupState || {};
    const mprof = ctx.memberProfileModal || {};

    const closeIcon = IC.close || '<svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    const backIcon = IC.back || '<svg class="ic" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>';

    const members = Array.isArray(g.members) ? g.members : [];
    const data = mprof.data || null;
    const prof = (data && data.profile && typeof data.profile === 'object') ? data.profile : {};
    const targetId = mprof.userId || prof.id || null;
    const memberObj = targetId
      ? members.find(function (m) { return (m.user_id || m.userId) === targetId; })
      : null;

    const dispName =
      prof.display_name || prof.displayName ||
      (memberObj && (memberObj.display_name || memberObj.displayName || memberObj.email)) ||
      prof.email ||
      t(ctx, 'groupMemberFallback', 'Üye', 'Member');
    const ownerLabel = ctx.lang === 'en' ? 'Owner' : 'Kurucu';
    const isOwner = Boolean(memberObj && memberObj.role === 'owner');

    const backBtn = mprof.fromGroupInfo
      ? '<button type="button" class="circle-btn" id="mprof-back" aria-label="' + esc(t(ctx, 'backBtn', 'Geri', 'Back')) + '">' + backIcon + '</button>'
      : '';

    const headHtml =
      '<div class="sheet-head">' +
        '<div class="mprof-head-left">' +
          backBtn +
          '<div class="mprof-user">' +
            '<div class="member-avatar">' + esc(initialChar(dispName)) + '</div>' +
            '<div class="mprof-user-meta">' +
              '<h3>' + esc(dispName) + '</h3>' +
              (isOwner ? '<span class="role-pill" style="display:inline-block;margin-top:4px">' + esc(ownerLabel) + '</span>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="circle-btn" id="mprof-close" aria-label="' + esc(t(ctx, 'close', 'Kapat', 'Close')) + '">' +
          closeIcon +
        '</button>' +
      '</div>';

    let bodyHtml = '';
    if (mprof.loading) {
      bodyHtml = '<div class="mprof-private">' + esc(t(ctx, 'memberProfileLoading', 'Profil yükleniyor...', 'Loading profile...')) + '</div>';
    } else if (mprof.error) {
      bodyHtml = '<p class="msg-err">' + esc(mprof.error) + '</p>';
    } else if (data) {
      const hasH = prof.height_cm != null;
      const hasW = prof.weight_kg != null;
      const metricsHtml = (hasH || hasW)
        ? '<div class="mprof-metrics">' +
            (hasH
              ? '<div class="mprof-stat"><span>' + esc(t(ctx, 'heightLabel', 'Boy', 'Height')) + '</span><b>' + esc(String(prof.height_cm)) + ' cm</b></div>'
              : '') +
            (hasW
              ? '<div class="mprof-stat"><span>' + esc(t(ctx, 'weightLabel', 'Kilo', 'Weight')) + '</span><b>' + esc(formatKg(prof.weight_kg, ctx.lang)) + ' kg</b></div>'
              : '') +
          '</div>'
        : '';

      const goalText = typeof prof.goal_text === 'string' ? prof.goal_text.trim() : '';
      const goalHtml = goalText
        ? '<div class="mprof-goal">' +
            '<span class="mprof-goal-label">' + esc(t(ctx, 'goalLabel', 'Hedef', 'Goal')) + '</span>' +
            '<p class="mprof-goal-text">' + esc(goalText) + '</p>' +
          '</div>'
        : '';

      const setsWord = t(ctx, 'setsWord', 'set', 'sets');
      const minUnit = t(ctx, 'minUnit', 'dk', 'min');
      const sessions = Array.isArray(data.sessions) ? data.sessions.slice(0, 15) : [];

      let histHtml = '';
      if (!data.canViewHistory) {
        histHtml = '<div class="mprof-private">' +
          esc(t(ctx, 'memberHistPrivate', 'Bu üye antrenman geçmişini gizli tutuyor.', 'This member keeps their workout history private.')) +
        '</div>';
      } else if (sessions.length === 0) {
        histHtml = '<div class="mprof-private">' +
          esc(t(ctx, 'memberHistEmpty', 'Henüz kayıtlı antrenman yok.', 'No workouts logged yet.')) +
        '</div>';
      } else {
        histHtml = sessions.map(function (s) {
          const sid = String(s.id);
          const isOpen = mprof.openSessionId != null && String(mprof.openSessionId) === sid;
          const dateLabel = fmtDate(s.workout_date);
          const dayLabel = s.day_name || t(ctx, 'tabWorkout', 'Antrenman', 'Workout');
          const fMeta = s.fatigue && ctx.getFatigueMeta ? ctx.getFatigueMeta(s.fatigue) : null;
          const fatBadge = fMeta ? '<span class="fat-pill ' + esc(fMeta.cls) + '">' + esc(fMeta.label) + '</span>' : '';

          const metaParts = [
            Number(s.total_sets || 0) + ' ' + setsWord,
            fmtNum(Number(s.total_volume_kg || 0)) + ' kg',
          ];
          if (s.duration_min != null) {
            metaParts.push(Number(s.duration_min) + ' ' + minUnit);
          }

          let detHtml = '';
          if (isOpen) {
            const notePart = s.notes ? '<div class="mprof-note">' + esc(s.notes) + '</div>' : '';
            const exList = Array.isArray(s.exercises) ? s.exercises : [];
            const exPart = exList.map(function (ex) {
              const setsStr = formatMemberSetList(ex.sets, ctx.lang);
              return (
                '<div class="mprof-ex">' +
                  '<b>' + esc(ex.exerciseName || ex.exerciseId || '') + '</b>' +
                  (setsStr ? ': <span>' + esc(setsStr) + '</span>' : '') +
                '</div>'
              );
            }).join('');
            detHtml = '<div class="mprof-sess-det">' + notePart + exPart + '</div>';
          }

          return (
            '<div class="mprof-sess">' +
              '<button type="button" class="mprof-sess-top" data-mprof-sess="' + esc(sid) + '" aria-expanded="' + (isOpen ? 'true' : 'false') + '">' +
                '<div class="mprof-sess-info">' +
                  '<div class="mprof-sess-title">' +
                    '<span>' + esc(dateLabel + ' · ' + dayLabel) + '</span>' +
                    fatBadge +
                  '</div>' +
                  '<div class="mprof-sess-meta">' + esc(metaParts.join(' · ')) + '</div>' +
                '</div>' +
                '<span class="mprof-sess-chev" aria-hidden="true">›</span>' +
              '</button>' +
              detHtml +
            '</div>'
          );
        }).join('');
      }

      const auth = ctx.authState || {};
      const currentUserId = auth.user && auth.user.id ? auth.user.id : null;
      const isMe = Boolean(currentUserId && targetId && targetId === currentUserId);
      const copiedSet = ctx.copiedProgIds;

      const ap = data.activeProgram && typeof data.activeProgram === 'object' ? data.activeProgram : null;
      const apJson = ap && ap.program_json && typeof ap.program_json === 'object' ? ap.program_json : null;
      const apDays = apJson && Array.isArray(apJson.days) ? apJson.days : [];
      let activeProgHtml = '';
      if (ap && apDays.length > 0) {
        const apName = ap.name || apJson.name || t(ctx, 'newProgDefault', 'Program', 'Program');
        const apDesc = ap.description || apJson.description || '';
        const apSets = apDays.reduce(function (sum, d) {
          const exs = Array.isArray(d && d.exercises) ? d.exercises : [];
          return sum + exs.reduce(function (s2, ex) { return s2 + (Number(ex && ex.sets) || 0); }, 0);
        }, 0);
        const apCopyKey = 'mprog:' + String(ap.id);
        const apCopied = Boolean(copiedSet && typeof copiedSet.has === 'function' && copiedSet.has(apCopyKey));

        const daysListHtml = apDays.map(function (d, dIdx) {
          const isDayOpen = mprof.openProgDayIdx === dIdx;
          const dName = (d && d.name) || (ctx.lang === 'en' ? 'Day ' + (dIdx + 1) : (dIdx + 1) + '. Gün');
          const dFocus = d && d.focus ? d.focus : '';
          const exs = Array.isArray(d && d.exercises) ? d.exercises : [];
          let dayDetHtml = '';
          if (isDayOpen) {
            dayDetHtml = '<div class="mprof-sess-det">' +
              exs.map(function (ex) {
                const setsVal = ex && ex.sets ? ex.sets : 3;
                const repsVal = ex && ex.reps ? ex.reps : '8-12';
                const noteVal = ex && ex.note ? ex.note : '';
                return (
                  '<div class="mprof-ex">' +
                    '<b>' + esc((ex && ex.name) || '') + '</b> · <span>' + esc(setsVal + ' × ' + repsVal) + '</span>' +
                    (noteVal ? '<div class="pdetail-ex-note">' + esc(noteVal) + '</div>' : '') +
                  '</div>'
                );
              }).join('') +
            '</div>';
          }
          return (
            '<div class="mprof-sess">' +
              '<button type="button" class="mprof-sess-top" data-mprof-prog-day="' + dIdx + '" aria-expanded="' + (isDayOpen ? 'true' : 'false') + '">' +
                '<div class="mprof-sess-info">' +
                  '<div class="mprof-sess-title"><span>' + esc(dName) + '</span></div>' +
                  '<div class="mprof-sess-meta">' + esc(exs.length + ' ' + t(ctx, 'exercisesShort', 'hareket', 'ex') + (dFocus ? ' · ' + dFocus : '')) + '</div>' +
                '</div>' +
                '<span class="mprof-sess-chev" aria-hidden="true">›</span>' +
              '</button>' +
              dayDetHtml +
            '</div>'
          );
        }).join('');

        const copyMemberProgBtn = !isMe
          ? '<div class="pcard-actions" style="margin-top:10px">' +
              '<button type="button" class="btn sm ' + (apCopied ? 'sec pcard-added' : '') + '" data-copy-member-prog="' + esc(String(ap.id)) + '"' + (apCopied ? ' disabled' : '') + '>' +
                esc(apCopied ? t(ctx, 'groupAddProgDone', 'Eklendi ✓', 'Added ✓') : t(ctx, 'groupAddProgBtn', 'Programlarıma Ekle', 'Add to My Programs')) +
              '</button>' +
            '</div>'
          : '';

        activeProgHtml =
          '<div class="mprof-prog">' +
            '<div class="mprof-prog-head">' +
              '<b>' + esc(apName) + '</b>' +
              '<span class="pcard-badge">' + esc(ctx.tr('daysCount', { n: apDays.length }) + (apSets > 0 ? ' · ' + apSets + ' ' + setsWord : '')) + '</span>' +
            '</div>' +
            (apDesc ? '<p class="mprof-prog-desc">' + esc(apDesc) + '</p>' : '') +
            daysListHtml +
            copyMemberProgBtn +
          '</div>';
      } else {
        activeProgHtml = '<div class="mprof-private">' +
          esc(t(ctx, 'memberActiveProgEmpty', 'Henüz seçili aktif program yok.', 'No active program selected yet.')) +
        '</div>';
      }

      bodyHtml =
        metricsHtml +
        goalHtml +
        '<div class="grp-sec-label">' + esc(t(ctx, 'memberActiveProgTitle', 'Aktif Program', 'Active Program')) + '</div>' +
        activeProgHtml +
        '<div class="grp-sec-label">' + esc(t(ctx, 'memberHistTitle', 'Antrenman Geçmişi', 'Workout History')) + '</div>' +
        histHtml;
    }

    return (
      '<div class="sheet-bg" id="sheet-bg">' +
        '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(dispName) + '">' +
          headHtml +
          bodyHtml +
        '</div>' +
      '</div>'
    );
  }

  function renderSharedProgramDetailModal(ctx) {
    const esc = ctx.esc;
    const tr = ctx.tr;
    const IC = ctx.IC || {};
    const modal = ctx.sharedProgramModal || {};
    const payload = modal.payload && typeof modal.payload === 'object' ? modal.payload : {};
    const prog = payload.program_json && typeof payload.program_json === 'object' ? payload.program_json : payload;
    const progName = payload.name || prog.name || t(ctx, 'newProgDefault', 'Program', 'Program');
    const progDesc = payload.description || prog.description || '';
    const days = Array.isArray(prog.days) ? prog.days : [];
    const totalSets = days.reduce(function (sum, d) {
      const exs = Array.isArray(d && d.exercises) ? d.exercises : [];
      return sum + exs.reduce(function (s2, ex) { return s2 + (Number(ex && ex.sets) || 0); }, 0);
    }, 0);

    const itemId = modal.itemId != null ? String(modal.itemId) : '';
    const mine = Boolean(modal.mine);
    const copiedSet = ctx.copiedProgIds;
    const isCopied = Boolean(copiedSet && typeof copiedSet.has === 'function' && itemId && copiedSet.has(itemId));
    const closeIcon = IC.close || '<svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';

    const subParts = [];
    if (modal.senderName) subParts.push(modal.senderName);
    subParts.push(tr('daysCount', { n: days.length }));
    if (totalSets > 0) subParts.push(totalSets + ' ' + tr('setsWord'));

    const daysHtml = days.map(function (d, dIdx) {
      const dName = (d && d.name) || (ctx.lang === 'en' ? 'Day ' + (dIdx + 1) : (dIdx + 1) + '. Gün');
      const focus = d && d.focus ? d.focus : '';
      const exs = Array.isArray(d && d.exercises) ? d.exercises : [];
      const exHtml = exs.map(function (ex) {
        const setsVal = ex && ex.sets ? ex.sets : 3;
        const repsVal = ex && ex.reps ? ex.reps : '8-12';
        const noteVal = ex && ex.note ? ex.note : '';
        return (
          '<div class="pdetail-ex">' +
            '<div class="pdetail-ex-top">' +
              '<span class="pdetail-ex-name">' + esc((ex && ex.name) || '') + '</span>' +
              '<span class="chip">' + esc(setsVal + ' × ' + repsVal) + '</span>' +
            '</div>' +
            (noteVal ? '<div class="pdetail-ex-note">' + esc(noteVal) + '</div>' : '') +
          '</div>'
        );
      }).join('');

      return (
        '<div class="pdetail-day">' +
          '<div class="pdetail-day-head">' +
            '<b>' + esc(dName) + '</b>' +
            (focus ? '<span>' + esc(focus) + '</span>' : '') +
          '</div>' +
          exHtml +
        '</div>'
      );
    }).join('');

    const footerHtml = !mine && itemId && days.length > 0
      ? '<div class="pcard-actions" style="margin-top:14px">' +
          '<button type="button" class="btn ' + (isCopied ? 'sec pcard-added' : '') + '" data-copy-shared-prog="' + esc(itemId) + '"' + (isCopied ? ' disabled' : '') + '>' +
            esc(isCopied ? t(ctx, 'groupAddProgDone', 'Eklendi ✓', 'Added ✓') : t(ctx, 'groupAddProgBtn', 'Programlarıma Ekle', 'Add to My Programs')) +
          '</button>' +
        '</div>'
      : '';

    return (
      '<div class="sheet-bg" id="sheet-bg">' +
        '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(progName) + '">' +
          '<div class="sheet-head">' +
            '<div style="min-width:0;flex:1">' +
              '<h3>' + esc(progName) + '</h3>' +
              '<p class="sub">' + esc(subParts.join(' · ')) + '</p>' +
            '</div>' +
            '<button type="button" class="circle-btn" id="pdetail-close" aria-label="' + esc(t(ctx, 'close', 'Kapat', 'Close')) + '">' + closeIcon + '</button>' +
          '</div>' +
          (progDesc ? '<p class="pdetail-desc">' + esc(progDesc) + '</p>' : '') +
          daysHtml +
          footerHtml +
        '</div>' +
      '</div>'
    );
  }

  function renderFeedItemsHtml(ctx) {
    const tr = ctx.tr;
    const auth = ctx.authState || {};
    const g = ctx.groupState || {};
    const feed = Array.isArray(g.feed) ? g.feed : [];
    const currentUserId = auth.user && auth.user.id ? auth.user.id : null;
    const loadMoreBtn = g.hasMore
      ? '<button type="button" class="btn sec sm chat-more-btn" id="grp-load-more"' + (g.loadingMore ? ' disabled' : '') + '>' +
          t(ctx, 'groupLoadMore', 'Eski mesajları yükle', 'Load older messages') +
        '</button>'
      : '';
    const feedBody = feed.length === 0
      ? '<div class="bcard chat-empty">' + tr('groupFeedEmpty') + '</div>'
      : feed.map(function (item) { return renderFeedItem(ctx, item, currentUserId); }).join('');
    return loadMoreBtn + feedBody;
  }

  function scrollFeedToBottom(opts) {
    const instant = opts && opts.instant;
    const run = function () {
      const feed = document.getElementById('chat-feed');
      if (!feed) return;
      if (feed.scrollHeight > feed.clientHeight + 4) {
        if (instant) {
          feed.scrollTop = feed.scrollHeight;
        } else if (typeof feed.scrollTo === 'function') {
          feed.scrollTo({ top: feed.scrollHeight, behavior: 'smooth' });
        } else {
          feed.scrollTop = feed.scrollHeight;
        }
        return;
      }
      const docH = document.documentElement ? document.documentElement.scrollHeight : 0;
      const bodyH = document.body ? document.body.scrollHeight : 0;
      const maxH = Math.max(docH, bodyH);
      const targetTop = Math.max(0, maxH - window.innerHeight);
      if (instant) {
        window.scrollTo(0, targetTop);
      } else {
        window.scrollTo({
          top: targetTop,
          behavior: 'smooth'
        });
      }
    };
    if (instant) {
      run();
    }
    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(run);
    } else {
      setTimeout(run, 0);
    }
    if (instant) {
      setTimeout(run, 80);
    }
  }

  function bindGifLoadHandlers(isAtBottomFn) {
    const feed = document.getElementById('chat-feed');
    if (!feed) return;
    const imgs = feed.querySelectorAll('img.chat-gif-img');
    for (let i = 0; i < imgs.length; i++) {
      const img = imgs[i];
      if (!img || img.dataset.gifScrollBound) continue;
      img.dataset.gifScrollBound = '1';
      img.addEventListener('load', function () {
        if (typeof isAtBottomFn === 'function' && !isAtBottomFn()) return;
        const snap = function () {
          const curFeed = document.getElementById('chat-feed');
          if (!curFeed) return;
          if (curFeed.scrollHeight > curFeed.clientHeight + 4) {
            curFeed.scrollTop = curFeed.scrollHeight;
            return;
          }
          const docH = document.documentElement ? document.documentElement.scrollHeight : 0;
          const bodyH = document.body ? document.body.scrollHeight : 0;
          const targetTop = Math.max(0, Math.max(docH, bodyH) - window.innerHeight);
          window.scrollTo(0, targetTop);
        };
        snap();
        if (typeof window.requestAnimationFrame === 'function') {
          window.requestAnimationFrame(snap);
        }
      }, { once: true });
    }
  }

  return {
    renderGroupTab: renderGroupTab,
    renderFeedItemsHtml: renderFeedItemsHtml,
    renderGroupInfoModal: renderGroupInfoModal,
    renderMemberProfileModal: renderMemberProfileModal,
    renderShareProgramModal: renderShareProgramModal,
    renderSharedProgramDetailModal: renderSharedProgramDetailModal,
    renderGifGridHtml: renderGifGridHtml,
    scrollFeedToBottom: scrollFeedToBottom,
    bindGifLoadHandlers: bindGifLoadHandlers
  };
})();
