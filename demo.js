/* Demo mode for the life dashboard.
   Everything here is made up: the person, the plans, the messages, the money.
   It stands in for the saved database, the calendar, the mailbox and the AI answers,
   so the page runs on any website. Changes stay in memory and are gone after a reload. */
(() => {
'use strict';

/* ---------- dates: everything is counted from today, so the demo never gets old ---------- */
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const at = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const plus = (s, n) => { const d = at(s); d.setDate(d.getDate() + n); return iso(d); };
const weekday = s => (at(s).getDay() + 6) % 7;
const addMonth = (m, n) => { const [a, b] = m.split('-').map(Number), t = a * 12 + b - 1 + n; return `${Math.floor(t / 12)}-${pad(t % 12 + 1)}`; };
const NOW = new Date(), T = iso(NOW), MIN = NOW.getHours() * 60 + NOW.getMinutes(), DAY = 864e5;
const day = n => plus(T, n), stamp = n => Date.now() + n * DAY;
/* the same "random" numbers on every visit */
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];

/* ---------- the small database ---------- */
const DB = {}, listeners = {};
const col = c => DB[c] ??= new Map();
const fill = (c, o) => { for (const [k, v] of Object.entries(o)) col(c).set(k, v); };
const copy = v => JSON.parse(JSON.stringify(v));

/* goals and the work planned for them */
fill('prio', {
  paper: { n: 'Work project', g: 'do', o: 1, d: day(11), pin: 'paper', st: [{ t: 'Read the feedback once', x: 1 }, { t: 'Write the missing page' }, { t: 'Ask one person to check it' }] },
  fellow: { n: 'Job application', g: 'do', o: 2, d: day(6), pin: 'steps', st: [{ t: 'Open the form and copy the questions' }, { t: 'Write one rough first paragraph' }] },
  site: { n: 'Personal website', g: 'soon', o: 3, d: day(23), pin: 'city', st: [{ t: 'Pick three photos you like' }] },
  course: { n: 'Photography course', g: 'soon', o: 4, d: day(38), pin: 'books' },
  lang: { n: 'Spanish', g: 'slow', o: 5, d: day(62), pin: 'tram', st: [{ t: 'Listen to one short podcast' }] },
  race: { n: '10 km run', g: 'slow', o: 6, d: day(96), pin: 'track' },
  photo: { n: 'Family photo book', g: 'rest', o: 7, pin: 'home' },
  talk: { n: 'Team presentation', g: 'do', o: 8, d: day(-9), done: day(-10), pin: 'disco' }
});
const WEEK = [
  ['Job application', 'Work project', 'Personal website'],
  ['Work project', 'Photography course'],
  ['Job application', 'Spanish'],
  ['Personal website', 'Work project'],
  ['Photography course', 'Spanish', 'Personal website'],
  ['Personal website'], ['Spanish']
];
const SLOT = ['09:00–10:30', '11:00–12:30', '14:00–15:30'], SLOT_END = [630, 750, 930];
const due = Object.fromEntries([...col('prio').values()].map(g => [g.n, g.d]));
for (let i = -42; i <= 62; i++) {
  const d = day(i), n = weekday(d);
  let L = WEEK[n].map(x => i < -11 && x === 'Job application' ? 'Team presentation' : x);
  if (i === 0) L = ['Work project', 'Job application', 'Spanish'];
  L = [...new Set(L.map(x => !due[x] || d < due[x] ? x : 'Photography course'))].filter(x => !due[x] || d < due[x]);
  if (!L.length) L = ['Family photo book'];
  fill('plan', { [d]: { ph: 'home', t: L.map((x, k) => ({ w: SLOT[k], x })) } });
  const t = {};
  /* past sessions are done. Today the ones before the last hour are done, so there is always a next one */
  L.forEach((_, k) => { if (i < 0 || i === 0 && SLOT_END[k] < MIN - 30) t[k] = 1; });
  if (Object.keys(t).length) fill('ticks', { [d]: { t } });
  if (i < 0 && i > -30) {
    const l = {};
    L.forEach((x, k) => { if ((i + k) % 3) l['a' + (at(d).getTime() + k * 1e6)] = { n: x, m: pick([50, 75, 90, 90]) }; });
    if (Object.keys(l).length) fill('focus', { [d]: { l } });
  }
}
if (MIN > 660) fill('focus', { [T]: { l: { ['a' + (Date.now() - 2 * 36e5)]: { n: 'Work project', m: 90 } } } });

fill('dates', {
  d1: { n: 'Job application', d: day(6), k: 'work' },
  d2: { n: 'Work project, final version', d: day(11), k: 'work' },
  d3: { n: 'Send the slides to Leo', d: day(2), k: 'work' },
  d4: { n: 'Personal website goes live', d: day(23), k: 'work' },
  m1: { n: 'Compare internet prices', d: day(4), k: 'money', s: 'The plan renews next month' },
  m2: { n: 'Pay the dentist', d: day(9), k: 'money' },
  m3: { n: 'Cancel the old streaming trial', d: day(-2), k: 'money', done: day(-3) }
});
fill('todo', {
  t1: { t: 'Book the weekend trip', d: T, at: stamp(-1) },
  t2: { t: 'Reply to Maya about Saturday', d: T, at: stamp(-1.1) },
  t3: { t: 'Ask Sam for feedback', d: day(1), at: stamp(-2), by: 'coach' },
  t4: { t: 'New running socks', d: day(3), at: stamp(-2) },
  t5: { t: 'Water the balcony plants', d: day(-1), done: day(-1), at: stamp(-3) },
  t6: { t: 'Tell Leo the slides are ready', d: day(-4), done: day(-4), at: stamp(-6), by: 'coach' }
});

/* mood and small daily things */
for (let i = -75; i < 0; i++) {
  if (rnd() < .12) continue;
  const m = pick([1, 2, 2, 3, 3, 3, 3, 4, 4]);
  const s = { m, mt: [pick(['Work', 'Study', 'People']), pick(['Training', 'Rest', 'Food', 'Me time'])] };
  if (rnd() < .82) s.nc = 1;
  if (rnd() < .6) s.calm = true;
  if (i === -1) Object.assign(s, { m: 3, nc: 1, calm: true, g1: 'A long walk', g2: 'Coffee with Maya', g3: 'The hard part is finally done', mn: 'Calm and busy', am: 1, pm: 1 });
  if (i === -2) Object.assign(s, { m: 3, nc: 1, g1: 'Sun on the balcony' });
  fill('soul', { [day(i)]: s });
}
fill('soul', { [T]: { int: 'My work is clear, my mornings are slow, and I finish what I start.', ...(MIN > 1080 ? { nc: 1 } : {}) } });
fill('asks', {
  a1: { t: 'A calm week for my sister', at: stamp(-9) },
  a2: { t: 'Courage to send the application', at: stamp(-5) },
  a3: { t: 'Good news about the new home', at: stamp(-20) },
  a4: { t: 'That the presentation goes well', at: stamp(-24), done: day(-10) }
});

/* happy thoughts. The groups are: now, day, hobby, soft (bittersweet) and later (someday) */
const HAPPY = {
  now: ['Fresh sheets', 'The first coffee, before anyone writes to me', 'A long shower with music', 'Sun on the kitchen floor', 'Texting a friend a silly photo', 'Soup on a rainy day'],
  day: ['Waking up by the sea', 'A dinner table with room for ten', 'Showing my family a city I love', 'A garden with tomatoes'],
  hobby: ['Reading a whole book in a weekend', 'Painting small postcards', 'A puzzle with too many pieces', 'Baking bread'],
  soft: ['Old photos from school'],
  later: ['Moving to a new city']
};
let hn = 0;
for (const [g, L] of Object.entries(HAPPY)) L.forEach(t => { hn++; fill('happy', { ['h' + hn]: { g, o: hn, t, at: stamp(-30) + hn } }); });

/* dreams, questions and the picture board */
fill('life', {
  l1: { t: 'A job that feels like mine', h: 'year', at: stamp(-60), pin: 'waves' },
  l2: { t: 'Finish the big project', h: 'soon', at: stamp(-59), pin: 'paper' },
  l3: { t: 'Run 10 km without stopping', h: 'soon', at: stamp(-58), pin: 'track' },
  l4: { t: 'Speak Spanish with confidence', h: 'year', at: stamp(-57), pin: 'tram' },
  l5: { t: 'An emergency fund that lets me sleep', h: 'year', at: stamp(-56), pin: 'rest' },
  l6: { t: 'A home with morning light', h: 'few', at: stamp(-55), pin: 'home' },
  l7: { t: 'Hike in the mountains', h: 'few', at: stamp(-54), pin: 'hike' },
  l8: { t: 'A summer by a lake, without a laptop', h: 'one', at: stamp(-53), pin: 'lake' },
  l9: { t: 'Speak in front of a full room', h: 'soon', at: stamp(-80), done: day(-10), pin: 'disco' }
});
fill('year', {
  vision: { t: 'I do work I enjoy, and I have two free evenings a week and I use them.' },
  keep: { t: 'Eight hours of sleep. Sunday without a laptop.' },
  focus: { t: 'The project first, then the application.' },
  change: { t: 'Saying yes before I have looked at my week.' }
});
const PIC = { plan: 'Poster: Stick to the plan', lake: 'Evening sun over a lake', coffee: 'Coffee and a list for today', 'one-thing': 'Poster: One thing at a time', city: 'A desk at night above the city', tram: 'A yellow tram on a hill', books: 'A stack of books with a cup on top', oranges: 'Orange slices on pink', steps: 'Poster: Small steps, big view', waves: 'Waves under a red sun', track: 'A running track at sunrise', cherries: 'Cherries on a pink check', plane: 'Clouds through a plane window', rest: 'Poster: Rest is part of the plan', arches: 'Colourful arches', paper: 'A finished page with a check mark', court: 'A tennis court from above', disco: 'Poster: Celebrate it', hike: 'A path up to a mountain', home: 'A living room with a green sofa' };
Object.entries(PIC).forEach(([k, a], i) => fill('pins', { [k]: { img: k, a, at: stamp(-90) + i } }));

fill('prefs', {
  news: { topics: 'Science, food, running', city: 'Riverside', trips: [], auto: true },
  train: { days: [0, 2, 4], add: { [day(1)]: weekday(day(1)) === 5 || weekday(day(1)) === 6 ? { Run: 1 } : {} } },
  reflect: { t: 'Let me do today with care and without hurry.' },
  jobs: { auto: false, last: day(-2), seen: [], q: 'Courses, side projects and part-time jobs. Remote or close to home, a few hours a week.' },
  affirm: { l: ['Small steps count today.', 'I have time for the life I want.', 'I start before I feel ready.', 'Calm work is still fast work.', 'What I learn today stays with me.', 'I finish one thing and then I rest.'] },
  neet: { cur: 'ask-if-someone-is-free-on-saturday' }
});

/* weather and news */
const DRY = [['Sunny', 24, 15, 0], ['Sunny', 25, 16, 0], ['Partly cloudy', 23, 15, 10], ['Light clouds', 21, 14, 15], ['Partly cloudy', 22, 14, 10], ['Sunny', 24, 15, 5], ['Light clouds', 22, 14, 20]];
const warm = [-9, -8, -5, -3, 0, 3, 5, 5, 3, 0, -5, -8][NOW.getMonth()];
const wx = i => { const [sky, hi, lo, rain] = DRY[i % 7]; return { hi: hi + warm, lo: lo + warm, rain, sky, c: 'Riverside' }; };
fill('brief', { [T]: {
  news: [
    { k: 'Science', t: 'Sample headline: why short breaks help you think', x: 'In the real app this is a short summary of an article, with its link.', src: 'sample news' },
    { k: 'Food', t: 'Sample headline: five easy dinners for busy weeks', x: 'Topics are typed in plain words and can be changed at any time.', src: 'sample news' },
    { k: 'Running', t: 'Sample headline: why easy runs should feel easy', x: 'One quick look a day, and no feed to scroll.', src: 'sample news' }
  ],
  wx: { ...wx(0), snow: false, wind: 14, days: [1, 2, 3, 4, 5, 6].map(i => ({ d: day(i), ...wx(i) })) }, at: Date.now()
} });

/* ---------- training ---------- */
const lift = (n, kg, r, k) => ({ n, sets: Array.from({ length: k }, () => ({ kg, r })) });
fill('ff', { profile: { onboarded: true, plan: 'fb3', eq: 'gym', exp: 'some', goal: 'muscle', tr: 3 } });
let turn = 0;
for (let i = -56; i < 0; i++) {
  const d = day(i), n = weekday(d), w = Math.floor((i + 56) / 7), log = {}, wk = [];
  if ([0, 2, 4].includes(n) && (rnd() < .9 || i > -8)) {
    const a = turn++ % 2 === 0;
    wk.push({ id: 's' + i, name: a ? 'Full body A' : 'Full body B', plan: a ? 'Full body A' : 'Full body B', type: 'strength', min: 45 + Math.floor(rnd() * 12), prs: [], ex: a
      ? [lift('Squat', 40 + w * 2.5, 8, 3), lift('Bench press', 27.5 + w, 8, 3), lift('Barbell row', 30 + w, 10, 3), lift('Romanian deadlift', 40 + w * 2.5, 10, 2), lift('Lateral raise', 5, 14, 2), { n: 'Plank', sets: [{ s: 40 }, { s: 40 }, { s: 35 }] }]
      : [lift('Deadlift', 55 + w * 2.5, 6, 2), lift('Overhead press', 20 + w * .5, 8, 3), lift('Lat pulldown', 35 + w, 10, 3), lift('Bulgarian split squat', 10, 10, 2), lift('Incline dumbbell press', 12, 10, 2), lift('Dumbbell curl', 7, 12, 2)] });
  }
  if (n === 5 && (rnd() < .9 || i > -8)) { const km = 5 + w * .7; wk.push({ id: 'r' + i, name: 'Run', type: 'run', km: Math.round(km * 10) / 10, min: Math.round(km * 6.1) }); }
  if (n === 1) log['Pilates18:00'] = 1;
  if (n === 3) log['Flow class18:30'] = 1;
  if (Object.keys(log).length) fill('gymlog', { [d]: { t: log } });
  if (wk.length) fill('ff', { ['d' + d]: { entries: [], wk } });
}

{ const e = { 1: ['Pilates18:00', 1140], 3: ['Flow class18:30', 1170] }[weekday(T)]; if (e && MIN > e[1]) fill('gymlog', { [T]: { t: { [e[0]]: 1 } } }); }

/* ---------- calendar ---------- */
let EVENTS = [];
const ev = (id, d, a, b, summary, location) => ({ id, status: 'confirmed', summary, location, start: { dateTime: `${d}T${a}:00` }, end: { dateTime: `${d}T${b}:00` } });
for (let i = -21; i <= 90; i++) {
  const d = day(i), n = weekday(d);
  if (n === 1) EVENTS.push(ev('pil' + i, d, '18:00', '18:50', 'Pilates', 'The studio'));
  if (n === 3) EVENTS.push(ev('flow' + i, d, '18:30', '19:20', 'Flow class', 'The studio'));
  if (n === 0 && i) EVENTS.push(ev('sync' + i, d, '16:30', '17:00', 'Team call'));
}
EVENTS.push(ev('din', T, '19:45', '21:30', 'Dinner with Maya', ''), ev('mkt', day(2), '16:30', '17:15', 'Call with Sam'), ev('doc', day(5), '16:00', '16:40', 'Dentist'), ev('film', day(8), '20:00', '22:15', 'Open-air cinema'),
  { id: 'trip', status: 'confirmed', summary: 'Weekend by the sea', start: { date: day(12) }, end: { date: day(14) } });

/* ---------- mail ---------- */
const mail = (id, who, a, days, subject, snippet, unread) => ({ id, messages: [{ sender: `${who} <${a}>`, date: new Date(Date.now() - days * DAY).toISOString(), subject, snippet, labelIds: unread ? ['INBOX', 'UNREAD'] : ['INBOX'], addressDisplayNames: [{ emailAddress: a, displayName: who }], toRecipients: ['me@example.com'] }] });
const MAIL = [
  mail('m1', 'Sam', 'sam@example.org', .12, 'Your draft', 'I read it and I like it. Could you send me the last page too?', 1),
  mail('m2', 'Leo', 'leo@example.net', .5, 'Your presentation', 'People keep asking for your slides. Can I share them with the team?', 1),
  mail('m3', 'Maya', 'maya@example.com', 1.3, 'Saturday?', 'The market opens at nine. I can bring the coffee if you bring the bags.'),
  mail('m4', 'Nora', 'nora@example.org', 2.6, 'Interview for the new role', 'Would Tuesday or Wednesday afternoon work for a first call of 30 minutes?'),
  mail('m5', 'Kim', 'kim@example.com', 5, 'Weekend plans', 'I found a small place near the beach. Two nights, breakfast included.'),
  mail('m6', 'Robin', 'robin@example.net', 8, 'Running group', 'We meet at the park at eight. Easy pace, promise.')
];

/* ---------- career ---------- */
/* the first topics are solved, two questions are due again */
const SOLVED = "say-good-morning ask-how-someone-is say-you-are-doing-well say-your-name say-nice-to-meet-you say-see-you-tomorrow say-please-and-thank-you ask-where-someone-is-from introduce-a-friend say-it-is-good-to-see-you-again order-a-coffee-with-milk ask-for-the-menu ask-how-much-it-costs ask-for-the-bill say-it-was-delicious ask-for-water-without-ice say-you-do-not-eat-meat ask-what-they-recommend ask-for-a-table-outside ask-to-pay-by-card ask-where-the-station-is buy-one-ticket ask-when-the-train-leaves say-turn-left say-it-is-straight-on ask-if-it-is-far ask-which-bus-goes-to-the-beach say-you-are-lost ask-someone-to-repeat-slowly say-you-missed-the-train say-when-you-get-up say-you-are-tired-today say-you-work-from-home say-you-have-time-tomorrow say-you-go-for-a-run say-what-day-it-is say-what-you-did-yesterday say-you-are-going-to-cook say-you-forgot-something say-you-are-almost-ready".split(' ');
SOLVED.forEach((id, i) => fill('lc', { [id]: { ok: i % 5 ? 1 : 2, again: day(i === 7 || i === 21 ? -1 : 4 + i) } }));
fill('lc', { 'ask-if-someone-is-free-on-saturday': {
  code: '¿Eres libre el sábado?',
  msgs: [
    { r: 'u', c: 'I am not sure about the verb.' },
    { r: 'a', c: 'Good question, and the rest of your sentence is right.\n\n**Hint 2.** Spanish has two verbs for "to be": `ser` for what something is, and `estar` for how it is right now. Which one fits "free on Saturday"?' }
  ] } });
fill('jobs', {
  j1: { t: 'Project coordinator', o: 'Bright Studio', h: 'Full time', w: 'Two days a week from home', d: day(6), x: 'Keep a small team and its projects on track. Paid.', u: '', s: '', at: stamp(-3) },
  j2: { t: 'Evening photography course', o: 'Open Arts School', h: '3 hours a week', w: 'Ten weeks, evenings', d: day(19), x: 'Small group, one photo walk each week, a show at the end.', u: '', s: '', at: stamp(-4), nw: day(-1) },
  j3: { t: 'Community garden helper', o: 'Green Corner', h: '2 hours a week', w: 'Saturday mornings', d: '', x: 'Help plant, water and share the harvest. Volunteer.', u: '', s: '', at: stamp(-8) },
  j4: { t: 'Mentoring programme', o: 'Next Step Network', h: '1 hour a week', w: 'Starts in spring', op: day(12), d: day(44), x: 'Monthly talks with someone who already does the job you want. Free.', u: '', s: '', at: stamp(-9) },
  j5: { t: 'Creative project grant', o: 'Small Ideas Fund', h: 'Flexible', w: 'Four months', d: day(-5), ap: day(-8), x: 'Support for one personal project with a clear end.', u: '', s: 'app', at: stamp(-20) }
});
const req = (t, m, w, me, evd, nx = '') => ({ t, m, w, me, ev: evd, nx });
fill('roles', {
  r1: { n: 'Project manager', o: 1, at: day(-3), sum: 'You plan well and people trust you. The biggest gap is experience with budgets.',
    jobs: [{ o: 'Bright Studio', t: 'Project Coordinator', u: '', w: 'Two days from home, still open.' }, { o: 'Harbour Events', t: 'Project Manager', u: '', w: 'In the office, still open.' }, { o: 'Tidy Home', t: 'Junior Project Manager', u: '', w: 'Two days a week in the office.' }, { o: 'Lumen Works', t: 'Team Lead, Projects', u: '', w: 'Fully remote, closes soon.' }, { o: 'Next Step Network', t: 'Programme Manager', u: '', w: 'Remote, starts in spring.' }],
    req: [req('Planning and deadlines', 5, 0, 'yes', 'You ran three projects and they ended on time.'), req('Clear writing', 4, 1, 'yes', 'Your reports are short and people use them.'), req('Spreadsheets', 4, 0, 'part', 'You use them, but mostly the basics.', 'Build one project plan in a spreadsheet'), req('Working with a budget', 3, 1, 'no', 'Nothing in your CV shows this yet.', 'Ask to follow the budget of one project'), req('Presenting to a group', 3, 2, 'yes', 'You gave a team presentation this month.'), req('Teamwork', 2, 3, 'yes', 'You worked with four different teams.'), req('Leading meetings', 2, 2, 'part', 'You led a few small ones.', 'Lead the next team call'), req('A second language', 1, 2, 'part', 'You are learning Spanish.', 'Write one short email in Spanish')],
    hist: [{ w: 'Three years ago', t: 'Most ads asked for experience in the same field.', u: '' }, { w: 'Last year', t: 'Remote teamwork moved from nice to have to required.', u: '' }, { w: 'Now', t: 'More ads ask for clear writing and fewer ask for a certain degree.', u: '' }],
    hire: [{ o: 'Bright Studio', t: 'A 30 minute call, then a short planning task at home.' }, { o: 'Harbour Events', t: 'A talk about one past project, then you meet the team.' }] },
  r2: { n: 'Event planner', o: 2, at: day(-3), sum: 'You are organised and calm under pressure. Working with suppliers is the part to practise.',
    jobs: [{ o: 'Harbour Events', t: 'Event Planner', u: '', w: 'Some weekends, still open.' }, { o: 'Open Arts School', t: 'Event Coordinator', u: '', w: 'Part time, still open.' }, { o: 'Green Corner', t: 'Community Events', u: '', w: 'Part time possible.' }],
    req: [req('Organisation', 3, 0, 'yes', 'Your projects and your calendar show it.'), req('Working with suppliers', 3, 0, 'part', 'You did it once for a team day.', 'Ask three places for a price'), req('Calm under pressure', 2, 1, 'yes', 'You solved two last-minute changes.'), req('Budget for one event', 2, 0, 'no', 'Not visible in your CV yet.', 'Plan one small event with a fixed budget'), req('Social media', 1, 2, 'no', 'Not in your CV.', 'Write three posts for one event')], hist: [], hire: [{ o: 'Open Arts School', t: 'You plan one small event on paper and talk it through.' }] }
});

/* ---------- coach ---------- */
fill('coach', {
  notes: { l: [{ t: 'You work best before noon.', at: stamp(-20) }, { t: 'You want the application sent two days before it closes.', at: stamp(-4) }, { t: 'A run helps you more than an evening of planning.', at: stamp(-12) }] },
  chat: { m: [
    { r: 'a', c: 'Good morning. Job application is due soon and one session is still open. What makes it hard to start?', at: stamp(-1.02) },
    { r: 'u', c: 'I keep polishing the project because it feels safer.', at: stamp(-1.01) },
    { r: 'a', c: 'That fits what I see: the project got most of your sessions this week and the application got two. The project is in good shape. The application is the one with the closer date.\n\nWrite one rough paragraph first. Can you do 25 minutes on it now?', at: stamp(-1), add: [{ k: 'start', t: 'Job application', m: 25 }, { t: 'Ask Sam for feedback', d: day(1), ok: 1 }] }
  ] }
});

/* ---------- wardrobe ---------- */
const W = {}, item = (id, name, category, colour, warmth, occasions, worn, last, extra = {}) => {
  W['w-' + id] = { name, category, colour, brand: '', condition: 'Good', warmth, layer: false, occasions, paid: 0, est: 0, lastWorn: day(-last), wornCount: worn, status: 'active', img: `clean/${id}.jpg`, orig: '', added: day(-200), createdAt: stamp(-200) + Object.keys(W).length, reviewed: true, advice: { v: 'keep', why: '' }, ...extra };
};
const say = (v, why) => ({ advice: { v, why } });
item('coat-wool', 'Navy wool coat', 'Outerwear', 'Navy', 2, ['Casual', 'Work', 'Smart', 'Evening'], 31, 9, { condition: 'Like new', paid: 140, ...say('keep', 'The best shape you own. Wear it over everything.') });
item('coat-shearling', 'Camel shearling coat', 'Outerwear', 'Camel', 3, ['Casual', 'Work', 'Smart'], 18, 40, { paid: 165, ...say('keep', 'It makes plain jeans look planned.') });
item('coat-parka', 'Green rain parka', 'Outerwear', 'Green', 2, ['Casual', 'Work'], 26, 14, { paid: 90, ...say('keep', 'Not glamorous, but dry. Keep the rest of the look simple.') });
item('coat-puffer', 'Cream puffer jacket', 'Outerwear', 'Cream', 3, ['Casual'], 9, 60, { paid: 80 });
item('tee-white', 'White T-shirt', 'Tops', 'White', 1, ['Casual', 'Work'], 44, 3, { paid: 18, fav: true, ...say('keep', 'Tuck the front in and it goes with every bottom you own.') });
item('tee-stripe', 'Striped Breton top', 'Tops', 'White', 1, ['Casual', 'Work'], 29, 6, { paid: 32, ...say('keep', 'A classic. Try it with the red bag.') });
item('shirt', 'Blue poplin shirt', 'Tops', 'Blue', 1, ['Work', 'Smart', 'Casual'], 21, 8, { paid: 39, ...say('keep', 'Wear it open over the white T-shirt on slow days.') });
item('knit-turtle', 'Black ribbed turtleneck', 'Knitwear', 'Black', 2, ['Work', 'Smart', 'Evening', 'Casual'], 33, 12, { paid: 45, fav: true });
item('knit-cable', 'Cream cable sweater', 'Knitwear', 'Cream', 3, ['Casual', 'Work'], 15, 20, { paid: 55 });
item('cardigan', 'Pink cardigan', 'Knitwear', 'Pink', 2, ['Casual', 'Work'], 19, 5, { paid: 42, layer: true, ...say('keep', 'Your happiest colour. Let it be the only bright piece.') });
item('hoodie', 'Orange hoodie', 'Tops', 'Orange', 2, ['Casual'], 4, 210, { est: 15, paid: 40, ...say('sell', 'It fights with every other colour you own, and you have not worn it since last season.') });
item('jeans', 'Wide blue jeans', 'Bottoms', 'Denim', 2, ['Casual', 'Work'], 52, 2, { paid: 70, fav: true, ...say('keep', 'The right length and the right width. Buy no other jeans.') });
item('jeans-skinny', 'Old skinny jeans', 'Bottoms', 'Navy', 2, ['Casual'], 12, 320, { condition: 'Fair', ...say('donate', 'Worn at the knees and no longer your shape. Someone else can use them.') });
item('trousers', 'Black wide trousers', 'Bottoms', 'Black', 2, ['Work', 'Smart', 'Evening'], 27, 7, { paid: 59 });
item('skirt', 'Green satin skirt', 'Bottoms', 'Green', 1, ['Smart', 'Evening', 'Work'], 11, 18, { paid: 48, ...say('keep', 'Pair the shine with something matte, like the turtleneck.') });
item('dress', 'Burgundy slip dress', 'Dresses', 'Burgundy', 1, ['Evening', 'Smart'], 6, 45, { paid: 75, condition: 'Like new' });
item('sneakers', 'White sneakers', 'Shoes', 'White', 1, ['Casual', 'Work'], 61, 2, { paid: 85, ...say('fix', 'Clean the soles and they look new again.') });
item('loafers', 'Burgundy loafers', 'Shoes', 'Burgundy', 2, ['Work', 'Smart', 'Evening', 'Casual'], 24, 8, { paid: 95 });
item('boots', 'Black ankle boots', 'Shoes', 'Black', 3, ['Casual', 'Work', 'Smart', 'Evening'], 30, 15, { paid: 110 });
item('tote', 'Brown leather tote', 'Bags', 'Brown', 2, ['Work', 'Casual'], 48, 3, { paid: 99 });
item('bag-red', 'Red shoulder bag', 'Bags', 'Red', 2, ['Casual', 'Smart', 'Evening'], 17, 6, { paid: 52, fav: true, ...say('keep', 'The small spark that finishes a plain outfit.') });
item('scarf', 'Red wool scarf', 'Accessories', 'Red', 3, ['Casual', 'Work'], 14, 50, { paid: 25 });
item('gloves', 'Black wool gloves', 'Accessories', 'Black', 3, ['Casual', 'Work'], 10, 60, { paid: 15 });
item('beanie', 'Cream beanie', 'Accessories', 'Cream', 3, ['Casual'], 8, 70, { paid: 18 });
item('sunglasses', 'Black sunglasses', 'Accessories', 'Black', 1, ['Casual', 'Smart'], 22, 4, { paid: 35 });
item('sport-top', 'Lilac training top', 'Activewear', 'Lilac', 1, ['Gym'], 34, 2, { paid: 28 });
item('leggings', 'Black leggings', 'Activewear', 'Black', 2, ['Gym'], 40, 2, { paid: 38 });
item('run-shoes', 'Pink running shoes', 'Activewear', 'Pink', 1, ['Gym'], 36, 3, { paid: 120 });
fill('wa_items', W);
const look = (id, title, ids, score, wx, occ, tip, to10 = '', rain = false) => ({ id, title, ids: ids.map(x => 'w-' + x), score, wx, occ, tip, to10, rain });
const LOOKS = [
  look('L1', 'Stripes and denim', ['tee-stripe', 'jeans', 'sneakers', 'bag-red', 'sunglasses'], 10, [2, 3, 4], ['Casual', 'Work'], 'Tuck the front in and let the red bag be the only bright piece.'),
  look('L2', 'Soft pink, wide blue', ['tee-white', 'cardigan', 'jeans', 'loafers', 'tote'], 9.5, [2, 3], ['Casual', 'Work'], 'Leave the cardigan open and roll the sleeves once.', 'you swap the tote for the red bag.'),
  look('L3', 'Quiet office', ['shirt', 'trousers', 'loafers', 'tote'], 9, [2, 3], ['Work', 'Smart'], 'Open one more button and push up the sleeves.', 'you add a thin belt.'),
  look('L4', 'Evening green', ['knit-turtle', 'skirt', 'boots', 'bag-red'], 10, [1, 2], ['Evening', 'Smart'], 'Matte on top, shine below. Nothing else is needed.'),
  look('L5', 'Dinner in burgundy', ['dress', 'loafers', 'bag-red'], 9.5, [3, 4], ['Evening', 'Smart'], 'Keep the jewellery small and let the colour do the work.', 'you carry a smaller bag.'),
  look('L6', 'Coat weather', ['coat-wool', 'knit-turtle', 'jeans', 'boots', 'scarf'], 10, [0, 1], ['Casual', 'Work'], 'Let the scarf hang loose so the coat keeps its shape.', '', true),
  look('L7', 'Sunday sweater', ['knit-cable', 'jeans', 'sneakers', 'tote'], 9, [1, 2], ['Casual'], 'Half tuck the sweater so the waist stays visible.', 'you clean the sneakers first.'),
  look('L8', 'Meeting day', ['coat-wool', 'knit-turtle', 'trousers', 'loafers', 'tote'], 9.5, [1, 2], ['Work', 'Smart'], 'One dark line from top to toe makes you look taller.', 'you add one gold earring.'),
  look('L9', 'White on denim', ['tee-white', 'jeans', 'loafers', 'bag-red'], 9.5, [3, 4], ['Casual', 'Work'], 'Roll the sleeves twice. It turns a plain tee into a choice.', 'you add the sunglasses.'),
  look('L10', 'Warm evening skirt', ['tee-white', 'skirt', 'sneakers', 'bag-red'], 9, [3, 4], ['Evening', 'Smart', 'Casual'], 'Knot the T-shirt at the waist.', 'you swap the sneakers for sandals.'),
  look('L11', 'Black and calm', ['knit-turtle', 'trousers', 'loafers', 'bag-red'], 9.5, [1, 2, 3], ['Evening', 'Work', 'Smart'], 'All black, one red point. Done.', 'you add small gold earrings.'),
  look('G1', 'Gym bag', ['sport-top', 'leggings', 'run-shoes'], 9, [0, 1, 2, 3, 4], ['Gym'], 'Pack it the evening before.', 'you add a light jacket.')
];
fill('wa_stylist', {
  looks: { looks: LOOKS, tried: ['L1', 'L6'] },
  report: { headline: 'You own great basics. Now wear them on purpose.', score: 7.5, vibe: 'Relaxed classic with one red spark', vibeWhy: 'Denim, navy and cream do most of the work, and one bright piece finishes it. When you add a second bright piece, the look gets loud.', strengths: ['Coats that fit and will last for years.', 'One pair of jeans that is exactly right.', 'The red bag lifts every plain outfit.'], fixes: ['Too few warm-weather shoes.', 'The orange hoodie fights with everything.', 'The sneakers need cleaning.'], formulas: LOOKS.slice(0, 6).map(l => ({ title: l.title, ids: l.ids, tip: l.tip })), shopping: [{ item: 'Flat leather sandals', why: 'Every summer look you have ends in sneakers.' }, { item: 'A thin black belt', why: 'It finishes trousers and jeans in one step.' }, { item: 'Small gold earrings', why: 'One detail for all the dark evening looks.' }], rules: ['One bright piece, never two.', 'Something tucked, always.', 'Matte with shine, not shine with shine.', 'If you would not wear it tomorrow, let it go.'], got: [1], tried: [] }
});
fill('wa_settings', { profile: { city: 'Riverside' } });

/* ---------- money, in cents ---------- */
const M0 = `${NOW.getFullYear() - 1}-12`, M = T.slice(0, 7), PAY = 420000;
const cat = (id, n, g, t, o = {}) => ({ id, n, g, t, ...o });
const CATS = [
  cat('rent', 'Rent', 'bills', 140000, { day: 1, auto: M0 + '-01' }), cat('power', 'Utilities and internet', 'bills', 16000, { day: 5, auto: M0 + '-01' }), cat('phone', 'Phone', 'bills', 4500, { day: 8, auto: M0 + '-01' }), cat('tram', 'Transport', 'bills', 9000, { day: 3, auto: M0 + '-01' }), cat('gym', 'Gym', 'bills', 4000, { day: 10, auto: M0 + '-01' }),
  cat('food', 'Groceries', 'every', 45000), cat('out', 'Eating out', 'every', 20000), cat('care', 'Household', 'every', 9000), cat('wear', 'Shopping', 'every', 10000),
  cat('trip', 'Travel', 'year', 25000, { goal: 200000, note: 'One big trip a year.' }), cat('gift', 'Gifts', 'year', 5000), cat('laptop', 'New laptop', 'year', 10000, { goal: 140000 }), cat('health', 'Health', 'year', 7500),
  cat('emerg', 'Emergency fund', 'save', 40000, { goal: 1000000, note: 'Three quiet months, whatever happens.' }), cat('home', 'Home fund', 'save', 75000, { goal: 3000000, note: 'A little every month.' })
];
const sumOf = g => CATS.filter(c => g.includes(c.g)).reduce((s, c) => s + c.t, 0);
fill('bu_budget', {
  accounts: { list: [
    { id: 'main', n: 'Checking', open: sumOf(['bills', 'year']), j: 'Paycheck in, rent and fixed costs out' },
    { id: 'card', n: 'Spending card', open: sumOf(['every']), j: 'Groceries, eating out, everyday spending' },
    { id: 'safe', n: 'Emergency fund', open: 280000, j: 'Only for real emergencies' },
    { id: 'save', n: 'Savings', open: 575000, j: 'Home fund, a little every month' }
  ] },
  plan: { start: M0, cats: CATS },
  pig: { n: 'the piggy bank' },
  wish: { l: [{ id: 'w1', n: 'Film camera', p: 18000, d: day(-1) }, { id: 'w2', n: 'Second pair of running shoes', p: 9500, d: day(-9), s: 'no' }, { id: 'w3', n: 'Smart lamp', p: 6000, d: day(-20), s: 'no' }] },
  path: {
    steps: 'January|Give every pot a name;February|Compare two internet plans;March|Cancel one thing you do not use;April|Move the trip money on pay day;May|Check your phone contract;June|Look at your subscriptions;July|Plan a summer with a number;August|Do nothing. Let it run;September|Look at your insurance;October|Set a gift budget;November|Write a wish list instead of buying;December|Look back and pick one habit'.split(';').map(x => { const [w, t] = x.split('|'); return { w, t, s: 'Ten minutes, then it is done.' }; }),
    ifs: [{ n: 'Cook at home more', t: 'Eat out one time less each week', s: '$50 more in savings every month', each: 5000 }, { n: 'Bonus', t: 'The autumn bonus arrives', s: '$900 once, in October', once: 90000, m: `${NOW.getFullYear()}-10` }]
  },
  history: {
    title: `What ${NOW.getFullYear() - 1} looked like`, lead: 'Twelve months from your statements, in one picture.', note: 'The line is your usual pay. Three months went over it.', sum: 'Most of the difference was going out and small online orders.',
    pay: PAY, kept: 310000, spend: [371000, 362000, 392000, 384000, 428000, 388000, 466000, 441000, 376000, 369000, 389000, 415000],
    habits: [{ n: 'Eating out', v: '11 times', s: 'a month on average', r: 'Pick two evenings and enjoy them fully.' }, { n: 'Small online orders', v: '$64', s: 'a month, mostly under $20', r: 'Put it on the wish list and wait three days.' }, { n: 'Unused subscriptions', v: '$19', s: 'a month for two apps', r: 'Gone since January. Well done.' }],
    cmp: [{ n: 'Rent and fixed costs', a: 176000, p: 173500 }, { n: 'Groceries', a: 48500, p: 45000 }, { n: 'Eating out', a: 39000, p: 20000 }, { n: 'Shopping', a: 24500, p: 10000 }, { n: 'Travel', a: 36000, p: 25000 }]
  }
});
const SHOPS = { food: [['Corner market', 1200, 3200], ['Farmers market', 900, 2600], ['Big weekly shop', 4800, 7600]], out: [['Coffee shop', 450, 1100], ['Lunch', 1200, 1900], ['Dinner with friends', 2400, 4200]], care: [['Pharmacy', 800, 2200], ['Household store', 1200, 3200]], wear: [['Clothes', 1800, 4500], ['Bookstore', 900, 2400]] };
let n = 0;
const tx = (d, c, a, k, p, o = {}) => fill('bu_tx', { ['x' + pad(++n).padStart(4, '0')]: { d, c, a, k, p, ...o } });
const alloc = first => Object.fromEntries(CATS.map(c => [c.id, c.t + (first ? { emerg: 240000, home: 500000 }[c.id] || 0 : 0)]));
for (let m = M0; m <= M; m = addMonth(m, 1)) {
  fill('bu_months', { [m]: { a: alloc(m === M0) } });
  const [y, k] = m.split('-').map(Number), len = new Date(y, k, 0).getDate(), left = { food: 45000, out: 20000, care: 9000, wear: 10000 };
  CATS.filter(c => c.auto).forEach(c => { const d = `${m}-${pad(c.day)}`; if (d <= T) tx(d, -c.t, 'main', c.id, c.n); });
  for (let q = 1; q <= len; q++) {
    const d = `${m}-${pad(q)}`;
    if (d > T) break;
    for (const [c, chance] of [['food', .42], ['out', .3], ['care', .13], ['wear', .07]]) {
      if (rnd() > chance) continue;
      const [p, lo, hi] = pick(SHOPS[c]), v = Math.round(lo + rnd() * (hi - lo));
      if (v > left[c] * (q < 24 ? .55 : 1)) continue;
      left[c] -= v; tx(d, -v, 'card', c, p);
    }
    if (q === 12 && ['03', '06', '09', '12'].includes(m.slice(5))) tx(d, -2800, 'main', 'gift', 'Birthday present');
    if (q === 16 && ['05', '08'].includes(m.slice(5))) tx(d, -41000, 'main', 'trip', 'A long weekend away');
  }
  /* what is left at the end of a month moves into savings */
  if (m < M) {
    const a = col('bu_months').get(m).a, rest = Object.values(left).reduce((x, y) => x + y, 0);
    for (const c in left) a[c] -= left[c];
    a.home += rest; tx(`${m}-${pad(len)}`, rest, 'card', 'move', '', { b: 'save' });
  }
  if (`${m}-28` <= T) {
    const d = `${m}-28`, N = addMonth(m, 1);
    tx(d, PAY, 'main', 'in', 'Paycheck');
    tx(d, sumOf(['every']), 'main', 'move', '', { b: 'card' });
    tx(d, 40000, 'main', 'move', '', { b: 'safe' });
    tx(d, 75000, 'main', 'move', '', { b: 'save' });
    if (N > M) fill('bu_months', { [N]: { a: alloc(false) } });
  }
}

/* ---------- the database as the page expects it ---------- */
const snap = c => ({ docs: [...col(c)].map(([id, v]) => ({ id, exists: true, data: () => copy(v) })), metadata: { fromCache: false } });
const one = (c, id) => { const v = col(c).get(id); return { id, exists: !!v, data: () => v && copy(v), metadata: { fromCache: false } }; };
const changed = c => queueMicrotask(() => (listeners[c] || []).forEach(f => f()));
const on = (c, f) => { (listeners[c] ??= new Set()).add(f); setTimeout(f); return () => listeners[c].delete(f); };
const doc = (c, id) => ({
  id,
  set: async v => { col(c).set(id, copy(v)); changed(c); },
  update: async v => { col(c).set(id, { ...col(c).get(id), ...copy(v) }); changed(c); },
  delete: async () => { col(c).delete(id); changed(c); },
  get: async () => one(c, id),
  onSnapshot: cb => on(c, () => cb(one(c, id)))
});
const db = {
  collection: c => ({ doc: id => doc(c, id), get: async () => snap(c), onSnapshot: cb => on(c, () => cb(snap(c))) }),
  doc: p => { const i = p.lastIndexOf('/'); return doc(p.slice(0, i), p.slice(i + 1)); }
};

/* ---------- calendar and mail ---------- */
const mcp = { async callTool(server, tool, a = {}) {
  if (tool === 'list_events') return { payload: { events: EVENTS.filter(e => { const d = (e.start.dateTime || e.start.date).slice(0, 10); return d >= String(a.startTime).slice(0, 10) && d < String(a.endTime).slice(0, 10); }).map(copy) } };
  if (tool === 'create_event') {
    const t = x => x && typeof x === 'object' ? x : /T/.test(x || '') ? { dateTime: x } : { date: x }, e = { id: 'new' + Date.now(), status: 'confirmed', summary: a.summary || a.title, location: a.location || '', start: t(a.startTime || a.start), end: t(a.endTime || a.end || a.startTime) };
    EVENTS.push(e); return { payload: copy(e) };
  }
  if (tool === 'delete_event') { EVENTS = EVENTS.filter(e => e.id !== (a.eventId || a.event_id || a.id)); return { payload: {} }; }
  if (tool === 'search_threads') {
    const q = String(a.query || '');
    if (/in:sent/.test(q)) return { payload: { threads: [{ id: 'sent', messages: [{ sender: 'Me <me@example.com>', date: new Date(Date.now() - 9 * DAY).toISOString(), subject: 'Hello', snippet: '', labelIds: ['SENT'], addressDisplayNames: [], toRecipients: ['maya@example.com'] }] }] } };
    const free = q.replace(/(^|\s)-?\(?\w+:(\([^)]*\)|\S+)/g, ' ').replace(/-\S+/g, ' ').trim().toLowerCase(), L = /\w+:/.test(q.replace('in:inbox', '')) || !free ? MAIL : MAIL.filter(t => free.split(/\s+/).every(w => JSON.stringify(t.messages[0]).toLowerCase().includes(w)));
    return { payload: { threads: L.map(copy) } };
  }
  return { payload: {} };
}, async describeTool() { return { inputSchema: { properties: {} } }; } };

/* ---------- sample answers, where the real app asks an AI ---------- */
const wait = ms => new Promise(r => setTimeout(r, ms));
const NOTE = 'Sample answer. The real app asks an AI here.';
const last = m => String(m[m.length - 1]?.content || '');
const URGENT = /suicid|kill (myself|me)|end my life|want to die|don.?t want to live|hurt myself|self.?harm/i;
const openToday = () => { const p = col('plan').get(T)?.t || [], k = col('ticks').get(T)?.t || {}; return p.map((x, i) => ({ x: x.x, w: x.w.slice(0, 5), on: !!k[i] })).filter(x => !x.on); };
function coach(t) {
  const O = openToday(), first = O[0], late = O[O.length - 1];
  if (URGENT.test(t)) return 'This is only a demo and nobody reads this chat, but if you mean it, please talk to someone now. If you are in danger, call your local emergency number (112 in Europe). You can find a free helpline in your country at findahelpline.com. You do not have to carry this alone.';
  if (/check in/i.test(t)) return `You finished every session yesterday, and the week looks steady. ${first ? `What is left today is ${first.x}.` : 'Everything you planned for today is done.'}\n\nThe application closes in six days. How sure are you that it will be sent in time?${first ? `\nSTART: ${first.x} | 25` : ''}`;
  if (/honest/i.test(t)) return `You asked, so here it is. The project has had far more sessions than the application, and the application closes first. You are polishing what already works because it feels safe.\n\nSend one rough draft to Sam tomorrow. Not a good one. What stops you?\nTODO: Send Sam a rough draft | ${day(1)}`;
  if (/bad|sad|tired|low|hard day/i.test(t)) return 'I am sorry today feels like this. The list can wait, and nothing on it is on fire.\n\nDo you want to talk about what happened, or would a short walk help first?';
  if (/lighter|too much|overwhelm/i.test(t)) return late ? `Then we make it smaller. Keep one thing and let the rest go for today. I would take ${late.x} out of the plan.\n\nIs that enough, or should tomorrow be lighter too?\nDROP: ${T} | ${late.w}` : 'Your plan for today is already empty, so this is not about the list. Close the laptop. What would make the evening feel good?';
  return `In the real app the coach reads the whole dashboard first, then answers in a few honest sentences and ends with one next step, like the button below.\n\nTry one of the four buttons under the chat to see how it reacts.${first ? `\nSTART: ${first.x} | 10` : ''}`;
}
const ANSWERS = {"Say good morning": "Buenos días.", "Ask how someone is": "¿Cómo estás?", "Say you are doing well": "Estoy muy bien, gracias.", "Say your name": "Me llamo Alex.", "Say nice to meet you": "Mucho gusto.", "Say see you tomorrow": "Hasta mañana.", "Say please and thank you": "Por favor y gracias.", "Ask where someone is from": "¿De dónde eres?", "Introduce a friend": "Te presento a mi amiga Maya.", "Say it is good to see you again": "Me alegro de verte otra vez.", "Order a coffee with milk": "Un café con leche, por favor.", "Ask for the menu": "¿Me trae la carta, por favor?", "Ask how much it costs": "¿Cuánto cuesta?", "Ask for the bill": "La cuenta, por favor.", "Say it was delicious": "Estaba muy rico.", "Ask for water without ice": "Agua sin hielo, por favor.", "Say you do not eat meat": "No como carne.", "Ask what they recommend": "¿Qué me recomienda?", "Ask for a table outside": "¿Tiene una mesa fuera para dos personas?", "Ask to pay by card": "¿Puedo pagar con tarjeta?", "Ask where the station is": "¿Dónde está la estación?", "Buy one ticket": "Un billete, por favor.", "Ask when the train leaves": "¿A qué hora sale el tren?", "Say turn left": "Gira a la izquierda.", "Say it is straight on": "Sigue todo recto.", "Ask if it is far": "¿Está lejos?", "Ask which bus goes to the beach": "¿Qué autobús va a la playa?", "Say you are lost": "Me he perdido.", "Ask someone to repeat slowly": "¿Puede repetirlo más despacio?", "Say you missed the train": "He perdido el tren.", "Say when you get up": "Me levanto a las siete.", "Say you are tired today": "Hoy estoy cansado.", "Say you work from home": "Trabajo desde casa.", "Say you have time tomorrow": "Mañana tengo tiempo.", "Say you go for a run": "Salgo a correr.", "Say what day it is": "Hoy es martes.", "Say what you did yesterday": "Ayer fui al cine.", "Say you are going to cook": "Voy a cocinar esta noche.", "Say you forgot something": "Se me ha olvidado algo.", "Say you are almost ready": "Estoy casi listo.", "Ask if someone is free on Saturday": "¿Estás libre el sábado?", "Suggest a walk": "¿Damos un paseo?", "Say yes with pleasure": "Sí, con mucho gusto.", "Say you cannot today": "Hoy no puedo.", "Ask what time to meet": "¿A qué hora quedamos?", "Say you will be ten minutes late": "Llego diez minutos tarde.", "Move the plan to Sunday": "¿Lo dejamos para el domingo?", "Invite someone for dinner": "¿Quieres venir a cenar a casa?", "Ask what they would like to do": "¿Qué te gustaría hacer?", "Say it depends on the weather": "Depende del tiempo que haga.", "Say you have one sister": "Tengo una hermana.", "Describe your home": "Mi casa es pequeña y tiene mucha luz.", "Say where the keys are": "Las llaves están en la mesa.", "Ask who is calling": "¿Quién llama?", "Say the kitchen is new": "La cocina es nueva.", "Ask for help with the door": "¿Me ayudas con la puerta?", "Say you miss your family": "Echo de menos a mi familia.", "Say when you moved in": "Me mudé hace dos años.", "Say what you would change": "Cambiaría el color de las paredes.", "Tell a childhood memory": "Cuando era pequeño, jugaba en la calle.", "Ask for a smaller size": "¿Tiene una talla más pequeña?", "Say you are just looking": "Solo estoy mirando, gracias.", "Say you will take it": "Me lo llevo.", "Ask when they open": "¿A qué hora abren?", "Say it does not fit": "No me queda bien.", "Ask to return something": "Quiero devolver esto.", "Compare two prices": "Este es más barato que el otro.", "Ask for a bag": "¿Me da una bolsa, por favor?", "Say you would have bought it": "Lo habría comprado.", "Ask if they could keep it for you": "¿Me lo podría guardar hasta mañana?", "Say what you do": "Trabajo en una oficina.", "Say you have a meeting": "Tengo una reunión.", "Ask for five minutes": "¿Tienes cinco minutos?", "Say you will send it today": "Te lo envío hoy.", "Say you agree": "Estoy de acuerdo.", "Ask when it is due": "¿Para cuándo es?", "Thank someone for their help": "Gracias por tu ayuda.", "Disagree politely": "Entiendo, pero lo veo de otra manera.", "Explain a delay": "Vamos con retraso porque falta una respuesta.", "Suggest another idea": "¿Y si lo hacemos de otra forma?", "Say you are happy": "Estoy contento.", "Say you are hungry": "Tengo hambre.", "Say you like it": "Me gusta mucho.", "Say you are looking forward to it": "Tengo muchas ganas.", "Say you are a little nervous": "Estoy un poco nervioso.", "Say you are proud of someone": "Estoy orgulloso de ti.", "Say do not worry": "No te preocupes.", "Say what makes you laugh": "Me hace reír mi hermano.", "Say you wish you had more time": "Ojalá tuviera más tiempo.", "Say you changed your mind": "He cambiado de opinión.", "Start a story": "El otro día me pasó algo curioso.", "Say suddenly it rained": "De repente empezó a llover.", "Say in the end it went well": "Al final todo salió bien.", "Say it was a long time ago": "Fue hace mucho tiempo.", "Say you had never seen that before": "Nunca había visto algo así.", "Say what you were doing when": "Estaba cocinando cuando sonó el teléfono.", "Retell what someone said": "Me dijo que vendría más tarde.", "Say what you would do again": "Lo volvería a hacer.", "Say what you learned": "Aprendí a tener paciencia.", "End a story": "Y así terminó todo."};
function tutor(t, h) {
  const k = h.filter(m => m.role === 'assistant').length, p = h.map(m => String(m.content).match(/Phrase: "([^"]*)"/)?.[1]).find(Boolean);
  if (/SHOW SOLUTION/.test(t)) return `One good way to say it:\n\n**${ANSWERS[p] || ''}**\n\nSay it out loud twice, then write it without looking. It comes back tomorrow.`;
  return [
    '**Hint 1.** Say it as simply as you can. Which of the words do you already know?',
    '**Hint 2.** Look at the verb. Who is doing it: I, you or we? The ending has to match.',
    '**Hint 3.** Now the small words, `el`, `la`, `un` and `una`. Does each one fit the word after it?',
    '**Hint 4.** Read it out loud. If it is a question, does it start with `¿`?'
  ][Math.min(3, k)] + `\n\n${NOTE}`;
}
const stylist = t => (/buy|missing|shop/i.test(t) ? 'Buy flat leather sandals before anything else. Every warm look you own ends in sneakers, and they flatten the skirt and the dress.\n\nAfter that, one thin black belt. Then stop.'
  : /sell|clear|harsh|replace/i.test(t) ? 'I would let the Orange hoodie [w-hoodie] and the Old skinny jeans [w-jeans-skinny] go. You have not reached for either of them in months. You do not need to replace them.'
  : /10\/10|tonight|dress|evening/i.test(t) ? 'Wear the Black ribbed turtleneck [w-knit-turtle] with the Green satin skirt [w-skirt], the Black ankle boots [w-boots] and the Red shoulder bag [w-bag-red]. That is a 10/10.\n\nMatte on top, shine below, one spark of red. Add nothing else.'
  : 'Your best base is the White T-shirt [w-tee-white], the Wide blue jeans [w-jeans] and the Burgundy loafers [w-loafers]. That is a 9/10.\n\nPut the Red shoulder bag [w-bag-red] with it and it becomes a 10.') + '\n\n(Sample answer. The real app asks an AI here.)';
const JSON_ANSWERS = {
  steps: () => ({ steps: ['Open the file and read the last page', 'Write down the one missing thing', 'Fix that one thing for 20 minutes', 'Note where you start tomorrow'] }),
  news: () => ({ news: copy(col('brief').get(T)?.news || SAMPLE_BRIEF.news), ...copy({ wx: SAMPLE_BRIEF.wx, days: SAMPLE_BRIEF.wx.days.map(x => ({ date: x.d, ...x })) }) }),
  jobs: () => ({ list: [{ t: 'Weekend pottery class', o: 'Open Arts School', h: '3 hours a week', w: 'Six weeks, Saturdays', d: day(27), op: '', x: 'A sample result. The real app searches the web and links to what it found.', u: '' }] }),
  roles: () => copy(col('roles').get('r2')),
  report: () => copy(col('wa_stylist').get('report')),
  looks: () => ({ looks: [{ title: 'Stripes and satin', ids: ['w-tee-stripe', 'w-skirt', 'w-loafers', 'w-bag-red'], score: 9.5, to10: 'you tuck the top in fully.', tip: 'Stripes with shine looks brave and is easy to wear.', wx: [2, 3], occ: ['Smart', 'Work'] }, { title: 'Blue on blue', ids: ['w-shirt', 'w-jeans', 'w-loafers', 'w-tote'], score: 9, to10: 'you add the red bag.', tip: 'Two blues are fine when one is much lighter.', wx: [2, 3], occ: ['Casual', 'Work'] }] }),
  ideas: () => ({ ideas: [{ title: 'The easy one', ids: ['w-jeans', 'w-loafers', 'w-bag-red'], tip: 'Keep the rest plain and let this piece lead.', score: 9.5, to10: 'you tuck in one side.' }, { title: 'A bit smarter', ids: ['w-trousers', 'w-loafers', 'w-tote'], tip: 'Black below makes every colour look calmer.', score: 9, to10: 'you add small earrings.' }] }),
  listing: () => ({ title: 'Lovely piece looking for a new home', description: 'Good condition, worn a few times.\nSize: \nFrom a smoke-free home.\nHappy to send more photos.\n#secondhand #wardrobe #simple', price: 14 }),
  rate: () => ({ score: 9, says: 'The colours are calm and the shapes balance each other. One small detail is missing at the top.', upgrade: 'Add the sunglasses or one small earring.' }),
  photo: () => ({ score: 8, headline: 'A sample rating: easy, clean, nearly there.', good: ['The shapes are balanced', 'The colours stay calm'], change: ['Tuck in the front', 'Add one bright piece'], swap: ['w-bag-red'] }),
  tag: () => ({ name: 'New piece', category: 'Tops', colour: 'Multi', brand: '', condition: 'Good', warmth: 2, layer: false, occasions: ['Casual'], verdict: 'keep', why: 'A sample verdict. The real app looks at the photo.' }),
  outfit: () => ({ items: ['w-tee-stripe', 'w-trousers', 'w-loafers', 'w-bag-red'], note: 'Stripes keep it light and the black trousers keep it grown up. Tuck the top in.', score: 9.5, to10: 'you add small gold earrings.' }),
  workout: () => null
};
const SAMPLE_BRIEF = copy(col('brief').get(T));
const sample = async (messages, o = {}) => {
  const m = Array.isArray(messages) ? messages : [{ role: 'user', content: String(messages) }], kind = m[0].content.match(/^demo:(\w+)/)?.[1], t = last(m);
  const text = kind === 'tutor' ? tutor(t, m) : kind === 'hint' ? `Look at the first test that fails and read its last call. Which part of your data should have changed before that call, and did it?\n\n${NOTE}` : kind === 'review' ? `What is good: your method names say what they do. What would save time at the next level: one small helper that finds or creates a record, so every method starts the same way.\n\n${NOTE}` : kind === 'stylist' ? stylist(t.replace(/^demo:\w+\s*/, '')) : coach(t.replace(/^demo:\w+\s*/, ''));
  await wait(450);
  const w = text.split(/(?<=\s)/);
  for (let i = 1; i <= w.length; i++) { o.onText?.({ text: w.slice(0, i).join('') }); if (i % 2) await wait(26); }
  return { text };
};
sample.json = async p => {
  await wait(900);
  const f = JSON_ANSWERS[String(p).match(/^demo:(\w+)/)?.[1]], v = f && f();
  if (!v) throw { code: 'demo' };
  return v;
};
sample.limits = async () => ({ webSearch: true, images: true });

/* ---------- what the page asks for ---------- */
const PARTS = { db, mcp, sample, user: { id: async () => 'me' } };
window.appKit = { use: async name => { if (PARTS[name]) return PARTS[name]; throw { code: 'demo' }; } };

/* settings that the real app keeps in the browser stay in memory here */
const store = {};
window.DEMO_LS = Object.defineProperties(store, {
  getItem: { value: k => Object.hasOwn(store, k) ? store[k] : null },
  setItem: { value: (k, v) => { store[k] = String(v); } },
  removeItem: { value: k => { delete store[k]; } }
});
})();
