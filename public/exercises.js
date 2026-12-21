(function () {
  'use strict';

  const GROUPS = [
    { id: 'all', labelTr: 'Tümü', labelEn: 'All' },
    { id: 'chest', labelTr: 'Göğüs', labelEn: 'Chest' },
    { id: 'back', labelTr: 'Sırt', labelEn: 'Back' },
    { id: 'shoulders', labelTr: 'Omuz', labelEn: 'Shoulders' },
    { id: 'biceps', labelTr: 'Biceps', labelEn: 'Biceps' },
    { id: 'triceps', labelTr: 'Arka Kol', labelEn: 'Triceps' },
    { id: 'legs', labelTr: 'Bacak', labelEn: 'Legs' },
    { id: 'core', labelTr: 'Karın', labelEn: 'Core' },
    { id: 'cardio', labelTr: 'Kardiyo / Diğer', labelEn: 'Cardio / Other' }
  ];

  // Raw entries: [id, name, group, equipment, type, doubleWeight, keywords]
  const RAW_EXERCISES = [
    // ---- CHEST (24) ----
    ['ex_barbell_bench_press', 'Barbell Bench Press', 'chest', 'Barbell', 'compound', false, 'gogus orta gogus barbell bench press duz sehpa gogus itis chest flat'],
    ['ex_incline_barbell_bench', 'Incline Barbell Bench Press', 'chest', 'Barbell', 'compound', false, 'ust gogus egimli incline barbell bench press chest upper'],
    ['ex_decline_barbell_bench', 'Decline Barbell Bench Press', 'chest', 'Barbell', 'compound', false, 'alt gogus decline barbell bench press chest lower'],
    ['ex_db_bench_press', 'Dumbbell Bench Press', 'chest', 'Dumbbell', 'compound', true, 'gogus orta gogus dambil dumbbell bench press duz sehpa flat chest'],
    ['ex_incline_db_press', 'Incline Dumbbell Press', 'chest', 'Dumbbell', 'compound', true, 'ust gogus egimli dambil incline dumbbell press upper chest'],
    ['ex_decline_db_press', 'Decline Dumbbell Press', 'chest', 'Dumbbell', 'compound', true, 'alt gogus dambil decline dumbbell press lower chest'],
    ['ex_db_fly', 'Dumbbell Chest Fly', 'chest', 'Dumbbell', 'iso', true, 'gogus acma dambil dumbbell fly chest flat flyes'],
    ['ex_incline_db_fly', 'Incline Dumbbell Fly', 'chest', 'Dumbbell', 'iso', true, 'ust gogus acma egimli dambil incline dumbbell fly upper chest'],
    ['ex_db_squeeze_press', 'Dumbbell Squeeze Press', 'chest', 'Dumbbell', 'compound', true, 'ic gogus dambil hex press squeeze press chest inner'],
    ['ex_db_floor_press', 'Dumbbell Floor Press', 'chest', 'Dumbbell', 'compound', true, 'gogus yerde dambil dumbbell floor press triceps chest'],
    ['ex_db_pullover', 'Dumbbell Pullover', 'chest', 'Dumbbell', 'iso', false, 'gogus kanat sirt dambil pullover chest lat'],
    ['ex_cable_crossover', 'Cable Crossover', 'chest', 'Cable', 'iso', false, 'gogus kablo cable crossover fly alt gogus sikistirma chest'],
    ['ex_low_to_high_cable_fly', 'Low-to-High Cable Fly', 'chest', 'Cable', 'iso', false, 'ust gogus kablo low to high cable fly upper chest'],
    ['ex_high_to_low_cable_fly', 'High-to-Low Cable Fly', 'chest', 'Cable', 'iso', false, 'alt gogus kablo high to low cable fly lower chest'],
    ['ex_single_arm_cable_fly', 'Single-Arm Cable Chest Fly', 'chest', 'Cable', 'iso', true, 'tek kol gogus kablo single arm cable chest fly unilateral'],
    ['ex_pec_deck_fly', 'Pec Deck Machine Fly', 'chest', 'Machine', 'iso', false, 'gogus makine butterfly kelebek pec deck fly chest'],
    ['ex_machine_chest_press', 'Machine Chest Press', 'chest', 'Machine', 'compound', false, 'gogus makine chest press oturarak machine itis'],
    ['ex_incline_machine_press', 'Incline Machine Chest Press', 'chest', 'Machine', 'compound', false, 'ust gogus makine incline chest press upper'],
    ['ex_smith_bench_press', 'Smith Machine Bench Press', 'chest', 'Smith Machine', 'compound', false, 'gogus smith machine bench press flat chest'],
    ['ex_smith_incline_press', 'Smith Machine Incline Press', 'chest', 'Smith Machine', 'compound', false, 'ust gogus smith machine incline press upper chest'],
    ['ex_chest_dips', 'Chest Dips', 'chest', 'Bodyweight', 'compound', false, 'alt gogus dips paralel bar vucut agirligi chest'],
    ['ex_push_up', 'Push-Up', 'chest', 'Bodyweight', 'compound', false, 'sinav pushup push up gogus vucut agirligi chest'],
    ['ex_incline_push_up', 'Incline Push-Up', 'chest', 'Bodyweight', 'compound', false, 'alt gogus egimli sinav incline pushup push up chest'],
    ['ex_decline_push_up', 'Decline Push-Up', 'chest', 'Bodyweight', 'compound', false, 'ust gogus ayak yukarda sinav decline pushup push up chest'],
    ['ex_knee_push_up', 'Knee Push-Up', 'chest', 'Bodyweight', 'compound', false, 'gogus diz ustu sinav knee pushup push up baslangic'],

    // ---- BACK (26) ----
    ['ex_pull_up', 'Pull-Up', 'back', 'Bodyweight', 'compound', false, 'sirt kanat barfiks genis tutus pullup pull up lat'],
    ['ex_chin_up', 'Chin-Up', 'back', 'Bodyweight', 'compound', false, 'sirt kanat barfiks ters tutus biceps chinup chin up'],
    ['ex_assisted_pull_up', 'Assisted Pull-Up Machine', 'back', 'Machine', 'compound', false, 'sirt kanat destekli barfiks assisted pullup machine'],
    ['ex_lat_pulldown', 'Lat Pulldown', 'back', 'Cable', 'compound', false, 'sirt kanat lat pulldown kablo genis tutus cekis'],
    ['ex_close_grip_lat_pulldown', 'Close-Grip Lat Pulldown', 'back', 'Cable', 'compound', false, 'sirt kanat dar tutus v bar lat pulldown kablo'],
    ['ex_underhand_lat_pulldown', 'Reverse-Grip Lat Pulldown', 'back', 'Cable', 'compound', false, 'sirt kanat ters tutus underhand lat pulldown kablo'],
    ['ex_single_arm_lat_pulldown', 'Single-Arm Lat Pulldown', 'back', 'Cable', 'compound', true, 'tek kol sirt kanat kablo single arm lat pulldown unilateral'],
    ['ex_straight_arm_pulldown', 'Straight-Arm Cable Pulldown', 'back', 'Cable', 'iso', false, 'sirt kanat duz kol kablo pullover straight arm pulldown lat'],
    ['ex_barbell_row', 'Barbell Bent-Over Row', 'back', 'Barbell', 'compound', false, 'sirt orta sirt kanat barbell row bent over cekis'],
    ['ex_pendlay_row', 'Pendlay Row', 'back', 'Barbell', 'compound', false, 'sirt kanat patlayici barbell pendlay row cekis'],
    ['ex_t_bar_row', 'T-Bar Row', 'back', 'Machine', 'compound', false, 'sirt orta sirt tbar t bar row makine kalinlik'],
    ['ex_seated_cable_row', 'Seated Cable Row', 'back', 'Cable', 'compound', false, 'sirt orta sirt kanat oturarak kablo seated cable row cekis'],
    ['ex_wide_grip_cable_row', 'Wide-Grip Seated Cable Row', 'back', 'Cable', 'compound', false, 'ust sirt orta sirt genis tutus kablo row upper back'],
    ['ex_single_arm_cable_row', 'Single-Arm Cable Row', 'back', 'Cable', 'compound', true, 'tek kol sirt kanat kablo single arm row unilateral'],
    ['ex_one_arm_db_row', 'Single-Arm Dumbbell Row', 'back', 'Dumbbell', 'compound', true, 'tek kol dambil sirt kanat dumbbell row bench unilateral'],
    ['ex_chest_supported_db_row', 'Chest-Supported Dumbbell Row', 'back', 'Dumbbell', 'compound', true, 'sirt gogus destekli dambil incline row chest supported'],
    ['ex_bent_over_db_row', 'Bent-Over Dumbbell Row', 'back', 'Dumbbell', 'compound', true, 'sirt egilerek dambil bent over dumbbell row cekis'],
    ['ex_machine_row', 'Seated Machine Row', 'back', 'Machine', 'compound', false, 'sirt makine seated machine row cekis'],
    ['ex_single_arm_machine_row', 'Single-Arm Machine Row', 'back', 'Machine', 'compound', true, 'tek kol sirt makine iso lateral row unilateral'],
    ['ex_seal_row', 'Seal Row', 'back', 'Barbell', 'compound', false, 'sirt duz sehpa barbell seal row cekis'],
    ['ex_deadlift', 'Conventional Deadlift', 'back', 'Barbell', 'compound', false, 'sirt bel arka bacak kalca barbell deadlift yerden kaldirma'],
    ['ex_rack_pull', 'Rack Pull', 'back', 'Barbell', 'compound', false, 'ust sirt bel trapez barbell rack pull'],
    ['ex_back_extension', 'Hyperextension (Back Extension)', 'back', 'Bodyweight', 'iso', false, 'alt sirt bel kalca hyperextension back extension roman chair'],
    ['ex_inverted_row', 'Inverted Row', 'back', 'Bodyweight', 'compound', false, 'sirt bar altinda cekis australian pullup inverted row'],
    ['ex_barbell_shrug', 'Barbell Shrug', 'back', 'Barbell', 'iso', false, 'trapez ust sirt omuz barbell shrug omuz silkme'],
    ['ex_db_shrug', 'Dumbbell Shrug', 'back', 'Dumbbell', 'iso', true, 'trapez ust sirt omuz dambil dumbbell shrug omuz silkme'],
    ['ex_prone_y_raise', 'Prone Y-T-W Raise', 'back', 'Bodyweight', 'iso', false, 'ust sirt arka omuz yerde prone y raise ytw postur'],
    ['ex_band_row', 'Resistance Band Seated Row', 'back', 'Band', 'compound', false, 'sirt direnc bandi lastik cekis band row ev'],
    ['ex_band_pull_apart', 'Resistance Band Pull-Apart', 'back', 'Band', 'iso', false, 'ust sirt arka omuz direnc bandi lastik pull apart'],

    // ---- SHOULDERS (22) ----
    ['ex_barbell_ohp', 'Overhead Barbell Press', 'shoulders', 'Barbell', 'compound', false, 'omuz on omuz barbell ohp military press omuz itis'],
    ['ex_seated_barbell_ohp', 'Seated Barbell Shoulder Press', 'shoulders', 'Barbell', 'compound', false, 'omuz on omuz oturarak barbell shoulder press'],
    ['ex_db_shoulder_press', 'Seated Dumbbell Shoulder Press', 'shoulders', 'Dumbbell', 'compound', true, 'omuz on omuz dambil oturarak dumbbell shoulder press'],
    ['ex_standing_db_ohp', 'Standing Dumbbell Overhead Press', 'shoulders', 'Dumbbell', 'compound', true, 'omuz ayakta dambil overhead press'],
    ['ex_arnold_press', 'Arnold Press', 'shoulders', 'Dumbbell', 'compound', true, 'omuz dambil arnold press on yan omuz'],
    ['ex_single_arm_db_press', 'Single-Arm Dumbbell Press', 'shoulders', 'Dumbbell', 'compound', true, 'tek kol omuz dambil single arm overhead press unilateral'],
    ['ex_machine_shoulder_press', 'Machine Shoulder Press', 'shoulders', 'Machine', 'compound', false, 'omuz makine shoulder press oturarak'],
    ['ex_smith_shoulder_press', 'Smith Machine Shoulder Press', 'shoulders', 'Smith Machine', 'compound', false, 'omuz smith machine shoulder press'],
    ['ex_landmine_press', 'Single-Arm Landmine Press', 'shoulders', 'Barbell', 'compound', true, 'omuz tek kol landmine press on omuz gogus unilateral'],
    ['ex_db_lateral_raise', 'Dumbbell Lateral Raise', 'shoulders', 'Dumbbell', 'iso', true, 'yan omuz dambil acma dumbbell lateral raise side delt'],
    ['ex_cable_lateral_raise', 'Cable Lateral Raise', 'shoulders', 'Cable', 'iso', true, 'yan omuz tek kol kablo cable lateral raise side delt'],
    ['ex_machine_lateral_raise', 'Machine Lateral Raise', 'shoulders', 'Machine', 'iso', false, 'yan omuz makine machine lateral raise side delt'],
    ['ex_leaning_lateral_raise', 'Leaning Dumbbell Lateral Raise', 'shoulders', 'Dumbbell', 'iso', true, 'yan omuz egilerek dambil leaning lateral raise'],
    ['ex_db_front_raise', 'Dumbbell Front Raise', 'shoulders', 'Dumbbell', 'iso', true, 'on omuz dambil kaldirma dumbbell front raise anterior delt'],
    ['ex_plate_front_raise', 'Plate Front Raise', 'shoulders', 'Plate', 'iso', false, 'on omuz plaka kaldirma plate front raise'],
    ['ex_cable_front_raise', 'Cable Front Raise', 'shoulders', 'Cable', 'iso', false, 'on omuz kablo front raise'],
    ['ex_face_pull', 'Cable Face Pull', 'shoulders', 'Cable', 'iso', false, 'arka omuz ip kablo face pull rotator cuff trapez'],
    ['ex_reverse_pec_deck', 'Reverse Pec Deck Fly', 'shoulders', 'Machine', 'iso', false, 'arka omuz makine rear delt fly reverse pec deck'],
    ['ex_bent_over_rear_delt_fly', 'Bent-Over Dumbbell Rear Delt Fly', 'shoulders', 'Dumbbell', 'iso', true, 'arka omuz egilerek dambil rear delt reverse fly'],
    ['ex_cable_rear_delt_fly', 'Single-Arm Cable Rear Delt Fly', 'shoulders', 'Cable', 'iso', true, 'arka omuz tek kol kablo rear delt fly unilateral'],
    ['ex_barbell_upright_row', 'Barbell Upright Row', 'shoulders', 'Barbell', 'compound', false, 'omuz yan omuz trapez barbell upright row'],
    ['ex_db_upright_row', 'Dumbbell Upright Row', 'shoulders', 'Dumbbell', 'compound', true, 'omuz yan omuz trapez dambil dumbbell upright row'],
    ['ex_pike_push_up', 'Pike Push-Up', 'shoulders', 'Bodyweight', 'compound', false, 'omuz vucut agirligi pike pushup push up calisthenics'],

    // ---- BICEPS (18) ----
    ['ex_barbell_curl', 'Barbell Biceps Curl', 'biceps', 'Barbell', 'iso', false, 'biceps on kol barbell curl duz bar kol'],
    ['ex_ez_bar_curl', 'EZ-Bar Curl', 'biceps', 'EZ Bar', 'iso', false, 'biceps on kol ez bar z bar curl kol'],
    ['ex_db_curl', 'Dumbbell Biceps Curl', 'biceps', 'Dumbbell', 'iso', true, 'biceps on kol dambil dumbbell curl alternating kol'],
    ['ex_incline_db_curl', 'Incline Dumbbell Curl', 'biceps', 'Dumbbell', 'iso', true, 'biceps on kol egimli sehpa dambil incline curl'],
    ['ex_hammer_curl', 'Dumbbell Hammer Curl', 'biceps', 'Dumbbell', 'iso', true, 'biceps on kol cekic dambil hammer curl brachialis forearm'],
    ['ex_cross_body_hammer_curl', 'Cross-Body Hammer Curl', 'biceps', 'Dumbbell', 'iso', true, 'biceps on kol capraz cekic dambil cross body hammer curl'],
    ['ex_rope_hammer_curl', 'Cable Rope Hammer Curl', 'biceps', 'Cable', 'iso', false, 'biceps on kol ip kablo rope hammer curl'],
    ['ex_concentration_curl', 'Concentration Curl', 'biceps', 'Dumbbell', 'iso', true, 'biceps on kol tek kol dambil concentration curl'],
    ['ex_preacher_curl_ez', 'EZ-Bar Preacher Curl', 'biceps', 'EZ Bar', 'iso', false, 'biceps on kol scott sehpa ez bar preacher curl'],
    ['ex_preacher_curl_machine', 'Machine Preacher Curl', 'biceps', 'Machine', 'iso', false, 'biceps on kol makine scott machine preacher curl'],
    ['ex_single_arm_preacher_db', 'Single-Arm Dumbbell Preacher Curl', 'biceps', 'Dumbbell', 'iso', true, 'biceps on kol tek kol scott dambil preacher curl'],
    ['ex_spider_curl_db', 'Dumbbell Spider Curl', 'biceps', 'Dumbbell', 'iso', true, 'biceps on kol dambil spider curl egimli sehpa'],
    ['ex_cable_curl', 'Cable Biceps Curl', 'biceps', 'Cable', 'iso', false, 'biceps on kol kablo duz bar cable curl'],
    ['ex_single_arm_cable_curl', 'Single-Arm Cable Curl', 'biceps', 'Cable', 'iso', true, 'biceps on kol tek kol kablo bayonet curl unilateral'],
    ['ex_zottman_curl', 'Zottman Curl', 'biceps', 'Dumbbell', 'iso', true, 'biceps on kol bilek dambil zottman curl forearm'],
    ['ex_reverse_barbell_curl', 'Reverse Barbell Curl', 'biceps', 'Barbell', 'iso', false, 'on kol bilek biceps ters tutus reverse barbell curl forearm'],
    ['ex_wrist_curl', 'Dumbbell Wrist Curl', 'biceps', 'Dumbbell', 'iso', true, 'on kol bilek dambil wrist curl forearm'],
    ['ex_reverse_wrist_curl', 'Barbell Reverse Wrist Curl', 'biceps', 'Barbell', 'iso', false, 'on kol bilek barbell reverse wrist curl forearm'],

    // ---- TRICEPS (18) ----
    ['ex_rope_pushdown', 'Cable Rope Triceps Pushdown', 'triceps', 'Cable', 'iso', false, 'arka kol triceps ip kablo rope pushdown'],
    ['ex_bar_pushdown', 'Straight-Bar Triceps Pushdown', 'triceps', 'Cable', 'iso', false, 'arka kol triceps duz bar kablo pushdown'],
    ['ex_v_bar_pushdown', 'V-Bar Triceps Pushdown', 'triceps', 'Cable', 'iso', false, 'arka kol triceps v bar kablo pushdown'],
    ['ex_single_arm_pushdown', 'Single-Arm Cable Pushdown', 'triceps', 'Cable', 'iso', true, 'arka kol triceps tek kol kablo pushdown unilateral'],
    ['ex_reverse_grip_pushdown', 'Reverse-Grip Triceps Pushdown', 'triceps', 'Cable', 'iso', false, 'arka kol triceps ters tutus kablo pushdown'],
    ['ex_ez_skull_crusher', 'EZ-Bar Skull Crusher', 'triceps', 'EZ Bar', 'iso', false, 'arka kol triceps ez bar z bar skull crusher alna pres'],
    ['ex_db_skull_crusher', 'Dumbbell Skull Crusher', 'triceps', 'Dumbbell', 'iso', true, 'arka kol triceps dambil dumbbell skull crusher'],
    ['ex_overhead_cable_ext', 'Overhead Cable Rope Extension', 'triceps', 'Cable', 'iso', false, 'arka kol triceps ip kablo bas ustu overhead extension'],
    ['ex_overhead_db_ext', 'Two-Arm Overhead Dumbbell Extension', 'triceps', 'Dumbbell', 'iso', false, 'arka kol triceps cift el tek dambil bas ustu overhead extension'],
    ['ex_single_arm_oh_db_ext', 'Single-Arm Overhead Dumbbell Extension', 'triceps', 'Dumbbell', 'iso', true, 'arka kol triceps tek kol dambil bas ustu overhead extension'],
    ['ex_single_arm_cable_oh_ext', 'Single-Arm Overhead Cable Extension', 'triceps', 'Cable', 'iso', true, 'arka kol triceps tek kol kablo bas ustu extension'],
    ['ex_db_kickback', 'Dumbbell Triceps Kickback', 'triceps', 'Dumbbell', 'iso', true, 'arka kol triceps dambil kickback'],
    ['ex_cable_kickback', 'Cable Triceps Kickback', 'triceps', 'Cable', 'iso', true, 'arka kol triceps tek kol kablo kickback unilateral'],
    ['ex_close_grip_bench', 'Close-Grip Barbell Bench Press', 'triceps', 'Barbell', 'compound', false, 'arka kol triceps gogus dar tutus close grip bench press'],
    ['ex_triceps_dips', 'Triceps Dips', 'triceps', 'Bodyweight', 'compound', false, 'arka kol triceps dips paralel bar vucut agirligi'],
    ['ex_bench_dips', 'Bench Dips', 'triceps', 'Bodyweight', 'compound', false, 'arka kol triceps sehpa dips bench dips'],
    ['ex_jm_press', 'JM Press', 'triceps', 'Barbell', 'compound', false, 'arka kol triceps barbell jm press'],
    ['ex_diamond_push_up', 'Diamond Push-Up', 'triceps', 'Bodyweight', 'compound', false, 'arka kol triceps elmas sinav diamond pushup push up'],

    // ---- LEGS (34) ----
    ['ex_barbell_back_squat', 'Barbell Back Squat', 'legs', 'Barbell', 'compound', false, 'bacak on bacak kalca barbell squat cokme quad glute'],
    ['ex_barbell_front_squat', 'Barbell Front Squat', 'legs', 'Barbell', 'compound', false, 'bacak on bacak barbell front squat quad'],
    ['ex_high_bar_squat', 'Pause Barbell Squat', 'legs', 'Barbell', 'compound', false, 'bacak on bacak duraklamali pause barbell squat quad glute'],
    ['ex_smith_squat', 'Smith Machine Squat', 'legs', 'Smith Machine', 'compound', false, 'bacak on bacak smith machine squat quad'],
    ['ex_hack_squat', 'Hack Squat Machine', 'legs', 'Machine', 'compound', false, 'bacak on bacak makine hack squat quad'],
    ['ex_pendulum_squat', 'Pendulum Squat Machine', 'legs', 'Machine', 'compound', false, 'bacak on bacak makine pendulum squat quad'],
    ['ex_goblet_squat', 'Goblet Squat', 'legs', 'Dumbbell', 'compound', false, 'bacak on bacak tek dambil goblet squat quad glute'],
    ['ex_leg_press', 'Leg Press Machine', 'legs', 'Machine', 'compound', false, 'bacak on bacak kalca makine leg press quad'],
    ['ex_single_leg_press', 'Single-Leg Press', 'legs', 'Machine', 'compound', true, 'bacak tek bacak makine single leg press unilateral'],
    ['ex_bulgarian_split_squat', 'Bulgarian Split Squat', 'legs', 'Dumbbell', 'compound', true, 'bacak tek bacak kalca on bacak bulgarian split squat dambil'],
    ['ex_db_lunges', 'Dumbbell Forward Lunges', 'legs', 'Dumbbell', 'compound', true, 'bacak tek bacak kalca dambil forward lunges lunge adim'],
    ['ex_walking_lunges', 'Dumbbell Walking Lunges', 'legs', 'Dumbbell', 'compound', true, 'bacak tek bacak kalca yuruyerek dambil walking lunges lunge'],
    ['ex_reverse_lunges', 'Dumbbell Reverse Lunges', 'legs', 'Dumbbell', 'compound', true, 'bacak tek bacak kalca geriye dambil reverse lunges lunge'],
    ['ex_side_lunges', 'Dumbbell Side Lunges', 'legs', 'Dumbbell', 'compound', true, 'bacak ic bacak yan dambil side lateral lunges adductor'],
    ['ex_step_up', 'Dumbbell Step-Up', 'legs', 'Dumbbell', 'compound', true, 'bacak kalca tek bacak dambil step up sehpa'],
    ['ex_leg_extension', 'Leg Extension Machine', 'legs', 'Machine', 'iso', false, 'bacak on bacak makine leg extension quad'],
    ['ex_single_leg_extension', 'Single-Leg Extension', 'legs', 'Machine', 'iso', true, 'bacak tek bacak on bacak single leg extension quad'],
    ['ex_sissy_squat', 'Sissy Squat', 'legs', 'Bodyweight', 'iso', false, 'bacak on bacak vucut agirligi sissy squat quad'],
    ['ex_romanian_deadlift', 'Barbell Romanian Deadlift (RDL)', 'legs', 'Barbell', 'compound', false, 'arka bacak kalca bel barbell rdl romanian deadlift hamstring'],
    ['ex_db_rdl', 'Dumbbell Romanian Deadlift (RDL)', 'legs', 'Dumbbell', 'compound', true, 'arka bacak kalca dambil rdl romanian deadlift hamstring'],
    ['ex_single_leg_rdl', 'Single-Leg Dumbbell RDL', 'legs', 'Dumbbell', 'compound', true, 'arka bacak tek bacak kalca dambil single leg rdl hamstring'],
    ['ex_sumo_deadlift', 'Sumo Deadlift', 'legs', 'Barbell', 'compound', false, 'bacak ic bacak arka bacak kalca barbell sumo deadlift'],
    ['ex_good_morning', 'Barbell Good Morning', 'legs', 'Barbell', 'compound', false, 'arka bacak bel kalca barbell good morning hamstring'],
    ['ex_lying_leg_curl', 'Lying Leg Curl Machine', 'legs', 'Machine', 'iso', false, 'arka bacak yatarak makine lying leg curl hamstring'],
    ['ex_seated_leg_curl', 'Seated Leg Curl Machine', 'legs', 'Machine', 'iso', false, 'arka bacak oturarak makine seated leg curl hamstring'],
    ['ex_single_leg_curl', 'Single-Leg Hamstring Curl', 'legs', 'Machine', 'iso', true, 'arka bacak tek bacak makine single leg hamstring curl'],
    ['ex_nordic_curl', 'Nordic Hamstring Curl', 'legs', 'Bodyweight', 'iso', false, 'arka bacak vucut agirligi nordic hamstring curl'],
    ['ex_barbell_hip_thrust', 'Barbell Hip Thrust', 'legs', 'Barbell', 'compound', false, 'kalca glute barbell hip thrust kopru'],
    ['ex_machine_hip_thrust', 'Machine Hip Thrust', 'legs', 'Machine', 'compound', false, 'kalca glute makine hip thrust'],
    ['ex_cable_glute_kickback', 'Cable Glute Kickback', 'legs', 'Cable', 'iso', true, 'kalca tek bacak kablo glute kickback'],
    ['ex_hip_adductor', 'Hip Adductor Machine', 'legs', 'Machine', 'iso', false, 'bacak ic bacak makine hip adductor inner thigh'],
    ['ex_hip_abductor', 'Hip Abductor Machine', 'legs', 'Machine', 'iso', false, 'kalca dis bacak makine hip abductor outer glute'],
    ['ex_standing_calf_raise', 'Standing Calf Raise Machine', 'legs', 'Machine', 'iso', false, 'kalf baldır bacak makine ayakta standing calf raise'],
    ['ex_seated_calf_raise', 'Seated Calf Raise Machine', 'legs', 'Machine', 'iso', false, 'kalf baldır bacak makine oturarak seated calf raise'],
    ['ex_bodyweight_squat', 'Bodyweight Squat', 'legs', 'Bodyweight', 'compound', false, 'bacak vucut agirligi air squat cokme ev baslangic'],
    ['ex_bodyweight_split_squat', 'Bodyweight Split Squat', 'legs', 'Bodyweight', 'compound', false, 'bacak tek bacak vucut agirligi split squat ev'],
    ['ex_bodyweight_reverse_lunge', 'Bodyweight Reverse Lunge', 'legs', 'Bodyweight', 'compound', false, 'bacak tek bacak geriye adim vucut agirligi reverse lunge ev'],
    ['ex_glute_bridge', 'Bodyweight Glute Bridge', 'legs', 'Bodyweight', 'compound', false, 'kalca arka bacak kopru glute bridge yerde ev'],
    ['ex_single_leg_glute_bridge', 'Single-Leg Glute Bridge', 'legs', 'Bodyweight', 'compound', false, 'kalca tek bacak kopru single leg glute bridge ev'],
    ['ex_bodyweight_calf_raise', 'Standing Bodyweight Calf Raise', 'legs', 'Bodyweight', 'iso', false, 'kalf baldır vucut agirligi calf raise ev'],
    ['ex_db_hip_thrust', 'Dumbbell Hip Thrust', 'legs', 'Dumbbell', 'compound', false, 'kalca glute tek dambil hip thrust sehpa'],
    ['ex_db_calf_raise', 'Dumbbell Standing Calf Raise', 'legs', 'Dumbbell', 'iso', true, 'kalf baldır dambil calf raise'],
    ['ex_db_sumo_squat', 'Dumbbell Sumo Squat', 'legs', 'Dumbbell', 'compound', false, 'bacak ic bacak kalca tek dambil sumo squat'],

    // ---- CORE (22) ----
    ['ex_plank', 'Plank', 'core', 'Bodyweight', 'iso', false, 'karin karin kasi core plank izometrik'],
    ['ex_side_plank', 'Side Plank', 'core', 'Bodyweight', 'iso', false, 'karin yan karin oblique side plank core'],
    ['ex_crunch', 'Crunch', 'core', 'Bodyweight', 'iso', false, 'karin mekik crunch core abs'],
    ['ex_cable_crunch', 'Cable Rope Crunch', 'core', 'Cable', 'iso', false, 'karin mekik kablo ip cable crunch abs core'],
    ['ex_machine_crunch', 'Ab Crunch Machine', 'core', 'Machine', 'iso', false, 'karin mekik makine ab crunch machine abs core'],
    ['ex_decline_sit_up', 'Decline Sit-Up', 'core', 'Bodyweight', 'iso', false, 'karin egimli mekik decline situp sit up abs'],
    ['ex_hanging_leg_raise', 'Hanging Leg Raise', 'core', 'Bodyweight', 'compound', false, 'alt karin barfiks asilarak hanging leg raise abs'],
    ['ex_hanging_knee_raise', 'Hanging Knee Raise', 'core', 'Bodyweight', 'iso', false, 'alt karin diz cekme hanging knee raise abs'],
    ['ex_captains_chair_raise', 'Captain\'s Chair Leg Raise', 'core', 'Machine', 'iso', false, 'alt karin makine captains chair leg raise abs'],
    ['ex_lying_leg_raise', 'Lying Leg Raise', 'core', 'Bodyweight', 'iso', false, 'alt karin yerde bacak kaldirma lying leg raise abs'],
    ['ex_reverse_crunch', 'Reverse Crunch', 'core', 'Bodyweight', 'iso', false, 'alt karin ters mekik reverse crunch abs'],
    ['ex_ab_wheel_rollout', 'Ab Wheel Rollout', 'core', 'Equipment', 'compound', false, 'karin tekerlek ab wheel rollout core abs'],
    ['ex_russian_twist', 'Russian Twist', 'core', 'Bodyweight', 'iso', false, 'karin yan karin oblique russian twist core'],
    ['ex_bicycle_crunch', 'Bicycle Crunch', 'core', 'Bodyweight', 'iso', false, 'karin bisiklet mekik oblique bicycle crunch abs'],
    ['ex_mountain_climber', 'Mountain Climber', 'core', 'Bodyweight', 'compound', false, 'karin kardiyo dag tirmanisi mountain climber core'],
    ['ex_dead_bug', 'Dead Bug', 'core', 'Bodyweight', 'iso', false, 'karin derin core dead bug bel'],
    ['ex_bird_dog', 'Bird Dog', 'core', 'Bodyweight', 'iso', false, 'karin bel denge bird dog core'],
    ['ex_pallof_press', 'Cable Pallof Press', 'core', 'Cable', 'iso', false, 'karin yan karin anti rotasyon kablo pallof press'],
    ['ex_cable_woodchop', 'Cable Woodchopper', 'core', 'Cable', 'compound', false, 'karin yan karin oblique kablo woodchopper'],
    ['ex_v_up', 'V-Up', 'core', 'Bodyweight', 'compound', false, 'karin tum karin vup v up core abs'],
    ['ex_hollow_body_hold', 'Hollow Body Hold', 'core', 'Bodyweight', 'iso', false, 'karin izometrik core hollow body hold abs'],
    ['ex_suitcase_carry', 'Single-Arm Suitcase Carry', 'core', 'Dumbbell', 'compound', true, 'karin yan karin tek kol tasima dambil suitcase carry oblique'],

    // ---- CARDIO / OTHER (18) ----
    ['ex_treadmill_run', 'Treadmill Run', 'cardio', 'Machine', 'compound', false, 'kardiyo kosu bandi kosu treadmill run cardio'],
    ['ex_incline_treadmill_walk', 'Incline Treadmill Walk', 'cardio', 'Machine', 'compound', false, 'kardiyo egimli yuruyus kosu bandi incline walk cardio'],
    ['ex_stationary_bike', 'Stationary Bike', 'cardio', 'Machine', 'compound', false, 'kardiyo bisiklet sabit bisiklet stationary bike cycling'],
    ['ex_air_bike', 'Assault / Air Bike', 'cardio', 'Machine', 'compound', false, 'kardiyo hiit air bike assault bike conditioning'],
    ['ex_rowing_machine', 'Rowing Machine (Erg)', 'cardio', 'Machine', 'compound', false, 'kardiyo kurek makinesi rowing machine erg'],
    ['ex_elliptical', 'Elliptical Trainer', 'cardio', 'Machine', 'compound', false, 'kardiyo eliptik bisiklet elliptical machine'],
    ['ex_stairmaster', 'StairMaster', 'cardio', 'Machine', 'compound', false, 'kardiyo merdiven makinesi stairmaster stair climber'],
    ['ex_ski_erg', 'SkiErg', 'cardio', 'Machine', 'compound', false, 'kardiyo kayak makinesi skierg ski erg'],
    ['ex_jump_rope', 'Jump Rope', 'cardio', 'Equipment', 'compound', false, 'kardiyo ip atlama jump rope conditioning'],
    ['ex_burpee', 'Burpee', 'cardio', 'Bodyweight', 'compound', false, 'kardiyo hiit tum vucut burpee conditioning'],
    ['ex_jumping_jack', 'Jumping Jack', 'cardio', 'Bodyweight', 'compound', false, 'kardiyo isinma jumping jack conditioning'],
    ['ex_box_jump', 'Box Jump', 'cardio', 'Equipment', 'compound', false, 'kardiyo patlayici guc kutu ziplama box jump plyometric'],
    ['ex_battle_ropes', 'Battle Ropes', 'cardio', 'Equipment', 'compound', false, 'kardiyo halat savurma battle ropes hiit conditioning'],
    ['ex_kettlebell_swing', 'Kettlebell Swing', 'cardio', 'Kettlebell', 'compound', false, 'kardiyo kalca arka bacak kettlebell girya swing'],
    ['ex_farmers_walk', 'Farmer\'s Walk', 'cardio', 'Dumbbell', 'compound', true, 'kardiyo tasima kavrama trapez dambil farmers walk carry'],
    ['ex_sled_push', 'Sled Push', 'cardio', 'Equipment', 'compound', false, 'kardiyo kizak itme sled push prowler legs conditioning'],
    ['ex_sled_pull', 'Sled Pull', 'cardio', 'Equipment', 'compound', false, 'kardiyo kizak cekme sled pull conditioning'],
    ['ex_turkish_get_up', 'Turkish Get-Up', 'cardio', 'Kettlebell', 'compound', true, 'tum vucut mobilite denge turkish getup get up kettlebell']
  ];

  function normalizeText(str) {
    if (str == null) return '';
    return String(str)
      .replace(/İ/g, 'i')
      .replace(/I/g, 'i')
      .replace(/ı/g, 'i')
      .replace(/Ğ/g, 'g').replace(/ğ/g, 'g')
      .replace(/Ü/g, 'u').replace(/ü/g, 'u')
      .replace(/Ş/g, 's').replace(/ş/g, 's')
      .replace(/Ö/g, 'o').replace(/ö/g, 'o')
      .replace(/Ç/g, 'c').replace(/ç/g, 'c')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  const GROUP_MAP = new Map();
  for (let i = 0; i < GROUPS.length; i++) {
    GROUP_MAP.set(GROUPS[i].id, GROUPS[i]);
  }

  const BY_ID = new Map();
  const EXERCISES = RAW_EXERCISES.map(function (row, idx) {
    const groupObj = GROUP_MAP.get(row[2]);
    const item = {
      id: row[0],
      name: row[1],
      group: row[2],
      equipment: row[3],
      type: row[4],
      doubleWeight: row[5],
      keywords: row[6]
    };
    const nameNorm = normalizeText(item.name);
    const groupTrNorm = groupObj ? normalizeText(groupObj.labelTr) : '';
    const groupEnNorm = groupObj ? normalizeText(groupObj.labelEn) : '';
    const searchStr = normalizeText([
      item.name,
      item.equipment,
      groupObj ? groupObj.labelTr : '',
      groupObj ? groupObj.labelEn : '',
      item.keywords
    ].join(' '));
    Object.defineProperties(item, {
      _nameNorm: { value: nameNorm, enumerable: false },
      _groupTrNorm: { value: groupTrNorm, enumerable: false },
      _groupEnNorm: { value: groupEnNorm, enumerable: false },
      _search: { value: searchStr, enumerable: false },
      _idx: { value: idx, enumerable: false }
    });
    BY_ID.set(item.id, item);
    return item;
  });

  function getGroupLabel(groupId, lang) {
    const g = GROUP_MAP.get(groupId);
    if (!g) return groupId || '';
    return lang === 'en' ? g.labelEn : g.labelTr;
  }

  function findById(id) {
    return BY_ID.get(id) || null;
  }

  function search(opts) {
    const cfg = opts && typeof opts === 'object' ? opts : {};
    const group = cfg.group || 'all';
    const rawLimit = Number(cfg.limit);
    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.floor(rawLimit) : 200;
    const qNorm = normalizeText(cfg.query || '');
    const tokens = qNorm ? qNorm.split(' ') : [];

    const matches = [];
    for (let i = 0; i < EXERCISES.length; i++) {
      const ex = EXERCISES[i];
      if (group !== 'all' && ex.group !== group) continue;

      if (!tokens.length) {
        matches.push(ex);
        if (matches.length >= limit) break;
        continue;
      }

      const hay = ex._search;
      let ok = true;
      for (let t = 0; t < tokens.length; t++) {
        if (hay.indexOf(tokens[t]) === -1) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;

      const nm = ex._nameNorm;
      let rank = 7;
      if (nm === qNorm) {
        rank = 0;
      } else if (nm.indexOf(qNorm) === 0) {
        rank = 1;
      } else if ((' ' + nm).indexOf(' ' + qNorm) !== -1) {
        rank = 2;
      } else if (nm.indexOf(qNorm) !== -1) {
        rank = 3;
      } else {
        let allInName = true;
        for (let t = 0; t < tokens.length; t++) {
          if (nm.indexOf(tokens[t]) === -1) {
            allInName = false;
            break;
          }
        }
        if (allInName) {
          rank = 4;
        } else if (ex._groupTrNorm === qNorm || ex._groupEnNorm === qNorm) {
          rank = 5;
        } else if ((' ' + hay).indexOf(' ' + qNorm) !== -1) {
          rank = 6;
        }
      }
      matches.push({ ex: ex, rank: rank });
    }

    if (!tokens.length) return matches;

    matches.sort(function (a, b) {
      if (a.rank !== b.rank) return a.rank - b.rank;
      return a.ex._idx - b.ex._idx;
    });

    const out = new Array(Math.min(limit, matches.length));
    for (let i = 0; i < out.length; i++) {
      out[i] = matches[i].ex;
    }
    return out;
  }

  window.ExerciseCatalog = {
    GROUPS: GROUPS,
    EXERCISES: EXERCISES,
    normalizeText: normalizeText,
    search: search,
    getGroupLabel: getGroupLabel,
    findById: findById
  };
})();
