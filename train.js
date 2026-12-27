/* Gym Bro Chicken: training mode (exercise animations, muscle map, plan, rest timer). */
(() => {
  'use strict';
  const gym = window.gym;
  if (!gym) return;

  /* ==================== Data ==================== */
  const MUSCLES = {
    full: 'FULL BODY', chest: 'CHEST', back: 'BACK', shoulders: 'SHOULDERS',
    arms: 'ARMS', legs: 'LEGS', glutes: 'GLUTES', core: 'CORE'
  };
  const GEAR = { none: 'NO GEAR', db: 'DUMBBELLS', band: 'BAND' };
  const LEVELS = { beg: 'BEGINNER', mid: 'INTERMEDIATE', adv: 'ADVANCED' };
  const GOALS = {
    muscle: { name: 'BUILD MUSCLE', reps: '8–12', rest: 75 },
    strong: { name: 'GET STRONGER', reps: '5–8', rest: 120 },
    stamina: { name: 'ENDURANCE', reps: '15–20', rest: 45 }
  };

  // [name, gear, muscles worked hardest, helpers, animation, how-to steps, common mistake, extra]
  const EX = {
    pushup: ['Push-Ups', 'none', ['chest'], ['arms', 'shoulders', 'core'], 'pushup',
      ['Hands a bit wider than your shoulders', 'Lower your chest until it nearly touches the floor', 'Push back up, body in one straight line'], 'Hips sagging or sticking up'],
    kneepush: ['Knee Push-Ups', 'none', ['chest'], ['arms', 'shoulders'], 'kneepush',
      ['Knees on the floor, hands under your shoulders', 'Lower your chest slowly', 'Push up and keep hips in line with your back'], 'Bending at the hips', { easy: true }],
    incline: ['Incline Push-Ups', 'none', ['chest'], ['arms', 'core'], 'incline',
      ['Hands on a sturdy bench or table', 'Lower your chest to the edge', 'Push away until arms are straight'], 'Using something that can slide or tip', { easy: true }],
    floorpress: ['Dumbbell Floor Press', 'db', ['chest'], ['arms', 'shoulders'], 'floorpress',
      ['Lie on your back, knees bent', 'Elbows touch the floor gently', 'Press the weights straight above your chest'], 'Slamming elbows into the floor'],
    bandpress: ['Band Chest Press', 'band', ['chest'], ['arms', 'shoulders'], 'bandpress',
      ['Anchor the band behind you at chest height', 'Press both hands forward', 'Come back slowly'], 'Leaning your whole body forward'],

    superman: ['Superman Hold', 'none', ['back'], ['glutes'], 'superman',
      ['Lie face down, arms stretched forward', 'Lift chest and legs a little', 'Hold, look at the floor'], 'Cranking your neck up', { hold: true }],
    snow: ['Prone Arm Sweeps', 'none', ['back'], ['shoulders'], 'sweep',
      ['Lie face down, lift your chest slightly', 'Sweep arms from your hips to overhead', 'Move slowly and keep them off the floor'], 'Rushing the movement'],
    row: ['Bent-Over Rows', 'db', ['back'], ['arms'], 'row',
      ['Soft knees, lean forward with a flat back', 'Pull the weights to your hips', 'Squeeze your back, lower slowly'], 'Rounding your back'],
    bandrow: ['Seated Band Rows', 'band', ['back'], ['arms'], 'bandrow',
      ['Sit tall, loop the band around your feet', 'Pull your hands to your ribs', 'Elbows stay close to your sides'], 'Rocking back and forth'],
    pullapart: ['Band Pull-Aparts', 'band', ['back', 'shoulders'], [], 'pullapart',
      ['Hold the band in front, arms straight', 'Pull it apart until it touches your chest', 'Return slowly'], 'Shrugging your shoulders'],

    wraise: ['Prone W Pulls', 'none', ['back'], ['shoulders'], 'wraise',
      ['Lie face down, arms stretched forward', 'Lift your chest and pull elbows to your ribs', 'Squeeze your back, then reach again'], 'Lifting your chin too high'],
    birddog: ['Bird Dog', 'none', ['back', 'core'], ['glutes'], 'birddog',
      ['On hands and knees', 'Reach one arm forward and the other leg back', 'Return slowly, then switch sides'], 'Twisting your hips', { side: true }],
    taps: ['Shoulder Taps', 'none', ['shoulders'], ['core', 'arms'], 'taps',
      ['Start in a push-up position, feet wide', 'Lift one hand and tap the opposite shoulder', 'Switch hands without rocking'], 'Hips swaying side to side', { side: true }],
benchtri: ['Bench Triceps Press', 'none', ['arms'], ['core', 'chest'], 'benchtri',
      ['Hands close together on a sturdy bench or table', 'Bend your elbows toward the floor', 'Straighten your arms, body in one line'], 'Using something that can slide or tip', { easy: true }],

    pike: ['Pike Push-Ups', 'none', ['shoulders'], ['arms'], 'pike',
      ['Hips high, body in an upside-down V', 'Lower your head toward the floor', 'Push back up'], 'Turning it into a normal push-up'],
    circles: ['Arm Circles', 'none', ['shoulders'], [], 'circles',
      ['Arms out to the sides', 'Draw small circles forward', 'Then switch direction'], 'Big wild swings', { hold: true }],
    ohp: ['Overhead Press', 'db', ['shoulders'], ['arms', 'core'], 'ohp',
      ['Weights at shoulder height', 'Press straight up', 'Lower back to your shoulders'], 'Arching your lower back'],
    lateral: ['Lateral Raises', 'db', ['shoulders'], [], 'lateral',
      ['Light weights at your sides', 'Raise arms out to shoulder height', 'Lower slowly'], 'Swinging heavy weights'],
    bandlateral: ['Band Lateral Raises', 'band', ['shoulders'], [], 'bandlateral',
      ['Stand on the middle of the band', 'Raise arms out to shoulder height', 'Lower with control'], 'Lifting above shoulder height'],

    dip: ['Chair Dips', 'none', ['arms'], ['chest', 'shoulders'], 'dip',
      ['Hands on the edge of a chair that cannot move', 'Bend your elbows straight back', 'Push up until arms are straight'], 'Dropping too low'],
    closepush: ['Close-Grip Push-Ups', 'none', ['arms'], ['chest'], 'closepush',
      ['Hands under your chest, close together', 'Elbows brush your sides', 'Push up in a straight line'], 'Elbows flaring out'],
    curl: ['Bicep Curls', 'db', ['arms'], [], 'curl',
      ['Elbows pinned to your sides', 'Curl the weights up', 'Lower all the way down slowly'], 'Swinging your body'],
    triext: ['Overhead Triceps Extension', 'db', ['arms'], [], 'triext',
      ['Hold one dumbbell behind your head', 'Straighten your arms up', 'Keep elbows pointing to the ceiling'], 'Elbows drifting wide'],
    bandcurl: ['Band Curls', 'band', ['arms'], [], 'bandcurl',
      ['Stand on the band', 'Curl your hands up', 'Resist on the way down'], 'Letting the band snap back'],

    squat: ['Squats', 'none', ['legs', 'glutes'], ['core'], 'squat',
      ['Feet shoulder width apart', 'Sit back and down, chest up', 'Stand up through your whole foot'], 'Knees caving inward'],
    lunge: ['Lunges', 'none', ['legs'], ['glutes'], 'lunge',
      ['Take a long step forward', 'Drop your back knee toward the floor', 'Push back up, then switch legs'], 'Front heel lifting off', { side: true }],
    calf: ['Calf Raises', 'none', ['legs'], [], 'calf',
      ['Stand tall, hold a wall if you need', 'Rise onto your toes', 'Lower slowly'], 'Bouncing'],
    goblet: ['Goblet Squats', 'db', ['legs', 'glutes'], ['core'], 'goblet',
      ['Hold one dumbbell at your chest', 'Squat between your knees', 'Drive up and stand tall'], 'Rounding forward'],
    rdl: ['Romanian Deadlifts', 'db', ['glutes', 'legs'], ['back'], 'rdl',
      ['Soft knees, weights in front of you', 'Push your hips back, flat back', 'Squeeze glutes to stand up'], 'Rounding your back'],
    bandsquat: ['Band Squats', 'band', ['legs', 'glutes'], [], 'bandsquat',
      ['Stand on the band, hands at shoulders', 'Squat down with chest up', 'Stand up against the band'], 'Knees caving inward'],

    bridge: ['Glute Bridges', 'none', ['glutes'], ['legs', 'core'], 'bridge',
      ['Lie on your back, feet flat', 'Lift your hips until your body is straight', 'Squeeze at the top, lower slowly'], 'Pushing from your lower back'],
    kickback: ['Donkey Kicks', 'none', ['glutes'], ['core'], 'kickback',
      ['On hands and knees', 'Kick one bent leg up toward the ceiling', 'Lower it without touching down, then switch'], 'Arching your back', { side: true }],
    bandbridge: ['Banded Glute Bridges', 'band', ['glutes'], ['legs'], 'bandbridge',
      ['Band across your hips, hands holding it down', 'Lift your hips against the band', 'Squeeze for one second'], 'Feet too far from your hips'],

    plank: ['Plank', 'none', ['core'], ['shoulders'], 'plank',
      ['Forearms under your shoulders', 'Body in one straight line', 'Brace your belly and breathe'], 'Holding your breath', { hold: true }],
    crunch: ['Crunches', 'none', ['core'], [], 'crunch',
      ['Lie on your back, knees bent', 'Lift your shoulders off the floor', 'Lower slowly'], 'Pulling on your neck'],
    legraise: ['Leg Raises', 'none', ['core'], [], 'legraise',
      ['Lie flat, hands by your hips', 'Raise straight legs up', 'Lower until just above the floor'], 'Lower back lifting off the floor'],
    climber: ['Mountain Climbers', 'none', ['core'], ['shoulders', 'legs'], 'climber',
      ['Start in a push-up position', 'Drive one knee to your chest', 'Switch legs at a steady pace'], 'Hips bouncing high', { hold: true }],
    deadbug: ['Dead Bug', 'none', ['core'], [], 'deadbug',
      ['On your back, arms and knees up', 'Lower one arm and the opposite leg', 'Return and switch sides'], 'Lower back lifting', { side: true }]
  };
  const ex = id => {
    const [name, gear, main, help, anim, steps, mistake, extra = {}] = EX[id];
    return { id, name, gear, main, help, anim, steps, mistake, ...extra };
  };

  // Order matters: big moves first
  const POOL = {
    chest: ['floorpress', 'bandpress', 'pushup', 'incline', 'kneepush'],
    back: ['row', 'bandrow', 'pullapart', 'snow', 'superman', 'wraise', 'birddog'],
    shoulders: ['ohp', 'pike', 'lateral', 'bandlateral', 'pullapart', 'taps', 'circles'],
    arms: ['curl', 'bandcurl', 'triext', 'dip', 'closepush', 'benchtri'],
    legs: ['goblet', 'bandsquat', 'squat', 'rdl', 'lunge', 'calf'],
    glutes: ['rdl', 'bandbridge', 'bridge', 'goblet', 'squat', 'kickback'],
    core: ['plank', 'crunch', 'deadbug', 'legraise', 'climber']
  };

  function buildPlan({ muscle, gear, level, goal }) {
    const usable = id => ex(id).gear === 'none' || ex(id).gear === gear;
    const hard = new Set(['pike', 'climber', 'legraise', 'closepush']);
    const rank = id => {
      const e = ex(id);
      let r = e.gear === gear ? 0 : 10;                  // chosen gear first
      if (level === 'beg' && hard.has(id)) r += 20;
      if (level === 'beg' && e.easy) r -= 5;
      if (level !== 'beg' && e.easy) r += 5;
      return r;
    };
    const sorted = list => list.filter(usable).map((id, i) => ({ id, i })).sort((a, b) => rank(a.id) - rank(b.id) || a.i - b.i).map(o => o.id);
    const count = { beg: 3, mid: 4, adv: 5 }[level];
    let ids;
    if (muscle === 'full') {
      ids = [];
      const groups = ['legs', 'chest', 'back', 'core', 'shoulders', 'glutes', 'arms'];
      for (const g of groups) {
        if (ids.length >= count + 1) break;
        const id = sorted(POOL[g]).find(x => !ids.includes(x));
        if (id) ids.push(id);
      }
    } else ids = sorted(POOL[muscle]).slice(0, count);

    const g = GOALS[goal];
    const sets = { beg: 2, mid: 3, adv: 4 }[level];
    const hold = { beg: 20, mid: 35, adv: 50 }[level];
    return ids.map(id => {
      const e = ex(id);
      // Bodyweight moves cannot be loaded heavy, so strength is trained with slower, harder reps
      const reps = e.hold ? `${hold} s` : g.reps + (e.side ? ' each side' : '');
      const tip = !e.hold && goal === 'strong' && e.gear === 'none' ? '3 seconds down on every rep' : '';
      return { ...e, sets, reps, rest: e.hold ? Math.min(g.rest, 60) : g.rest, tip, holdSecs: e.hold ? hold : 0 };
    });
  }
  const minutes = plan => Math.round(3 + plan.reduce((t, e) => t + e.sets * ((e.holdSecs || 40) + e.rest), 0) / 60);

  const WEEK = {
    beg: [['Mon', 'Full body'], ['Wed', 'Full body'], ['Fri', 'Full body']],
    mid: [['Mon', 'Chest + Arms'], ['Tue', 'Legs + Glutes'], ['Thu', 'Back + Shoulders'], ['Sat', 'Full body + Core']],
    adv: [['Mon', 'Chest'], ['Tue', 'Back + Core'], ['Wed', 'Legs'], ['Fri', 'Shoulders + Arms'], ['Sat', 'Glutes + Core']]
  };

  /* ==================== The 3D coach (coach.js, loaded when training opens) ==================== */
  const RED = '#ff3b30', ORG = '#ff9a1f';
  let coach = null, coachReady = null;
  const loadCoach = () => coachReady ||= new Promise(done => {
    const s = document.createElement('script');
    s.src = 'coach.js';
    s.onload = () => { coach = window.GymCoach || null; done(coach); };
    s.onerror = () => { coachReady = null; s.remove(); done(null); };      // offline once: try again next time
    document.head.append(s);
  });
  const model = e => ({ key: e.anim, main: e.main, help: e.help });

  /* ==================== Muscle map ==================== */
  function bodyMap(main, help) {
    const color = m => main.includes(m) ? RED : help.includes(m) ? '#ffa23a' : '#57486f';
    const part = (m, shape) => shape.replace('/>', ` fill="${color(m)}" stroke="#1c1624" stroke-width="2"/>`);
    const skin = shape => shape.replace('/>', ' fill="#3d3151"/>');
    const figure = (x, front) => `<g transform="translate(${x} 0)">`
      + skin('<circle cx="60" cy="24" r="19"/>') + `<path d="M76 24 l13 5 l-13 6z" fill="${ORG}" opacity="${front ? 1 : 0}"/>`
      + skin('<rect x="35" y="44" width="50" height="78" rx="22"/>')
      + part('shoulders', '<ellipse cx="34" cy="55" rx="11" ry="12"/>') + part('shoulders', '<ellipse cx="86" cy="55" rx="11" ry="12"/>')
      + part('arms', '<rect x="14" y="62" width="15" height="34" rx="7" transform="rotate(12 21 62)"/>') + part('arms', '<rect x="91" y="62" width="15" height="34" rx="7" transform="rotate(-12 99 62)"/>')
      + part('arms', '<rect x="8" y="97" width="12" height="30" rx="6" transform="rotate(8 14 97)"/>') + part('arms', '<rect x="100" y="97" width="12" height="30" rx="6" transform="rotate(-8 106 97)"/>')
      + (front
        ? part('chest', '<path d="M39 56 Q48 47 59 53 V75 Q45 79 39 68Z"/>') + part('chest', '<path d="M81 56 Q72 47 61 53 V75 Q75 79 81 68Z"/>') + part('core', '<rect x="46" y="80" width="28" height="38" rx="9"/>')
        : part('back', '<path d="M41 50 Q60 44 79 50 L72 84 L60 96 L48 84Z"/>') + part('back', '<rect x="49" y="93" width="22" height="18" rx="7"/>') + part('glutes', '<ellipse cx="48" cy="123" rx="13" ry="12"/>') + part('glutes', '<ellipse cx="72" cy="123" rx="13" ry="12"/>'))
      + part('legs', `<rect x="39" y="${front ? 122 : 136}" width="18" height="${front ? 48 : 34}" rx="9"/>`) + part('legs', `<rect x="63" y="${front ? 122 : 136}" width="18" height="${front ? 48 : 34}" rx="9"/>`)
      + part('legs', '<rect x="41" y="172" width="13" height="32" rx="6"/>') + part('legs', '<rect x="66" y="172" width="13" height="32" rx="6"/>')
      + `<text x="60" y="222" text-anchor="middle" font-size="12" font-weight="800" fill="#b3a6c2">${front ? 'FRONT' : 'BACK'}</text></g>`;
    return `<svg viewBox="0 0 260 228" class="map" role="img" aria-label="Muscles worked: ${[...main, ...help].map(m => MUSCLES[m]).join(', ')}">${figure(0, true)}${figure(140, false)}</svg>`;
  }

  /* ==================== Screens ==================== */
  const css = `
  .btn.train { grid-column: 1 / -1; order: -2; min-height: 50px; background: var(--go); color: var(--go-ink); font-size: clamp(16px, 4.4vw, 19px); }
  @media (max-height: 700px) {
    .app:not(.testing) .actions { grid-template-columns: minmax(0, 1fr) 48px auto; }
    .app:not(.testing) .btn.train { grid-column: 1; order: -2; min-height: 46px; font-size: 14px; }
    .app:not(.testing) .share-link { order: -1; min-height: 46px; font-size: 20px; }
    .app:not(.testing) .share-link .text { display: none; }
    .app:not(.testing) .btn.shop { min-height: 46px; font-size: 13px; }
  }
  #train { max-height: 100dvh; height: 100dvh; border-radius: 0; border: 0; margin: 0 auto; padding: calc(env(safe-area-inset-top) + 12px) 14px calc(env(safe-area-inset-bottom) + 14px); background: var(--bg); }
  #train h2 { font-family: var(--display); font-weight: 800; font-size: 24px; line-height: 1.1; text-transform: uppercase; }
  .tr-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 8px; }
  .tr-label { margin: 14px 0 7px; font-size: 12px; font-weight: 800; letter-spacing: .06em; color: var(--muted); text-transform: uppercase; }
  .chips { display: flex; flex-wrap: wrap; gap: 7px; }
  .chip { min-height: 44px; padding: 0 14px; border-radius: 14px; background: var(--panel); border: 1.5px solid var(--line); font-family: var(--display); font-weight: 800; font-size: 14px; }
  .chip[aria-pressed="true"] { background: var(--yolk); border-color: var(--yolk); color: #2a1a00; }
  #train .btn.big { width: 100%; min-height: 58px; font-size: 20px; margin-top: 16px; }
  .tr-meta { font-size: 14px; color: var(--muted); margin-bottom: 10px; line-height: 1.4; }
  .xlist { display: grid; gap: 8px; padding: 0; list-style: none; }
  .xrow { display: grid; grid-template-columns: 104px 1fr; gap: 10px; align-items: center; width: 100%; text-align: left; padding: 8px; background: var(--panel); border: 1px solid var(--line); border-radius: 18px; }
  .xrow b { display: block; color: var(--text); font-family: var(--display); font-size: 17px; line-height: 1.15; text-transform: uppercase; }
  .xrow span { display: block; font-size: 13px; color: var(--muted); margin-top: 3px; }
  .xrow em { display: block; font-style: normal; font-weight: 800; font-size: 14px; color: var(--go); margin-top: 3px; }
  .week { display: grid; gap: 5px; margin-top: 4px; }
  .week div { display: flex; justify-content: space-between; padding: 9px 13px; background: var(--panel); border-radius: 12px; font-size: 14px; }
  .stagebox { position: relative; height: min(46dvh, 100vw); min-height: 230px; background: radial-gradient(circle at 50% 40%, #56418a, #241b36 78%); border: 1px solid var(--line); border-radius: 22px; overflow: hidden; }
  .stagebox .coach { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: pan-y; cursor: grab; }
  .stagebox.photo { height: auto; }
  .flat { width: 100%; height: 100%; background-size: 800% 100%; background-repeat: no-repeat; }
  .stagebox .flat { left: 50%; right: auto; width: auto; aspect-ratio: 1; transform: translateX(-50%); }
  .pic .flat { width: 92px; margin: 0 auto; }
  .flatmode [data-go="turn"] { display: none; }
  .stagebox p { position: absolute; margin: 0; pointer-events: none; }
  .cue { top: 9px; left: 0; right: 0; text-align: center; font-family: var(--display); font-weight: 800; font-size: 23px; color: var(--yolk); text-shadow: 0 2px 5px #000, 0 0 2px #000; }
  .none .cue { top: 40%; padding: 0 24px; font-size: 18px; } .none .cams { display: none; }
  .works { left: 12px; bottom: 11px; font-size: 12px; font-weight: 800; line-height: 1.5; text-shadow: 0 1px 3px #000; }
  .works b, .works i { display: block; font-style: normal; } .works b { color: #ff6a60; } .works i { color: #ffae52; }
  .cams { position: absolute; right: 8px; bottom: 8px; display: flex; gap: 6px; }
  .cams button { min-height: 44px; padding: 0 12px; border-radius: 13px; background: rgba(15, 11, 20, .72); border: 1px solid rgba(255, 255, 255, .2); font-family: var(--display); font-weight: 800; font-size: 13px; }
  .cams button[aria-pressed="true"] { background: var(--yolk); color: #2a1a00; }
  .reps { top: 8px; right: 14px; min-width: 52px; text-align: center; font-family: var(--display); font-weight: 800; font-size: 50px; line-height: 1; font-variant-numeric: tabular-nums; text-shadow: 0 3px 8px #000; }
  .reps[data-wait] { color: var(--aqua); } .reps.full { color: var(--go); }
  .pulse { animation: pulse .7s ease-in-out infinite alternate; }
  @keyframes pulse { to { transform: scale(1.03); box-shadow: 0 0 24px rgba(77, 255, 136, .6); } }
  .pic { width: 104px; height: 92px; margin: 0 !important; background: radial-gradient(circle at 50% 40%, #56418a, #2a203b); border-radius: 12px; overflow: hidden; }
  .pic img { display: block; width: 100%; height: 100%; }
  .dose { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; margin: 10px 0; text-align: center; }
  .dose div { background: var(--panel); border: 1px solid var(--line); border-radius: 14px; padding: 8px 4px; font-size: 11px; color: var(--muted); text-transform: uppercase; }
  .dose b { display: block; text-transform: none; font-family: var(--display); font-size: 22px; color: var(--text); }
  .how { margin: 0; padding-left: 20px; font-size: 15px; line-height: 1.55; }
  .avoid { margin-top: 8px; font-size: 14px; color: var(--hot); }
  .map { display: block; width: 100%; max-width: 270px; margin: 6px auto 0; }
  .legend { text-align: center; font-size: 13px; color: var(--muted); margin-top: 4px; }
  .legend b { color: ${RED}; } .legend i { font-style: normal; font-weight: 800; color: #ffa23a; }
  .setline { text-align: center; margin: 12px 0 2px; font-family: var(--display); font-weight: 800; font-size: 30px; }
  .timer { text-align: center; font-family: var(--display); font-weight: 800; font-size: 76px; line-height: 1; font-variant-numeric: tabular-nums; color: var(--aqua); margin: 12px 0 4px; }
  .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 10px; }
  .pair .btn { background: var(--panel-hi); border: 1px solid var(--line); }
  .progress { height: 7px; border-radius: 7px; background: #0a070e; overflow: hidden; margin-bottom: 9px; }
  .progress i { display: block; height: 100%; background: var(--go); }
  .safety { margin-top: 14px; font-size: 12px; color: var(--muted); line-height: 1.45; text-align: center; }`;
  document.head.append(Object.assign(document.createElement('style'), { textContent: css }));

  const openBtn = Object.assign(document.createElement('button'), { className: 'btn train', id: 'trainBtn', textContent: '💪 TRAIN WITH ME' });
  document.querySelector('.actions').prepend(openBtn);
  const dlg = Object.assign(document.createElement('dialog'), { id: 'train' });
  dlg.setAttribute('aria-label', 'Training');
  document.body.append(dlg);

  const KEY = 'gym-bro-train';
  let choice = { muscle: 'full', gear: 'none', level: 'beg', goal: 'muscle' };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    const ok = { muscle: MUSCLES, gear: GEAR, level: LEVELS, goal: GOALS };
    for (const k in ok) if (saved && ok[k][saved[k]]) choice[k] = saved[k];
  } catch (e) { /* storage blocked */ }
  const remember = () => { try { localStorage.setItem(KEY, JSON.stringify(choice)); } catch (e) { /* private mode */ } };

  let plan = [], run = null, mover = null, startTimer = 0, ticker = 0, wake = null;

  function stopMotion() { coach?.stop(); mover = null; clearTimeout(startTimer); }
  function stopTimer() { clearInterval(ticker); ticker = 0; }

  // Shows the moving chicken. With `count` it gives 3 seconds to get ready, then counts the reps.
  async function move(e, count = 0) {
    const box = dlg.querySelector('.stagebox');
    await loadCoach();
    if (!box.isConnected) return;
    if (!coach) { box.classList.add('none'); box.querySelector('.cue').textContent = 'Could not load the moves. Check your connection.'; return; }
    box.classList.toggle('flatmode', !coach.has3D());
    const cue = box.querySelector('.cue'), reps = box.querySelector('.reps');
    let counting = false;
    const sides = e.side ? 2 : 1;
    mover = coach.play(box, model(e), {
      cue: text => { if (!count || counting || !reps.dataset.wait) cue.textContent = text; },
      rep: n => {
        if (!counting) return;
        const full = Math.floor(n / sides);
        if (n % sides || full > count) return;
        reps.textContent = full;
        if (full < count) { gym.sfx.click(); return; }
        counting = false;
        reps.classList.add('full');
        gym.sfx.success();
        navigator.vibrate?.(80);
        dlg.querySelector('[data-go="done"]')?.classList.add('pulse');
      }
    });
    if (slowMo) mover.slow(true);
    if (!count) return;
    reps.hidden = false;
    mover.hold(true);
    reps.dataset.wait = '1';
    const ready = n => {
      if (!box.isConnected) return;
      if (n) { cue.textContent = 'GET READY'; reps.textContent = n; startTimer = setTimeout(ready, 1000, n - 1); return; }
      delete reps.dataset.wait;
      reps.textContent = '0';
      counting = true;
      mover?.hold(false);
    };
    ready(3);
  }
  let slowMo = false;

  const stage = e => `<div class="stagebox"><p class="cue">LOADING</p><p class="works"><b>● ${e.main.map(m => MUSCLES[m]).join(' + ')}</b>${e.help.length ? `<i>● ${e.help.map(m => MUSCLES[m]).join(' + ')}</i>` : ''}</p><p class="reps" hidden></p><div class="cams"><button data-go="slow" aria-pressed="${slowMo}">SLOW</button><button data-go="turn">↻ TURN</button></div></div>`;
  async function thumbs() {
    const boxes = [...dlg.querySelectorAll('.pic')];
    await loadCoach();
    for (const box of boxes) {
      if (!box.isConnected) return;
      if (!coach) return;
      const e = model(plan[box.dataset.pic]);
      box.innerHTML = coach.has3D() ? `<img alt="" src="${coach.thumb(e)}">` : `<div class="flat" style="background-image:url(${coach.sprite(e)});background-position-x:71.43%"></div>`;
      await new Promise(r => setTimeout(r));                 // keeps the screen responsive
    }
  }
  const top = (title, back) => `<div class="tr-top">${back ? '<button class="close" data-go="back" aria-label="Back">‹</button>' : ''}<h2 style="flex:1">${title}</h2><button class="close" data-go="close" aria-label="Close training">✕</button></div>`;

  function show(html) {
    stopMotion();
    dlg.innerHTML = html;
    dlg.scrollTop = 0;
  }

  let screen = 'setup';
  function setup() {
    screen = 'setup';
    const group = (key, label, options, name = v => v) => `<p class="tr-label">${label}</p><div class="chips" role="group" aria-label="${label}">${Object.entries(options).map(([k, v]) => `<button class="chip" data-set="${key}:${k}" aria-pressed="${choice[key] === k}">${name(v)}</button>`).join('')}</div>`;
    show(top('Train with me')
      + group('muscle', 'What do you want to train?', MUSCLES)
      + group('gear', 'What do you have?', GEAR)
      + group('level', 'Your level', LEVELS)
      + group('goal', 'Your goal', GOALS, g => g.name)
      + '<button class="btn go big" data-go="plan">MAKE MY PLAN</button>'
      + '<p class="safety">General fitness guidance, not medical advice. Stop if something hurts. New to exercise or have a health condition? Ask a doctor first.</p>');
  }

  function showPlan() {
    screen = 'plan';
    plan = buildPlan(choice);
    const gearMissing = choice.gear !== 'none' && !plan.some(e => e.gear === choice.gear);
    show(top(`${MUSCLES[choice.muscle]} PLAN`, true)
      + `<p class="tr-meta">${plan.length} exercises, about ${minutes(plan)} min. Start with 3 min of easy warm-up.${gearMissing ? ' No good ' + GEAR[choice.gear].toLowerCase() + ' move for this one, so these use your body.' : ''} Tap an exercise to watch it.</p>`
      + `<ul class="xlist">${plan.map((e, i) => `<li><button class="xrow" data-look="${i}"><span class="pic" data-pic="${i}"></span><span><b>${e.name}</b><em>${e.sets} sets × ${e.reps}</em><span>Rest ${e.rest} s</span></span></button></li>`).join('')}</ul>`
      + '<button class="btn go big" data-go="start">START WORKOUT</button>'
      + `<p class="tr-label">Your week</p><div class="week">${WEEK[choice.level].map(([d, w]) => `<div><b>${d}</b><span>${w}</span></div>`).join('')}</div>`
      + '<p class="safety">Pick a weight that leaves you 2 or 3 reps in the tank. When the top of the range feels easy, go a bit heavier or add a rep.</p>');
    thumbs();
  }

  const info = e => `<div class="dose"><div><b>${e.sets}</b>sets</div><div><b>${e.reps.replace(' each side', '')}</b>${e.holdSecs ? 'time' : e.side ? 'reps a side' : 'reps'}</div><div><b>${e.rest}s</b>rest</div></div>`;
  const details = e => `<ol class="how">${e.steps.map(s => `<li>${s}</li>`).join('')}</ol><p class="avoid">✋ Avoid: ${e.mistake.toLowerCase()}</p>${e.tip ? `<p class="avoid" style="color:var(--yolk)">🔥 Make it harder: ${e.tip}</p>` : ''}<p class="tr-label" style="text-align:center">Muscles working</p>${bodyMap(e.main, e.help)}<p class="legend"><b>● ${e.main.map(m => MUSCLES[m]).join(', ')}</b>${e.help.length ? ` &nbsp; <i>● ${e.help.map(m => MUSCLES[m]).join(', ')}</i>` : ''}</p>`;

  function look(i) {
    screen = 'look';
    const e = plan[i];
    show(top(e.name, true) + stage(e) + info(e) + details(e));
    move(e);
  }

  /* ==================== Workout run ==================== */
  async function keepAwake(on) {
    try {
      if (on && !wake) wake = await navigator.wakeLock?.request('screen');
      else if (!on) { await wake?.release(); wake = null; }
    } catch (e) { wake = null; }
  }

  function startRun() {
    run = { i: 0, set: 1, done: 0, total: plan.reduce((t, e) => t + e.sets, 0) };
    keepAwake(true);
    gym.count('workout-started');
    showSet();
  }

  const bar = () => `<div class="progress"><i style="width:${run.done / run.total * 100}%"></i></div>`;

  function showSet() {
    screen = 'run';
    stopTimer();
    const e = plan[run.i];
    show(top(e.name) + bar() + stage(e)
      + `<p class="setline">SET ${run.set} OF ${e.sets} · ${e.reps}</p>`
      + (e.holdSecs
        ? `<button class="btn go big" data-go="hold">START ${e.holdSecs} s TIMER</button>`
        : '<button class="btn go big" data-go="done">SET DONE ✓</button>')
      + '<div class="pair"><button class="btn" data-go="skip">SKIP EXERCISE</button><button class="btn" data-go="how">HOW TO</button></div>');
    move(e, e.holdSecs ? 0 : +e.reps.match(/–(\d+)/)[1]);
  }

  // Counts down on the real clock, so it stays right when the phone sleeps
  function countdown(seconds, onTick, onEnd) {
    stopTimer();
    let end = Date.now() + seconds * 1000, shown = null;
    const tick = () => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      if (left !== shown) {
        shown = left;
        onTick(left);
        if (left <= 3 && left > 0) gym.sfx.click();
      }
      if (!left) { stopTimer(); navigator.vibrate?.([120, 60, 120]); gym.sfx.success(); onEnd(); }
    };
    ticker = setInterval(tick, 200);
    tick();
    return extra => { end += extra * 1000; tick(); };
  }
  let addTime = null;

  function hold() {
    const e = plan[run.i];
    const btn = dlg.querySelector('[data-go="hold"]');
    btn.disabled = true;
    // three seconds to get into position
    countdown(3, n => { btn.textContent = n ? `GET READY ${n}` : 'GO!'; },
      () => countdown(e.holdSecs, n => { btn.textContent = `HOLD ${n} s`; }, setDone));
  }

  function setDone() {
    const e = plan[run.i];
    run.done += 1;
    if (run.set < e.sets) { run.set += 1; rest(e.rest, e); }
    else nextExercise(e.rest);
  }

  function nextExercise(restSecs) {
    run.i += 1;
    run.set = 1;
    if (run.i >= plan.length) return finish();
    rest(restSecs, plan[run.i]);
  }

  function rest(seconds, next) {
    screen = 'run';
    show(top('Rest') + bar() + '<p class="timer" role="timer"></p>'
      + `<p class="tr-meta" style="text-align:center">Next: <b>${next.name}</b>, set ${run.set} of ${next.sets}</p>`
      + stage(next)
      + '<div class="pair"><button class="btn" data-go="more">+15 s</button><button class="btn" data-go="ready">SKIP REST</button></div>');
    move(next);
    const out = dlg.querySelector('.timer');
    addTime = countdown(seconds, n => { out.textContent = `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; }, showSet);
  }

  function finish() {
    screen = 'finish';
    stopTimer();
    const sets = run.done;
    run = null;
    keepAwake(false);
    if (!sets) return setup();
    const first = gym.completeWorkout();
    show(top('Workout done') + `<div class="stagebox photo"><img src="beast.png" alt="" style="display:block;width:70%;margin:0 auto"></div>`
      + `<p class="setline">${sets} SETS IN THE BAG 💪</p><p class="tr-meta" style="text-align:center">${first ? 'Your workout goal is ticked and your chicken grew.' : 'Extra work today. Your chicken noticed.'}</p>`
      + '<button class="btn go big" data-go="close">BACK TO MY CHICKEN</button>');
    gym.sfx.fanfare();
    gym.confetti(150);
    gym.count('workout-finished');
  }

  function leave() {
    stopMotion();
    stopTimer();
    keepAwake(false);
    run = null;
    dlg.close();
  }

  // Leaving in the middle of a workout asks once
  function askLeave(btn) {
    if (!run || btn?.dataset.armed) return leave();
    if (btn) { btn.dataset.armed = '1'; btn.textContent = 'END?'; btn.style.color = 'var(--hot)'; setTimeout(() => { delete btn.dataset.armed; btn.textContent = '✕'; btn.style.color = ''; }, 3000); }
  }

  dlg.addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    const { set, go, look: index } = b.dataset;
    if (set) {
      const [key, value] = set.split(':');
      choice[key] = value;
      remember();
      gym.sfx.click();
      for (const x of b.parentElement.children) x.setAttribute('aria-pressed', x === b);
      return;
    }
    if (index !== undefined) { gym.sfx.click(); return look(+index); }
    gym.sfx.click();
    if (go === 'plan') { showPlan(); gym.count('plan-made'); }
    else if (go === 'back') { if (screen === 'look') showPlan(); else if (screen === 'how') showSet(); else setup(); }
    else if (go === 'start') startRun();
    else if (go === 'done') setDone();
    else if (go === 'hold') hold();
    else if (go === 'skip') nextExercise(20);
    else if (go === 'how') { stopTimer(); screen = 'how'; const e = plan[run.i]; show(top(e.name, true) + stage(e) + info(e) + details(e)); move(e); }
    else if (go === 'slow') { slowMo = !slowMo; mover?.slow(slowMo); b.setAttribute('aria-pressed', slowMo); }
    else if (go === 'turn') mover?.view();
    else if (go === 'more') addTime?.(15);
    else if (go === 'ready') showSet();
    else if (go === 'close') askLeave(b);
  });
  dlg.addEventListener('cancel', ev => { if (run) { ev.preventDefault(); askLeave(dlg.querySelector('[data-go="close"]')); } });
  dlg.addEventListener('close', () => { stopMotion(); stopTimer(); keepAwake(false); run = null; });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && run) { wake = null; keepAwake(true); } });

  openBtn.addEventListener('click', () => { loadCoach(); gym.sfx.click(); setup(); dlg.showModal(); dlg.scrollTop = 0; gym.count('train-opened'); });

  window.gymTrain = { EX, ex, buildPlan };   // used by the tests
})();
