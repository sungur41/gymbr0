(function () {
  'use strict';

  function equipmentLabel(eq, isEn) {
    const mapTr = {
      none: 'Ekipmansız',
      calisthenics: 'Bar / Vücut ağ.',
      dumbbell: 'Dambıl',
      machine: 'Makine',
      full: 'Tam ekipman'
    };
    const mapEn = {
      none: 'Bodyweight',
      calisthenics: 'Bars / BW',
      dumbbell: 'Dumbbell',
      machine: 'Machine',
      full: 'Full gym'
    };
    return (isEn ? mapEn[eq] : mapTr[eq]) || eq;
  }

  function levelLabel(lvl, isEn) {
    const mapTr = { beginner: 'Başlangıç', intermediate: 'Orta', advanced: 'İleri' };
    const mapEn = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
    return (isEn ? mapEn[lvl] : mapTr[lvl]) || lvl;
  }

  function goalLabel(goalId, isEn) {
    const mapTr = {
      strength: 'Genel kuvvet',
      technique: 'Teknik öğrenimi',
      hypertrophy: 'Kas gelişimi',
      conditioning: 'Kondisyon'
    };
    const mapEn = {
      strength: 'Strength',
      technique: 'Technique',
      hypertrophy: 'Hypertrophy',
      conditioning: 'Conditioning'
    };
    return (isEn ? mapEn[goalId] : mapTr[goalId]) || goalId;
  }

  function locationLabel(loc, isEn) {
    const mapTr = { home: 'Ev', gym: 'Spor salonu', both: 'Ev / Salon' };
    const mapEn = { home: 'Home', gym: 'Gym', both: 'Home / Gym' };
    return (isEn ? mapEn[loc] : mapTr[loc]) || loc;
  }

  function daysText(tpl, isEn) {
    const hasRange = Array.isArray(tpl.daysRange) && tpl.daysRange[0] !== tpl.daysRange[1];
    const span = hasRange ? (tpl.daysRange[0] + '–' + tpl.daysRange[1]) : String(tpl.daysPerWeek);
    return span + (isEn ? ' days' : ' gün');
  }

  function durationText(tpl, isEn) {
    return tpl.durationMin[0] + '–' + tpl.durationMin[1] + (isEn ? ' min' : ' dk');
  }

  function countActiveFilters(filters) {
    const f = filters && typeof filters === 'object' ? filters : {};
    return ['level', 'days', 'location', 'equipment', 'goal'].filter(function (k) {
      return f[k] && f[k] !== 'all';
    }).length;
  }

  function renderProgramCard(tpl, ctx) {
    const isEn = ctx.lang === 'en';
    const esc = ctx.esc;
    const isOnb = ctx.context === 'onboarding';
    const title = isEn ? tpl.nameEn : tpl.nameTr;
    const desc = isEn ? tpl.descEn : tpl.descTr;
    const already = Array.isArray(ctx.programs) && ctx.programs.some(function (p) {
      const pName = p && p.name ? String(p.name) : '';
      const tKey = p && p.program && p.program.templateKey ? String(p.program.templateKey) : '';
      return tKey === tpl.key || pName.indexOf(tpl.nameTr) === 0 || pName.indexOf(tpl.nameEn) === 0;
    });
    const useAttr = isOnb ? ('data-onb-tpl="' + esc(tpl.key) + '"') : ('data-tpl="' + esc(tpl.key) + '"');
    const primaryGoal = Array.isArray(tpl.goals) && tpl.goals[0] ? goalLabel(tpl.goals[0], isEn) : '';

    return (
      '<article class="pcat-card' + (tpl.recommended ? ' is-rec' : '') + '">' +
        '<div class="pcat-card-top">' +
          '<b class="pcat-card-title">' + esc(title) + '</b>' +
          '<div class="pcat-card-badges">' +
            (tpl.recommended ? '<span class="pcat-pill lime">' + esc(isEn ? 'Recommended' : 'Önerilen') + '</span>' : '') +
            (tpl.youthFriendly ? '<span class="pcat-pill">' + esc(isEn ? 'Youth' : 'Genç') + '</span>' : '') +
            (already ? '<span class="pcat-pill muted">' + esc(isEn ? 'Added' : 'Kayıtlı') + '</span>' : '') +
          '</div>' +
        '</div>' +
        '<div class="pcat-meta-pills">' +
          '<span>' + esc(levelLabel(tpl.level, isEn)) + '</span>' +
          '<span>' + esc(daysText(tpl, isEn)) + '</span>' +
          '<span>' + esc(durationText(tpl, isEn)) + '</span>' +
          '<span>' + esc(equipmentLabel(tpl.equipment, isEn)) + '</span>' +
          (primaryGoal ? '<span>' + esc(primaryGoal) + '</span>' : '') +
        '</div>' +
        '<p class="pcat-card-desc">' + esc(desc) + '</p>' +
        '<div class="pcat-actions">' +
          '<button type="button" class="btn sec sm" data-tpl-view="' + esc(tpl.key) + '">' + esc(isEn ? 'Inspect Plan' : 'Programı İncele') + '</button>' +
          '<button type="button" class="btn sm' + (tpl.recommended ? ' lime' : '') + '" ' + useAttr + '>' + esc(isEn ? 'Use Plan' : 'Programı Kullan') + '</button>' +
        '</div>' +
      '</article>'
    );
  }

  function renderBrowser(ctx) {
    const sp = window.StarterPrograms;
    if (!sp) return '';
    const isEn = ctx.lang === 'en';
    const esc = ctx.esc;
    const state = ctx.state || {};
    const activeCat = state.category || 'beginner';
    const filters = state.filters || {};
    const filtersOpen = !!state.filtersOpen;
    const activeFilterCount = countActiveFilters(filters);

    const catCounts = Object.create(null);
    sp.TEMPLATES.forEach(function (t) {
      catCounts[t.category] = (catCounts[t.category] || 0) + 1;
    });

    const tabsHtml = sp.CATEGORIES.map(function (c) {
      const isAct = activeFilterCount === 0 && c.id === activeCat;
      const lbl = isEn ? c.labelEn : c.labelTr;
      return (
        '<button type="button" class="pcat-tab' + (isAct ? ' active' : '') + '" data-pcat-cat="' + esc(c.id) + '" aria-pressed="' + (isAct ? 'true' : 'false') + '">' +
          esc(lbl) + ' <span>' + (catCounts[c.id] || 0) + '</span>' +
        '</button>'
      );
    }).join('');

    const filterGroupDefs = [
      { key: 'level', title: isEn ? 'Level' : 'Seviye' },
      { key: 'days', title: isEn ? 'Days / week' : 'Haftalık gün' },
      { key: 'location', title: isEn ? 'Location' : 'Ortam' },
      { key: 'equipment', title: isEn ? 'Equipment' : 'Ekipman' },
      { key: 'goal', title: isEn ? 'Goal' : 'Ana hedef' }
    ];

    const filterDrawerHtml = filtersOpen
      ? '<div class="pcat-filter-drawer">' +
          filterGroupDefs.map(function (fg) {
            const opts = sp.FILTER_OPTIONS[fg.key] || [];
            const cur = filters[fg.key] || 'all';
            const chips = opts.map(function (o) {
              const isSel = cur === o.id;
              return (
                '<button type="button" class="pcat-fchip' + (isSel ? ' active' : '') + '" data-pcat-filter="' + esc(fg.key) + '" data-pcat-val="' + esc(o.id) + '" aria-pressed="' + (isSel ? 'true' : 'false') + '">' +
                  esc(isEn ? o.labelEn : o.labelTr) +
                '</button>'
              );
            }).join('');
            return (
              '<div class="pcat-fgroup">' +
                '<span class="pcat-flabel">' + esc(fg.title) + '</span>' +
                '<div class="pcat-chip-row">' + chips + '</div>' +
              '</div>'
            );
          }).join('') +
          (activeFilterCount > 0
            ? '<button type="button" class="ghost pcat-reset-btn" id="pcat-filter-reset">' + esc(isEn ? 'Clear filters' : 'Filtreleri temizle') + '</button>'
            : '') +
        '</div>'
      : '';

    const matched = sp.filterTemplates(activeCat, filters);
    const activeCatMeta = sp.CATEGORIES.find(function (c) { return c.id === activeCat; });
    const subNotice = activeFilterCount > 0
      ? (isEn ? (matched.length + ' matching plans across all categories') : ('Tüm kategorilerde ' + matched.length + ' eşleşen program'))
      : (activeCatMeta ? (isEn ? activeCatMeta.descEn : activeCatMeta.descTr) : '');

    const listHtml = matched.length
      ? matched.map(function (tpl) { return renderProgramCard(tpl, ctx); }).join('')
      : '<div class="pcat-empty">' +
          '<p>' + esc(isEn ? 'No programs match these filters.' : 'Bu filtrelere uygun program bulunamadı.') + '</p>' +
          '<button type="button" class="btn sec sm" id="pcat-filter-reset">' + esc(isEn ? 'Clear filters' : 'Filtreleri temizle') + '</button>' +
        '</div>';

    return (
      '<div class="pcat-browser">' +
        '<div class="pcat-wiz-cta">' +
          '<div class="pcat-wiz-copy">' +
            '<b>' + esc(isEn ? 'Not sure which plan fits?' : 'Hangi program sana uygun?') + '</b>' +
            '<small>' + esc(isEn ? 'Answer 6 quick questions for 3 tailored matches.' : '6 kısa soruya göre sana en uygun 3 programı önerelim.') + '</small>' +
          '</div>' +
          '<button type="button" class="btn lime sm pcat-wiz-btn" id="prog-wizard-open">' + esc(isEn ? 'Find my plan' : 'Öneri Al') + '</button>' +
        '</div>' +
        '<div class="pcat-controls">' +
          '<div class="pcat-tabs" role="group" aria-label="' + esc(isEn ? 'Program categories' : 'Program kategorileri') + '">' + tabsHtml + '</div>' +
          '<button type="button" class="ghost pcat-filter-toggle' + (filtersOpen || activeFilterCount > 0 ? ' active' : '') + '" id="pcat-filter-toggle" aria-expanded="' + (filtersOpen ? 'true' : 'false') + '">' +
            esc(isEn ? 'Filter' : 'Filtrele') + (activeFilterCount > 0 ? ' (' + activeFilterCount + ')' : '') +
          '</button>' +
        '</div>' +
        filterDrawerHtml +
        (subNotice ? '<p class="pcat-cat-desc">' + esc(subNotice) + '</p>' : '') +
        '<div class="pcat-list">' + listHtml + '</div>' +
      '</div>'
    );
  }

  function renderDetailModal(tpl, ctx) {
    if (!tpl) return '';
    const sp = window.StarterPrograms;
    const cat = window.ExerciseCatalog;
    const isEn = ctx.lang === 'en';
    const esc = ctx.esc;
    const closeIcon = (ctx.IC && ctx.IC.close) || '✕';
    const title = isEn ? tpl.nameEn : tpl.nameTr;
    const desc = isEn ? tpl.descEn : tpl.descTr;
    const vol = sp ? sp.computeWeeklyMuscleSets(tpl) : { totalSets: 0, groups: [] };
    const maxEff = vol.groups.length ? vol.groups[0].effective : 1;

    const volBarsHtml = vol.groups.map(function (g) {
      const pct = Math.max(8, Math.round((g.effective / maxEff) * 100));
      const detail = g.indirect > 0
        ? (g.direct + ' + ' + g.indirect + ' ' + (isEn ? 'ind.' : 'dol.'))
        : String(g.direct);
      return (
        '<div class="pcat-vol-row">' +
          '<span class="pcat-vol-lbl">' + esc(isEn ? g.labelEn : g.labelTr) + '</span>' +
          '<div class="pcat-vol-track"><div class="pcat-vol-fill" style="width:' + pct + '%"></div></div>' +
          '<span class="pcat-vol-val">' + esc(String(g.effective)) + ' <small>(' + esc(detail) + ')</small></span>' +
        '</div>'
      );
    }).join('');

    const daysHtml = tpl.days.map(function (d) {
      const exRows = d.exercises.map(function (ex) {
        const catEx = cat && typeof cat.findById === 'function' ? cat.findById(ex.id) : null;
        const exName = catEx ? catEx.name : ex.id;
        const isDouble = !!(catEx && catEx.doubleWeight);
        const altNames = (ex.alts || []).map(function (aid) {
          const ae = cat && typeof cat.findById === 'function' ? cat.findById(aid) : null;
          return ae ? ae.name : aid;
        }).join(', ');
        return (
          '<div class="pcat-ex-row">' +
            '<div class="pcat-ex-top">' +
              '<b>' + esc(exName) + (isDouble ? ' <span class="pcat-x2">2×</span>' : '') + '</b>' +
              '<span class="pcat-ex-rx">' + esc(ex.sets + ' × ' + ex.reps) + '</span>' +
            '</div>' +
            '<div class="pcat-ex-cue">' + esc(isEn ? ex.cueEn : ex.cueTr) + ' · ' + esc(isEn ? ('Rest: ' + ex.restEn) : ('Dinlenme: ' + ex.restTr)) + '</div>' +
            (altNames ? '<div class="pcat-ex-alt">' + esc(isEn ? 'Alt: ' : 'Alternatif: ') + esc(altNames) + '</div>' : '') +
          '</div>'
        );
      }).join('');
      return (
        '<div class="pcat-day-card">' +
          '<div class="pcat-day-head"><b>' + esc(isEn ? d.nameEn : d.nameTr) + '</b><span>' + esc(isEn ? d.focusEn : d.focusTr) + '</span></div>' +
          exRows +
        '</div>'
      );
    }).join('');

    const prog = tpl.progression || {};
    const stepsList = (isEn ? prog.stepsEn : prog.stepsTr) || [];
    const stepsHtml = stepsList.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');

    return (
      '<div class="sheet-bg" id="sheet-bg">' +
        '<div class="sheet pcat-detail-sheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
          '<div class="pcat-modal-head">' +
            '<div class="pcat-modal-head-txt">' +
              '<h3>' + esc(title) + '</h3>' +
              '<p class="sub">' + esc(levelLabel(tpl.level, isEn) + ' · ' + daysText(tpl, isEn) + ' · ' + durationText(tpl, isEn) + ' · ' + locationLabel(tpl.location, isEn)) + '</p>' +
            '</div>' +
            '<button type="button" class="circle-btn" id="pcat-detail-close" aria-label="' + esc(isEn ? 'Close' : 'Kapat') + '">' + closeIcon + '</button>' +
          '</div>' +
          '<div class="pcat-detail-body" tabindex="0">' +
            '<p class="pcat-detail-desc">' + esc(desc) + '</p>' +
            '<div class="pcat-info-grid">' +
              '<div><span>' + esc(isEn ? 'Best for' : 'Kimler için uygun') + '</span><p>' + esc(isEn ? tpl.audienceEn : tpl.audienceTr) + '</p></div>' +
              '<div><span>' + esc(isEn ? 'Equipment' : 'Ekipman') + '</span><p>' + esc(isEn ? tpl.equipmentListEn : tpl.equipmentListTr) + '</p></div>' +
              '<div><span>' + esc(isEn ? 'Sample schedule' : 'Örnek takvim') + '</span><p>' + esc(isEn ? tpl.scheduleEn : tpl.scheduleTr) + '</p></div>' +
              '<div><span>' + esc(isEn ? 'Recovery' : 'Toparlanma') + '</span><p>' + esc(isEn ? tpl.recoveryEn : tpl.recoveryTr) + '</p></div>' +
            '</div>' +
            '<div class="pcat-safety">' + esc(isEn ? tpl.safetyNoteEn : tpl.safetyNoteTr) + '</div>' +
            '<div class="pcat-sec">' +
              '<div class="pcat-sec-head"><b>' + esc(isEn ? 'Weekly Muscle Distribution' : 'Haftalık Kas Grubu Dağılımı') + '</b><span>' + esc(vol.totalSets + (isEn ? ' direct sets' : ' doğrudan set')) + '</span></div>' +
              '<p class="pcat-vol-note">' + esc(isEn ? 'Effective sets count direct work as 1.0 and compound synergists as 0.5 (Pelland et al., 2025/2026).' : 'Efektif set hesabında doğrudan çalışma 1.0, bileşik yardımcı kaslar 0.5 olarak sayılır (Pelland ve ark., 2025/2026).') + '</p>' +
              '<div class="pcat-vol-grid">' + volBarsHtml + '</div>' +
            '</div>' +
            '<div class="pcat-sec">' +
              '<div class="pcat-sec-head"><b>' + esc(isEn ? 'Day-by-Day Schedule' : 'Günlük Hareket Planı') + '</b><span>' + esc(tpl.days.length + (isEn ? ' days' : ' gün')) + '</span></div>' +
              daysHtml +
            '</div>' +
            '<div class="pcat-sec">' +
              '<div class="pcat-sec-head"><b>' + esc(isEn ? prog.titleEn : prog.titleTr) + '</b></div>' +
              '<p class="pcat-prog-sum">' + esc(isEn ? prog.summaryEn : prog.summaryTr) + '</p>' +
              '<ul class="pcat-prog-steps">' + stepsHtml + '</ul>' +
            '</div>' +
          '</div>' +
          '<div class="pcat-detail-foot">' +
            '<button type="button" class="btn sec" id="pcat-detail-close-btn">' + esc(isEn ? 'Close' : 'Kapat') + '</button>' +
            '<button type="button" class="btn lime" data-detail-use="' + esc(tpl.key) + '">' + esc(isEn ? 'Use Plan' : 'Programı Kullan') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderWizardModal(wizState, ctx) {
    const rec = window.ProgramRecommender;
    if (!rec) return '';
    const isEn = ctx.lang === 'en';
    const esc = ctx.esc;
    const closeIcon = (ctx.IC && ctx.IC.close) || '✕';
    const answers = wizState.answers || rec.getDefaultAnswers();
    const showResults = !!wizState.showResults;

    let bodyHtml = '';
    let footHtml = '';

    if (!showResults) {
      bodyHtml = rec.QUESTIONS.map(function (q, qi) {
        const optsHtml = q.options.map(function (o) {
          const isSel = answers[q.id] === o.id;
          return (
            '<button type="button" class="pcat-fchip' + (isSel ? ' active' : '') + '" data-wiz-q="' + esc(q.id) + '" data-wiz-v="' + esc(o.id) + '" aria-pressed="' + (isSel ? 'true' : 'false') + '">' +
              esc(isEn ? o.labelEn : o.labelTr) +
            '</button>'
          );
        }).join('');
        return (
          '<div class="pcat-wiz-q">' +
            '<div class="pcat-wiz-qt"><span>' + (qi + 1) + '.</span> ' + esc(isEn ? q.labelEn : q.labelTr) + '</div>' +
            '<div class="pcat-wiz-opts">' + optsHtml + '</div>' +
          '</div>'
        );
      }).join('');
      footHtml =
        '<button type="button" class="btn sec" id="pcat-wiz-close-btn">' + esc(isEn ? 'Cancel' : 'Vazgeç') + '</button>' +
        '<button type="button" class="btn lime" id="pcat-wiz-submit">' + esc(isEn ? 'Show Matches' : 'Önerileri Göster') + '</button>';
    } else {
      const results = Array.isArray(wizState.results) ? wizState.results : [];
      if (!results.length) {
        bodyHtml =
          '<div class="pcat-empty">' +
            '<p>' + esc(isEn ? 'No single template matches every strict constraint (equipment, time, and days). Try relaxing duration or equipment.' : 'Seçtiğin tüm kısıtlara (ekipman, süre ve gün) birebir uyan hazır şablon bulunamadı. Süre veya ekipman seçeneğini esnetmeyi dene.') + '</p>' +
          '</div>';
      } else {
        bodyHtml =
          '<p class="pcat-wiz-note">' + esc(isEn ? 'Calculated locally using your answers — no API call required.' : 'Cevaplarına göre yerel olarak hesaplandı; hiçbir API çağrısı yapılmadı.') + '</p>' +
          results.map(function (r, idx) {
            const tpl = r.template;
            const reasons = (isEn ? r.reasonsEn : r.reasonsTr) || [];
            return (
              '<article class="pcat-card' + (idx === 0 ? ' is-rec' : '') + '">' +
                '<div class="pcat-card-top">' +
                  '<b class="pcat-card-title">#' + (idx + 1) + ' · ' + esc(isEn ? tpl.nameEn : tpl.nameTr) + '</b>' +
                  '<span class="pcat-pill lime">' + r.matchPct + '%</span>' +
                '</div>' +
                '<div class="pcat-meta-pills">' +
                  '<span>' + esc(levelLabel(tpl.level, isEn)) + '</span>' +
                  '<span>' + esc(daysText(tpl, isEn)) + '</span>' +
                  '<span>' + esc(durationText(tpl, isEn)) + '</span>' +
                  '<span>' + esc(equipmentLabel(tpl.equipment, isEn)) + '</span>' +
                '</div>' +
                '<ul class="pcat-reasons">' + reasons.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
                '<div class="pcat-actions">' +
                  '<button type="button" class="btn sec sm" data-tpl-view="' + esc(tpl.key) + '">' + esc(isEn ? 'Inspect Plan' : 'Programı İncele') + '</button>' +
                  '<button type="button" class="btn sm' + (idx === 0 ? ' lime' : '') + '" data-detail-use="' + esc(tpl.key) + '">' + esc(isEn ? 'Use Plan' : 'Programı Kullan') + '</button>' +
                '</div>' +
              '</article>'
            );
          }).join('');
      }
      footHtml =
        '<button type="button" class="btn sec" id="pcat-wiz-edit">' + esc(isEn ? 'Edit Answers' : 'Cevapları Düzenle') + '</button>' +
        '<button type="button" class="btn" id="pcat-wiz-close-btn">' + esc(isEn ? 'Done' : 'Tamam') + '</button>';
    }

    return (
      '<div class="sheet-bg" id="sheet-bg">' +
        '<div class="sheet pcat-wiz-sheet" role="dialog" aria-modal="true" aria-label="' + esc(isEn ? 'Program finder' : 'Program seçim sihirbazı') + '">' +
          '<div class="pcat-modal-head">' +
            '<div class="pcat-modal-head-txt">' +
              '<h3>' + esc(showResults ? (isEn ? 'Your Top Matches' : 'Sana En Uygun Programlar') : (isEn ? 'Find Your Best Plan' : 'Program Seçim Sihirbazı')) + '</h3>' +
              '<p class="sub">' + esc(isEn ? 'Local, instant, science-based matching' : 'Yerel, anlık ve bilim temelli eşleştirme') + '</p>' +
            '</div>' +
            '<button type="button" class="circle-btn" id="pcat-wiz-close" aria-label="' + esc(isEn ? 'Close' : 'Kapat') + '">' + closeIcon + '</button>' +
          '</div>' +
          '<div class="pcat-wiz-body" tabindex="0">' + bodyHtml + '</div>' +
          '<div class="pcat-detail-foot">' + footHtml + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  window.ProgramCatalogUI = {
    renderBrowser: renderBrowser,
    renderDetailModal: renderDetailModal,
    renderWizardModal: renderWizardModal
  };
})();
