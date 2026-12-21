(function () {
  'use strict';

  const LEGACY_EXERCISE_ID_MAP = {
    shoulder_press_m: 'ex_machine_shoulder_press',
    bench: 'ex_barbell_bench_press',
    seated_row: 'ex_seated_cable_row',
    lateral_cable: 'ex_cable_lateral_raise',
    preacher: 'ex_preacher_curl_machine',
    hammer: 'ex_hammer_curl',
    leg_press: 'ex_leg_press',
    cable_crunch: 'ex_cable_crunch',
    chinup: 'ex_chin_up',
    db_shoulder_press: 'ex_db_shoulder_press',
    lat_pulldown: 'ex_lat_pulldown',
    incline_curl: 'ex_incline_db_curl',
    cable_curl: 'ex_cable_curl',
    oh_ext_cable: 'ex_overhead_cable_ext',
    face_pull: 'ex_face_pull',
    knee_raise: 'ex_hanging_knee_raise',
    dips: 'ex_triceps_dips',
    oh_ext_db: 'ex_single_arm_oh_db_ext',
    pushdown: 'ex_rope_pushdown',
    rear_fly: 'ex_cable_rear_delt_fly',
    reverse_curl: 'ex_reverse_barbell_curl',
    wrist_curl: 'ex_wrist_curl',
    squat: 'ex_barbell_back_squat',
    rdl: 'ex_romanian_deadlift',
    chest_fly: 'ex_pec_deck_fly',
    incline_db_press: 'ex_incline_db_press',
    chest_supported_row: 'ex_chest_supported_db_row',
    leg_curl: 'ex_seated_leg_curl',
    leg_ext: 'ex_leg_extension',
    calf_raise: 'ex_standing_calf_raise'
  };

  const REVERSE_LEGACY_MAP = Object.create(null);
  Object.keys(LEGACY_EXERCISE_ID_MAP).forEach(function (legacyId) {
    const canon = LEGACY_EXERCISE_ID_MAP[legacyId];
    if (!REVERSE_LEGACY_MAP[canon]) REVERSE_LEGACY_MAP[canon] = [];
    REVERSE_LEGACY_MAP[canon].push(legacyId);
  });

  function resolveCanonicalExId(id) {
    const key = String(id || '').trim();
    return Object.prototype.hasOwnProperty.call(LEGACY_EXERCISE_ID_MAP, key)
      ? LEGACY_EXERCISE_ID_MAP[key]
      : key;
  }

  function getEquivalentExIds(id) {
    const key = String(id || '').trim();
    if (!key) return [];
    const canon = resolveCanonicalExId(key);
    const out = [key];
    if (canon !== key) out.push(canon);
    const legacyList = REVERSE_LEGACY_MAP[canon];
    if (legacyList) {
      for (let i = 0; i < legacyList.length; i++) {
        if (out.indexOf(legacyList[i]) === -1) out.push(legacyList[i]);
      }
    }
    return out;
  }

  const CATEGORIES = [
    {
      id: 'beginner',
      labelTr: 'Başlangıç',
      labelEn: 'Beginner',
      descTr: 'Teknik öğrenimi, kontrollü hacim ve sürdürülebilir başlangıç planları',
      descEn: 'Technique-first, moderate-volume plans for building a strong base'
    },
    {
      id: 'intermediate',
      labelTr: 'Deneyimli',
      labelEn: 'Experienced',
      descTr: 'Orta ve ileri düzey sporcular için yüksek frekans ve yapılandırılmış hacim',
      descEn: 'Higher-frequency and structured volume splits for experienced lifters'
    },
    {
      id: 'specialized',
      labelTr: 'Özel Odak',
      labelEn: 'Specialized',
      descTr: 'Belirli kas gruplarına veya vücut ağırlığına odaklanan planlar',
      descEn: 'Targeted splits for specific muscle groups or calisthenics mastery'
    }
  ];

  const FILTER_OPTIONS = {
    level: [
      { id: 'all', labelTr: 'Tümü', labelEn: 'All' },
      { id: 'beginner', labelTr: 'Başlangıç', labelEn: 'Beginner' },
      { id: 'intermediate', labelTr: 'Orta', labelEn: 'Intermediate' },
      { id: 'advanced', labelTr: 'İleri', labelEn: 'Advanced' }
    ],
    days: [
      { id: 'all', labelTr: 'Tümü', labelEn: 'All' },
      { id: '2', labelTr: '2 gün', labelEn: '2 days' },
      { id: '3', labelTr: '3 gün', labelEn: '3 days' },
      { id: '4', labelTr: '4 gün', labelEn: '4 days' },
      { id: '5', labelTr: '5 gün', labelEn: '5 days' }
    ],
    location: [
      { id: 'all', labelTr: 'Tümü', labelEn: 'All' },
      { id: 'home', labelTr: 'Ev', labelEn: 'Home' },
      { id: 'gym', labelTr: 'Spor salonu', labelEn: 'Gym' }
    ],
    equipment: [
      { id: 'all', labelTr: 'Tümü', labelEn: 'All' },
      { id: 'none', labelTr: 'Ekipmansız', labelEn: 'Bodyweight' },
      { id: 'dumbbell', labelTr: 'Dambıl', labelEn: 'Dumbbell' },
      { id: 'machine', labelTr: 'Makine', labelEn: 'Machine' },
      { id: 'full', labelTr: 'Tam ekipman', labelEn: 'Full gym' }
    ],
    goal: [
      { id: 'all', labelTr: 'Tümü', labelEn: 'All' },
      { id: 'strength', labelTr: 'Genel kuvvet', labelEn: 'Strength' },
      { id: 'technique', labelTr: 'Teknik öğrenimi', labelEn: 'Technique' },
      { id: 'hypertrophy', labelTr: 'Kas gelişimi', labelEn: 'Hypertrophy' },
      { id: 'conditioning', labelTr: 'Kondisyon', labelEn: 'Conditioning' }
    ]
  };

  // Helper to keep exercise definitions compact, typed, and consistent.
  function X(id, sets, reps, restTr, restEn, cueTr, cueEn, alts) {
    return {
      id: id,
      sets: sets,
      reps: reps,
      restTr: restTr,
      restEn: restEn,
      cueTr: cueTr,
      cueEn: cueEn,
      alts: Array.isArray(alts) ? alts : []
    };
  }

  function makeProgression(mode) {
    if (mode === 'foundation' || mode === 'youth') {
      return {
        titleTr: 'Teknik Öncelikli İlerleme Sistemi',
        titleEn: 'Technique-First Progression',
        summaryTr: mode === 'youth'
          ? 'AAP (2020) ve NSCA gençlik rehberlerine uygun şekilde önce koordinasyon ve düzgün hareket kalitesi geliştirilir. Ağırlık veya zorluk artışı zorunlu değildir.'
          : 'İlk haftalarda amaç yük değil temiz tekniktir. Her sette 2–3 tekrar cepte (RIR) kalacak şekilde kontrollü çalışılır.',
        summaryEn: mode === 'youth'
          ? 'Following AAP (2020) and NSCA youth guidelines, coordination and movement quality come before load. Progression is never forced.'
          : 'In the first weeks, clean technique comes before load. Keep 2–3 reps in reserve (RIR) on every working set.',
        stepsTr: [
          'Önce hareketin tam açıklığını ve kontrollü temposunu (2–3 sn iniş) öğren.',
          'Mevcut dirençte tüm setleri rahat ve sallanmadan tamamlayabil.',
          'Hedef tekrar aralığındaki artışını haftalık olarak takip et.',
          'Tüm setlerde üst tekrara temiz teknikle ulaştığında küçük bir artış dene.',
          'Ağırlık artırmak zorunlu değildir; kendini hazır hissetmediğinde aynı seviyede kal.',
          'Tekniğin bozulursa bir önceki rahat dirence dön ve kaliteyi koru.',
          'Ağrı veya belirgin rahatsızlık hissedersen seti ve hareketi hemen durdur.'
        ],
        stepsEn: [
          'Master full range of motion and controlled tempo (2–3s lowering) first.',
          'Complete all sets smoothly at the current resistance without momentum.',
          'Track rep improvements inside the target range across sessions.',
          'Try a small increase only after hitting the top of the range cleanly.',
          'Increasing load is never mandatory; stay at the current level whenever needed.',
          'If form breaks down, step back to the previous manageable resistance.',
          'Stop the set and exercise immediately if you feel pain or sharp discomfort.'
        ]
      };
    }

    if (mode === 'powerbuilding') {
      return {
        titleTr: 'Kademeli Çift İlerleme (T1 / T2 / T3)',
        titleEn: 'Tiered Double Progression (T1 / T2 / T3)',
        summaryTr: 'Ana bileşik hareketlerde (T1) 1–2 tekrar cepte (RIR) bırakılarak küçük ve sürdürülebilir yük artışları hedeflenir; destekleyici hareketlerde tekrar aralığı doldurulur.',
        summaryEn: 'Primary lifts (T1) leave 1–2 reps in reserve (RIR) for steady, sustainable increases; accessory lifts progress through their rep range first.',
        stepsTr: [
          'Ana hareketlerde önce kararlı kurulum, nefes ve hareket tekniğini oturt.',
          'Mevcut yükte tüm setleri kontrollü tempo ve 1–2 RIR ile tamamla.',
          'Her antrenmanda tekrar sayısını veya set kalitesini kaydet.',
          'Tüm setlerde hedef aralığın üst sınırına temiz formda ulaşınca küçük yük artışı (+2.5–5 kg) uygula.',
          'Ağırlık artırmak zorunlu değildir; yorgun günlerde aynı yükte kaliteli tekrar yapmak yeterlidir.',
          'Üst üste 2 antrenman performans düşerse 1 hafta hafifletme (deload) uygula.',
          'Ağrı veya eklem rahatsızlığında çalışmayı durdur ve gerekirse uzmana danış.'
        ],
        stepsEn: [
          'Lock in stable setup, bracing, and clean mechanics on primary lifts first.',
          'Complete all sets with controlled tempo leaving 1–2 reps in reserve (RIR).',
          'Log rep progression and set quality every session.',
          'Add a small increment (+2.5–5 kg) only after hitting the top rep across all sets.',
          'Adding weight is optional; matching reps cleanly on tired days still builds strength.',
          'If performance dips for 2 straight sessions, take a lighter deload week.',
          'Stop immediately if you feel pain or unusual joint discomfort.'
        ]
      };
    }

    if (mode === 'intermediate') {
      return {
        titleTr: 'Çift İlerleme (Double Progression · 1–2 RIR)',
        titleEn: 'Double Progression (1–2 RIR)',
        summaryTr: 'Tüm setlerde form bozulmadan 1–2 tekrar cepte (RIR) bırakılır. Önce tekrar sayısı, ardından küçük bir ağırlık artışı hedeflenir.',
        summaryEn: 'Stop each set with 1–2 reps in reserve (RIR) before form slips. Build reps first, then step up weight slightly.',
        stepsTr: [
          'Her harekette önce temiz teknik ve tam hareket açıklığını önceliklendir.',
          'Mevcut ağırlıkta tüm setleri kontrollü ve dengeli tamamla.',
          'Tekrar aralığı içinde (ör. 8–12) küçük artışları takip et.',
          'Tüm setler üst tekrara temiz teknikle ulaştığında en küçük ağırlık artışını (+1–2.5 kg) yap.',
          'Kendini hazır hissetmiyorsan yük artırmak zorunda değilsin; aynı seviyede ustalaş.',
          'Haftalık toplam yorgunluk arttığında 1–2 set eksilt veya hafif hafta yap.',
          'Ağrı veya belirgin rahatsızlık durumunda hareketi hemen durdur.'
        ],
        stepsEn: [
          'Prioritize clean mechanics and full range of motion on every exercise.',
          'Perform all sets under control at your current working weight.',
          'Track small rep gains within the target range (e.g., 8–12).',
          'Only add the smallest weight jump (+1–2.5 kg) once every set hits the top rep cleanly.',
          'Weight increases are never required; consolidate your current load whenever needed.',
          'If weekly fatigue accumulates, trim 1–2 sets or take a lighter week.',
          'Stop the exercise immediately if pain or sharp discomfort occurs.'
        ]
      };
    }

    return {
      titleTr: 'Çift İlerleme (2–3 RIR · Kontrollü Başlangıç)',
      titleEn: 'Double Progression (2–3 RIR · Controlled Start)',
      summaryTr: 'Her sette 2–3 tekrar cepte (RIR) bırakılarak hem teknik gelişim hem toparlanma korunur. Zorlayıcı tekniklere gerek yoktur.',
      summaryEn: 'Keeping 2–3 reps in reserve (RIR) on every set protects technique learning and recovery. High-intensity techniques are unnecessary at this stage.',
      stepsTr: [
        'Önce doğru hareket tekniğini ve nefes ritmini öğren.',
        'Mevcut ağırlıkta tüm setleri rahat ve kontrollü tamamlayabil.',
        'Tekrar aralığındaki (ör. 8–12) haftalık ilerlemeni takip et.',
        'Tüm setlerde üst tekrara teknik bozulmadan ulaştığında küçük bir artış yap.',
        'Ağırlık artırmak zorunlu değildir; hazır değilsen aynı ağırlıkta kalabilirsin.',
        'Daha sakin günlerinde hız ve kontrol üzerine odaklanarak seti tamamla.',
        'Ağrı veya belirgin rahatsızlıkta hareketi hemen durdur.'
      ],
      stepsEn: [
        'Learn proper exercise mechanics and breathing rhythm first.',
        'Complete all working sets comfortably under control at your current load.',
        'Track weekly rep progress within your target range (e.g., 8–12).',
        'Increase load slightly only after hitting top reps across all sets cleanly.',
        'Increasing weight is optional; stay at the same load whenever needed.',
        'On lower-energy days, prioritize smooth tempo and quality reps.',
        'Stop immediately if you feel pain or noticeable discomfort.'
      ]
    };
  }

  const SAFETY_GENERAL_TR = 'Isınmayı 5–8 dk hafif kardiyo ve 1–2 hafif ısınma setiyle yap. Ağrı veya keskin rahatsızlık hissedersen egzersizi durdur.';
  const SAFETY_GENERAL_EN = 'Warm up with 5–8 min light cardio and 1–2 light ramp-up sets. Stop the exercise if you feel pain or sharp discomfort.';
  const SAFETY_YOUTH_TR = 'Genç sporcularda yetkin bir eğitmen veya yetişkin gözetimi önerilir. Odak maksimum ağırlık değil teknik öğrenimi, kontrol ve dengeli gelişimdir. Ağrı durumunda antrenmanı durdur.';
  const SAFETY_YOUTH_EN = 'Qualified coach or adult supervision is recommended for youth athletes. Focus on movement technique, control, and balanced development rather than maximal loads. Stop if pain occurs.';

  // 16 Curated, Original, Evidence-Based GymBr0 Programs
  const TEMPLATES = [
    // ==================== BEGINNER (7) ====================
    {
      key: 'gymbr0_full_body',
      legacyKeys: ['full_body_3'],
      isDefault: true,
      recommended: true,
      youthFriendly: false,
      category: 'beginner',
      level: 'beginner',
      daysPerWeek: 3,
      daysRange: [3, 3],
      durationMin: [45, 55],
      location: 'gym',
      equipment: 'full',
      goals: ['hypertrophy', 'strength', 'technique'],
      nameTr: 'GymBr0 Full Body',
      nameEn: 'GymBr0 Full Body',
      descTr: 'Haftada 3 gün A/B/C düzeninde tüm ana kasları dengeli geliştiren önerilen başlangıç programı.',
      descEn: 'Recommended 3-day A/B/C total-body program balancing every major muscle group.',
      audienceTr: 'Genel kullanıcılar, 0–12 ay deneyimli sporcular ve sürdürülebilir 3 günlük rutin arayanlar.',
      audienceEn: 'General users, 0–12 month lifters, and anyone seeking a balanced 3-day routine.',
      equipmentListTr: 'Barbell, dambıl, kablo, temel makineler (Leg Press, Seated Leg Curl, Pec Deck) ve sehpa.',
      equipmentListEn: 'Barbell, dumbbells, cables, basic machines (Leg Press, Seated Leg Curl, Pec Deck), and bench.',
      scheduleTr: 'Pazartesi (A) · Çarşamba (B) · Cuma (C) — arada en az 1 dinlenme günü.',
      scheduleEn: 'Monday (A) · Wednesday (B) · Friday (C) — at least 1 rest day between sessions.',
      progression: makeProgression('beginner'),
      recoveryTr: 'İki antrenman arasında en az 48 saat bırak. Günlük 7–9 saat uyku ve yeterli protein alımı toparlanmayı destekler.',
      recoveryEn: 'Keep at least 48 hours between sessions. Aim for 7–9 hours of sleep and adequate protein intake.',
      safetyNoteTr: SAFETY_GENERAL_TR,
      safetyNoteEn: SAFETY_GENERAL_EN,
      days: [
        {
          id: 'd1',
          nameTr: 'Gün A',
          nameEn: 'Day A',
          focusTr: 'Squat · İtiş · Çekiş',
          focusEn: 'Squat · Push · Pull',
          exercises: [
            X('ex_barbell_back_squat', 3, '6-10', '2–3 dk', '2–3 min', 'Topuklar yerde, kontrollü in · 2–3 RIR', 'Heels planted, lower with control · 2–3 RIR', ['ex_goblet_squat', 'ex_leg_press']),
            X('ex_db_bench_press', 3, '8-12', '90–120 sn', '90–120s', 'Kürek kemiklerini sehpaya sabitle · 2–3 RIR', 'Keep shoulder blades set on bench · 2–3 RIR', ['ex_machine_chest_press', 'ex_barbell_bench_press']),
            X('ex_seated_cable_row', 3, '8-12', '90 sn', '90s', 'Gövde dik, dirsekleri geriye çek · 2–3 RIR', 'Stay tall and drive elbows back · 2–3 RIR', ['ex_machine_row', 'ex_chest_supported_db_row']),
            X('ex_db_lateral_raise', 2, '12-15', '60 sn', '60s', 'Hafif dirsek bükülü, omuz hizasına kaldır · 2 RIR', 'Soft elbow bend, raise to shoulder height · 2 RIR', ['ex_cable_lateral_raise', 'ex_machine_lateral_raise']),
            X('ex_seated_leg_curl', 2, '10-12', '60–90 sn', '60–90s', 'İnişi yavaş tut, kalçayı kalkma · 2 RIR', 'Control the return and stay seated · 2 RIR', ['ex_lying_leg_curl']),
            X('ex_plank', 2, '30-45s', '60 sn', '60s', 'Gövdeyi düz tut, düzenli nefes al', 'Keep a straight line and breathe steadily', ['ex_dead_bug'])
          ]
        },
        {
          id: 'd2',
          nameTr: 'Gün B',
          nameEn: 'Day B',
          focusTr: 'Kalça · Omuz · Çekiş',
          focusEn: 'Hinge · Shoulders · Pull',
          exercises: [
            X('ex_romanian_deadlift', 3, '8-10', '2 dk', '2 min', 'Kalçayı geriye it, sırtı nötr tut · 2–3 RIR', 'Push hips back with a neutral spine · 2–3 RIR', ['ex_db_rdl', 'ex_glute_bridge']),
            X('ex_db_shoulder_press', 3, '8-12', '90–120 sn', '90–120s', 'Kaburgayı kilitle, kontrollü it · 2–3 RIR', 'Keep ribs down and press smoothly · 2–3 RIR', ['ex_machine_shoulder_press']),
            X('ex_lat_pulldown', 3, '8-12', '90 sn', '90s', 'Göğsü yukarıda tut, barı köprücüğe çek · 2–3 RIR', 'Chest up, pull bar to upper chest · 2–3 RIR', ['ex_assisted_pull_up', 'ex_close_grip_lat_pulldown']),
            X('ex_pec_deck_fly', 2, '10-15', '60–90 sn', '60–90s', 'Gerginliği koru, kontrollü açılıp kapat · 2 RIR', 'Smooth arc with controlled stretch · 2 RIR', ['ex_db_fly', 'ex_cable_crossover']),
            X('ex_hammer_curl', 2, '10-12', '60 sn', '60s', 'Dirsekler sabit, gövde sallama · 2 RIR', 'Elbows tucked, avoid body swing · 2 RIR', ['ex_db_curl', 'ex_rope_hammer_curl']),
            X('ex_rope_pushdown', 2, '10-12', '60 sn', '60s', 'Dirsekleri yana sabitle, altta tam aç · 2 RIR', 'Pin elbows in and extend smoothly · 2 RIR', ['ex_bar_pushdown', 'ex_overhead_db_ext'])
          ]
        },
        {
          id: 'd3',
          nameTr: 'Gün C',
          nameEn: 'Day C',
          focusTr: 'Bacak · Üst İtiş · Sırt',
          focusEn: 'Legs · Upper Push · Back',
          exercises: [
            X('ex_leg_press', 3, '10-12', '2 dk', '2 min', 'Kontrollü derinlik, bel kalkmasın · 2–3 RIR', 'Controlled depth, keep hips planted · 2–3 RIR', ['ex_goblet_squat', 'ex_hack_squat']),
            X('ex_incline_db_press', 3, '8-12', '90–120 sn', '90–120s', 'Sehpa 30°, kontrollü indirip it · 2–3 RIR', 'Set bench to 30°, smooth tempo · 2–3 RIR', ['ex_incline_machine_press', 'ex_incline_push_up']),
            X('ex_chest_supported_db_row', 3, '8-12', '90 sn', '90s', 'Göğsü sehpaya daya, üstte 1 sn sık · 2–3 RIR', 'Stay glued to pad, pause briefly at top · 2–3 RIR', ['ex_seated_cable_row', 'ex_machine_row']),
            X('ex_face_pull', 2, '12-15', '60 sn', '60s', 'İpi yüz hizasına çek, dirsekler dışa · 2 RIR', 'Pull rope to face height, elbows high · 2 RIR', ['ex_reverse_pec_deck', 'ex_band_pull_apart']),
            X('ex_standing_calf_raise', 2, '12-15', '60 sn', '60s', 'Altta 1 sn bekle, tam yüksel · 2 RIR', 'Pause 1s at bottom, rise fully · 2 RIR', ['ex_seated_calf_raise', 'ex_db_calf_raise']),
            X('ex_cable_crunch', 2, '12-15', '60 sn', '60s', 'Kalça sabit, omurgayı kontrollü bük · 2 RIR', 'Hips fixed, curl ribcage down smoothly · 2 RIR', ['ex_machine_crunch', 'ex_crunch'])
          ]
        }
      ]
    },
    {
      key: 'gymbr0_foundation',
      recommended: false,
      youthFriendly: false,
      category: 'beginner',
      level: 'beginner',
      daysPerWeek: 2,
      daysRange: [2, 2],
      durationMin: [35, 45],
      location: 'gym',
      equipment: 'full',
      goals: ['technique', 'strength'],
      nameTr: 'GymBr0 Foundation',
      nameEn: 'GymBr0 Foundation',
      descTr: 'İlk kez salona başlayanlar için haftada 2 gün kolay öğrenilen tüm vücut temel programı.',
      descEn: '2-day total-body starter built for first-time gym-goers learning foundational lifts.',
      audienceTr: 'Salona yeni adım atanlar veya haftada 2 gün düzenli temel atmak isteyenler.',
      audienceEn: 'First-time gym members or anyone building a consistent 2-day base.',
      equipmentListTr: 'Dambıl, kablo, Leg Press, Machine Chest Press, Seated Leg Curl ve mat.',
      equipmentListEn: 'Dumbbells, cables, Leg Press, Machine Chest Press, Seated Leg Curl, and mat.',
      scheduleTr: 'Pazartesi (Gün A) · Perşembe (Gün B) veya haftada aralıklı 2 gün.',
      scheduleEn: 'Monday (Day A) · Thursday (Day B), or any 2 non-consecutive days.',
      progression: makeProgression('foundation'),
      recoveryTr: 'İki antrenman arasında en az 72 saat dinlenme bırak. Hafif yürüyüşler toparlanmayı destekler.',
      recoveryEn: 'Take at least 72 hours between sessions. Easy walking helps recovery.',
      safetyNoteTr: SAFETY_GENERAL_TR,
      safetyNoteEn: SAFETY_GENERAL_EN,
      days: [
        {
          id: 'd1',
          nameTr: 'Gün A',
          nameEn: 'Day A',
          focusTr: 'Temel Çökme · İtiş · Çekiş',
          focusEn: 'Squat · Push · Pull',
          exercises: [
            X('ex_goblet_squat', 2, '10-12', '90–120 sn', '90–120s', 'Dambılı göğse yakın tut, göğüs dik · 3 RIR', 'Hold dumbbell close to chest, stay tall · 3 RIR', ['ex_leg_press', 'ex_bodyweight_squat']),
            X('ex_machine_chest_press', 2, '10-12', '90 sn', '90s', 'Omuzları geride tut, yavaş indir · 3 RIR', 'Shoulders back, lower under control · 3 RIR', ['ex_db_bench_press', 'ex_incline_push_up']),
            X('ex_lat_pulldown', 2, '10-12', '90 sn', '90s', 'Sallanmadan göğse doğru çek · 3 RIR', 'Pull smoothly to chest without leaning far · 3 RIR', ['ex_assisted_pull_up', 'ex_close_grip_lat_pulldown']),
            X('ex_seated_leg_curl', 2, '10-12', '60–90 sn', '60–90s', 'Tam hareket açıklığında yavaş kontrol · 3 RIR', 'Controlled tempo through full range · 3 RIR', ['ex_lying_leg_curl', 'ex_glute_bridge']),
            X('ex_db_shoulder_press', 2, '10-12', '90 sn', '90s', 'Sırtı sehpaya yasla, hafif ağırlıkla başla · 3 RIR', 'Back supported, start light and smooth · 3 RIR', ['ex_machine_shoulder_press']),
            X('ex_dead_bug', 2, '8-10', '60 sn', '60s', 'Alt sırtı yere yakın tut, nefes ver · kontrollü', 'Keep lower back steady and exhale · controlled', ['ex_plank', 'ex_bird_dog'])
          ]
        },
        {
          id: 'd2',
          nameTr: 'Gün B',
          nameEn: 'Day B',
          focusTr: 'Bacak · Denge · Duruş',
          focusEn: 'Legs · Balance · Posture',
          exercises: [
            X('ex_leg_press', 2, '10-12', '90–120 sn', '90–120s', 'Ayaklar sabit, dizleri kilitlemeden it · 3 RIR', 'Feet planted, stop just before lockout · 3 RIR', ['ex_goblet_squat', 'ex_bodyweight_squat']),
            X('ex_db_bench_press', 2, '10-12', '90 sn', '90s', 'Bilekler dik, kontrollü inip kalk · 3 RIR', 'Wrists stacked, smooth lowering and press · 3 RIR', ['ex_machine_chest_press', 'ex_incline_push_up']),
            X('ex_seated_cable_row', 2, '10-12', '90 sn', '90s', 'Omuzları aşağıda tut, gövde dik · 3 RIR', 'Keep shoulders down and torso upright · 3 RIR', ['ex_machine_row', 'ex_chest_supported_db_row']),
            X('ex_db_rdl', 2, '10-12', '90 sn', '90s', 'Dambılları bacağa yakın indir, sırt düz · 3 RIR', 'Slide dumbbells close to legs, flat back · 3 RIR', ['ex_glute_bridge']),
            X('ex_face_pull', 2, '12-15', '60 sn', '60s', 'Hafif yükle arka omzu hisset · 3 RIR', 'Use light load and squeeze upper back · 3 RIR', ['ex_reverse_pec_deck', 'ex_band_pull_apart']),
            X('ex_plank', 2, '25-40s', '60 sn', '60s', 'Kalça düşmeden sabit dur, nefes tutma', 'Hold steady without sagging hips · breathe', ['ex_side_plank'])
          ]
        }
      ]
    },
    {
      key: 'machine_essentials',
      recommended: false,
      youthFriendly: false,
      category: 'beginner',
      level: 'beginner',
      daysPerWeek: 3,
      daysRange: [3, 3],
      durationMin: [40, 50],
      location: 'gym',
      equipment: 'machine',
      goals: ['technique', 'hypertrophy'],
      nameTr: 'Machine Essentials',
      nameEn: 'Machine Essentials',
      descTr: 'Serbest ağırlıklarda deneyimsiz kullanıcılar için makine ve kablo ağırlıklı 3 günlük plan.',
      descEn: '3-day machine and cable routine ideal for learning resistance training with guided paths.',
      audienceTr: 'Serbest ağırlıklardan önce sabit eksenli makinelerde özgüven kazanmak isteyenler.',
      audienceEn: 'Beginners who prefer guided machines and cables before moving to free weights.',
      equipmentListTr: 'Temel salon makineleri ve kablo istasyonu (serbest bar veya dambıl gerekmez).',
      equipmentListEn: 'Standard gym machines and cable stack (no barbells or dumbbells required).',
      scheduleTr: 'Pazartesi (A) · Çarşamba (B) · Cuma (C).',
      scheduleEn: 'Monday (A) · Wednesday (B) · Friday (C).',
      progression: makeProgression('beginner'),
      recoveryTr: 'Ayar pinlerini not etmek set kalitesini artırır. Antrenmanlar arası en az 1 gün dinlen.',
      recoveryEn: 'Note your seat and pin settings each visit. Take at least 1 rest day between sessions.',
      safetyNoteTr: SAFETY_GENERAL_TR,
      safetyNoteEn: SAFETY_GENERAL_EN,
      days: [
        {
          id: 'd1',
          nameTr: 'Gün A',
          nameEn: 'Day A',
          focusTr: 'Makine Tüm Vücut 1',
          focusEn: 'Machine Full Body 1',
          exercises: [
            X('ex_leg_press', 3, '10-12', '2 dk', '2 min', 'Kontrollü indir, dizleri kilitlemeden it · 2–3 RIR', 'Lower with control, avoid snapping knees · 2–3 RIR', ['ex_hack_squat']),
            X('ex_machine_chest_press', 3, '8-12', '90 sn', '90s', 'Koltuk göğüs hizasında, yavaş iniş · 2–3 RIR', 'Align handles with mid-chest · 2–3 RIR', ['ex_incline_machine_press']),
            X('ex_lat_pulldown', 3, '8-12', '90 sn', '90s', 'Sallanmadan köprücük kemiğine çek · 2–3 RIR', 'Pull cleanly to upper chest · 2–3 RIR', ['ex_close_grip_lat_pulldown', 'ex_assisted_pull_up']),
            X('ex_seated_leg_curl', 2, '10-12', '60–90 sn', '60–90s', 'Yavaş dönüş, kalçayı koltukta tut · 2 RIR', 'Smooth return, keep hips seated · 2 RIR', ['ex_lying_leg_curl']),
            X('ex_machine_shoulder_press', 2, '10-12', '90 sn', '90s', 'Boynu kasma, kontrollü it · 2–3 RIR', 'Relax neck and press steadily · 2–3 RIR', ['ex_smith_shoulder_press']),
            X('ex_cable_crunch', 2, '12-15', '60 sn', '60s', 'Karından bükül, kalçayı sabit tut · 2 RIR', 'Flex torso from abs, keep hips still · 2 RIR', ['ex_machine_crunch'])
          ]
        },
        {
          id: 'd2',
          nameTr: 'Gün B',
          nameEn: 'Day B',
          focusTr: 'Makine Tüm Vücut 2',
          focusEn: 'Machine Full Body 2',
          exercises: [
            X('ex_hack_squat', 3, '8-12', '2 dk', '2 min', 'Sırtı pedden ayırma, kontrollü tempo · 2–3 RIR', 'Keep back glued to pad with control · 2–3 RIR', ['ex_leg_press', 'ex_smith_squat']),
            X('ex_incline_machine_press', 3, '8-12', '90 sn', '90s', 'Üst göğüste kontrollü duraklama · 2–3 RIR', 'Pause lightly at the bottom · 2–3 RIR', ['ex_machine_chest_press']),
            X('ex_machine_row', 3, '8-12', '90 sn', '90s', 'Göğsü pedde tut, dirsekleri geriye çek · 2–3 RIR', 'Keep chest braced, drive elbows back · 2–3 RIR', ['ex_seated_cable_row']),
            X('ex_leg_extension', 2, '12-15', '60–90 sn', '60–90s', 'Üstte 1 sn sık, yavaş indir · 2 RIR', 'Hold 1s at top, lower slowly · 2 RIR', ['ex_leg_press']),
            X('ex_machine_lateral_raise', 2, '12-15', '60 sn', '60s', 'Trapezi devre dışı bırak, kontrollü aç · 2 RIR', 'Lead with elbows, avoid shrugging · 2 RIR', ['ex_cable_lateral_raise']),
            X('ex_rope_pushdown', 2, '10-12', '60 sn', '60s', 'Dirsekler sabit, altta hafifçe aç · 2 RIR', 'Elbows fixed, flare rope softly at bottom · 2 RIR', ['ex_bar_pushdown'])
          ]
        },
        {
          id: 'd3',
          nameTr: 'Gün C',
          nameEn: 'Day C',
          focusTr: 'Makine Tüm Vücut 3',
          focusEn: 'Machine Full Body 3',
          exercises: [
            X('ex_machine_hip_thrust', 3, '10-12', '90–120 sn', '90–120s', 'Üstte kalçayı sık, beli aşırı bükme · 2–3 RIR', 'Squeeze glutes at top, neutral lower back · 2–3 RIR', ['ex_leg_press']),
            X('ex_pec_deck_fly', 2, '10-15', '60–90 sn', '60–90s', 'Omuzları aşağıda tut, pürüzsüz arc · 2 RIR', 'Shoulders down, smooth arc · 2 RIR', ['ex_cable_crossover']),
            X('ex_close_grip_lat_pulldown', 3, '8-12', '90 sn', '90s', 'Dirsekleri yanlara yapıştırarak çek · 2–3 RIR', 'Tuck elbows smoothly as you pull · 2–3 RIR', ['ex_lat_pulldown']),
            X('ex_lying_leg_curl', 2, '10-12', '60–90 sn', '60–90s', 'Kalçayı sehpaya bastır, sallanma · 2 RIR', 'Press hips into pad, steady tempo · 2 RIR', ['ex_seated_leg_curl']),
            X('ex_preacher_curl_machine', 2, '10-12', '60 sn', '60s', 'Üst kol pedde sabit, tam açılmaya yakın in · 2 RIR', 'Arms pinned, controlled extension · 2 RIR', ['ex_cable_curl']),
            X('ex_standing_calf_raise', 2, '12-15', '60 sn', '60s', 'Alt noktada esne, üstte sık · 2 RIR', 'Pause at stretch, squeeze at top · 2 RIR', ['ex_seated_calf_raise'])
          ]
        }
      ]
    },
    {
      key: 'home_workout',
      recommended: false,
      youthFriendly: false,
      category: 'beginner',
      level: 'beginner',
      daysPerWeek: 3,
      daysRange: [3, 3],
      durationMin: [30, 40],
      location: 'home',
      equipment: 'none',
      goals: ['conditioning', 'technique', 'strength'],
      nameTr: 'Home Workout',
      nameEn: 'Home Workout',
      descTr: 'Ekipman olmadan evde uygulanabilen, tüm vücut ve core odaklı 3 günlük program.',
      descEn: 'Zero-equipment 3-day home routine covering legs, pushing, posture, and core.',
      audienceTr: 'Evde spor salonuna gitmeden, ekipmansız düzenli hareket etmek isteyenler.',
      audienceEn: 'Anyone training at home with zero equipment.',
      equipmentListTr: 'Ekipman gerekmez (rahat bir mat veya halı yeterlidir).',
      equipmentListEn: 'No equipment required (a mat or soft floor surface is helpful).',
      scheduleTr: 'Pazartesi (A) · Çarşamba (B) · Cuma (C).',
      scheduleEn: 'Monday (A) · Wednesday (B) · Friday (C).',
      progression: makeProgression('beginner'),
      recoveryTr: 'Hareketleri yavaş ve kontrollü yap. Tempo artışı (3 sn iniş) ekipmansız ekstra zorluk sağlar.',
      recoveryEn: 'Slow controlled reps (3s lowering) add challenge without equipment. Rest well between days.',
      safetyNoteTr: SAFETY_GENERAL_TR,
      safetyNoteEn: SAFETY_GENERAL_EN,
      days: [
        {
          id: 'd1',
          nameTr: 'Gün A',
          nameEn: 'Day A',
          focusTr: 'Çökme · İtiş · Core',
          focusEn: 'Squat · Push · Core',
          exercises: [
            X('ex_bodyweight_squat', 3, '12-15', '60–90 sn', '60–90s', 'Topuklar yerde, kontrollü inip kalk · 2–3 RIR', 'Heels flat, steady depth · 2–3 RIR', ['ex_bodyweight_reverse_lunge']),
            X('ex_incline_push_up', 3, '8-12', '60–90 sn', '60–90s', 'Eller sağlam yükseltide, gövde düz · 2–3 RIR', 'Hands on sturdy elevation, straight torso · 2–3 RIR', ['ex_knee_push_up', 'ex_push_up']),
            X('ex_prone_y_raise', 2, '10-12', '60 sn', '60s', 'Üst sırtı sık, boynu rahat bırak · yavaş', 'Squeeze upper back, keep neck relaxed · slow', ['ex_bird_dog']),
            X('ex_glute_bridge', 3, '12-15', '60 sn', '60s', 'Üstte 1 sn sık, beli aşırı zorlama · 2 RIR', 'Pause 1s at top, neutral ribs · 2 RIR', ['ex_single_leg_glute_bridge']),
            X('ex_dead_bug', 2, '10-12', '60 sn', '60s', 'Zıt kol-bacağı yavaşça uzat, düzenli nefes al', 'Extend opposite limbs slowly, exhale cleanly', ['ex_plank'])
          ]
        },
        {
          id: 'd2',
          nameTr: 'Gün B',
          nameEn: 'Day B',
          focusTr: 'Tek Bacak · Göğüs · Denge',
          focusEn: 'Single-Leg · Chest · Balance',
          exercises: [
            X('ex_bodyweight_reverse_lunge', 3, '8-12', '60–90 sn', '60–90s', 'Geriye dengeli adım at, gövde dik · 2–3 RIR', 'Step back gently with upright torso · 2–3 RIR', ['ex_bodyweight_split_squat']),
            X('ex_push_up', 3, '6-12', '60–90 sn', '60–90s', 'Zorlanırsan diz üstü veya eğimli yap · 2–3 RIR', 'Use knees or incline if needed · 2–3 RIR', ['ex_knee_push_up', 'ex_incline_push_up']),
            X('ex_single_leg_glute_bridge', 2, '8-12', '60 sn', '60s', 'Kalçayı dengede tut, her iki bacağı eşitle · 2 RIR', 'Keep pelvis level on both sides · 2 RIR', ['ex_glute_bridge']),
            X('ex_bird_dog', 2, '8-10', '60 sn', '60s', 'Zıt kol-bacağı uzatıp 2 sn bekle', 'Reach opposite arm and leg, hold 2s', ['ex_dead_bug']),
            X('ex_side_plank', 2, '20-35s', '45–60 sn', '45–60s', 'Her iki yan için kalçayı yukarıda tut', 'Hold hips high for both sides', ['ex_plank'])
          ]
        },
        {
          id: 'd3',
          nameTr: 'Gün C',
          nameEn: 'Day C',
          focusTr: 'Omuz · Bacak · Kondisyon',
          focusEn: 'Shoulders · Legs · Conditioning',
          exercises: [
            X('ex_bodyweight_split_squat', 3, '8-12', '60–90 sn', '60–90s', 'Ön ayak sabit, yavaş iniş · 2–3 RIR', 'Front foot flat, lower smoothly · 2–3 RIR', ['ex_bodyweight_squat']),
            X('ex_pike_push_up', 2, '6-10', '60–90 sn', '60–90s', 'Kalçayı yukarı al, başı kontrollü indir · 2–3 RIR', 'Hips high, lower head with control · 2–3 RIR', ['ex_incline_push_up']),
            X('ex_prone_y_raise', 2, '10-12', '60 sn', '60s', 'Kürek kemiklerini yavaşça yaklaştır', 'Gently retract shoulder blades', ['ex_bird_dog']),
            X('ex_bodyweight_calf_raise', 3, '15-20', '45–60 sn', '45–60s', 'Duvardan destek alabilirsin, tam esne · 2 RIR', 'Use wall for balance, full stretch · 2 RIR', ['ex_bodyweight_squat']),
            X('ex_plank', 2, '30-45s', '45–60 sn', '45–60s', 'Karını ve kalçayı dengede tut', 'Brace abs and glutes steadily', ['ex_hollow_body_hold']),
            X('ex_mountain_climber', 2, '20-30s', '60 sn', '60s', 'Ritmik ama kontrollü tempo', 'Brisk yet controlled rhythm', ['ex_jumping_jack'])
          ]
        }
      ]
    },
    {
      key: 'dumbbell_only',
      recommended: false,
      youthFriendly: false,
      category: 'beginner',
      level: 'beginner',
      daysPerWeek: 3,
      daysRange: [3, 3],
      durationMin: [40, 50],
      location: 'both',
      equipment: 'dumbbell',
      goals: ['hypertrophy', 'strength'],
      nameTr: 'Dumbbell Only',
      nameEn: 'Dumbbell Only',
      descTr: 'Sadece bir çift dambıl ile evde veya salonda tüm vücudu dengeli çalıştıran 3 günlük plan.',
      descEn: '3-day full-body program built around dumbbells only — ideal at home or busy gyms.',
      audienceTr: 'Evde dambıl seti olanlar veya kalabalık salonda makine/bar beklemek istemeyenler.',
      audienceEn: 'Home lifters with dumbbells or gym members skipping crowded racks and machines.',
      equipmentListTr: 'Ayarlanabilir dambıl çifti (varsa düz/eğimli sehpa ve mat).',
      equipmentListEn: 'Pair of dumbbells (adjustable bench and mat helpful).',
      scheduleTr: 'Pazartesi (A) · Çarşamba (B) · Cuma (C).',
      scheduleEn: 'Monday (A) · Wednesday (B) · Friday (C).',
      progression: makeProgression('beginner'),
      recoveryTr: 'Çift dambıl hareketlerinde GymBr0’nun 2× çarpanı otomatik açılır; kutuya tek el kilosunu yaz.',
      recoveryEn: 'GymBr0 auto-enables 2× volume for bilateral dumbbell lifts; log the single-dumbbell weight.',
      safetyNoteTr: SAFETY_GENERAL_TR,
      safetyNoteEn: SAFETY_GENERAL_EN,
      days: [
        {
          id: 'd1',
          nameTr: 'Gün A',
          nameEn: 'Day A',
          focusTr: 'Quad · Göğüs · Sırt',
          focusEn: 'Quads · Chest · Back',
          exercises: [
            X('ex_goblet_squat', 3, '8-12', '90–120 sn', '90–120s', 'Tek dambılı göğse yakın tut · 2–3 RIR', 'Hug single dumbbell at chest · 2–3 RIR', ['ex_db_sumo_squat', 'ex_bodyweight_squat']),
            X('ex_db_bench_press', 3, '8-12', '90 sn', '90s', 'Tek el kilosunu gir, kontrollü indir · 2–3 RIR', 'Log per-dumbbell weight, smooth lower · 2–3 RIR', ['ex_db_floor_press', 'ex_push_up']),
            X('ex_one_arm_db_row', 3, '8-12', '90 sn', '90s', 'Sırt düz, dambılı kalça hizasına çek · 2–3 RIR', 'Flat back, pull dumbbell toward hip · 2–3 RIR', ['ex_bent_over_db_row']),
            X('ex_db_lateral_raise', 2, '12-15', '60 sn', '60s', 'Gövde sabit, yan omuzla kaldır · 2 RIR', 'Torso quiet, lift to side · 2 RIR', ['ex_leaning_lateral_raise']),
            X('ex_db_curl', 2, '10-12', '60 sn', '60s', 'Dirsekleri gövde yanında tut · 2 RIR', 'Keep elbows pinned at sides · 2 RIR', ['ex_hammer_curl']),
            X('ex_plank', 2, '30-45s', '60 sn', '60s', 'Karını sık, düzenli nefes al', 'Brace steadily and breathe', ['ex_dead_bug'])
          ]
        },
        {
          id: 'd2',
          nameTr: 'Gün B',
          nameEn: 'Day B',
          focusTr: 'Arka Zincir · Omuz · Sırt',
          focusEn: 'Posterior · Shoulders · Back',
          exercises: [
            X('ex_db_rdl', 3, '8-12', '90–120 sn', '90–120s', 'Kalçayı geriye it, sırtı düz koru · 2–3 RIR', 'Hinge hips back with neutral spine · 2–3 RIR', ['ex_db_hip_thrust', 'ex_glute_bridge']),
            X('ex_db_shoulder_press', 3, '8-12', '90 sn', '90s', 'Oturarak kontrollü it, beli bükme · 2–3 RIR', 'Seated smooth press, avoid arching · 2–3 RIR', ['ex_standing_db_ohp', 'ex_arnold_press']),
            X('ex_chest_supported_db_row', 3, '8-12', '90 sn', '90s', 'Eğimli sehpada göğsü sabitle · 2–3 RIR', 'Keep chest braced against incline pad · 2–3 RIR', ['ex_bent_over_db_row']),
            X('ex_db_fly', 2, '10-15', '60–90 sn', '60–90s', 'Kontrollü açılma, hafif dirsek bükülü · 2 RIR', 'Smooth stretch with soft elbows · 2 RIR', ['ex_db_floor_press']),
            X('ex_overhead_db_ext', 2, '10-12', '60 sn', '60s', 'Tek dambıl iki elle, dirsekler dar · 2 RIR', 'One dumbbell, two hands, elbows narrow · 2 RIR', ['ex_db_skull_crusher']),
            X('ex_dead_bug', 2, '10-12', '60 sn', '60s', 'Kontrollü nefes ve bel stabilitesi', 'Controlled breathing and trunk stability', ['ex_side_plank'])
          ]
        },
        {
          id: 'd3',
          nameTr: 'Gün C',
          nameEn: 'Day C',
          focusTr: 'Tek Bacak · Üst Göğüs · Kol',
          focusEn: 'Single-Leg · Upper Chest · Arms',
          exercises: [
            X('ex_bulgarian_split_squat', 2, '8-12', '90 sn', '90s', 'Her bacak için eşit tekrar, dengeli iniş · 2–3 RIR', 'Match reps per leg with steady balance · 2–3 RIR', ['ex_reverse_lunges', 'ex_bodyweight_split_squat']),
            X('ex_incline_db_press', 3, '8-12', '90 sn', '90s', 'Sehpa ~30°, kontrollü indirip it · 2–3 RIR', 'Bench ~30°, smooth tempo · 2–3 RIR', ['ex_db_bench_press', 'ex_decline_push_up']),
            X('ex_bent_over_db_row', 3, '8-12', '90 sn', '90s', 'Gövde sabit, dirsekleri geriye çek · 2–3 RIR', 'Steady hinge, drive elbows back · 2–3 RIR', ['ex_one_arm_db_row']),
            X('ex_bent_over_rear_delt_fly', 2, '12-15', '60 sn', '60s', 'Hafif dambıl ile arka omza odaklan · 2 RIR', 'Light load focused on rear delts · 2 RIR', ['ex_db_lateral_raise']),
            X('ex_hammer_curl', 2, '10-12', '60 sn', '60s', 'Nötr tutuş, sallanmadan kaldır · 2 RIR', 'Neutral grip, zero swing · 2 RIR', ['ex_db_curl']),
            X('ex_db_calf_raise', 2, '12-15', '60 sn', '60s', 'Alt noktada 1 sn bekle · 2 RIR', 'Pause 1s at bottom stretch · 2 RIR', ['ex_bodyweight_calf_raise'])
          ]
        }
      ]
    },
    {
      key: 'express_full_body',
      recommended: false,
      youthFriendly: false,
      category: 'beginner',
      level: 'beginner',
      daysPerWeek: 3,
      daysRange: [2, 3],
      durationMin: [25, 35],
      location: 'gym',
      equipment: 'full',
      goals: ['conditioning', 'strength'],
      nameTr: 'Express Full Body',
      nameEn: 'Express Full Body',
      descTr: 'Zamanı kısıtlı olanlar için 25–35 dakikalık, yüksek verimli 2–3 günlük tüm vücut planı.',
      descEn: 'Time-efficient 25–35 minute total-body routine for 2–3 busy training days per week.',
      audienceTr: 'Yoğun iş/okul temposunda kısa sürede tüm vücudu çalıştırmak isteyenler.',
      audienceEn: 'Busy schedules wanting high-value full-body sessions under 35 minutes.',
      equipmentListTr: 'Dambıl, kablo ve temel makineler (Leg Press, Machine Shoulder Press).',
      equipmentListEn: 'Dumbbells, cables, and basic machines (Leg Press, Machine Shoulder Press).',
      scheduleTr: 'Haftada 2 veya 3 gün aralıklı olarak uygulanabilir (ör. Salı · Perşembe · Cumartesi).',
      scheduleEn: 'Run 2 or 3 non-consecutive days per week (e.g., Tue · Thu · Sat).',
      progression: makeProgression('beginner'),
      recoveryTr: 'Dinlenme sürelerini 60–90 sn aralığında tut; tempoyu acele etmeden verimli kullan.',
      recoveryEn: 'Keep rests around 60–90 seconds without rushing exercise technique.',
      safetyNoteTr: SAFETY_GENERAL_TR,
      safetyNoteEn: SAFETY_GENERAL_EN,
      days: [
        {
          id: 'd1',
          nameTr: 'Gün A',
          nameEn: 'Day A',
          focusTr: 'Hızlı Tüm Vücut 1',
          focusEn: 'Express Full Body 1',
          exercises: [
            X('ex_goblet_squat', 3, '8-12', '75–90 sn', '75–90s', 'Temiz formda kontrollü derinlik · 2 RIR', 'Clean controlled depth · 2 RIR', ['ex_leg_press']),
            X('ex_db_bench_press', 3, '8-12', '75–90 sn', '75–90s', 'Kürek kemikleri sabit · 2 RIR', 'Shoulders set on bench · 2 RIR', ['ex_machine_chest_press']),
            X('ex_lat_pulldown', 3, '8-12', '75 sn', '75s', 'Göğse doğru pürüzsüz çekiş · 2 RIR', 'Smooth pull to upper chest · 2 RIR', ['ex_seated_cable_row']),
            X('ex_face_pull', 2, '12-15', '60 sn', '60s', 'Arka omuz ve üst sırt kontrolü · 2 RIR', 'Rear delt and upper back focus · 2 RIR', ['ex_reverse_pec_deck'])
          ]
        },
        {
          id: 'd2',
          nameTr: 'Gün B',
          nameEn: 'Day B',
          focusTr: 'Hızlı Tüm Vücut 2',
          focusEn: 'Express Full Body 2',
          exercises: [
            X('ex_db_rdl', 3, '8-12', '75–90 sn', '75–90s', 'Kalça menteşesi, sırt nötr · 2 RIR', 'Hip hinge, neutral spine · 2 RIR', ['ex_romanian_deadlift', 'ex_seated_leg_curl']),
            X('ex_machine_shoulder_press', 3, '8-12', '75–90 sn', '75–90s', 'Sabit gövde, dengeli itiş · 2 RIR', 'Stable torso, balanced press · 2 RIR', ['ex_db_shoulder_press']),
            X('ex_seated_cable_row', 3, '8-12', '75 sn', '75s', 'Dirsekleri geriye çek · 2 RIR', 'Drive elbows straight back · 2 RIR', ['ex_chest_supported_db_row']),
            X('ex_plank', 2, '30-45s', '60 sn', '60s', 'Sırt düz, nefes akışını bozma', 'Flat line, keep breathing steady', ['ex_dead_bug'])
          ]
        },
        {
          id: 'd3',
          nameTr: 'Gün C',
          nameEn: 'Day C',
          focusTr: 'Hızlı Tüm Vücut 3',
          focusEn: 'Express Full Body 3',
          exercises: [
            X('ex_leg_press', 3, '10-12', '75–90 sn', '75–90s', 'Bel kalkmadan kontrollü iniş · 2 RIR', 'Controlled lower, hips seated · 2 RIR', ['ex_goblet_squat']),
            X('ex_incline_db_press', 3, '8-12', '75–90 sn', '75–90s', '30° eğimli kontrollü press · 2 RIR', '30° incline controlled press · 2 RIR', ['ex_incline_machine_press']),
            X('ex_chest_supported_db_row', 3, '8-12', '75 sn', '75s', 'Üstte 1 sn durakla · 2 RIR', 'Pause 1s at top · 2 RIR', ['ex_machine_row']),
            X('ex_cable_lateral_raise', 2, '12-15', '60 sn', '60s', 'Sabit gerilimle yana aç · 2 RIR', 'Steady tension lateral raise · 2 RIR', ['ex_db_lateral_raise'])
          ]
        }
      ]
    },
    {
      key: 'youth_foundation',
      recommended: false,
      youthFriendly: true,
      category: 'beginner',
      level: 'beginner',
      daysPerWeek: 2,
      daysRange: [2, 3],
      durationMin: [30, 40],
      location: 'both',
      equipment: 'none',
      goals: ['technique', 'conditioning'],
      nameTr: 'Genç Sporcu Temeli',
      nameEn: 'Youth Athletic Foundation',
      descTr: 'AAP (2020) ve NSCA ilkelerine göre teknik, denge ve motor kontrol odaklı 2–3 günlük plan.',
      descEn: 'AAP (2020) & NSCA-aligned 2–3 day bodyweight plan focused on technique and motor control.',
      audienceTr: 'Genç sporcular ve ağırlıktan önce temel vücut kontrolünü güvenli geliştirmek isteyenler.',
      audienceEn: 'Youth athletes and beginners building body control before adding external loads.',
      equipmentListTr: 'Ekipman gerekmez (yetkin eğitmen veya yetişkin gözetimi önerilir).',
      equipmentListEn: 'No equipment needed (qualified coach or adult supervision recommended).',
      scheduleTr: 'Salı (Gün A) · Perşembe (Gün B), isteğe bağlı Cumartesi hafif oyun/kondisyon.',
      scheduleEn: 'Tuesday (Day A) · Thursday (Day B), optional light play/conditioning Saturday.',
      progression: makeProgression('youth'),
      recoveryTr: 'Haftada 2–3 gün yeterlidir; diğer günlerde serbest oyun, spor ve iyi uyku önceliklidir.',
      recoveryEn: '2–3 sessions per week is plenty; pair with general play, sports, and solid sleep.',
      safetyNoteTr: SAFETY_YOUTH_TR,
      safetyNoteEn: SAFETY_YOUTH_EN,
      days: [
        {
          id: 'd1',
          nameTr: 'Gün A',
          nameEn: 'Day A',
          focusTr: 'Koordinasyon · Duruş · Core',
          focusEn: 'Coordination · Posture · Core',
          exercises: [
            X('ex_bodyweight_squat', 2, '10-15', '60–90 sn', '60–90s', 'Yavaş in, dizler ayak parmak yönünde · 3+ RIR', 'Slow lower, knees track toes · 3+ RIR', ['ex_bodyweight_reverse_lunge']),
            X('ex_incline_push_up', 2, '8-12', '60–90 sn', '60–90s', 'Gövde düz, göğsü kontrollü yaklaştır · 3+ RIR', 'Straight body, controlled descent · 3+ RIR', ['ex_knee_push_up']),
            X('ex_glute_bridge', 2, '10-15', '60 sn', '60s', 'Üstte 1 sn dur, düzenli nefes al', 'Hold 1s at top, breathe steadily', ['ex_single_leg_glute_bridge']),
            X('ex_prone_y_raise', 2, '8-12', '60 sn', '60s', 'Hafif ve kontrollü üst sırt aktivasyonu', 'Light, controlled upper-back activation', ['ex_bird_dog']),
            X('ex_dead_bug', 2, '8-10', '60 sn', '60s', 'Sırtı yerde sabit tutup uzat', 'Keep lower back quiet as you reach', ['ex_plank']),
            X('ex_bird_dog', 2, '8-10', '60 sn', '60s', 'Dengeyi koru, acele etme', 'Hold balance smoothly without rushing', ['ex_dead_bug'])
          ]
        },
        {
          id: 'd2',
          nameTr: 'Gün B',
          nameEn: 'Day B',
          focusTr: 'Denge · Temel İtiş · Core',
          focusEn: 'Balance · Basic Push · Core',
          exercises: [
            X('ex_bodyweight_reverse_lunge', 2, '8-12', '60–90 sn', '60–90s', 'Her bacakla dengeli ve yavaş adım · 3+ RIR', 'Balanced slow steps each leg · 3+ RIR', ['ex_bodyweight_squat']),
            X('ex_push_up', 2, '6-12', '60–90 sn', '60–90s', 'Gerekirse eğimli veya diz üstü uygula · 3+ RIR', 'Use incline or knees as needed · 3+ RIR', ['ex_knee_push_up', 'ex_incline_push_up']),
            X('ex_single_leg_glute_bridge', 2, '8-10', '60 sn', '60s', 'İki tarafı eşit kontrolle yap', 'Equal control on both sides', ['ex_glute_bridge']),
            X('ex_bodyweight_calf_raise', 2, '12-15', '45–60 sn', '45–60s', 'Destekle dengeli yükselip in', 'Rise and lower smoothly with support', ['ex_bodyweight_squat']),
            X('ex_plank', 2, '20-35s', '60 sn', '60s', 'Gövde düz, bel çökmeden dur', 'Straight line without sagging', ['ex_dead_bug']),
            X('ex_side_plank', 2, '15-30s', '45–60 sn', '45–60s', 'İki yan eşit süre, rahat nefes al', 'Equal time each side, calm breathing', ['ex_bird_dog'])
          ]
        }
      ]
    },

    // ==================== INTERMEDIATE / ADVANCED (5) ====================
    {
      key: 'upper_lower_4',
      recommended: false,
      youthFriendly: false,
      category: 'intermediate',
      level: 'intermediate',
      daysPerWeek: 4,
      daysRange: [4, 4],
      durationMin: [50, 60],
      location: 'gym',
      equipment: 'full',
      goals: ['hypertrophy', 'strength'],
      nameTr: 'Upper / Lower (4 Gün)',
      nameEn: 'Upper / Lower (4 Days)',
      descTr: 'Her kası haftada 2 kez verimli şekilde çalıştıran klasik 4 günlük üst/alt bölünmesi.',
      descEn: 'Classic 4-day Upper/Lower split training every muscle group twice per week.',
      audienceTr: 'En az 6–12 ay düzenli deneyime sahip ve haftada 4 gün salona gidebilen sporcular.',
      audienceEn: 'Lifters with 6–12+ months of consistent training who can train 4 days weekly.',
      equipmentListTr: 'Tam donanımlı salon (barbell, dambıl, kablo, temel bacak makineleri).',
      equipmentListEn: 'Full gym (barbell, dumbbells, cables, core leg machines).',
      scheduleTr: 'Pazartesi (Üst 1) · Salı (Alt 1) · Perşembe (Üst 2) · Cuma (Alt 2).',
      scheduleEn: 'Monday (Upper 1) · Tuesday (Lower 1) · Thursday (Upper 2) · Friday (Lower 2).',
      progression: makeProgression('intermediate'),
      recoveryTr: 'Çarşamba ve hafta sonu aktif dinlenme (yürüyüş) önerilir. Yorgunluk artarsa 1 set azalt.',
      recoveryEn: 'Use Wednesday and weekends for light recovery. Trim a set if fatigue builds up.',
      safetyNoteTr: SAFETY_GENERAL_TR,
      safetyNoteEn: SAFETY_GENERAL_EN,
      days: [
        {
          id: 'd1',
          nameTr: 'Üst 1',
          nameEn: 'Upper 1',
          focusTr: 'Göğüs · Sırt · Omuz',
          focusEn: 'Chest · Back · Shoulders',
          exercises: [
            X('ex_barbell_bench_press', 3, '6-8', '2–3 dk', '2–3 min', 'Ayaklar sağlam, kontrollü iniş · 1–2 RIR', 'Solid leg drive, controlled touch · 1–2 RIR', ['ex_db_bench_press', 'ex_machine_chest_press']),
            X('ex_seated_cable_row', 3, '8-10', '90–120 sn', '90–120s', 'Kürek kemiklerini sık, bel sabit · 1–2 RIR', 'Squeeze shoulder blades, torso stable · 1–2 RIR', ['ex_chest_supported_db_row']),
            X('ex_incline_db_press', 3, '8-12', '90 sn', '90s', 'Sehpa 30°, tam kontrollü hareket · 1–2 RIR', '30° bench, full controlled ROM · 1–2 RIR', ['ex_incline_machine_press']),
            X('ex_lat_pulldown', 3, '8-12', '90 sn', '90s', 'Dirsekleri kalçaya doğru indir · 1–2 RIR', 'Drive elbows down toward hips · 1–2 RIR', ['ex_pull_up', 'ex_chin_up']),
            X('ex_cable_lateral_raise', 3, '12-15', '60 sn', '60s', 'Kablo ile sabit gerginlik · 1–2 RIR', 'Smooth constant cable tension · 1–2 RIR', ['ex_db_lateral_raise']),
            X('ex_ez_bar_curl', 2, '10-12', '60 sn', '60s', 'Gövde sallamadan kontrollü kaldır · 1–2 RIR', 'Clean curl without leaning back · 1–2 RIR', ['ex_db_curl']),
            X('ex_rope_pushdown', 2, '10-12', '60 sn', '60s', 'Dirsekler sabit, altta tam aç · 1–2 RIR', 'Lock elbows in, full extension · 1–2 RIR', ['ex_bar_pushdown'])
          ]
        },
        {
          id: 'd2',
          nameTr: 'Alt 1',
          nameEn: 'Lower 1',
          focusTr: 'Ön Bacak · Kalf · Core',
          focusEn: 'Quads · Calves · Core',
          exercises: [
            X('ex_barbell_back_squat', 3, '6-8', '2–3 dk', '2–3 min', 'Derinlik ve sırt açısını koru · 1–2 RIR', 'Consistent depth and brace · 1–2 RIR', ['ex_hack_squat', 'ex_leg_press']),
            X('ex_seated_leg_curl', 3, '10-12', '90 sn', '90s', 'Alt esnemede kontrollü durakla · 1–2 RIR', 'Control the stretched position · 1–2 RIR', ['ex_lying_leg_curl']),
            X('ex_leg_press', 3, '10-12', '2 dk', '2 min', 'Kalça pedde, kontrollü tempo · 1–2 RIR', 'Hips stay planted on pad · 1–2 RIR', ['ex_hack_squat']),
            X('ex_standing_calf_raise', 3, '12-15', '60 sn', '60s', 'Altta 1–2 sn esneme · 1–2 RIR', 'Hold 1–2s stretch at bottom · 1–2 RIR', ['ex_seated_calf_raise']),
            X('ex_cable_crunch', 3, '12-15', '60 sn', '60s', 'Sadece karından bükül · 1–2 RIR', 'Curl solely through trunk · 1–2 RIR', ['ex_machine_crunch'])
          ]
        },
        {
          id: 'd3',
          nameTr: 'Üst 2',
          nameEn: 'Upper 2',
          focusTr: 'Omuz · Sırt · Kol',
          focusEn: 'Shoulders · Back · Arms',
          exercises: [
            X('ex_db_shoulder_press', 3, '8-12', '90–120 sn', '90–120s', 'Oturarak dengeli itiş · 1–2 RIR', 'Controlled seated press · 1–2 RIR', ['ex_machine_shoulder_press']),
            X('ex_chest_supported_db_row', 3, '8-12', '90 sn', '90s', 'Göğsü yasla, üstte sık · 1–2 RIR', 'Stay braced, pause at top · 1–2 RIR', ['ex_machine_row']),
            X('ex_pec_deck_fly', 3, '10-15', '60–90 sn', '60–90s', 'Göğsü esneterek kontrollü kapat · 1–2 RIR', 'Controlled stretch and squeeze · 1–2 RIR', ['ex_cable_crossover']),
            X('ex_close_grip_lat_pulldown', 3, '8-12', '90 sn', '90s', 'Kanatları alt noktaya kadar esnet · 1–2 RIR', 'Full lat stretch at top · 1–2 RIR', ['ex_lat_pulldown']),
            X('ex_face_pull', 3, '12-15', '60 sn', '60s', 'Dışa rotasyonla arka omzu sık · 1–2 RIR', 'Rotate hands out softly at finish · 1–2 RIR', ['ex_reverse_pec_deck']),
            X('ex_incline_db_curl', 2, '10-12', '60 sn', '60s', 'Omuz geride, tam açıl · 1–2 RIR', 'Elbows back, smooth stretch · 1–2 RIR', ['ex_cable_curl']),
            X('ex_overhead_cable_ext', 2, '10-12', '60 sn', '60s', 'Baş üstü uzun baş esnemesi · 1–2 RIR', 'Deep overhead stretch · 1–2 RIR', ['ex_overhead_db_ext'])
          ]
        },
        {
          id: 'd4',
          nameTr: 'Alt 2',
          nameEn: 'Lower 2',
          focusTr: 'Arka Zincir · Tek Bacak',
          focusEn: 'Posterior · Single-Leg',
          exercises: [
            X('ex_romanian_deadlift', 3, '8-10', '2–3 dk', '2–3 min', 'Kalça menteşesi, bar bacağa yakın · 1–2 RIR', 'Bar skims legs, hips drive back · 1–2 RIR', ['ex_db_rdl']),
            X('ex_bulgarian_split_squat', 3, '8-12', '90 sn', '90s', 'İki bacakta eşit tekrar · 1–2 RIR', 'Match reps both legs · 1–2 RIR', ['ex_reverse_lunges', 'ex_leg_press']),
            X('ex_leg_extension', 3, '12-15', '60–90 sn', '60–90s', 'Tepe noktada 1 sn sık · 1–2 RIR', 'Brief squeeze at top · 1–2 RIR', ['ex_goblet_squat']),
            X('ex_lying_leg_curl', 2, '10-12', '60–90 sn', '60–90s', 'Yavaş iniş, kalçayı kaldırma · 1–2 RIR', 'Slow eccentric, hips flat · 1–2 RIR', ['ex_seated_leg_curl']),
            X('ex_hanging_knee_raise', 3, '10-15', '60 sn', '60s', 'Sallanmadan pelvisi yukarı bük · 1–2 RIR', 'Tuck pelvis smoothly without swinging · 1–2 RIR', ['ex_captains_chair_raise'])
          ]
        }
      ]
    },
    {
      key: 'ppl_3',
      recommended: false,
      youthFriendly: false,
      category: 'intermediate',
      level: 'intermediate',
      daysPerWeek: 3,
      daysRange: [3, 3],
      durationMin: [50, 60],
      location: 'gym',
      equipment: 'full',
      goals: ['hypertrophy', 'strength'],
      nameTr: 'Push / Pull / Legs (3 Gün)',
      nameEn: 'Push / Pull / Legs (3 Days)',
      descTr: 'İtiş, çekiş ve bacak günlerini net şekilde ayıran 3 günlük klasik bölünme.',
      descEn: 'Classic 3-day split separating Push, Pull, and Leg training cleanly.',
      audienceTr: 'Ayrık gün hissini seven ve her bölgeye tek odaklı seans ayırmak isteyen sporcular.',
      audienceEn: 'Lifters who enjoy focused Push, Pull, and Leg days across 3 weekly sessions.',
      equipmentListTr: 'Tam donanımlı salon (barbell, dambıl, kablo, temel bacak makineleri).',
      equipmentListEn: 'Full gym (barbell, dumbbells, cables, core leg machines).',
      scheduleTr: 'Pazartesi (İtiş) · Çarşamba (Çekiş) · Cuma (Bacak) — dönüşümlü de uygulanabilir.',
      scheduleEn: 'Monday (Push) · Wednesday (Pull) · Friday (Legs) — can also rotate continuously.',
      progression: makeProgression('intermediate'),
      recoveryTr: 'Haftada 3 gün olduğundan her kas grubu seans başına kaliteli hacim alır; tam toparlanmaya dikkat et.',
      recoveryEn: 'Because each muscle is trained once per 3-day cycle, focus on high-quality sets and steady progression.',
      safetyNoteTr: SAFETY_GENERAL_TR,
      safetyNoteEn: SAFETY_GENERAL_EN,
      days: [
        {
          id: 'd1',
          nameTr: 'İtiş',
          nameEn: 'Push',
          focusTr: 'Göğüs · Omuz · Triceps',
          focusEn: 'Chest · Shoulders · Triceps',
          exercises: [
            X('ex_barbell_bench_press', 3, '6-8', '2–3 dk', '2–3 min', 'Stabil kurulum, kontrollü iniş · 1–2 RIR', 'Stable setup, controlled touch · 1–2 RIR', ['ex_db_bench_press']),
            X('ex_incline_db_press', 3, '8-12', '90–120 sn', '90–120s', '30° açı, tam esneme · 1–2 RIR', '30° incline, full stretch · 1–2 RIR', ['ex_incline_machine_press']),
            X('ex_db_shoulder_press', 3, '8-12', '90 sn', '90s', 'Sırt sehpaya yaslı · 1–2 RIR', 'Back supported on bench · 1–2 RIR', ['ex_machine_shoulder_press']),
            X('ex_cable_lateral_raise', 3, '12-15', '60 sn', '60s', 'Sabit gerilimle yan omuz · 1–2 RIR', 'Constant tension side raise · 1–2 RIR', ['ex_db_lateral_raise']),
            X('ex_overhead_cable_ext', 3, '10-12', '60–90 sn', '60–90s', 'Uzun baş esnemesi · 1–2 RIR', 'Deep overhead stretch · 1–2 RIR', ['ex_overhead_db_ext']),
            X('ex_rope_pushdown', 2, '12-15', '60 sn', '60s', 'Dirsekler sabit, yavaş dönüş · 1–2 RIR', 'Elbows fixed, smooth return · 1–2 RIR', ['ex_bar_pushdown'])
          ]
        },
        {
          id: 'd2',
          nameTr: 'Çekiş',
          nameEn: 'Pull',
          focusTr: 'Sırt · Arka Omuz · Biceps',
          focusEn: 'Back · Rear Delts · Biceps',
          exercises: [
            X('ex_lat_pulldown', 3, '8-12', '90–120 sn', '90–120s', 'Üst göğse çek, gövde sabit · 1–2 RIR', 'Pull to upper chest cleanly · 1–2 RIR', ['ex_pull_up']),
            X('ex_barbell_row', 3, '6-10', '2 dk', '2 min', 'Sırt nötr, karın sıkı · 1–2 RIR', 'Neutral spine, strong brace · 1–2 RIR', ['ex_chest_supported_db_row', 'ex_t_bar_row']),
            X('ex_seated_cable_row', 3, '8-12', '90 sn', '90s', 'Kürek kemiklerini üstte sık · 1–2 RIR', 'Squeeze shoulder blades at peak · 1–2 RIR', ['ex_machine_row']),
            X('ex_reverse_pec_deck', 3, '12-15', '60 sn', '60s', 'Arka omuzla kontrol ederek aç · 1–2 RIR', 'Lead with rear delts smoothly · 1–2 RIR', ['ex_face_pull']),
            X('ex_incline_db_curl', 3, '10-12', '60 sn', '60s', 'Dirsekler sabit, tam açıl · 1–2 RIR', 'Arms back, controlled stretch · 1–2 RIR', ['ex_cable_curl']),
            X('ex_hammer_curl', 2, '10-12', '60 sn', '60s', 'Brachialis ve ön kol için temiz tempo · 1–2 RIR', 'Strict neutral-grip reps · 1–2 RIR', ['ex_rope_hammer_curl'])
          ]
        },
        {
          id: 'd3',
          nameTr: 'Bacak',
          nameEn: 'Legs',
          focusTr: 'Ön Bacak · Arka Bacak · Core',
          focusEn: 'Quads · Hamstrings · Core',
          exercises: [
            X('ex_barbell_back_squat', 3, '6-8', '2–3 dk', '2–3 min', 'Topuklar yerde, kontrollü derinlik · 1–2 RIR', 'Heels planted, steady depth · 1–2 RIR', ['ex_hack_squat', 'ex_leg_press']),
            X('ex_romanian_deadlift', 3, '8-10', '2 dk', '2 min', 'Arka bacak gerginliğini hisset · 1–2 RIR', 'Feel stretch in hamstrings · 1–2 RIR', ['ex_db_rdl']),
            X('ex_leg_press', 3, '10-12', '90–120 sn', '90–120s', 'Alt noktada bel kalkmasın · 1–2 RIR', 'Keep hips locked to pad · 1–2 RIR', ['ex_bulgarian_split_squat']),
            X('ex_seated_leg_curl', 3, '10-12', '60–90 sn', '60–90s', 'Yavaş inişle tam kontrol · 1–2 RIR', 'Slow eccentric control · 1–2 RIR', ['ex_lying_leg_curl']),
            X('ex_standing_calf_raise', 3, '12-15', '60 sn', '60s', 'Altta 1 sn bekle · 1–2 RIR', '1s bottom pause · 1–2 RIR', ['ex_seated_calf_raise']),
            X('ex_cable_crunch', 2, '12-15', '60 sn', '60s', 'Karından bükül, kalça sabit · 1–2 RIR', 'Abs drive motion, hips fixed · 1–2 RIR', ['ex_machine_crunch'])
          ]
        }
      ]
    },
    {
      key: 'ul_fullbody_3',
      recommended: false,
      youthFriendly: false,
      category: 'intermediate',
      level: 'intermediate',
      daysPerWeek: 3,
      daysRange: [3, 3],
      durationMin: [50, 60],
      location: 'gym',
      equipment: 'full',
      goals: ['hypertrophy', 'strength'],
      nameTr: 'Upper / Lower + Full Body',
      nameEn: 'Upper / Lower + Full Body',
      descTr: 'Haftada sadece 3 günle tüm ana kas gruplarına 2 kez frekans veren akıllı bölünme.',
      descEn: 'Smart 3-day split delivering 2×/week frequency to major muscles without a 4th gym day.',
      audienceTr: '3 güne sığmak isteyen ama PPL’den daha yüksek haftalık sıklık arayan orta düzey sporcular.',
      audienceEn: 'Intermediate lifters limited to 3 days who want higher weekly frequency than 3-day PPL.',
      equipmentListTr: 'Tam donanımlı salon (barbell, dambıl, kablo, temel bacak makineleri).',
      equipmentListEn: 'Full gym (barbell, dumbbells, cables, core leg machines).',
      scheduleTr: 'Pazartesi (Üst) · Çarşamba (Alt) · Cuma (Tüm Vücut).',
      scheduleEn: 'Monday (Upper) · Wednesday (Lower) · Friday (Full Body).',
      progression: makeProgression('intermediate'),
      recoveryTr: 'Cuma seansı tüm vücut olduğundan Perşembe iyi uyku ve beslenme performansı doğrudan artırır.',
      recoveryEn: 'Since Friday hits the whole body, prioritize sleep and nutrition on Thursday night.',
      safetyNoteTr: SAFETY_GENERAL_TR,
      safetyNoteEn: SAFETY_GENERAL_EN,
      days: [
        {
          id: 'd1',
          nameTr: 'Üst',
          nameEn: 'Upper',
          focusTr: 'Göğüs · Sırt · Omuz · Kol',
          focusEn: 'Chest · Back · Shoulders · Arms',
          exercises: [
            X('ex_barbell_bench_press', 3, '6-8', '2–3 dk', '2–3 min', 'Kontrollü iniş ve stabil itiş · 1–2 RIR', 'Controlled descent, stable press · 1–2 RIR', ['ex_db_bench_press']),
            X('ex_seated_cable_row', 3, '8-12', '90 sn', '90s', 'Dik duruş, kürek kemiklerini sık · 1–2 RIR', 'Upright torso, squeeze blades · 1–2 RIR', ['ex_machine_row']),
            X('ex_db_shoulder_press', 3, '8-12', '90 sn', '90s', 'Oturarak dengeli press · 1–2 RIR', 'Balanced seated press · 1–2 RIR', ['ex_machine_shoulder_press']),
            X('ex_lat_pulldown', 3, '8-12', '90 sn', '90s', 'Dirsekleri gövdeye indir · 1–2 RIR', 'Pull elbows smoothly downward · 1–2 RIR', ['ex_chin_up']),
            X('ex_cable_lateral_raise', 2, '12-15', '60 sn', '60s', 'Sabit gerilimle yan omuz · 1–2 RIR', 'Smooth tension side raise · 1–2 RIR', ['ex_db_lateral_raise']),
            X('ex_ez_bar_curl', 2, '10-12', '60 sn', '60s', 'Temiz form, sıfır sallanma · 1–2 RIR', 'Strict form, no swing · 1–2 RIR', ['ex_db_curl']),
            X('ex_rope_pushdown', 2, '10-12', '60 sn', '60s', 'Dirsekler sabit · 1–2 RIR', 'Elbows tucked · 1–2 RIR', ['ex_bar_pushdown'])
          ]
        },
        {
          id: 'd2',
          nameTr: 'Alt',
          nameEn: 'Lower',
          focusTr: 'Quad · Arka Zincir · Core',
          focusEn: 'Quads · Posterior · Core',
          exercises: [
            X('ex_barbell_back_squat', 3, '6-8', '2–3 dk', '2–3 min', 'Derinlik ve merkez kuvveti · 1–2 RIR', 'Consistent depth and brace · 1–2 RIR', ['ex_hack_squat', 'ex_leg_press']),
            X('ex_romanian_deadlift', 3, '8-10', '2 dk', '2 min', 'Sırt düz, kalçayı geriye it · 1–2 RIR', 'Flat back, push hips back · 1–2 RIR', ['ex_db_rdl']),
            X('ex_leg_extension', 3, '12-15', '60–90 sn', '60–90s', 'Üstte 1 sn sık · 1–2 RIR', 'Pause 1s at top · 1–2 RIR', ['ex_goblet_squat']),
            X('ex_seated_leg_curl', 3, '10-12', '60–90 sn', '60–90s', 'Kontrollü dönüş · 1–2 RIR', 'Controlled eccentric · 1–2 RIR', ['ex_lying_leg_curl']),
            X('ex_standing_calf_raise', 3, '12-15', '60 sn', '60s', 'Tam alt esneme · 1–2 RIR', 'Full bottom stretch · 1–2 RIR', ['ex_seated_calf_raise']),
            X('ex_cable_crunch', 2, '12-15', '60 sn', '60s', 'Karından bükül · 1–2 RIR', 'Flex from abs · 1–2 RIR', ['ex_machine_crunch'])
          ]
        },
        {
          id: 'd3',
          nameTr: 'Tüm Vücut',
          nameEn: 'Full Body',
          focusTr: 'İkinci Frekans · Dengeli',
          focusEn: '2nd Frequency · Balanced',
          exercises: [
            X('ex_leg_press', 3, '10-12', '2 dk', '2 min', 'Bel kalkmadan kontrollü in · 1–2 RIR', 'Controlled lower, hips seated · 1–2 RIR', ['ex_bulgarian_split_squat']),
            X('ex_incline_db_press', 3, '8-12', '90 sn', '90s', '30° eğimli tam ROM · 1–2 RIR', '30° incline full ROM · 1–2 RIR', ['ex_machine_chest_press']),
            X('ex_chest_supported_db_row', 3, '8-12', '90 sn', '90s', 'Göğsü pedde sabitle · 1–2 RIR', 'Stay braced on pad · 1–2 RIR', ['ex_seated_cable_row']),
            X('ex_face_pull', 3, '12-15', '60 sn', '60s', 'Arka omuz ve duruş dengesi · 1–2 RIR', 'Rear delt and posture · 1–2 RIR', ['ex_reverse_pec_deck']),
            X('ex_hammer_curl', 2, '10-12', '60 sn', '60s', 'Kontrollü nötr tutuş · 1–2 RIR', 'Controlled neutral curl · 1–2 RIR', ['ex_incline_db_curl']),
            X('ex_overhead_cable_ext', 2, '10-12', '60 sn', '60s', 'Uzun baş esnemesi · 1–2 RIR', 'Long-head stretch · 1–2 RIR', ['ex_overhead_db_ext'])
          ]
        }
      ]
    },
    {
      key: 'powerbuilding_4',
      recommended: false,
      youthFriendly: false,
      category: 'intermediate',
      level: 'advanced',
      daysPerWeek: 4,
      daysRange: [4, 4],
      durationMin: [60, 70],
      location: 'gym',
      equipment: 'full',
      goals: ['strength', 'hypertrophy'],
      nameTr: 'Powerbuilding (4 Gün)',
      nameEn: 'Powerbuilding (4 Days)',
      descTr: 'Ağır bileşik kuvvet bloklarıyla yüksek hacimli kas gelişimi günlerini birleştiren 4 günlük sistem.',
      descEn: '4-day hybrid pairing heavy compound strength work with dedicated hypertrophy sessions.',
      audienceTr: 'En az 1–2 yıl düzenli antrenman geçmişi olan, hem kuvvet hem hacim isteyen ileri sporcular.',
      audienceEn: 'Experienced lifters (1–2+ yrs) pursuing both maximal strength and muscle size.',
      equipmentListTr: 'Tam donanımlı salon (power rack, barbell, dambıl, kablo, bacak makineleri).',
      equipmentListEn: 'Full gym (power rack, barbells, dumbbells, cables, leg machines).',
      scheduleTr: 'Pazartesi (Kuvvet Üst) · Salı (Kuvvet Alt) · Perşembe (Hacim Üst) · Cuma (Hacim Alt).',
      scheduleEn: 'Monday (Power Upper) · Tuesday (Power Lower) · Thursday (Hypertrophy Upper) · Friday (Hypertrophy Lower).',
      progression: makeProgression('powerbuilding'),
      recoveryTr: 'Ağır bileşik günler sonrası 48 saat bölge toparlanması ve her 6–8 haftada 1 deload haftası önerilir.',
      recoveryEn: 'Allow 48h local recovery after heavy days and take a planned deload week every 6–8 weeks.',
      safetyNoteTr: SAFETY_GENERAL_TR,
      safetyNoteEn: SAFETY_GENERAL_EN,
      days: [
        {
          id: 'd1',
          nameTr: 'Kuvvet Üst',
          nameEn: 'Power Upper',
          focusTr: 'Ağır İtiş · Çekiş',
          focusEn: 'Heavy Push · Pull',
          exercises: [
            X('ex_barbell_bench_press', 4, '4-6', '3 dk', '3 min', 'Sıkı kurulum, patlayıcı ama kontrollü itiş · 1–2 RIR', 'Tight setup, smooth controlled drive · 1–2 RIR', ['ex_db_bench_press']),
            X('ex_barbell_row', 4, '6-8', '2–3 dk', '2–3 min', 'Gövde açısını koru · 1–2 RIR', 'Hold consistent torso angle · 1–2 RIR', ['ex_t_bar_row', 'ex_pendlay_row']),
            X('ex_barbell_ohp', 3, '6-8', '2–3 dk', '2–3 min', 'Kalça ve karın sıkı · 1–2 RIR', 'Glutes and abs braced · 1–2 RIR', ['ex_db_shoulder_press']),
            X('ex_chin_up', 3, '6-10', '2 dk', '2 min', 'Tam asılmadan çeneye çek · 1–2 RIR', 'Full hang to chin over bar · 1–2 RIR', ['ex_lat_pulldown', 'ex_assisted_pull_up']),
            X('ex_cable_lateral_raise', 2, '12-15', '60 sn', '60s', 'Omuz dengesi için kontrollü yan açış · 1–2 RIR', 'Controlled side delt volume · 1–2 RIR', ['ex_db_lateral_raise']),
            X('ex_ez_skull_crusher', 2, '8-12', '75 sn', '75s', 'Dirsekleri sabit tut · 1–2 RIR', 'Keep elbows aligned · 1–2 RIR', ['ex_rope_pushdown'])
          ]
        },
        {
          id: 'd2',
          nameTr: 'Kuvvet Alt',
          nameEn: 'Power Lower',
          focusTr: 'Ağır Squat · RDL',
          focusEn: 'Heavy Squat · RDL',
          exercises: [
            X('ex_barbell_back_squat', 4, '4-6', '3 dk', '3 min', 'Derin nefes ve merkez kilidi · 1–2 RIR', 'Strong brace and controlled drive · 1–2 RIR', ['ex_high_bar_squat', 'ex_hack_squat']),
            X('ex_romanian_deadlift', 3, '6-8', '2–3 dk', '2–3 min', 'Sırt düz, arka bacak gerginliği · 1–2 RIR', 'Flat spine, deep hamstring tension · 1–2 RIR', ['ex_db_rdl']),
            X('ex_leg_press', 3, '8-10', '2 dk', '2 min', 'Quad hacmi, kontrollü iniş · 1–2 RIR', 'Controlled quad volume · 1–2 RIR', ['ex_hack_squat']),
            X('ex_lying_leg_curl', 3, '10-12', '75 sn', '75s', 'Yavaş iniş, kalça sabit · 1–2 RIR', 'Slow eccentric, hips flat · 1–2 RIR', ['ex_seated_leg_curl']),
            X('ex_standing_calf_raise', 3, '10-12', '60 sn', '60s', 'Tam alt esneme · 1–2 RIR', 'Full bottom stretch · 1–2 RIR', ['ex_seated_calf_raise']),
            X('ex_cable_crunch', 2, '10-15', '60 sn', '60s', 'Ağırlıklı karın stabilitesi · 1–2 RIR', 'Loaded trunk flexion · 1–2 RIR', ['ex_hanging_leg_raise'])
          ]
        },
        {
          id: 'd3',
          nameTr: 'Hacim Üst',
          nameEn: 'Hypertrophy Upper',
          focusTr: 'Üst Vücut Hacim',
          focusEn: 'Upper Hypertrophy',
          exercises: [
            X('ex_incline_db_press', 3, '8-12', '90–120 sn', '90–120s', 'Uzun kas boyunda kontrollü iniş · 1–2 RIR', 'Deep stretched lower · 1–2 RIR', ['ex_incline_machine_press']),
            X('ex_seated_cable_row', 3, '10-12', '90 sn', '90s', 'İleri uzanıp geriye sık · 1–2 RIR', 'Full protraction and squeeze · 1–2 RIR', ['ex_chest_supported_db_row']),
            X('ex_machine_chest_press', 2, '10-12', '75 sn', '75s', 'Sabit eksende göğüs hacmi · 1–2 RIR', 'Stable chest volume · 1–2 RIR', ['ex_pec_deck_fly']),
            X('ex_lat_pulldown', 3, '10-12', '90 sn', '90s', 'Kanatları tam esnet · 1–2 RIR', 'Full lat stretch · 1–2 RIR', ['ex_close_grip_lat_pulldown']),
            X('ex_reverse_pec_deck', 3, '12-15', '60 sn', '60s', 'Arka omuz kontrolü · 1–2 RIR', 'Controlled rear delt fly · 1–2 RIR', ['ex_face_pull']),
            X('ex_incline_db_curl', 3, '10-12', '60 sn', '60s', 'Uzun baş esnemesi · 1–2 RIR', 'Deep biceps stretch · 1–2 RIR', ['ex_preacher_curl_machine']),
            X('ex_rope_pushdown', 3, '10-15', '60 sn', '60s', 'Dirsekler sabit · 1–2 RIR', 'Elbows fixed · 1–2 RIR', ['ex_overhead_cable_ext'])
          ]
        },
        {
          id: 'd4',
          nameTr: 'Hacim Alt',
          nameEn: 'Hypertrophy Lower',
          focusTr: 'Quad · Kalça · Hamstring',
          focusEn: 'Quads · Glutes · Hamstrings',
          exercises: [
            X('ex_hack_squat', 3, '8-12', '2 dk', '2 min', 'Kontrollü derinlik, quad odağı · 1–2 RIR', 'Deep controlled quad focus · 1–2 RIR', ['ex_leg_press']),
            X('ex_barbell_hip_thrust', 3, '8-12', '90–120 sn', '90–120s', 'Üstte kalçayı sık, bel nötr · 1–2 RIR', 'Full glute lockout, neutral spine · 1–2 RIR', ['ex_machine_hip_thrust']),
            X('ex_db_rdl', 2, '10-12', '90 sn', '90s', 'Düşük bel yorgunluğuyla arka bacak · 1–2 RIR', 'Smooth hamstring hinge · 1–2 RIR', ['ex_seated_leg_curl']),
            X('ex_bulgarian_split_squat', 2, '10-12', '90 sn', '90s', 'İki bacak eşit tekrar · 1–2 RIR', 'Equal reps per side · 1–2 RIR', ['ex_reverse_lunges']),
            X('ex_leg_extension', 2, '12-15', '60 sn', '60s', 'Üstte 1 sn dur · 1–2 RIR', '1s peak squeeze · 1–2 RIR', ['ex_goblet_squat']),
            X('ex_seated_calf_raise', 3, '12-15', '60 sn', '60s', 'Yavaş esneme · 1–2 RIR', 'Slow stretch pause · 1–2 RIR', ['ex_standing_calf_raise']),
            X('ex_hanging_leg_raise', 2, '10-15', '60 sn', '60s', 'Pelvisi kontrollü bük · 1–2 RIR', 'Controlled pelvic curl · 1–2 RIR', ['ex_hanging_knee_raise'])
          ]
        }
      ]
    },
    {
      key: 'ppl_ul_5',
      recommended: false,
      youthFriendly: false,
      category: 'intermediate',
      level: 'advanced',
      daysPerWeek: 5,
      daysRange: [5, 5],
      durationMin: [55, 65],
      location: 'gym',
      equipment: 'full',
      goals: ['hypertrophy', 'strength'],
      nameTr: 'PPL + Upper / Lower (5 Gün)',
      nameEn: 'PPL + Upper / Lower (5 Days)',
      descTr: 'Her kası haftada 2 kez hedefleyen, yüksek hacimli 5 günlük hibrit hipertrofi planı.',
      descEn: 'High-volume 5-day hybrid hitting every muscle group twice weekly for maximum efficiency.',
      audienceTr: 'Düzenli uyku, beslenme ve en az 1–2 yıl tecrübesi olan 5 günlük ileri sporcular.',
      audienceEn: 'Experienced lifters (1–2+ yrs) with strong recovery who can commit 5 days per week.',
      equipmentListTr: 'Tam donanımlı salon (barbell, dambıl, kablo, bacak ve üst vücut makineleri).',
      equipmentListEn: 'Full gym (barbells, dumbbells, cables, upper and lower machines).',
      scheduleTr: 'Pzt (İtiş) · Sal (Çekiş) · Çar (Bacak) · Cum (Üst) · Cmt (Alt).',
      scheduleEn: 'Mon (Push) · Tue (Pull) · Wed (Legs) · Fri (Upper) · Sat (Lower).',
      progression: makeProgression('intermediate'),
      recoveryTr: 'Hacim yüksek olduğundan Perşembe ve Pazar günleri aktif dinlenmeye ayır; her 6–8 haftada deload yap.',
      recoveryEn: 'Keep Thursday and Sunday for recovery, and plan a deload week every 6–8 weeks.',
      safetyNoteTr: SAFETY_GENERAL_TR,
      safetyNoteEn: SAFETY_GENERAL_EN,
      days: [
        {
          id: 'd1',
          nameTr: 'İtiş',
          nameEn: 'Push',
          focusTr: 'Göğüs · Omuz · Triceps',
          focusEn: 'Chest · Shoulders · Triceps',
          exercises: [
            X('ex_barbell_bench_press', 3, '6-8', '2–3 dk', '2–3 min', 'Stabil kurulum, kontrollü iniş · 1–2 RIR', 'Stable setup, controlled touch · 1–2 RIR', ['ex_db_bench_press']),
            X('ex_incline_db_press', 3, '8-12', '90 sn', '90s', '30° açı, tam esneme · 1–2 RIR', '30° incline, deep stretch · 1–2 RIR', ['ex_incline_machine_press']),
            X('ex_pec_deck_fly', 2, '12-15', '60 sn', '60s', 'Sabit gerilim · 1–2 RIR', 'Constant tension arc · 1–2 RIR', ['ex_cable_crossover']),
            X('ex_db_shoulder_press', 3, '8-12', '90 sn', '90s', 'Oturarak dengeli press · 1–2 RIR', 'Controlled seated press · 1–2 RIR', ['ex_machine_shoulder_press']),
            X('ex_cable_lateral_raise', 3, '12-15', '60 sn', '60s', 'Yan omuz sabit gerginlik · 1–2 RIR', 'Constant side delt tension · 1–2 RIR', ['ex_db_lateral_raise']),
            X('ex_rope_pushdown', 3, '10-15', '60 sn', '60s', 'Dirsekler sabit · 1–2 RIR', 'Elbows tucked · 1–2 RIR', ['ex_bar_pushdown'])
          ]
        },
        {
          id: 'd2',
          nameTr: 'Çekiş',
          nameEn: 'Pull',
          focusTr: 'Sırt · Arka Omuz · Biceps',
          focusEn: 'Back · Rear Delts · Biceps',
          exercises: [
            X('ex_pull_up', 3, '6-10', '2 dk', '2 min', 'Tam asılmadan göğse doğru çek · 1–2 RIR', 'Full hang, chest to bar intent · 1–2 RIR', ['ex_lat_pulldown', 'ex_assisted_pull_up']),
            X('ex_barbell_row', 3, '6-10', '2 dk', '2 min', 'Sırt nötr, gövde açısı sabit · 1–2 RIR', 'Neutral spine, fixed angle · 1–2 RIR', ['ex_t_bar_row']),
            X('ex_seated_cable_row', 3, '10-12', '90 sn', '90s', 'İleri esneme, üstte sık · 1–2 RIR', 'Stretch forward, squeeze back · 1–2 RIR', ['ex_chest_supported_db_row']),
            X('ex_reverse_pec_deck', 3, '12-15', '60 sn', '60s', 'Arka omuz kontrolü · 1–2 RIR', 'Rear delt control · 1–2 RIR', ['ex_face_pull']),
            X('ex_incline_db_curl', 3, '10-12', '60 sn', '60s', 'Uzun baş esnemesi · 1–2 RIR', 'Full stretched position · 1–2 RIR', ['ex_ez_bar_curl']),
            X('ex_hammer_curl', 2, '10-12', '60 sn', '60s', 'Temiz nötr tutuş · 1–2 RIR', 'Strict neutral curl · 1–2 RIR', ['ex_rope_hammer_curl'])
          ]
        },
        {
          id: 'd3',
          nameTr: 'Bacak',
          nameEn: 'Legs',
          focusTr: 'Quad · Hamstring · Kalf',
          focusEn: 'Quads · Hamstrings · Calves',
          exercises: [
            X('ex_barbell_back_squat', 3, '6-8', '2–3 dk', '2–3 min', 'Derinlik ve merkez kilidi · 1–2 RIR', 'Solid depth and brace · 1–2 RIR', ['ex_hack_squat']),
            X('ex_romanian_deadlift', 3, '8-10', '2 dk', '2 min', 'Arka bacak gerginliği · 1–2 RIR', 'Deep hamstring hinge · 1–2 RIR', ['ex_db_rdl']),
            X('ex_leg_press', 3, '10-12', '90–120 sn', '90–120s', 'Kontrollü iniş · 1–2 RIR', 'Controlled descent · 1–2 RIR', ['ex_bulgarian_split_squat']),
            X('ex_seated_leg_curl', 3, '10-12', '60–90 sn', '60–90s', 'Yavaş dönüş · 1–2 RIR', 'Slow eccentric · 1–2 RIR', ['ex_lying_leg_curl']),
            X('ex_standing_calf_raise', 3, '12-15', '60 sn', '60s', 'Tam esneme · 1–2 RIR', 'Full stretch pause · 1–2 RIR', ['ex_seated_calf_raise'])
          ]
        },
        {
          id: 'd4',
          nameTr: 'Üst',
          nameEn: 'Upper',
          focusTr: 'Dengeli Üst Hacim',
          focusEn: 'Balanced Upper Volume',
          exercises: [
            X('ex_machine_chest_press', 3, '8-12', '90 sn', '90s', 'İkinci göğüs frekansı · 1–2 RIR', 'Second chest session · 1–2 RIR', ['ex_db_bench_press']),
            X('ex_chest_supported_db_row', 3, '8-12', '90 sn', '90s', 'Göğsü pedde tut · 1–2 RIR', 'Stay glued to pad · 1–2 RIR', ['ex_machine_row']),
            X('ex_close_grip_lat_pulldown', 3, '10-12', '90 sn', '90s', 'Tam kanat esnemesi · 1–2 RIR', 'Full lat stretch · 1–2 RIR', ['ex_lat_pulldown']),
            X('ex_db_lateral_raise', 3, '12-15', '60 sn', '60s', 'Sallanmadan yana aç · 1–2 RIR', 'Zero swing side raise · 1–2 RIR', ['ex_machine_lateral_raise']),
            X('ex_preacher_curl_machine', 2, '10-12', '60 sn', '60s', 'Kontrollü biceps izolasyonu · 1–2 RIR', 'Controlled curl · 1–2 RIR', ['ex_cable_curl']),
            X('ex_overhead_cable_ext', 3, '10-12', '60 sn', '60s', 'Triceps uzun baş · 1–2 RIR', 'Overhead stretch · 1–2 RIR', ['ex_overhead_db_ext'])
          ]
        },
        {
          id: 'd5',
          nameTr: 'Alt',
          nameEn: 'Lower',
          focusTr: 'Glute · Quad · Core',
          focusEn: 'Glutes · Quads · Core',
          exercises: [
            X('ex_hack_squat', 3, '8-12', '2 dk', '2 min', 'İkinci quad odağı · 1–2 RIR', 'Second quad focus · 1–2 RIR', ['ex_leg_press']),
            X('ex_barbell_hip_thrust', 3, '8-12', '90–120 sn', '90–120s', 'Üstte 1 sn kalça sıkışı · 1–2 RIR', '1s glute lockout · 1–2 RIR', ['ex_machine_hip_thrust']),
            X('ex_lying_leg_curl', 3, '10-12', '60–90 sn', '60–90s', 'Kalça sabit · 1–2 RIR', 'Hips pinned · 1–2 RIR', ['ex_seated_leg_curl']),
            X('ex_leg_extension', 2, '12-15', '60 sn', '60s', 'Tepe sıkış · 1–2 RIR', 'Peak contraction · 1–2 RIR', ['ex_bulgarian_split_squat']),
            X('ex_seated_calf_raise', 3, '12-15', '60 sn', '60s', 'Yavaş alt bekleme · 1–2 RIR', 'Slow stretch pause · 1–2 RIR', ['ex_standing_calf_raise']),
            X('ex_cable_crunch', 3, '12-15', '60 sn', '60s', 'Kontrollü karın · 1–2 RIR', 'Controlled trunk flexion · 1–2 RIR', ['ex_hanging_knee_raise'])
          ]
        }
      ]
    },

    // ==================== SPECIALIZED (4) ====================
    {
      key: 'arm_shoulder',
      recommended: false,
      youthFriendly: false,
      category: 'specialized',
      level: 'intermediate',
      daysPerWeek: 3,
      daysRange: [3, 3],
      durationMin: [50, 60],
      location: 'gym',
      equipment: 'full',
      goals: ['hypertrophy'],
      nameTr: 'Kol & Omuz Odaklı',
      nameEn: 'Arm & Shoulder Focus',
      descTr: 'Biceps, triceps ve yan/arka omuzu önceliklendirirken alt vücut dengesini koruyan 3 günlük plan.',
      descEn: '3-day specialization prioritizing arms and side/rear delts while keeping lower-body balance.',
      audienceTr: 'Temel gelişimini tamamlamış ve kol/omuz hacmine ekstra öncelik vermek isteyenler.',
      audienceEn: 'Intermediate lifters seeking extra arm and shoulder volume without neglecting legs.',
      equipmentListTr: 'Tam donanımlı salon (kablo, dambıl, EZ bar, temel makineler).',
      equipmentListEn: 'Full gym (cables, dumbbells, EZ bar, basic machines).',
      scheduleTr: 'Pazartesi (Gün 1) · Çarşamba (Gün 2) · Cuma (Gün 3).',
      scheduleEn: 'Monday (Day 1) · Wednesday (Day 2) · Friday (Day 3).',
      progression: makeProgression('intermediate'),
      recoveryTr: 'Küçük kas grupları yüksek sıklıkla çalıştığı için setleri 1–2 RIR ile kontrollü tut.',
      recoveryEn: 'Because arms and delts get high frequency, keep working sets controlled at 1–2 RIR.',
      safetyNoteTr: SAFETY_GENERAL_TR,
      safetyNoteEn: SAFETY_GENERAL_EN,
      days: [
        {
          id: 'd1',
          nameTr: 'Gün 1',
          nameEn: 'Day 1',
          focusTr: 'Omuz · Biceps · Bacak',
          focusEn: 'Shoulders · Biceps · Legs',
          exercises: [
            X('ex_machine_shoulder_press', 3, '8-10', '90–120 sn', '90–120s', 'Kontrollü itiş, boyun rahat · 1–2 RIR', 'Controlled press, relaxed neck · 1–2 RIR', ['ex_db_shoulder_press']),
            X('ex_db_bench_press', 2, '8-12', '90 sn', '90s', 'Göğüs koruma hacmi · 1–2 RIR', 'Chest maintenance volume · 1–2 RIR', ['ex_machine_chest_press']),
            X('ex_seated_cable_row', 3, '8-12', '90 sn', '90s', 'Gövde dik, kürek kemiklerini sık · 1–2 RIR', 'Tall torso, squeeze blades · 1–2 RIR', ['ex_chest_supported_db_row']),
            X('ex_cable_lateral_raise', 3, '12-15', '60 sn', '60s', 'Sabit gerilimle yan omuz · 1–2 RIR', 'Steady tension side raise · 1–2 RIR', ['ex_db_lateral_raise']),
            X('ex_preacher_curl_machine', 3, '10-12', '60 sn', '60s', 'Ped üzerinde tam kontrol · 1–2 RIR', 'Strict arm control on pad · 1–2 RIR', ['ex_ez_bar_curl']),
            X('ex_leg_press', 3, '8-12', '2 dk', '2 min', 'Alt vücut dengesi için kontrollü · 1–2 RIR', 'Controlled lower-body work · 1–2 RIR', ['ex_goblet_squat']),
            X('ex_cable_crunch', 2, '12-15', '60 sn', '60s', 'Karından kontrollü bükül · 1–2 RIR', 'Controlled abs crunch · 1–2 RIR', ['ex_machine_crunch'])
          ]
        },
        {
          id: 'd2',
          nameTr: 'Gün 2',
          nameEn: 'Day 2',
          focusTr: 'Çekiş · Kol · Arka Omuz',
          focusEn: 'Pull · Arms · Rear Delts',
          exercises: [
            X('ex_chin_up', 3, '6-10', '90–120 sn', '90–120s', 'Sırt ve biceps ortak çalışır · 1–2 RIR', 'Back and biceps combo · 1–2 RIR', ['ex_underhand_lat_pulldown', 'ex_lat_pulldown']),
            X('ex_db_shoulder_press', 2, '8-12', '90 sn', '90s', 'Oturarak dengeli press · 1–2 RIR', 'Balanced seated press · 1–2 RIR', ['ex_machine_shoulder_press']),
            X('ex_incline_db_curl', 3, '10-12', '60 sn', '60s', 'Dirsekler geride, tam esneme · 1–2 RIR', 'Elbows back, full stretch · 1–2 RIR', ['ex_db_curl']),
            X('ex_overhead_cable_ext', 3, '10-12', '60 sn', '60s', 'Uzun baş esnemesi · 1–2 RIR', 'Overhead long-head stretch · 1–2 RIR', ['ex_overhead_db_ext']),
            X('ex_face_pull', 3, '12-15', '60 sn', '60s', 'Dirsekler yüksek, kontrollü · 1–2 RIR', 'High elbows, controlled pull · 1–2 RIR', ['ex_reverse_pec_deck']),
            X('ex_seated_leg_curl', 3, '10-12', '60–90 sn', '60–90s', 'Arka bacak dengesi · 1–2 RIR', 'Hamstring balance · 1–2 RIR', ['ex_lying_leg_curl'])
          ]
        },
        {
          id: 'd3',
          nameTr: 'Gün 3',
          nameEn: 'Day 3',
          focusTr: 'Yan Omuz · Triceps · Ön Kol',
          focusEn: 'Side Delt · Triceps · Forearms',
          exercises: [
            X('ex_cable_lateral_raise', 3, '12-15', '60 sn', '60s', 'Taze başlangıç, yavaş iniş · 1–2 RIR', 'Start fresh, slow eccentric · 1–2 RIR', ['ex_db_lateral_raise']),
            X('ex_triceps_dips', 2, '8-12', '90 sn', '90s', 'Omuzları rahat tutarak kontrollü in · 1–2 RIR', 'Controlled depth, calm shoulders · 1–2 RIR', ['ex_close_grip_bench', 'ex_machine_chest_press']),
            X('ex_lat_pulldown', 2, '10-12', '90 sn', '90s', 'Sırt denge hacmi · 1–2 RIR', 'Balanced back volume · 1–2 RIR', ['ex_seated_cable_row']),
            X('ex_single_arm_oh_db_ext', 2, '10-12', '60 sn', '60s', 'Tek kol eşit kontrol · 1–2 RIR', 'Equal control each arm · 1–2 RIR', ['ex_rope_pushdown']),
            X('ex_rope_pushdown', 2, '10-15', '60 sn', '60s', 'Dirsekleri sabitle · 1–2 RIR', 'Pin elbows at sides · 1–2 RIR', ['ex_bar_pushdown']),
            X('ex_cable_rear_delt_fly', 3, '12-15', '60 sn', '60s', 'Arka omuz izolasyonu · 1–2 RIR', 'Rear delt isolation · 1–2 RIR', ['ex_reverse_pec_deck']),
            X('ex_db_rdl', 2, '8-12', '90 sn', '90s', 'Arka zincir koruma hacmi · 1–2 RIR', 'Posterior chain maintenance · 1–2 RIR', ['ex_romanian_deadlift']),
            X('ex_reverse_barbell_curl', 2, '10-12', '60 sn', '60s', 'Ön kol ve bilek kuvveti · 1–2 RIR', 'Forearm and wrist strength · 1–2 RIR', ['ex_hammer_curl'])
          ]
        }
      ]
    },
    {
      key: 'lower_body_focus',
      recommended: false,
      youthFriendly: false,
      category: 'specialized',
      level: 'intermediate',
      daysPerWeek: 4,
      daysRange: [4, 4],
      durationMin: [50, 60],
      location: 'gym',
      equipment: 'full',
      goals: ['hypertrophy', 'strength'],
      nameTr: 'Alt Vücut Odaklı',
      nameEn: 'Lower Body Focus',
      descTr: 'Ön bacak, arka bacak ve kalçayı önceliklendiren, üst vücut dengesini koruyan 4 günlük plan.',
      descEn: '4-day lower-body specialization targeting quads, hamstrings, and glutes with upper balance.',
      audienceTr: 'Alt vücut ve kalça gelişimine ekstra odaklanmak isteyen orta düzey sporcular.',
      audienceEn: 'Intermediate lifters prioritizing quad, hamstring, and glute development.',
      equipmentListTr: 'Tam donanımlı salon (barbell, dambıl, kalça ve bacak makineleri).',
      equipmentListEn: 'Full gym (barbells, dumbbells, glute and leg machines).',
      scheduleTr: 'Pazartesi (Alt 1) · Salı (Üst) · Perşembe (Alt 2) · Cumartesi (Alt 3).',
      scheduleEn: 'Monday (Lower 1) · Tuesday (Upper) · Thursday (Lower 2) · Saturday (Lower 3).',
      progression: makeProgression('intermediate'),
      recoveryTr: 'Üç bacak günü arasında mutlaka dinlenme günü bırak; uyku ve karbonhidrat alımını ihmal etme.',
      recoveryEn: 'Keep rest days between lower sessions and prioritize sleep and carbohydrate intake.',
      safetyNoteTr: SAFETY_GENERAL_TR,
      safetyNoteEn: SAFETY_GENERAL_EN,
      days: [
        {
          id: 'd1',
          nameTr: 'Alt 1',
          nameEn: 'Lower 1',
          focusTr: 'Quad · Kalf',
          focusEn: 'Quads · Calves',
          exercises: [
            X('ex_barbell_back_squat', 3, '6-8', '2–3 dk', '2–3 min', 'Kontrollü derinlik · 1–2 RIR', 'Controlled depth · 1–2 RIR', ['ex_hack_squat']),
            X('ex_leg_press', 3, '10-12', '2 dk', '2 min', 'Kalça pedde sabit · 1–2 RIR', 'Hips stay planted · 1–2 RIR', ['ex_goblet_squat']),
            X('ex_leg_extension', 3, '12-15', '60–90 sn', '60–90s', 'Üstte 1 sn dur · 1–2 RIR', '1s hold at top · 1–2 RIR', ['ex_hack_squat']),
            X('ex_seated_leg_curl', 3, '10-12', '60–90 sn', '60–90s', 'Yavaş dönüş · 1–2 RIR', 'Slow eccentric · 1–2 RIR', ['ex_lying_leg_curl']),
            X('ex_standing_calf_raise', 3, '12-15', '60 sn', '60s', 'Tam alt esneme · 1–2 RIR', 'Full bottom stretch · 1–2 RIR', ['ex_seated_calf_raise'])
          ]
        },
        {
          id: 'd2',
          nameTr: 'Üst',
          nameEn: 'Upper',
          focusTr: 'Dengeli Üst Koruma',
          focusEn: 'Balanced Upper',
          exercises: [
            X('ex_db_bench_press', 3, '8-12', '90 sn', '90s', 'Kontrollü press · 1–2 RIR', 'Controlled press · 1–2 RIR', ['ex_machine_chest_press']),
            X('ex_lat_pulldown', 3, '8-12', '90 sn', '90s', 'Geniş ve temiz çekiş · 1–2 RIR', 'Clean full pull · 1–2 RIR', ['ex_pull_up']),
            X('ex_seated_cable_row', 3, '8-12', '90 sn', '90s', 'Kürek kemiklerini sık · 1–2 RIR', 'Squeeze shoulder blades · 1–2 RIR', ['ex_chest_supported_db_row']),
            X('ex_db_shoulder_press', 2, '8-12', '90 sn', '90s', 'Dengeli omuz itiş · 1–2 RIR', 'Balanced shoulder press · 1–2 RIR', ['ex_machine_shoulder_press']),
            X('ex_cable_lateral_raise', 2, '12-15', '60 sn', '60s', 'Sabit gerilim · 1–2 RIR', 'Steady tension · 1–2 RIR', ['ex_db_lateral_raise']),
            X('ex_rope_pushdown', 2, '10-12', '60 sn', '60s', 'Dirsek sabit · 1–2 RIR', 'Elbows fixed · 1–2 RIR', ['ex_bar_pushdown'])
          ]
        },
        {
          id: 'd3',
          nameTr: 'Alt 2',
          nameEn: 'Lower 2',
          focusTr: 'Kalça · Arka Bacak',
          focusEn: 'Glutes · Hamstrings',
          exercises: [
            X('ex_barbell_hip_thrust', 4, '8-12', '90–120 sn', '90–120s', 'Üstte kalçayı tam sık · 1–2 RIR', 'Full glute lockout · 1–2 RIR', ['ex_machine_hip_thrust']),
            X('ex_romanian_deadlift', 3, '8-10', '2 dk', '2 min', 'Kalça menteşesi · 1–2 RIR', 'Clean hip hinge · 1–2 RIR', ['ex_db_rdl']),
            X('ex_lying_leg_curl', 3, '10-12', '60–90 sn', '60–90s', 'Kalça sabit · 1–2 RIR', 'Hips pinned · 1–2 RIR', ['ex_seated_leg_curl']),
            X('ex_hip_abductor', 3, '12-15', '60 sn', '60s', 'Dış kalça kontrolü · 1–2 RIR', 'Controlled abduction · 1–2 RIR', ['ex_cable_glute_kickback']),
            X('ex_cable_crunch', 3, '12-15', '60 sn', '60s', 'Karından bükül · 1–2 RIR', 'Flex through abs · 1–2 RIR', ['ex_hanging_knee_raise'])
          ]
        },
        {
          id: 'd4',
          nameTr: 'Alt 3',
          nameEn: 'Lower 3',
          focusTr: 'Tek Bacak · Adductor',
          focusEn: 'Unilateral · Glutes',
          exercises: [
            X('ex_bulgarian_split_squat', 3, '8-12', '90 sn', '90s', 'İki bacak eşit tekrar · 1–2 RIR', 'Match reps per side · 1–2 RIR', ['ex_reverse_lunges']),
            X('ex_hack_squat', 2, '10-12', '2 dk', '2 min', 'Kontrollü derinlik · 1–2 RIR', 'Controlled depth · 1–2 RIR', ['ex_leg_press']),
            X('ex_db_rdl', 3, '10-12', '90 sn', '90s', 'Akıcı arka bacak gerilimi · 1–2 RIR', 'Smooth hamstring stretch · 1–2 RIR', ['ex_seated_leg_curl']),
            X('ex_hip_adductor', 2, '12-15', '60 sn', '60s', 'İç bacak kontrolü · 1–2 RIR', 'Controlled inner thigh · 1–2 RIR', ['ex_db_sumo_squat']),
            X('ex_seated_calf_raise', 3, '12-15', '60 sn', '60s', 'Altta 1 sn bekle · 1–2 RIR', '1s bottom pause · 1–2 RIR', ['ex_standing_calf_raise']),
            X('ex_face_pull', 2, '12-15', '60 sn', '60s', 'Duruş ve üst sırt dengesi · 1–2 RIR', 'Upper back balance · 1–2 RIR', ['ex_reverse_pec_deck'])
          ]
        }
      ]
    },
    {
      key: 'back_shoulder_focus',
      recommended: false,
      youthFriendly: false,
      category: 'specialized',
      level: 'intermediate',
      daysPerWeek: 4,
      daysRange: [4, 4],
      durationMin: [50, 60],
      location: 'gym',
      equipment: 'full',
      goals: ['hypertrophy', 'strength'],
      nameTr: 'Sırt & Omuz Odaklı',
      nameEn: 'Back & Shoulder Focus',
      descTr: 'Geniş sırt, güçlü üst sırt ve üç boyutlu omuz gelişimine odaklı 4 günlük dengeli plan.',
      descEn: '4-day specialization emphasizing upper/mid back width and balanced 3D delts.',
      audienceTr: 'V-üçgen duruş, sırt kalınlığı ve yan/arka omuz gelişimine öncelik vermek isteyenler.',
      audienceEn: 'Intermediate lifters prioritizing back width, thickness, and shoulder framing.',
      equipmentListTr: 'Tam donanımlı salon (barbell, dambıl, kablo, temel bacak makineleri).',
      equipmentListEn: 'Full gym (barbells, dumbbells, cables, core leg machines).',
      scheduleTr: 'Pazartesi (Sırt 1) · Salı (İtiş & Yan Omuz) · Perşembe (Bacak) · Cumartesi (Sırt 2 & Omuz).',
      scheduleEn: 'Monday (Back 1) · Tuesday (Push & Side Delt) · Thursday (Legs) · Saturday (Back 2 & Delts).',
      progression: makeProgression('intermediate'),
      recoveryTr: 'Çekiş hacmi yüksek olduğundan kavrama yorgunluğunda kayış (strap) kullanımı sırt odağını artırır.',
      recoveryEn: 'Because pulling volume is elevated, straps can help focus fatigue on the back rather than grip.',
      safetyNoteTr: SAFETY_GENERAL_TR,
      safetyNoteEn: SAFETY_GENERAL_EN,
      days: [
        {
          id: 'd1',
          nameTr: 'Sırt 1',
          nameEn: 'Back 1',
          focusTr: 'Genişlik · Arka Omuz',
          focusEn: 'Width · Rear Delts',
          exercises: [
            X('ex_pull_up', 3, '6-10', '2 dk', '2 min', 'Tam asılmadan kontrollü çek · 1–2 RIR', 'Full hang to controlled pull · 1–2 RIR', ['ex_lat_pulldown', 'ex_assisted_pull_up']),
            X('ex_chest_supported_db_row', 3, '8-12', '90 sn', '90s', 'Göğüs pedde, üstte 1 sn sık · 1–2 RIR', 'Chest braced, 1s squeeze · 1–2 RIR', ['ex_seated_cable_row']),
            X('ex_straight_arm_pulldown', 3, '12-15', '60–90 sn', '60–90s', 'Kanatları uzun boyda hissederek çek · 1–2 RIR', 'Keep lats loaded smoothly · 1–2 RIR', ['ex_close_grip_lat_pulldown']),
            X('ex_reverse_pec_deck', 3, '12-15', '60 sn', '60s', 'Arka omuz izolasyonu · 1–2 RIR', 'Rear delt isolation · 1–2 RIR', ['ex_face_pull']),
            X('ex_incline_db_curl', 2, '10-12', '60 sn', '60s', 'Biceps denge çalışması · 1–2 RIR', 'Biceps balance work · 1–2 RIR', ['ex_ez_bar_curl'])
          ]
        },
        {
          id: 'd2',
          nameTr: 'İtiş & Omuz',
          nameEn: 'Push & Delts',
          focusTr: 'Göğüs · Ön & Yan Omuz',
          focusEn: 'Chest · Front & Side Delts',
          exercises: [
            X('ex_incline_db_press', 3, '8-12', '90–120 sn', '90–120s', '30° açı, tam esneme · 1–2 RIR', '30° bench, full stretch · 1–2 RIR', ['ex_barbell_bench_press']),
            X('ex_db_shoulder_press', 3, '8-12', '90–120 sn', '90–120s', 'Oturarak dengeli press · 1–2 RIR', 'Balanced seated press · 1–2 RIR', ['ex_machine_shoulder_press']),
            X('ex_pec_deck_fly', 2, '10-15', '60–90 sn', '60–90s', 'Göğüs koruma hacmi · 1–2 RIR', 'Chest maintenance arc · 1–2 RIR', ['ex_cable_crossover']),
            X('ex_cable_lateral_raise', 4, '12-15', '60 sn', '60s', 'Sabit gerilimle yan omuz · 1–2 RIR', 'Constant tension side delt · 1–2 RIR', ['ex_db_lateral_raise']),
            X('ex_rope_pushdown', 3, '10-12', '60 sn', '60s', 'Dirsek sabit · 1–2 RIR', 'Elbows fixed · 1–2 RIR', ['ex_overhead_cable_ext'])
          ]
        },
        {
          id: 'd3',
          nameTr: 'Bacak',
          nameEn: 'Legs',
          focusTr: 'Tam Alt Vücut',
          focusEn: 'Complete Lower Body',
          exercises: [
            X('ex_leg_press', 3, '8-12', '2 dk', '2 min', 'Kontrollü derinlik · 1–2 RIR', 'Controlled depth · 1–2 RIR', ['ex_barbell_back_squat']),
            X('ex_romanian_deadlift', 3, '8-10', '2 dk', '2 min', 'Arka zincir gücü · 1–2 RIR', 'Posterior chain strength · 1–2 RIR', ['ex_db_rdl']),
            X('ex_leg_extension', 2, '12-15', '60 sn', '60s', 'Tepe sıkış · 1–2 RIR', 'Peak squeeze · 1–2 RIR', ['ex_goblet_squat']),
            X('ex_seated_leg_curl', 3, '10-12', '60–90 sn', '60–90s', 'Yavaş dönüş · 1–2 RIR', 'Slow eccentric · 1–2 RIR', ['ex_lying_leg_curl']),
            X('ex_standing_calf_raise', 3, '12-15', '60 sn', '60s', 'Tam esneme · 1–2 RIR', 'Full stretch · 1–2 RIR', ['ex_seated_calf_raise']),
            X('ex_cable_crunch', 2, '12-15', '60 sn', '60s', 'Karından bükül · 1–2 RIR', 'Flex from abs · 1–2 RIR', ['ex_hanging_knee_raise'])
          ]
        },
        {
          id: 'd4',
          nameTr: 'Sırt 2 & Omuz',
          nameEn: 'Back 2 & Delts',
          focusTr: 'Kalınlık · Yan/Arka Omuz',
          focusEn: 'Thickness · Side/Rear Delts',
          exercises: [
            X('ex_barbell_row', 3, '8-10', '2 dk', '2 min', 'Sırt nötr, dengeli çekiş · 1–2 RIR', 'Neutral spine, balanced pull · 1–2 RIR', ['ex_t_bar_row', 'ex_machine_row']),
            X('ex_single_arm_cable_row', 3, '10-12', '90 sn', '90s', 'Her kol eşit tekrar · 1–2 RIR', 'Match reps both arms · 1–2 RIR', ['ex_one_arm_db_row']),
            X('ex_db_shrug', 2, '10-15', '60–90 sn', '60–90s', 'Üstte 1 sn bekle, boynu öne atma · 1–2 RIR', 'Hold 1s at top, neutral neck · 1–2 RIR', ['ex_barbell_shrug']),
            X('ex_db_lateral_raise', 3, '12-15', '60 sn', '60s', 'Gövde sabit, yan omuz · 1–2 RIR', 'Torso quiet, side delts · 1–2 RIR', ['ex_machine_lateral_raise']),
            X('ex_face_pull', 3, '12-15', '60 sn', '60s', 'Dirsekler dışa, kontrollü · 1–2 RIR', 'Elbows wide, smooth pull · 1–2 RIR', ['ex_cable_rear_delt_fly']),
            X('ex_hammer_curl', 2, '10-12', '60 sn', '60s', 'Ön kol ve biceps · 1–2 RIR', 'Forearm and biceps · 1–2 RIR', ['ex_rope_hammer_curl'])
          ]
        }
      ]
    },
    {
      key: 'calisthenics_beginner',
      recommended: false,
      youthFriendly: false,
      category: 'specialized',
      level: 'beginner',
      daysPerWeek: 3,
      daysRange: [3, 3],
      durationMin: [40, 50],
      location: 'both',
      equipment: 'calisthenics',
      goals: ['strength', 'technique', 'conditioning'],
      nameTr: 'Calisthenics Başlangıç',
      nameEn: 'Calisthenics Beginner',
      descTr: 'Barfiks demiri ve paralel bar ile vücut ağırlığı kuvveti kazandıran 3 günlük sistem.',
      descEn: '3-day bodyweight strength progression using pull-up and dip bars.',
      audienceTr: 'Vücut ağırlığında ustalaşmak isteyen ve barfiks/paralel bar erişimi olan sporcular.',
      audienceEn: 'Lifters building bodyweight mastery with access to pull-up and dip bars.',
      equipmentListTr: 'Barfiks demiri ve paralel bar/dips istasyonu (park veya salon).',
      equipmentListEn: 'Pull-up bar and parallel dip bars (park or gym).',
      scheduleTr: 'Pazartesi (Gün A) · Çarşamba (Gün B) · Cuma (Gün C).',
      scheduleEn: 'Monday (Day A) · Wednesday (Day B) · Friday (Day C).',
      progression: makeProgression('beginner'),
      recoveryTr: 'Tekrar sayısı arttıkça iniş süresini yavaşlatabilir veya daha zor açı varyasyonlarına geçebilirsin.',
      recoveryEn: 'Progress by adding clean reps, slowing the lowering phase, or advancing leverage angles.',
      safetyNoteTr: SAFETY_GENERAL_TR,
      safetyNoteEn: SAFETY_GENERAL_EN,
      days: [
        {
          id: 'd1',
          nameTr: 'Gün A',
          nameEn: 'Day A',
          focusTr: 'Barfiks · İtiş · Core',
          focusEn: 'Pull-Up · Push · Core',
          exercises: [
            X('ex_pull_up', 3, '4-8', '2 dk', '2 min', 'Zorlanırsan kontrollü negatif veya bant kullan · 2 RIR', 'Use controlled negatives or band if needed · 2 RIR', ['ex_inverted_row', 'ex_chin_up']),
            X('ex_push_up', 3, '8-15', '90 sn', '90s', 'Gövde düz, göğüs yere yakın · 2 RIR', 'Straight line, chest close to floor · 2 RIR', ['ex_incline_push_up', 'ex_decline_push_up']),
            X('ex_bodyweight_squat', 3, '12-18', '90 sn', '90s', 'Yavaş iniş, tam derinlik · 2 RIR', 'Slow lowering, full depth · 2 RIR', ['ex_bodyweight_split_squat']),
            X('ex_inverted_row', 2, '8-12', '90 sn', '90s', 'Vücudu düz tutup göğsü bara çek · 2 RIR', 'Rigid body, pull chest to bar · 2 RIR', ['ex_pull_up']),
            X('ex_hollow_body_hold', 2, '20-35s', '60 sn', '60s', 'Alt sırtı yere yapıştır, nefes al', 'Press lower back down, breathe', ['ex_plank'])
          ]
        },
        {
          id: 'd2',
          nameTr: 'Gün B',
          nameEn: 'Day B',
          focusTr: 'Dips · Tek Bacak · Omuz',
          focusEn: 'Dips · Single-Leg · Shoulders',
          exercises: [
            X('ex_triceps_dips', 3, '6-10', '2 dk', '2 min', 'Omuzları rahat tut, kontrollü in · 2 RIR', 'Calm shoulders, controlled lower · 2 RIR', ['ex_diamond_push_up', 'ex_bench_dips']),
            X('ex_chin_up', 3, '4-8', '2 dk', '2 min', 'Ters tutuş, sallanmadan çek · 2 RIR', 'Underhand grip, smooth pull · 2 RIR', ['ex_inverted_row']),
            X('ex_bodyweight_split_squat', 3, '10-12', '90 sn', '90s', 'Her bacak eşit tekrar · 2 RIR', 'Equal reps each leg · 2 RIR', ['ex_bodyweight_reverse_lunge']),
            X('ex_pike_push_up', 2, '6-10', '90 sn', '90s', 'Kalça yukarıda, omuz kuvveti · 2 RIR', 'Hips high, shoulder-focused press · 2 RIR', ['ex_decline_push_up']),
            X('ex_hanging_knee_raise', 3, '8-15', '60 sn', '60s', 'Barda sallanmadan dizleri bük · 2 RIR', 'Avoid swinging, tuck pelvis up · 2 RIR', ['ex_lying_leg_raise'])
          ]
        },
        {
          id: 'd3',
          nameTr: 'Gün C',
          nameEn: 'Day C',
          focusTr: 'Tüm Vücut Kontrol',
          focusEn: 'Full-Body Control',
          exercises: [
            X('ex_decline_push_up', 3, '8-12', '90 sn', '90s', 'Ayaklar yüksekte, üst göğüs kontrolü · 2 RIR', 'Feet elevated, controlled upper push · 2 RIR', ['ex_push_up']),
            X('ex_inverted_row', 3, '8-12', '90 sn', '90s', 'Üstte 1 sn durakla · 2 RIR', '1s pause at bar · 2 RIR', ['ex_pull_up']),
            X('ex_single_leg_glute_bridge', 3, '10-12', '60–90 sn', '60–90s', 'Kalça dengesi ve arka bacak · 2 RIR', 'Pelvis level, hamstring drive · 2 RIR', ['ex_glute_bridge']),
            X('ex_diamond_push_up', 2, '6-12', '60–90 sn', '60–90s', 'Dirsekleri gövdeye yakın tut · 2 RIR', 'Keep elbows tucked close · 2 RIR', ['ex_push_up']),
            X('ex_bodyweight_calf_raise', 3, '15-20', '45–60 sn', '45–60s', 'Tek tek veya çift ayak tam yüksel · 2 RIR', 'Full rise and controlled lower · 2 RIR', ['ex_bodyweight_squat']),
            X('ex_plank', 2, '35-50s', '60 sn', '60s', 'Sırt ve kalça düz çizgide', 'Solid neutral line throughout', ['ex_side_plank'])
          ]
        }
      ]
    }
  ];

  // Compound synergist map for fractional set volume (Pelland et al. 2025/2026: 0.5 indirect sets)
  const SYNERGIST_MAP = {
    chest: ['triceps', 'shoulders'],
    back: ['biceps', 'shoulders'],
    shoulders: ['triceps']
  };

  function getCatalog() {
    return typeof window !== 'undefined' && window.ExerciseCatalog ? window.ExerciseCatalog : null;
  }

  function getByKey(key) {
    const k = String(key || '').trim();
    if (!k) return null;
    for (let i = 0; i < TEMPLATES.length; i++) {
      const t = TEMPLATES[i];
      if (t.key === k) return t;
      if (Array.isArray(t.legacyKeys) && t.legacyKeys.indexOf(k) !== -1) return t;
    }
    return null;
  }

  function buildProgram(tplOrKey, lang) {
    const tpl = typeof tplOrKey === 'string' ? getByKey(tplOrKey) : tplOrKey;
    if (!tpl) return null;
    const isEn = lang === 'en';
    const cat = getCatalog();
    const days = tpl.days.map(function (d) {
      return {
        id: d.id,
        name: isEn ? d.nameEn : d.nameTr,
        focus: isEn ? d.focusEn : d.focusTr,
        exercises: d.exercises.map(function (ex) {
          const catEx = cat && typeof cat.findById === 'function' ? cat.findById(ex.id) : null;
          const restTxt = isEn ? ('Rest: ' + ex.restEn) : ('Dinlenme: ' + ex.restTr);
          const cueTxt = isEn ? ex.cueEn : ex.cueTr;
          const out = {
            id: ex.id,
            name: catEx ? catEx.name : ex.id,
            sets: ex.sets,
            reps: ex.reps,
            type: catEx ? catEx.type : 'compound',
            note: cueTxt + ' · ' + restTxt
          };
          if (catEx && catEx.doubleWeight === true) {
            out.doubleWeight = true;
          }
          return out;
        })
      };
    });
    return {
      version: 4,
      templateKey: tpl.key,
      name: (isEn ? tpl.nameEn : tpl.nameTr) + ' (' + tpl.days.length + (isEn ? ' Days)' : ' Gün)'),
      description: isEn ? tpl.descEn : tpl.descTr,
      days: days
    };
  }

  function getDefaultProgram(lang) {
    const def = getByKey('gymbr0_full_body') || TEMPLATES[0];
    return buildProgram(def, lang);
  }

  function computeWeeklyMuscleSets(tpl) {
    const cat = getCatalog();
    const directMap = Object.create(null);
    const indirectMap = Object.create(null);
    let totalSets = 0;

    if (!tpl || !Array.isArray(tpl.days)) {
      return { totalSets: 0, groups: [] };
    }

    for (let di = 0; di < tpl.days.length; di++) {
      const day = tpl.days[di];
      const list = Array.isArray(day.exercises) ? day.exercises : [];
      for (let ei = 0; ei < list.length; ei++) {
        const ex = list[ei];
        const sets = Number(ex.sets) || 0;
        totalSets += sets;
        const catEx = cat && typeof cat.findById === 'function' ? cat.findById(ex.id) : null;
        if (!catEx) continue;
        const grp = catEx.group;
        directMap[grp] = (directMap[grp] || 0) + sets;
        if (catEx.type === 'compound' && SYNERGIST_MAP[grp]) {
          const syns = SYNERGIST_MAP[grp];
          for (let s = 0; s < syns.length; s++) {
            const syn = syns[s];
            indirectMap[syn] = (indirectMap[syn] || 0) + sets * 0.5;
          }
        }
      }
    }

    const keys = new Set(Object.keys(directMap).concat(Object.keys(indirectMap)));
    const groups = [];
    keys.forEach(function (gId) {
      const d = directMap[gId] || 0;
      const ind = indirectMap[gId] || 0;
      const eff = Math.round((d + ind) * 10) / 10;
      if (eff <= 0) return;
      groups.push({
        id: gId,
        labelTr: cat && typeof cat.getGroupLabel === 'function' ? cat.getGroupLabel(gId, 'tr') : gId,
        labelEn: cat && typeof cat.getGroupLabel === 'function' ? cat.getGroupLabel(gId, 'en') : gId,
        direct: d,
        indirect: ind,
        effective: eff
      });
    });

    groups.sort(function (a, b) {
      if (b.effective !== a.effective) return b.effective - a.effective;
      return b.direct - a.direct;
    });

    return { totalSets: totalSets, groups: groups };
  }

  function hasActiveFilters(filters) {
    const f = filters && typeof filters === 'object' ? filters : {};
    return ['level', 'days', 'location', 'equipment', 'goal'].some(function (k) {
      return f[k] && f[k] !== 'all';
    });
  }

  function filterTemplates(category, filters) {
    const f = filters && typeof filters === 'object' ? filters : {};
    const filtering = hasActiveFilters(f);

    return TEMPLATES.filter(function (tpl) {
      if (!filtering && category && category !== 'all' && tpl.category !== category) {
        return false;
      }
      if (f.level && f.level !== 'all' && tpl.level !== f.level) return false;
      if (f.days && f.days !== 'all') {
        const dNum = Number(f.days);
        const inRange = Array.isArray(tpl.daysRange) && dNum >= tpl.daysRange[0] && dNum <= tpl.daysRange[1];
        if (tpl.daysPerWeek !== dNum && !inRange) return false;
      }
      if (f.location && f.location !== 'all') {
        if (f.location === 'home' && tpl.location !== 'home' && tpl.location !== 'both') return false;
        if (f.location === 'gym' && tpl.location !== 'gym' && tpl.location !== 'both') return false;
      }
      if (f.equipment && f.equipment !== 'all') {
        if (f.equipment === 'none') {
          if (tpl.equipment !== 'none' && tpl.equipment !== 'calisthenics') return false;
        } else if (tpl.equipment !== f.equipment) {
          return false;
        }
      }
      if (f.goal && f.goal !== 'all') {
        if (!Array.isArray(tpl.goals) || tpl.goals.indexOf(f.goal) === -1) return false;
      }
      return true;
    });
  }

  function validateAll() {
    const cat = getCatalog();
    const errors = [];
    const allowedEq = {
      none: ['Bodyweight'],
      calisthenics: ['Bodyweight'],
      dumbbell: ['Dumbbell', 'Bodyweight'],
      machine: ['Machine', 'Cable', 'Smith Machine', 'Bodyweight'],
      full: null
    };
    const forbiddenRe = /bel dostu|sakatlanma riski yok|sıfır sakatlık|back friendly|injury[- ]free/i;
    const beginnerFailRe = /tükeniş|drop\s*set|to failure/i;

    const seenKeys = new Set();
    for (let i = 0; i < TEMPLATES.length; i++) {
      const tpl = TEMPLATES[i];
      if (seenKeys.has(tpl.key)) errors.push('Duplicate template key: ' + tpl.key);
      seenKeys.add(tpl.key);

      const textBlob = JSON.stringify(tpl);
      if (forbiddenRe.test(textBlob)) {
        errors.push(tpl.key + ': contains forbidden health claim');
      }
      if ((tpl.level === 'beginner' || tpl.youthFriendly) && beginnerFailRe.test(textBlob)) {
        errors.push(tpl.key + ': beginner/youth contains failure or drop set prescription');
      }

      const eqRule = Object.prototype.hasOwnProperty.call(allowedEq, tpl.equipment)
        ? allowedEq[tpl.equipment]
        : undefined;
      if (eqRule === undefined) {
        errors.push(tpl.key + ': unknown equipment class ' + tpl.equipment);
      }

      const seenDays = new Set();
      for (let di = 0; di < tpl.days.length; di++) {
        const d = tpl.days[di];
        if (seenDays.has(d.id)) errors.push(tpl.key + ': duplicate day id ' + d.id);
        seenDays.add(d.id);

        const seenEx = new Set();
        for (let ei = 0; ei < d.exercises.length; ei++) {
          const ex = d.exercises[ei];
          if (seenEx.has(ex.id)) errors.push(tpl.key + '/' + d.id + ': duplicate exercise ' + ex.id);
          seenEx.add(ex.id);
          if (!Number.isInteger(ex.sets) || ex.sets < 1 || ex.sets > 6) {
            errors.push(tpl.key + '/' + d.id + '/' + ex.id + ': invalid sets ' + ex.sets);
          }
          if (!ex.reps || !String(ex.reps).trim()) {
            errors.push(tpl.key + '/' + d.id + '/' + ex.id + ': empty reps');
          }
          if (cat && typeof cat.findById === 'function') {
            const catEx = cat.findById(ex.id);
            if (!catEx) {
              errors.push(tpl.key + '/' + d.id + ': missing catalog exercise ' + ex.id);
            } else if (eqRule && eqRule.indexOf(catEx.equipment) === -1) {
              errors.push(tpl.key + '/' + d.id + '/' + ex.id + ': equipment mismatch (' + catEx.equipment + ' vs ' + tpl.equipment + ')');
            }
            for (let ai = 0; ai < (ex.alts || []).length; ai++) {
              if (!cat.findById(ex.alts[ai])) {
                errors.push(tpl.key + '/' + d.id + '/' + ex.id + ': missing alt ' + ex.alts[ai]);
              }
            }
          }
        }
      }
    }

    return { ok: errors.length === 0, errors: errors, count: TEMPLATES.length };
  }

  window.StarterPrograms = {
    CATEGORIES: CATEGORIES,
    FILTER_OPTIONS: FILTER_OPTIONS,
    TEMPLATES: TEMPLATES,
    LEGACY_EXERCISE_ID_MAP: LEGACY_EXERCISE_ID_MAP,
    getDefaultProgram: getDefaultProgram,
    getByKey: getByKey,
    resolveCanonicalExId: resolveCanonicalExId,
    getEquivalentExIds: getEquivalentExIds,
    computeWeeklyMuscleSets: computeWeeklyMuscleSets,
    filterTemplates: filterTemplates,
    buildProgram: buildProgram,
    validateAll: validateAll
  };
})();
