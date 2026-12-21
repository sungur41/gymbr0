import { openUI, report } from './harness.mjs';
import fs from 'node:fs';

const axe = fs.readFileSync(new URL(import.meta.resolve('axe-core/axe.min.js')), 'utf8');
const out = {};

async function checkView(p, label) {
  await p.evaluate(axe);
  return p.evaluate(async (lbl) => {
    const res = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }
    });
    return {
      label: lbl,
      overflow: document.documentElement.scrollWidth - innerWidth,
      violations: res.violations.map(v => [v.id, v.nodes.length, v.nodes[0].target[0]])
    };
  }, label);
}

await openUI(async fresh => {
  const { p, context, errors } = await fresh();
  const click = s => p.locator(s).first().click();

  try {
    // 1. Exhaustive catalog + program audit (TR & EN)
    out.catalogAudit = await p.evaluate(() => {
      const sp = window.StarterPrograms;
      const cat = window.ExerciseCatalog;
      const dl = window.DataLayer;
      const val = sp.validateAll();
      const details = [];
      let allValid = true;
      for (const tpl of sp.TEMPLATES) {
        const builtTr = sp.buildProgram(tpl, 'tr');
        const builtEn = sp.buildProgram(tpl, 'en');
        const okTr = dl.validProgram(builtTr);
        const okEn = dl.validProgram(builtEn);
        const vol = sp.computeWeeklyMuscleSets(tpl);
        const hasDiffDays = tpl.days.every((d, i) => d.nameTr && d.nameEn && d.focusTr && d.focusEn && builtTr.days[i].exercises.length === d.exercises.length);
        const rowOk = okTr && okEn && vol.totalSets > 0 && vol.groups.length > 0 && hasDiffDays;
        if (!rowOk) allValid = false;
        details.push({
          key: tpl.key,
          okTr,
          okEn,
          totalSets: vol.totalSets,
          groups: vol.groups.length,
          days: tpl.days.length,
          muscleDist: vol.groups.map(g => `${g.id}:${g.effective}(${g.direct}+${g.indirect})`).join(', ')
        });
      }
      return {
        exerciseCount: cat.EXERCISES.length,
        templateCount: sp.TEMPLATES.length,
        defaultKey: sp.getDefaultProgram('tr').templateKey,
        validateOk: val.ok,
        validateErrors: val.errors,
        allValid,
        details
      };
    });

    // 2. Smart recommender persona tests
    out.recommender = await p.evaluate(() => {
      const rec = window.ProgramRecommender;
      const cases = [
        {
          id: 'home_none',
          ans: { experience: 'beginner', days: '3', duration: '30', location: 'home', equipment: 'none', goal: 'conditioning' },
          expectFirst: 'home_workout',
          forbidEq: ['dumbbell', 'machine', 'full', 'calisthenics']
        },
        {
          id: 'home_db',
          ans: { experience: 'beginner', days: '3', duration: '45', location: 'home', equipment: 'dumbbell', goal: 'hypertrophy' },
          expectFirst: 'dumbbell_only',
          forbidEq: ['machine', 'full']
        },
        {
          id: 'youth',
          ans: { experience: 'youth', days: '2', duration: '30', location: 'home', equipment: 'none', goal: 'technique' },
          expectFirst: 'youth_foundation',
          forbidEq: ['dumbbell', 'machine', 'full', 'calisthenics']
        },
        {
          id: 'busy_gym',
          ans: { experience: 'beginner', days: '2', duration: '30', location: 'gym', equipment: 'full', goal: 'strength' },
          expectIncludes: 'express_full_body',
          forbidMinDurOver: 40
        },
        {
          id: 'inter_4d',
          ans: { experience: 'intermediate', days: '4', duration: '60', location: 'gym', equipment: 'full', goal: 'strength' },
          expectIncludes: 'upper_lower_4',
          forbidEq: []
        },
        {
          id: 'adv_5d',
          ans: { experience: 'advanced', days: '5', duration: '60', location: 'gym', equipment: 'full', goal: 'hypertrophy' },
          expectFirst: 'ppl_ul_5',
          forbidEq: []
        },
        {
          id: 'cali_bar',
          ans: { experience: 'beginner', days: '3', duration: '45', location: 'home', equipment: 'calisthenics_bar', goal: 'strength' },
          expectFirst: 'calisthenics_beginner',
          forbidEq: ['dumbbell', 'machine', 'full']
        },
        {
          id: 'machine_first',
          ans: { experience: 'first_time', days: '3', duration: '45', location: 'gym', equipment: 'machine', goal: 'technique' },
          expectFirst: 'machine_essentials',
          forbidEq: ['dumbbell', 'full']
        }
      ];
      return cases.map(c => {
        const res = rec.recommend(c.ans);
        const keys = res.map(x => x.template.key);
        const badEq = (c.forbidEq || []).length > 0 && res.some(x => c.forbidEq.includes(x.template.equipment));
        const badDur = c.forbidMinDurOver ? res.some(x => x.template.durationMin[0] > c.forbidMinDurOver) : false;
        const okFirst = c.expectFirst ? keys[0] === c.expectFirst : true;
        const okInc = c.expectIncludes ? keys.includes(c.expectIncludes) : true;
        return {
          id: c.id,
          keys,
          pass: res.length > 0 && !badEq && !badDur && okFirst && okInc
        };
      });
    });

    // 3. A11y & responsive sweep on Onboarding, Filters, Detail Modal, Wizard Modal (questions + results)
    out.views = [];
    out.views.push(await checkView(p, 'onboarding'));
    await click('#pcat-filter-toggle');
    out.views.push(await checkView(p, 'filters-open'));
    await click('[data-tpl-view="gymbr0_full_body"]');
    out.views.push(await checkView(p, 'detail-modal'));
    await click('#pcat-detail-close');
    await click('#prog-wizard-open');
    out.views.push(await checkView(p, 'wizard-questions'));
    await click('#pcat-wiz-submit');
    out.views.push(await checkView(p, 'wizard-results'));
    await click('#pcat-wiz-close');

    // Viewport overflow sweep across 320, 360, 390, 768, 1440
    out.widths = {};
    for (const w of [320, 360, 390, 768, 1440]) {
      await p.setViewportSize({ width: w, height: 844 });
      const onbOv = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      await click('[data-tpl-view="gymbr0_full_body"]');
      const detOv = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      await click('#pcat-detail-close');
      out.widths[w] = { onboarding: onbOv, detail: detOv };
    }
    await p.setViewportSize({ width: 390, height: 844 });

    // 4. Legacy ID compatibility test
    out.legacy = await p.evaluate(() => {
      sessions = [{
        id: 'leg1',
        date: daysAgoISO(2),
        dayId: 'd1',
        sets: {
          squat: [{ w: '100', r: '5' }],
          bench: [{ w: '80', r: '6' }],
          oh_ext_db: [{ w: '12', r: '10' }]
        },
        weightMults: { oh_ext_db: 2 }
      }];
      invalidateSessionCaches();
      return {
        squatName: exName('squat'),
        benchBest: bestSet('ex_barbell_bench_press'),
        squatBest: bestSet('ex_barbell_back_squat'),
        ohExtLast: lastSetsMeta('d1', 'ex_single_arm_oh_db_ext')
      };
    });

    // 5. E2E: Select Dumbbell Only, verify 2x volume, save to History, switch EN, edit in Program Editor
    await click('[data-onb-tpl="dumbbell_only"]');
    await click('#start');
    const dbCard = p.locator('.card[data-ex="ex_db_bench_press"]');
    const is2xAuto = await dbCard.locator('[data-mult-toggle]').getAttribute('aria-pressed');
    await dbCard.locator('input.w').first().fill('20');
    await dbCard.locator('input.r').first().fill('10');
    const volNow = await p.locator('#s-vol').innerText();
    await click('#finish');
    await click('[data-fat="2"]');
    await click('#finish-confirm');
    await p.waitForSelector('.hist-item');
    const histText = await p.locator('.hist-item').first().innerText();
    await click('[data-tab="settings"]');
    await click('[data-lang="en"]');
    await click('[data-tab="profile"]');
    out.views.push(await checkView(p, 'profile-en-catalog'));
    const enTitle = await p.locator('.pcat-card-title').first().innerText();
    await click('[data-prog-edit]');
    const hasEditor = await p.locator('#ed-prog-name').count();
    await click('#ed-cancel');

    out.e2e = { is2xAuto, volNow, histHasDouble: histText.includes('400'), enTitle, hasEditor };
  } catch (e) {
    out.failure = String(e && e.stack ? e.stack : e).slice(0, 600);
  }
  out.errors = errors;
  await context.close();
  report('programs', out);
});
