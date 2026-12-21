(function () {
  'use strict';

  const QUESTIONS = [
    {
      id: 'experience',
      labelTr: 'Antrenman deneyimin ne kadar?',
      labelEn: 'What is your training experience?',
      options: [
        { id: 'first_time', labelTr: 'İlk kez başlıyorum', labelEn: 'Brand new' },
        { id: 'beginner', labelTr: '0–6 ay', labelEn: '0–6 months' },
        { id: 'intermediate', labelTr: '6–24 ay', labelEn: '6–24 months' },
        { id: 'advanced', labelTr: '2+ yıl', labelEn: '2+ years' },
        { id: 'youth', labelTr: 'Genç sporcu (12–17)', labelEn: 'Youth (12–17)' }
      ]
    },
    {
      id: 'days',
      labelTr: 'Haftada kaç gün ayırabilirsin?',
      labelEn: 'How many days per week can you train?',
      options: [
        { id: '2', labelTr: '2 gün', labelEn: '2 days' },
        { id: '3', labelTr: '3 gün', labelEn: '3 days' },
        { id: '4', labelTr: '4 gün', labelEn: '4 days' },
        { id: '5', labelTr: '5 gün', labelEn: '5 days' }
      ]
    },
    {
      id: 'duration',
      labelTr: 'Bir antrenmana ne kadar zaman ayırabilirsin?',
      labelEn: 'How much time per session?',
      options: [
        { id: '30', labelTr: '25–35 dk', labelEn: '25–35 min' },
        { id: '45', labelTr: '40–50 dk', labelEn: '40–50 min' },
        { id: '60', labelTr: '50–65+ dk', labelEn: '50–65+ min' }
      ]
    },
    {
      id: 'location',
      labelTr: 'Nerede antrenman yapıyorsun?',
      labelEn: 'Where do you train?',
      options: [
        { id: 'gym', labelTr: 'Spor salonu', labelEn: 'Gym' },
        { id: 'home', labelTr: 'Ev / Park', labelEn: 'Home / Park' }
      ]
    },
    {
      id: 'equipment',
      labelTr: 'Hangi ekipmanlara erişimin var?',
      labelEn: 'What equipment do you have access to?',
      options: [
        { id: 'none', labelTr: 'Ekipmansız', labelEn: 'No equipment' },
        { id: 'calisthenics_bar', labelTr: 'Barfiks / Dips barı', labelEn: 'Pull-up / Dip bars' },
        { id: 'dumbbell', labelTr: 'Dambıl seti', labelEn: 'Dumbbells' },
        { id: 'machine', labelTr: 'Makine & kablo', labelEn: 'Machines & cables' },
        { id: 'full', labelTr: 'Tam ekipman', labelEn: 'Full gym' }
      ]
    },
    {
      id: 'goal',
      labelTr: 'Ana hedefin nedir?',
      labelEn: 'What is your main goal?',
      options: [
        { id: 'technique', labelTr: 'Teknik öğrenimi', labelEn: 'Learn technique' },
        { id: 'hypertrophy', labelTr: 'Kas gelişimi', labelEn: 'Muscle growth' },
        { id: 'strength', labelTr: 'Genel kuvvet', labelEn: 'Overall strength' },
        { id: 'conditioning', labelTr: 'Kondisyon & hareketlilik', labelEn: 'Conditioning' }
      ]
    }
  ];

  const ALLOWED_EQ_MAP = {
    none: ['none'],
    calisthenics_bar: ['none', 'calisthenics'],
    dumbbell: ['none', 'dumbbell'],
    machine: ['none', 'machine'],
    full: ['none', 'calisthenics', 'dumbbell', 'machine', 'full']
  };

  function getDefaultAnswers() {
    return {
      experience: 'beginner',
      days: '3',
      duration: '45',
      location: 'gym',
      equipment: 'full',
      goal: 'hypertrophy'
    };
  }

  function isEligible(tpl, ans) {
    // 1. Strict equipment feasibility
    const allowedEq = ALLOWED_EQ_MAP[ans.equipment] || ALLOWED_EQ_MAP.full;
    if (allowedEq.indexOf(tpl.equipment) === -1) return false;

    // 2. Strict location feasibility
    if (ans.location === 'home' && tpl.location !== 'home' && tpl.location !== 'both') {
      return false;
    }

    // 3. Strict time feasibility
    const durMin = Number(ans.duration) || 45;
    if (durMin <= 30 && tpl.durationMin[0] > 40) return false;
    if (durMin <= 45 && tpl.durationMin[0] >= 60) return false;

    // 4. Strict weekly days feasibility
    const targetDays = Number(ans.days) || 3;
    const minDays = Array.isArray(tpl.daysRange) ? tpl.daysRange[0] : tpl.daysPerWeek;
    if (targetDays === 2 && minDays > 2) return false;
    if (targetDays === 3 && minDays > 3) return false;
    if (targetDays === 4 && tpl.daysPerWeek > 4) return false;

    // 5. Experience & youth safety feasibility
    if (ans.experience === 'youth') {
      if (!tpl.youthFriendly && tpl.level !== 'beginner') return false;
      if (tpl.equipment === 'full') return false;
    }
    if (ans.experience === 'first_time') {
      if (tpl.level === 'advanced') return false;
      if (tpl.category === 'specialized' && tpl.key !== 'calisthenics_beginner') return false;
    }

    return true;
  }

  function scoreTemplate(tpl, ans) {
    let score = 0;
    const reasonsTr = [];
    const reasonsEn = [];
    const targetDays = Number(ans.days) || 3;
    const durMin = Number(ans.duration) || 45;
    const minDays = Array.isArray(tpl.daysRange) ? tpl.daysRange[0] : tpl.daysPerWeek;
    const maxDays = Array.isArray(tpl.daysRange) ? tpl.daysRange[1] : tpl.daysPerWeek;

    // Youth / Experience fit (0–38 pts)
    if (ans.experience === 'youth') {
      if (tpl.youthFriendly) {
        score += 42;
        reasonsTr.push('AAP (2020) ve NSCA genç sporcu ilkelerine göre tasarlandı');
        reasonsEn.push('Designed around AAP (2020) and NSCA youth guidelines');
      } else if (tpl.level === 'beginner') {
        score += 18;
        reasonsTr.push('Teknik öncelikli ve zorunlu tükeniş içermeyen yapı');
        reasonsEn.push('Technique-first structure with no mandatory failure');
      }
    } else if (ans.experience === 'first_time') {
      if (tpl.key === 'gymbr0_foundation') {
        score += 36;
        reasonsTr.push('İlk kez başlayanlar için sade ve öğrenmesi kolay düzen');
        reasonsEn.push('Simple, approachable structure built for first-timers');
      } else if (tpl.key === 'machine_essentials' && (ans.equipment === 'machine' || ans.equipment === 'full')) {
        score += 30;
        reasonsTr.push('Sabit eksenli makinelerle kontrollü teknik öğrenimi');
        reasonsEn.push('Guided machine paths support controlled technique learning');
      } else if (tpl.level === 'beginner') {
        score += 24;
        reasonsTr.push('Başlangıç seviyesine uygun kontrollü hacim (2–3 RIR)');
        reasonsEn.push('Beginner-friendly controlled volume (2–3 RIR)');
      } else {
        score += 4;
      }
    } else if (ans.experience === 'beginner') {
      if (tpl.recommended) {
        score += 32;
        reasonsTr.push('Tüm vücudu dengeli çalıştıran önerilen başlangıç planı');
        reasonsEn.push('Recommended total-body baseline plan');
      } else if (tpl.level === 'beginner') {
        score += 26;
        reasonsTr.push('Başlangıç düzeyine uygun ilerleme ve toparlanma temposu');
        reasonsEn.push('Suitable progression and recovery pace for beginners');
      } else if (tpl.level === 'intermediate') {
        score += 10;
      }
    } else if (ans.experience === 'intermediate') {
      if (tpl.level === 'intermediate') {
        score += 32;
        reasonsTr.push('Orta düzey için dengeli frekans ve çift ilerleme');
        reasonsEn.push('Balanced frequency and double progression for intermediates');
      } else if (tpl.level === 'advanced') {
        score += 18;
      } else {
        score += 12;
      }
    } else if (ans.experience === 'advanced') {
      if (tpl.level === 'advanced') {
        score += 36;
        reasonsTr.push('İleri düzey için yüksek uyaran ve yapılandırılmış yük');
        reasonsEn.push('Structured load and higher stimulus for advanced lifters');
      } else if (tpl.level === 'intermediate') {
        score += 24;
      } else {
        score += 8;
      }
    }

    // Days match (0–25 pts)
    if (tpl.daysPerWeek === targetDays) {
      score += 25;
      reasonsTr.push('Haftalık ' + targetDays + ' gün hedefinle birebir uyumlu');
      reasonsEn.push('Matches your ' + targetDays + '-day weekly schedule');
    } else if (targetDays >= minDays && targetDays <= maxDays) {
      score += 22;
      reasonsTr.push('Haftada ' + minDays + '–' + maxDays + ' gün esnek kullanım sunar');
      reasonsEn.push('Flexible ' + minDays + '–' + maxDays + ' day weekly schedule');
    } else {
      score += Math.max(0, 14 - Math.abs(tpl.daysPerWeek - targetDays) * 5);
    }

    // Duration match (0–20 pts)
    const dLow = tpl.durationMin[0];
    const dHigh = tpl.durationMin[1];
    if (durMin <= 30) {
      if (dHigh <= 35) {
        score += 22;
        reasonsTr.push(dLow + '–' + dHigh + ' dakikalık hızlı seans yapısına uyuyor');
        reasonsEn.push('Fits your fast ' + dLow + '–' + dHigh + ' minute session window');
      } else {
        score += 12;
      }
    } else if (durMin <= 45) {
      if (dLow <= 45 && dHigh <= 55) {
        score += 18;
        reasonsTr.push('Tahmini ' + dLow + '–' + dHigh + ' dk süresine tam oturuyor');
        reasonsEn.push('Fits comfortably in ' + dLow + '–' + dHigh + ' minutes');
      } else {
        score += 10;
      }
    } else {
      if (dHigh >= 50) {
        score += 18;
        reasonsTr.push('Geniş seans süreni tam verimle değerlendiriyor');
        reasonsEn.push('Uses your full session window effectively');
      } else {
        score += 12;
      }
    }

    // Equipment utilization match (0–20 pts)
    if (ans.equipment === 'none' && tpl.equipment === 'none') {
      score += 20;
      reasonsTr.push('Hiçbir ekipman gerektirmeden uygulanabilir');
      reasonsEn.push('Requires zero equipment');
    } else if (ans.equipment === 'calisthenics_bar' && tpl.equipment === 'calisthenics') {
      score += 22;
      reasonsTr.push('Barfiks ve paralel bar ekipmanını en verimli şekilde kullanır');
      reasonsEn.push('Makes full use of your pull-up and dip bars');
    } else if (ans.equipment === 'dumbbell' && tpl.equipment === 'dumbbell') {
      score += 22;
      reasonsTr.push('Dambıl setinle tüm vücudu dengeli çalıştırır');
      reasonsEn.push('Built specifically around your dumbbells');
    } else if (ans.equipment === 'machine' && tpl.equipment === 'machine') {
      score += 22;
      reasonsTr.push('Makine ve kablo ekipmanına tamamen uyumlu');
      reasonsEn.push('100% matched to machines and cables');
    } else if (ans.equipment === 'full' && tpl.equipment === 'full') {
      score += 16;
    } else {
      score += 8;
    }

    // Goal match (0–20 pts)
    if (Array.isArray(tpl.goals) && tpl.goals.indexOf(ans.goal) !== -1) {
      const idx = tpl.goals.indexOf(ans.goal);
      score += idx === 0 ? 20 : 14;
      const goalTr = {
        strength: 'genel kuvvet hedefini',
        technique: 'teknik öğrenimi hedefini',
        hypertrophy: 'kas gelişimi hedefini',
        conditioning: 'kondisyon hedefini'
      }[ans.goal] || 'hedefini';
      const goalEn = {
        strength: 'strength goal',
        technique: 'technique goal',
        hypertrophy: 'hypertrophy goal',
        conditioning: 'conditioning goal'
      }[ans.goal] || 'goal';
      reasonsTr.push('Öncelikli ' + goalTr + ' doğrudan destekliyor');
      reasonsEn.push('Directly supports your primary ' + goalEn);
    }

    // General recommended tie-breaker
    if (tpl.recommended && ans.experience !== 'advanced') {
      score += 4;
    }

    return {
      template: tpl,
      score: score,
      reasonsTr: reasonsTr.slice(0, 3),
      reasonsEn: reasonsEn.slice(0, 3)
    };
  }

  function recommend(rawAnswers, templates) {
    const ans = Object.assign(getDefaultAnswers(), rawAnswers && typeof rawAnswers === 'object' ? rawAnswers : {});
    const list = Array.isArray(templates)
      ? templates
      : (typeof window !== 'undefined' && window.StarterPrograms ? window.StarterPrograms.TEMPLATES : []);

    const eligible = list.filter(function (tpl) {
      return isEligible(tpl, ans);
    });

    const scored = eligible.map(function (tpl) {
      return scoreTemplate(tpl, ans);
    });

    scored.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      if (b.template.recommended !== a.template.recommended) return b.template.recommended ? 1 : -1;
      return a.template.daysPerWeek - b.template.daysPerWeek;
    });

    const top = scored.slice(0, 3);
    const maxScore = top.length ? Math.max(top[0].score, 100) : 100;
    return top.map(function (item) {
      return {
        template: item.template,
        score: item.score,
        matchPct: Math.min(99, Math.max(60, Math.round((item.score / maxScore) * 98))),
        reasonsTr: item.reasonsTr,
        reasonsEn: item.reasonsEn
      };
    });
  }

  window.ProgramRecommender = {
    QUESTIONS: QUESTIONS,
    getDefaultAnswers: getDefaultAnswers,
    recommend: recommend
  };
})();
