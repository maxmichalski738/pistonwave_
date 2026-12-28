// What happens on the way. Each stage has its own dice, seeded by day + car + calls, so there are no re-rolls
// and a choice made mid-journey only changes what comes after it.
const TOUGH = { Toyota: .9, Honda: .88, Volvo: .85, 'Mercedes-Benz': .85, Subaru: .78, Mazda: .8, Skoda: .8, Volkswagen: .72, Nissan: .75, BMW: .65, Saab: .68, Ford: .65, Audi: .62, Vauxhall: .55, Peugeot: .55, Dacia: .7, Jaguar: .42, 'Alfa Romeo': .35, Citroen: .4, Rover: .35, Lancia: .3, Reliant: .4, Triumph: .35, Morris: .5, Lada: .62 };
export const AT = {
  ridge: { city: .08, route: .31, ford: .484, climb: .635, dusk: .76, forest: .87 },
  lake: { city: .07, route: .33, ford: .556, climb: .69, dusk: .80, forest: .89 }
};
export const CALLS = {
  ford: {
    title: 'The river is up', text: 'Brown water, moving fast, and no bridge. What do you do?',
    options: [['now', 'Drive it now', 'No time lost. The water is at its highest.'], ['wait', 'Wait an hour', 'Costs 1 hour. The level should drop a bit.'], ['scout', 'Walk it and pick a line', 'Costs 30 minutes. Helps most if the car sits low.']]
  },
  dusk: {
    title: 'Ten miles of forest, and the light is going', text: 'The track ahead barely exists.',
    options: [['push', 'Push on in the dark', 'Arrive tonight. Anything that breaks, breaks in the dark.'], ['camp', 'Sleep in the car', 'Costs 8 hours. Drive it in daylight and cool the engine.']]
  }
};
let E = null, seed = 'nile-001';
// load a day's story: its calls, its events and its own dice
export function setExpedition(x) {
  E = x.setting.ev; seed = x.id;
  Object.assign(CALLS.ford, { title: x.setting.ford[0], text: x.setting.ford[1], options: x.setting.options.map(o => o.slice(0, 3)) });
  Object.assign(CALLS.dusk, { title: x.setting.dusk[0], text: x.setting.dusk[1] });
  STAMPS[0][1] = 'Reached ' + x.goal;
}
function rng(str) { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }

export function traits(c) {
  const age = 2026 - c.year, four = c.drivetrain === 'AWD' || c.drivetrain === '4WD';
  return {
    tough: Math.max(.15, (TOUGH[c.make] ?? .6) - Math.max(0, age - 20) * .006),
    grip: four ? .9 : c.drivetrain === 'FWD' ? .55 : .4,
    high: /Outback|Allroad|XC70|Scout|Forester/i.test(c.model) ? .85 : c.body === '4x4' || c.body === 'pickup' ? 1 : .45,
    light: Math.max(0, Math.min(1, (2000 - c.weight) / 1000)),
    pull: Math.min(1, c.hp / c.weight * 1000 / 170)
  };
}
export function ratings(c) {
  const t = traits(c), ten = v => Math.round(v * 10);
  return { Reliability: ten(t.tough), 'Mud grip': ten(t.grip), 'Ground clearance': ten(t.high), 'Uphill pull': ten(t.pull) };
}
export const clock = h => `${Math.floor(h)}h ${String(Math.round((h % 1) * 60) % 60).padStart(2, '0')}m`;

export function simulate(car, route, kit, calls = {}) {
  const t = traits(car), events = [];
  let cond = 100, hours = 0, stranded = null, r;
  const stage = name => { r = rng(`${seed}|${car.id}|${route}|${name}`); };
  const luck = () => .7 + r() * .6;
  const hit = (where, dmg, fx, text, saved) => {
    cond = Math.max(0, cond - Math.round(dmg));
    events.push({ stage: where, at: AT[route][where], fx, text, cond, saved: !!saved, bad: dmg >= 20 });
    if (cond === 0) stranded = where;
  };
  const add = h => { hours += h * (.92 + r() * .16); };

  stage('city'); add(2);
  if (r() > t.tough + .12) {
    if (kit === 'tools') hit('city', 7, 'overheat', E.cityBoilKit, 1);
    else { hit('city', 27 * luck(), 'overheat', E.cityBoil); add(1); }
  } else hit('city', 2 * luck(), 'go', E.cityOk);

  stage('route');
  if (route === 'ridge') {
    add(4);
    if (r() < .75 - t.high * .35) {
      if (kit === 'spare') { hit('route', 8, 'wheel', E.wheelKit, 1); add(.3); }
      else { hit('route', 38 * luck(), 'wheel', E.wheel); add(3); }
    } else hit('route', (9 - t.high * 6) * luck(), 'scrape', E.ridgeOk);
  } else {
    add(9);
    if (r() > t.tough) {
      if (kit === 'tools') { hit('route', 9, 'overheat', E.beltKit, 1); add(.4); }
      else { hit('route', 38 * luck(), 'overheat', E.belt); add(3); }
    } else hit('route', 3 * luck(), 'go', E.lakeOk);
  }
  const out = () => ({ events, cond, hours, stranded, reached: stranded ? AT[route][stranded] : 1, verdict: stranded ? 'Stranded' : cond >= 70 ? 'Arrived in style' : cond >= 35 ? 'Arrived, just' : 'Crawled in', ask: null });
  if (stranded) return out();

  if (!calls.ford) return { ...out(), verdict: null, ask: 'ford' };
  stage('ford'); add(1 + (calls.ford === 'wait' ? 1 : calls.ford === 'scout' ? .5 : 0));
  let risk = .9 - t.grip * .45 - t.high * .25 - (calls.ford === 'wait' ? .18 : calls.ford === 'scout' ? .1 + (1 - t.high) * .2 : 0);
  if (r() < risk) {
    if (kit === 'rope') { hit('ford', 10, 'stuck', E.fordKit, 1); add(.5); }
    else { hit('ford', (calls.ford === 'now' ? 42 : 30) * luck(), 'stuck', E.ford); add(4); }
  } else hit('ford', (7 - t.high * 5) * luck(), 'splash', E.fordOk);
  if (stranded) return out();

  stage('climb'); add(3);
  if (r() < .9 - t.grip * .55 - t.pull * .2 - t.light * .1) { hit('climb', 30 * luck(), 'slide', E.slide); add(2); }
  else hit('climb', 3 * luck(), 'mud', E.climbOk);
  if (stranded) return out();

  if (!calls.dusk) return { ...out(), verdict: null, ask: 'dusk' };
  stage('forest'); add(calls.dusk === 'camp' ? 11 : 3);
  const camp = calls.dusk === 'camp';
  if (r() > t.tough + (camp ? .3 : .02)) {
    if (kit === 'tools') hit('forest', 9, 'dark', camp ? E.darkKitCamp : E.darkKit, 1);
    else { hit('forest', (camp ? 16 : 34) * luck(), 'dark', camp ? E.darkCamp : E.dark); add(1); }
  } else hit('forest', (8 - t.high * 5) * luck(), 'go', E.end);
  return out();
}
// three stamps to chase, so there is something to beat with or without friends
export const STAMPS = [['arrive', 'Reached the source', s => !s.stranded], ['quick', 'Under 20 hours', s => !s.stranded && s.hours < 20], ['tidy', '70% condition or better', s => !s.stranded && s.cond >= 70]];
