// Hatchbacks (and later other shapes) cast the same way as the estates, each from its own measurements,
// with the front and back drawn from photographs of that car.
// x is metres out from the centre line; front heights run down from the nose top, rear heights from the waist.

import { FACES } from './photofaces.js';

const box = (x0, x1, y0, y1) => [[x0, y1], [x1, y1], [x1, y0], [x0, y0]];
const oval = (x, y, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
const red = '#b80f18', amb = '#ee8a12', wht = '#dfe3e6';

// headlamp outlines: x0 inner edge, x1 outer, t top, b bottom
const SHAPE = {
  box:   (a, c, t, b) => [[a, t], [c, t], [c, b], [a, b]],
  swept: (a, c, t, b) => [[a, t - (t - b) * .45], [a + (c - a) * .45, t - .015], [c, t + .02], [c + .01, t - (t - b) * .5], [c - (c - a) * .3, b], [a + .03, b + .01]],
  almond:(a, c, t, b) => [[a, b + (t - b) * .2], [a + (c - a) * .35, t - (t - b) * .2], [a + (c - a) * .75, t], [c, t - .01], [c - .02, b + (t - b) * .35], [a + (c - a) * .55, b], [a + .04, b]],
  egg:   (a, c, t, b) => oval((a + c) / 2, (t + b) / 2, (c - a) / 2, (t - b) / 2),
  wedge: (a, c, t, b) => [[a, t - (t - b) * .25], [c, t], [c, b + (t - b) * .15], [a + .04, b]],
  drop:  (a, c, t, b) => [[a, b + .02], [a + (c - a) * .5, t - (t - b) * .35], [c - .05, t + .02], [c + .01, t - (t - b) * .3], [c - (c - a) * .25, b], [a + (c - a) * .35, b - .005]]
};
// front: lamp [shape, x0, x1, top, bottom, lenses, amber?]; grille [half width, top, bottom, fill, rim, bottom half width];
// intake [half width, top, bottom]; x: {fog: [x, y, rx, ry], black: [[x0, x1, y0, y1]], lip, skid}
function front(lamp, grille, intake, x = {}) {
  const [shape, a, c, t, b, lenses = 1, amberSide = 1] = lamp, h = t - b;
  const proj = Array.from({ length: lenses }, (_, i) => [a + (c - a) * (lenses === 1 ? .55 : .3 + i * .4), b + h * (lenses === 1 ? .5 : .48), Math.min(h * .36, (c - a) / (lenses * 2.6))]);
  const lamps = [{ p: SHAPE[shape](a, c, t, b), r: shape === 'egg' ? 0 : shape === 'box' ? .02 : .05, proj, rim: 'black', ...(amberSide ? { amber: box(c - (c - a) * .18, c + .04, b - .02, t + .03) } : {}) }];
  const [gw, gt = -.1, gb = -.11, fill = 'mesh', rim = 'black', gwb = gw * .85] = grille;
  const g = gw ? { p: [[0, gt], [gw, gt], [gwb, gb], [0, gb]], fill, n: fill === 'v' ? 11 : 3, rim, frame: rim === 'chrome' ? .018 : .012, r: .025 } : { p: [[0, -.1], [.01, -.1], [.01, -.11], [0, -.11]], fill: 'none', base: 'paint' };
  const [iw, it, ib] = intake;
  const out = { l: lamps, g, b: ['none', -.1, .01], i: iw ? [[[0, it], [iw, it], [iw * .86, ib], [0, ib]]] : [] };
  if (x.fog) out.m = [oval(...x.fog)];
  if (x.black) out.k = x.black.map(k => box(...k));
  if (x.lip) out.lip = 1;
  return out;
}
// back: lamp [x0, x1, top, bottom, {r, c, amber:[b, t], white:[b, t], round: [[x, y, r]], shape}]; x: {pl, panel:[x0,x1,y0,y1,colour], black}
function rear(lamp, x = {}) {
  const [a, c, t, b, o = {}] = lamp;
  const bands = [o.amber && [amb, ...o.amber], o.white && [wht, ...o.white]].filter(Boolean);
  const out = { t: [{ p: o.shape ? SHAPE[o.shape](a, c, t, b) : box(a, c, b, t), c: o.c || red, r: o.r ?? .04, bands, circles: (o.round || []).map(([px, py, pr, col = wht]) => [px, py, pr, col]) }], b: ['none', 0, .01] };
  if (x.pl) out.pl = x.pl;
  if (x.panel) out.a = [box(...x.panel.slice(0, 4)), x.panel[4]];
  return out;
}

// row: [style, [length, width, height, wheelbase, front overhang, wheel radius], [nose, waist, cowl, windscreen rake, tail rake], -, -, wheels, extras, look]
const row = (style, dims, shape, wheels, extras, look) => [style, dims, shape, [], [], wheels, extras, look];
export const CASTS = {}, CAST_FACES = {};
function car(name, data, f, r, more = {}) { CASTS[name] = data; CAST_FACES[name] = { front: f, rear: r, ...more }; }

car('Citroen|Saxo VTS', row('round', [3.72, 1.60, 1.37, 2.39, .75, .29], [.70, .91, 1.05, .82, .34], 'multi', 'twodoor door:1.05 thickd rub spoiler', 'angular headlamps; three-door; side rubbing strip'),
  front(['swept', .24, .68, -.05, -.17], [.2, -.07, -.14, 'h', 'chrome'], [.42, -.29, -.40], { fog: [.57, -.35, .07, .04] }),
  rear([.42, .72, -.04, -.18, { shape: 'wedge', white: [-.18, -.13] }]), { style: { rc: .24 } });
car('Citroen|Saxo VTS 1.6', row('round', [3.72, 1.60, 1.37, 2.39, .75, .29], [.70, .91, 1.05, .82, .34], 'five', 'twodoor door:1.05 thickd rub spoiler sideskirt fogs', 'angular headlamps; three-door; arch mouldings'),
  front(['swept', .24, .68, -.05, -.17], [.2, -.07, -.14, 'h', 'chrome'], [.44, -.29, -.42], { fog: [.57, -.35, .07, .045] }),
  rear([.42, .72, -.04, -.18, { shape: 'wedge', white: [-.18, -.13] }]), { style: { rc: .24 } });
car('Ford|Ka 1.3', row('round', [3.62, 1.63, 1.41, 2.45, .68, .28], [.68, .95, .92, .95, .42], 'slots', 'twodoor door:1.12 thickd blackbumper', 'egg shape; big black corner bumpers'),
  front(['egg', .36, .66, -.04, -.2, 1, 0], [.17, -.22, -.3, 'h', 'black'], [.3, -.34, -.43], { black: [[.5, .78, -.45, -.24]] }),
  rear([.52, .73, .14, -.14, { shape: 'egg', white: [-.06, .02] }]), { style: { rc: .46, sr: .19, tumble: .18, crown: .09, bumper: 'black' } });
car('Ford|Ka Mk1', row('round', [3.62, 1.63, 1.41, 2.45, .68, .28], [.68, .95, .92, .95, .42], 'hub', 'twodoor door:1.12 thickd blackbumper', 'egg shape; big black corner bumpers'),
  front(['egg', .36, .66, -.04, -.2, 1, 0], [.17, -.22, -.3, 'h', 'black'], [.3, -.34, -.43], { black: [[.5, .78, -.45, -.24]] }),
  rear([.52, .73, .14, -.14, { shape: 'egg', white: [-.06, .02] }]), { style: { rc: .46, sr: .19, tumble: .18, crown: .09, bumper: 'black' } });
car('Vauxhall|Nova SR 1.6', row('box', [3.62, 1.54, 1.36, 2.34, .68, .28], [.72, .89, 1.0, .62, .22], 'slots', 'twodoor door:1.12 thind blackbumper rub spoiler blackmirrors blackhandles', 'sharp little box; grey lower cladding'),
  front(['box', .3, .7, -.05, -.17], [.28, -.07, -.15, 'h', 'black', .28], [.4, -.3, -.38], { fog: [.55, -.34, .11, .03] }),
  rear([.56, .74, -.02, -.34, { r: .015, amber: [-.13, -.05], white: [-.2, -.13] }], { panel: [-.52, .52, -.3, -.08, '#121316'] }), { style: { rc: .1, sr: .04 } });
car('Ford|Fiesta 1.25 3dr', row('modern', [3.92, 1.68, 1.45, 2.49, .80, .29], [.74, .97, 1.08, .92, .3], 'multi', 'twodoor door:1.15 thickd', 'almond headlamps; high tail lamps'),
  front(['almond', .28, .72, -.02, -.2], [.24, -.07, -.16, 'mesh', 'chrome', .17], [.4, -.3, -.43], { fog: [.6, -.37, .07, .04] }),
  rear([.6, .76, -.02, -.12, {}], { pl: { to: .72, w: [.7, .99], top: [.82, .99] } }));

// ---- small Fiats, Suzukis, Toyotas ----
car('Fiat|Punto HGT', row('round', [3.80, 1.66, 1.45, 2.46, .77, .29], [.70, .95, .95, .90, .24], 'multi', 'twodoor door:1.12 rub sideskirt spoiler', 'high vertical tail lamps; skirts'),
  front(['swept', .26, .70, -.02, -.15], [.14, -.07, -.12, 'h', 'black'], [.46, -.27, -.42], { fog: [.6, -.35, .07, .04], lip: 1 }),
  rear([.62, .76, .2, -.14, { r: .05, white: [-.06, .0] }]), { style: { rc: .3, sr: .13 } });
car('Fiat|Seicento 1.1', row('round', [3.34, 1.51, 1.45, 2.20, .66, .27], [.70, .93, .82, .88, .22], 'hub', 'twodoor door:1.05 blackbumper rub', 'tiny round-shouldered city car'),
  front(['almond', .24, .62, -.03, -.17], [.15, -.08, -.14, 'h', 'black'], [.3, -.3, -.4], { black: [[-.62, .62, -.45, -.27]] }),
  rear([.3, .66, -.28, -.4, { r: .04, white: [-.4, -.34] }]), { style: { rc: .3, bumper: 'black' } });
car('Fiat|Panda 750', row('box', [3.41, 1.49, 1.44, 2.16, .66, .27], [.73, .90, .92, .55, .14], 'hub', 'twodoor door:1.05 thind blackbumper blackhandles blackmirrors rub', 'a box on wheels; flat glass'),
  front(['box', .42, .66, -.04, -.17], [.38, -.05, -.17, 'v', 'black', .38], [.3, -.3, -.36], { black: [[-.72, .72, -.46, -.22]] }),
  rear([.56, .71, -.03, -.27, { r: .01, amber: [-.12, -.06] }]), { style: { rc: .07, sr: .035, tumble: .06 } });
car('Fiat|Uno Turbo', row('box', [3.69, 1.56, 1.42, 2.36, .72, .28], [.71, .91, .98, .66, .16], 'slots', 'twodoor door:1.14 thind blackbumper blackmirrors blackhandles rub sideskirt', 'square nose; five slashes; flat tail'),
  front(['box', .34, .70, -.03, -.16], [.3, -.05, -.14, 'v', 'black', .3], [.4, -.3, -.4], { black: [[-.75, .75, -.46, -.22]], fog: [.55, -.33, .1, .03] }),
  rear([.52, .74, -.03, -.22, { r: .01, amber: [-.1, -.04] }], { panel: [-.5, .5, -.22, -.06, '#141518'] }), { style: { rc: .09, sr: .05, bumper: 'black' } });
car('Suzuki|Swift Sport', row('modern', [3.77, 1.69, 1.50, 2.39, .80, .31], [.76, .99, 1.02, .82, .2], 'six', 'twodoor door:1.14 rub spoiler sideskirt twinpipe fogs', 'blacked-out pillars; upright tail lamps'),
  front(['drop', .34, .76, .02, -.17], [.22, -.09, -.16, 'mesh', 'black', .18], [.55, -.29, -.47], { fog: [.64, -.38, .07, .045] }),
  rear([.58, .77, .16, -.14, { shape: 'drop', r: .06, white: [-.05, .0] }]), { style: { rc: .3, sr: .12, crown: .045 } });
car('Suzuki|Alto 0.6', row('box', [3.30, 1.40, 1.42, 2.34, .50, .26], [.68, .88, .75, .66, .16], 'hub', 'door:.9 thind blackmirrors rub', 'tall narrow kei car; wheels at the corners'),
  front(['box', .36, .60, -.05, -.16], [.22, -.08, -.14, 'h', 'black', .22], [.36, -.3, -.38]),
  rear([.52, .66, .02, -.26, { r: .015 }]), { style: { rc: .12, sr: .07, bumper: 'paint', tumble: .07 } });
car('Toyota|Yaris 1.0', row('mpv', [3.75, 1.69, 1.53, 2.46, .82, .29], [.74, 1.02, .95, 1.02, .24], 'hub', 'door:1.08 thickd rub', 'short bonnet; tall cabin'),
  front(['drop', .28, .72, .02, -.18], [.2, -.1, -.14, 'h', 'black'], [.42, -.26, -.45], { fog: [.6, -.37, .07, .04] }),
  rear([.58, .78, .1, -.18, { r: .08, white: [-.07, -.01] }]), { style: { rc: .38, sr: .15 } });
car('Toyota|Starlet Turbo S', row('box', [3.70, 1.59, 1.38, 2.30, .72, .28], [.70, .89, 1.0, .72, .3], 'slots', 'twodoor door:1.12 blackbumper blackmirrors rub spoiler scoop sideskirt', 'wedge nose; bonnet scoop'),
  front(['box', .3, .72, -.04, -.14], [.26, -.05, -.12, 'h', 'black', .26], [.44, -.24, -.38], { fog: [.58, -.31, .09, .035], black: [[-.77, .77, -.22, -.17]] }),
  rear([.5, .76, -.03, -.19, { r: .012, amber: [-.09, -.04] }], { panel: [-.5, .5, -.19, -.06, '#17181b'] }), { style: { rc: .13, sr: .07 } });

// ---- superminis and city cars ----
car('Vauxhall|Corsa A 1.2 Merit', row('box', [3.62, 1.54, 1.36, 2.34, .68, .28], [.72, .89, 1.0, .66, .22], 'hub', 'twodoor door:1.12 thind blackbumper rub blackhandles blackmirrors', 'small flat-faced box'),
  front(['box', .28, .7, -.05, -.16], [.24, -.07, -.14, 'h', 'black', .24], [.4, -.29, -.37]),
  rear([.56, .74, -.02, -.3, { r: .015, amber: [-.12, -.05] }]), { style: { rc: .14, sr: .06 } });
car('Vauxhall|Corsa B 1.6 GSi', row('round', [3.73, 1.61, 1.42, 2.44, .73, .29], [.70, .93, 1.0, .9, .34], 'five', 'twodoor door:1.12 thickd rub spoiler sideskirt fogs', 'round little bug-eyed hatch'),
  front(['almond', .27, .69, -.04, -.18], [.19, -.08, -.14, 'h', 'black'], [.42, -.28, -.41], { fog: [.6, -.36, .07, .04] }),
  rear([.6, .76, .1, -.12, { r: .06, amber: [-.02, .04] }]), { style: { rc: .36, sr: .15 } });
car('Vauxhall|Corsa C 1.0 Twinport', row('modern', [3.82, 1.65, 1.44, 2.49, .76, .29], [.72, .97, 1.0, .9, .24], 'hub', 'twodoor door:1.15 rub', 'tall tail lamps beside the rear window'),
  front(['drop', .3, .72, -.01, -.19], [.24, -.09, -.15, 'h', 'chrome', .2], [.42, -.29, -.42], { fog: [.6, -.36, .06, .035] }),
  rear([.62, .76, .02, -.14, { r: .04 }], { pl: { to: .75, w: [.74, .99], top: [.82, .99] } }), { style: { rc: .32, sr: .13 } });
car('Renault|Twingo 1.2', row('mpv', [3.43, 1.63, 1.42, 2.35, .63, .28], [.66, .93, .72, 1.05, .28], 'hub', 'twodoor door:1.05 thickd blackbumper', 'one-box shape; frog-eye lamps; vents in the bonnet'),
  front(['egg', .34, .62, .02, -.16, 1, 0], [.16, -.2, -.26, 'h', 'black'], [.34, -.33, -.42], { black: [[-.74, .74, -.46, -.23]] }),
  rear([.58, .76, .04, -.14, { r: .05, amber: [-.02, .04], white: [-.08, -.02] }]), { style: { rc: .42, sr: .18, crown: .08, bumper: 'black' } });
car('Peugeot|106 XSi 1.4', row('round', [3.56, 1.60, 1.37, 2.39, .66, .28], [.68, .90, .92, .8, .32], 'five', 'twodoor door:1.08 thickd rub spoiler sideskirt fogs', 'slim lamps; red-ringed bumpers'),
  front(['wedge', .24, .7, -.05, -.16], [.2, -.08, -.13, 'h', 'black'], [.44, -.27, -.4], { fog: [.57, -.33, .08, .04] }),
  rear([.42, .73, -.04, -.17, { r: .02, amber: [-.09, -.05], white: [-.17, -.13] }]), { style: { rc: .24, sr: .11, bumper: 'black' } });
car('Peugeot|206 1.1 Independence', row('round', [3.83, 1.65, 1.43, 2.44, .80, .29], [.68, .95, 1.06, .95, .34], 'hub', 'twodoor door:1.15 thickd rub', 'big cat-eye headlamps; pointed nose'),
  front(['swept', .26, .72, .02, -.15], [.15, -.11, -.16, 'mesh', 'chrome'], [.46, -.26, -.42], { fog: [.62, -.35, .07, .04] }),
  rear([.56, .76, .06, -.15, { shape: 'swept', white: [-.07, -.02] }]), { style: { rc: .36, sr: .14 } });
car('Peugeot|205 1.1 XA', row('box', [3.71, 1.57, 1.37, 2.42, .70, .28], [.70, .89, 1.0, .72, .28], 'hub', 'twodoor door:1.16 thickd blackbumper blackmirrors blackhandles rub', 'clean wedge; slotted grille'),
  front(['box', .3, .72, -.04, -.15], [.27, -.06, -.13, 'h', 'black', .27], [.4, -.29, -.37], { black: [[-.76, .76, -.46, -.22]] }),
  rear([.5, .75, -.03, -.2, { r: .012, amber: [-.09, -.04], white: [-.14, -.09] }]), { style: { rc: .13, sr: .07 } });
car('SEAT|Ibiza Cupra 1.8T 156', row('round', [3.88, 1.64, 1.42, 2.44, .80, .30], [.70, .95, 1.05, .92, .34], 'multi', 'twodoor door:1.15 thickd spoiler sideskirt fogs', 'pointed lamps; deep bumper'),
  front(['swept', .28, .72, -.02, -.16], [.18, -.08, -.13, 'mesh', 'black'], [.56, -.26, -.46], { fog: [.64, -.36, .08, .045] }),
  rear([.52, .76, .02, -.16, { r: .06, round: [[.64, -.07, .055]] }]), { style: { rc: .32, sr: .13 } });
car('SEAT|Ibiza 1.0 Reference', row('modern', [3.95, 1.70, 1.44, 2.46, .82, .29], [.72, .97, 1.08, .94, .3], 'hub', 'door:1.08 thickd rub', 'sharp crease; almond lamps'),
  front(['swept', .26, .72, -.01, -.17], [.18, -.08, -.17, 'mesh', 'chrome', .1], [.44, -.3, -.43]),
  rear([.54, .76, .02, -.14, { r: .05, round: [[.66, -.06, .05]] }]), { style: { rc: .34, sr: .13 } });
car('Kia|Picanto 1.0', row('mpv', [3.50, 1.60, 1.48, 2.37, .72, .28], [.74, .98, .9, .92, .22], 'hub', 'door:1.0 rub', 'tall little five-door; upright tail lamps'),
  front(['drop', .34, .68, .0, -.18], [.24, -.08, -.16, 'mesh', 'chrome', .18], [.34, -.3, -.42]),
  rear([.6, .75, .12, -.18, { r: .05, white: [-.08, -.02] }]), { style: { rc: .34, sr: .14 } });
car('Nissan|Micra K12 1.2', row('mpv', [3.72, 1.66, 1.52, 2.43, .76, .29], [.72, .97, .92, 1.02, .38], 'hub', 'twodoor door:1.1 thickd', 'arched roof; bulging frog-eye lamps'),
  front(['egg', .36, .66, .06, -.14, 1, 0], [.24, -.16, -.22, 'h', 'chrome', .2], [.36, -.32, -.43]),
  rear([.6, .75, .08, -.14, { shape: 'egg', round: [[.675, -.03, .04]] }]), { style: { rc: .44, sr: .2, crown: .1, tumble: .17 } });
car('Honda|Jazz 1.2 DSi', row('mpv', [3.83, 1.68, 1.53, 2.45, .83, .29], [.72, 1.02, .9, 1.1, .2], 'five', 'door:1.05 thind', 'one-box nose; tall glass'),
  front(['drop', .28, .72, .03, -.2], [.22, -.08, -.14, 'h', 'chrome', .16], [.4, -.28, -.44]),
  rear([.62, .77, .14, -.16, { shape: 'drop', r: .05, white: [-.05, .02] }]), { style: { rc: .34, sr: .13 } });
car('Daewoo|Matiz 0.8', row('mpv', [3.50, 1.50, 1.49, 2.34, .66, .27], [.66, .97, .74, 1.0, .26], 'hub', 'door:.98 thickd', 'bubble shape; round lamps high on the wings'),
  front(['egg', .34, .6, .06, -.12, 1, 0], [.14, -.14, -.17, 'none', 'black'], [.36, -.3, -.42], { fog: [.52, -.2, .04, .03] }),
  rear([.6, .72, .14, -.14, { r: .05, amber: [-.02, .05] }]), { style: { rc: .44, sr: .19, crown: .09 } });
car('Peugeot|107 1.0', row('modern', [3.43, 1.63, 1.47, 2.34, .66, .28], [.70, .96, .78, .95, .26], 'hub', 'door:1.0 thickd', 'tiny; glass tailgate'),
  front(['drop', .34, .64, .02, -.18], [.3, -.2, -.33, 'h', 'black', .22], [0, 0, 0]),
  rear([.54, .72, .12, -.14, { shape: 'drop' }], { panel: [-.52, .52, -.12, .12, '#101216'] }), { style: { rc: .38, sr: .15 } });
car('Toyota|Aygo 1.0', row('modern', [3.42, 1.63, 1.47, 2.34, .66, .28], [.70, .96, .78, .95, .26], 'hub', 'door:1.0 thickd', 'tiny; round tail lamps; black tailgate glass'),
  front(['drop', .32, .66, .02, -.16], [.24, -.18, -.26, 'h', 'black', .18], [.34, -.32, -.43]),
  rear([.52, .73, .14, -.1, { shape: 'egg', round: [[.62, -.02, .035]] }], { panel: [-.5, .5, -.12, .14, '#101216'] }), { style: { rc: .38, sr: .15 } });
car('Citroen|C1 1.0', row('modern', [3.43, 1.63, 1.47, 2.34, .66, .28], [.70, .96, .78, .95, .26], 'hub', 'door:1.0 thickd rub', 'tiny; smiling grille'),
  front(['almond', .32, .66, .02, -.17], [.26, -.19, -.27, 'h', 'black', .2], [.34, -.33, -.43]),
  rear([.54, .72, .16, -.14, { r: .05, white: [-.04, .03] }], { panel: [-.52, .52, -.1, .14, '#101216'] }), { style: { rc: .38, sr: .15 } });

// ---- family hatchbacks and oddballs ----
car('MG|Maestro Turbo', row('box', [4.05, 1.69, 1.43, 2.51, .84, .29], [.70, .93, 1.08, .78, .34], 'mesh', 'door:1.05 blackbumper blackmirrors blackhandles rub spoiler sideskirt', 'boxy five-door; body kit; lattice wheels'),
  front(['box', .34, .74, -.04, -.16, 2], [.3, -.06, -.14, 'h', 'black', .3], [.46, -.28, -.42], { fog: [.6, -.35, .09, .035], lip: 1 }),
  rear([.46, .79, -.04, -.18, { r: .015, amber: [-.09, -.04] }], { panel: [-.46, .46, -.17, -.05, '#141518'] }), { style: { rc: .12, sr: .07 } });
car('Saab|9000 Aero', row('wedge', [4.66, 1.76, 1.42, 2.67, 1.02, .31], [.68, .93, 1.3, .86, .66], 'five', 'door:1.12 rub spoiler sideskirt boot:.22', 'long sloping liftback; wraparound screen'),
  front(['wedge', .3, .76, -.04, -.14], [.18, -.04, -.14, 'h', 'chrome'], [.5, -.26, -.4], { fog: [.62, -.33, .09, .035] }),
  rear([.3, .8, -.02, -.12, { r: .02 }], { panel: [-.3, .3, -.12, -.02, '#5d1016'] }), { style: { rc: .2, sr: .09 } });
car('Saab|9000 CS 2.3T', row('wedge', [4.76, 1.76, 1.42, 2.67, 1.06, .31], [.66, .93, 1.34, .86, .68], 'mesh', 'door:1.12 rub boot:.24', 'long sloping liftback'),
  front(['swept', .3, .76, -.04, -.14], [.18, -.05, -.14, 'h', 'chrome'], [.46, -.26, -.38]),
  rear([.3, .8, -.02, -.13, { r: .02 }], { panel: [-.3, .3, -.13, -.02, '#5d1016'] }), { style: { rc: .22, sr: .1 } });
car('Skoda|Octavia vRS Mk1', row('round', [4.51, 1.73, 1.43, 2.51, .93, .31], [.72, .98, 1.18, .92, .5], 'five', 'door:1.12 thickd spoiler sideskirt fogs boot:.28 rub', 'notchback hatch; wide vee bonnet'),
  front(['swept', .3, .74, -.03, -.16, 2], [.2, -.05, -.18, 'v', 'chrome', .16], [.48, -.3, -.43], { fog: [.63, -.36, .07, .045] }),
  rear([.48, .8, -.02, -.19, { r: .03, white: [-.13, -.08] }]), { style: { rc: .28, sr: .12 } });
car('Citroen|Xantia Activa V6', row('wedge', [4.52, 1.75, 1.39, 2.74, .96, .31], [.66, .94, 1.22, .95, .6], 'five', 'door:1.12 rub spoiler sideskirt boot:.2', 'low nose; big glass liftback'),
  front(['wedge', .24, .76, -.04, -.14], [.18, -.06, -.11, 'h', 'black'], [.5, -.25, -.4], { fog: [.62, -.33, .09, .035] }),
  rear([.5, .8, -.01, -.2, { r: .02, amber: [-.1, -.04] }]), { style: { rc: .24, sr: .1 } });
car('Ford|Focus ST170', row('modern', [4.15, 1.70, 1.43, 2.61, .86, .32], [.70, .98, 1.1, .96, .36], 'multi', 'twodoor door:1.2 thickd spoiler sideskirt fogs', 'triangle lamps; tail lamps up the pillars'),
  front(['swept', .28, .74, .02, -.17], [.2, -.1, -.15, 'mesh', 'black'], [.52, -.26, -.45], { fog: [.63, -.36, .07, .045] }),
  rear([.64, .76, -.3, -.34, { r: .02 }], { pl: { to: .92, w: [.62, .98], top: [.78, .99], kink: 1 } }), { style: { rc: .3, sr: .12, crown: .06 } });
car('Ford|Fiesta 1.0 EcoBoost', row('modern', [3.97, 1.72, 1.48, 2.49, .84, .31], [.73, 1.0, 1.0, 1.06, .34], 'multi', 'door:1.05 thickd spoiler', 'high swept lamps; big low grille; rising waist'),
  front(['swept', .32, .76, .04, -.14], [.3, -.22, -.38, 'mesh', 'chrome', .2], [0, 0, 0], { fog: [.62, -.34, .08, .045] }),
  rear([.58, .79, .16, -.06, { shape: 'drop', r: .05, white: [.0, .05] }]), { style: { rc: .36, sr: .14 } });
car('Vauxhall|Astra Mk4 GSi Turbo', row('modern', [4.11, 1.71, 1.42, 2.61, .87, .31], [.70, .96, 1.12, .96, .34], 'multi', 'twodoor door:1.2 thickd spoiler sideskirt twinpipe fogs', 'vee in the grille; big rear wing'),
  front(['swept', .26, .72, -.03, -.15], [.22, -.07, -.14, 'h', 'black'], [.5, -.26, -.45], { fog: [.62, -.36, .07, .045] }),
  rear([.55, .79, -.01, -.19, { r: .04, white: [-.13, -.07] }]), { style: { rc: .3, sr: .12 } });
car('Renault|19 16v', row('wedge', [4.16, 1.69, 1.39, 2.54, .84, .30], [.66, .91, 1.1, .82, .36], 'slots', 'twodoor door:1.15 blackmirrors rub spoiler sideskirt', 'slim nose; body-colour kit'),
  front(['wedge', .24, .72, -.04, -.14], [.18, -.06, -.11, 'h', 'black'], [.48, -.24, -.4], { fog: [.6, -.32, .09, .035] }),
  rear([.44, .77, -.03, -.19, { r: .02, amber: [-.1, -.05] }], { panel: [-.44, .44, -.17, -.06, '#5d1016'] }), { style: { rc: .2, sr: .09 } });
car('Mini|Cooper D R50', row('round', [3.64, 1.69, 1.42, 2.47, .66, .30], [.72, .94, 1.02, .62, .16], 'five', 'twodoor door:1.12 thind whiteroof chrome chromewin fogs', 'white roof; big oval lamps; flat ends'),
  front(['egg', .38, .66, .02, -.2, 1, 0], [.3, -.07, -.2, 'h', 'chrome', .22], [.34, -.29, -.42], { fog: [.54, -.32, .05, .05] }),
  rear([.56, .73, .08, -.2, { shape: 'egg', amber: [-.06, .0] }]), { style: { rc: .26, sr: .09, tumble: .08, crown: .045, bumper: 'paint' } });
car('Fiat|Stilo Abarth 2.4', row('mpv', [4.18, 1.76, 1.47, 2.60, .89, .32], [.72, 1.0, 1.1, .95, .16], 'multi', 'twodoor door:1.2 thickd spoiler sideskirt fogs', 'upright tail; tall lamps in the pillars'),
  front(['wedge', .3, .74, -.01, -.14, 2], [.16, -.06, -.12, 'h', 'black'], [.48, -.24, -.45], { fog: [.62, -.35, .08, .045] }),
  rear([.64, .8, .2, -.16, { r: .02, white: [-.06, .0] }]), { style: { rc: .24, sr: .1 } });
car('Suzuki|Ignis Sport', row('box', [3.62, 1.65, 1.50, 2.36, .70, .29], [.76, 1.0, .86, .72, .14], 'five', 'twodoor door:1.1 thind spoiler sideskirt flare fogs', 'tall two-door box; fat arches'),
  front(['drop', .28, .7, -.01, -.18], [.22, -.06, -.13, 'h', 'chrome'], [.5, -.3, -.45], { fog: [.62, -.36, .08, .05] }),
  rear([.6, .76, .16, -.18, { r: .03, white: [-.08, -.02] }]), { style: { rc: .2, sr: .09, bumper: 'paint' } });
car('Skoda|Fabia 1.2 HTP', row('modern', [3.96, 1.65, 1.45, 2.46, .82, .29], [.74, .98, 1.02, .9, .24], 'hub', 'door:1.05 thickd rub', 'crisp five-door; vee grille'),
  front(['swept', .26, .7, -.03, -.17, 2], [.18, -.05, -.19, 'v', 'chrome', .12], [.44, -.29, -.42]),
  rear([.58, .76, .02, -.17, { r: .025, white: [-.1, -.04] }]), { style: { rc: .28, sr: .11 } });
car('Volkswagen|Polo GTI 1.8T', row('modern', [3.92, 1.65, 1.45, 2.46, .80, .31], [.72, .97, 1.02, .9, .24], 'five', 'twodoor door:1.18 thickd spoiler twinpipe sideskirt fogs', 'twin round lamps; red-edged grille'),
  front(['egg', .3, .72, -.02, -.18, 2, 0], [.19, -.07, -.3, 'mesh', 'black', .15], [.44, -.33, -.43], { fog: [.6, -.37, .07, .035] }),
  rear([.56, .76, .08, -.14, { r: .09, round: [[.665, -.02, .065, '#e0474d'], [.665, -.09, .025]] }]), { style: { rc: .32, sr: .13 } });
car('Volkswagen|New Beetle 2.0', row('mpv', [4.09, 1.72, 1.50, 2.51, .89, .32], [.66, .93, .84, 1.0, .66], 'hub', 'twodoor door:1.2 thickd flare arch:.12 boot:.02', 'one big arch of a roof; round lamps; bulging wings'),
  front(['egg', .36, .66, .02, -.2, 1, 0], [.12, -.3, -.33, 'none', 'black'], [.3, -.34, -.42], { fog: [.6, -.3, .09, .035] }),
  rear([.45, .71, .0, -.2, { shape: 'egg' }]), { style: { rc: .5, sr: .22, tumble: .26, crown: .09, rn: .2, rt: .2 } });
car('Volkswagen|Beetle 1.8T', row('mpv', [4.09, 1.72, 1.50, 2.51, .89, .32], [.66, .93, .84, 1.0, .66], 'multi', 'twodoor door:1.2 thickd flare arch:.12 boot:.02', 'one big arch of a roof; round lamps; bulging wings'),
  front(['egg', .36, .66, .02, -.2, 1, 0], [.12, -.3, -.33, 'none', 'black'], [.4, -.33, -.43], { fog: [.6, -.3, .09, .035] }),
  rear([.45, .71, .0, -.2, { shape: 'egg' }]), { style: { rc: .5, sr: .22, tumble: .26, crown: .09, rn: .2, rt: .2 } });
car('Mazda|323 1.3 LX', row('round', [4.00, 1.68, 1.38, 2.45, .82, .28], [.66, .90, 1.08, .92, .5], 'hub', 'twodoor door:1.18 rub', 'low rounded nose; long sloping tail'),
  front(['wedge', .26, .72, -.04, -.13], [.14, -.07, -.12, 'h', 'black'], [.44, -.25, -.38]),
  rear([.42, .76, -.03, -.17, { r: .03, amber: [-.09, -.04] }]), { style: { rc: .3, sr: .13 } });
car('Rover|25 1.4', row('round', [3.99, 1.69, 1.42, 2.50, .83, .29], [.70, .95, 1.08, .92, .36], 'multi', 'door:1.08 thickd rub', 'chrome-topped grille; rounded five-door'),
  front(['swept', .26, .72, -.02, -.15, 2], [.2, -.05, -.16, 'v', 'chrome', .14], [.46, -.27, -.41], { fog: [.62, -.34, .07, .04] }),
  rear([.52, .77, -.02, -.19, { r: .08, white: [-.12, -.07] }]), { style: { rc: .32, sr: .13 } });

// ---- the oddballs, and the rest of the cheap ones ----
for (const n of ['Reliant|Robin', 'Robin Reliant|Robin 750cc']) car(n, row('wedge', [3.33, 1.42, 1.36, 2.16, .48, .26], [.66, .86, .95, .8, .26], 'hub', 'twodoor door:1.0 trike blackmirrors rub', 'one wheel at the front; slim plastic nose'),
  front(['box', .3, .62, -.03, -.14], [.2, -.05, -.12, 'h', 'black'], [.4, -.24, -.33]),
  rear([.5, .66, -.02, -.34, { r: .02, amber: [-.13, -.05], white: [-.2, -.13] }]), { style: { rc: .18, sr: .09, bumper: 'black' } });
car('Citroen|2CV', row('round', [3.83, 1.30, 1.60, 2.40, .70, .30], [.78, .98, 1.15, .42, .3], 'hub', 'door:.95 thickd fenders pods arch:.16 smooth blackmirrors', 'separate wings; stalk headlamps; rolled canvas roof'),
  front(['egg', .1, .12, -.1, -.11, 1, 0], [.3, -.03, -.3, 'h', 'chrome', .22], [0, 0, 0], {}),
  rear([.4, .56, -.12, -.3, { r: .03, amber: [-.18, -.12] }]), { style: { rc: .24, sr: .2, tumble: .1, crown: .1, rn: .16, rt: .12, bumper: 'chrome' } });
car('Fiat|Multipla 1.9 JTD', row('mpv', [3.99, 1.87, 1.67, 2.67, .82, .31], [.72, 1.02, 1.0, .66, .14], 'multi', 'door:1.05 thickd eyes rub', 'a second set of lamps under the screen; greenhouse cabin'),
  front(['egg', .42, .66, -.05, -.17, 1, 0], [.34, -.16, -.26, 'h', 'black'], [.5, -.33, -.44], { fog: [.62, -.3, .06, .05] }),
  rear([.62, .8, -.02, -.22, { shape: 'egg' }]), { style: { rc: .34, sr: .14, tumble: .07, crown: .07 } });
car('Nissan|Cube 1.3', row('box', [3.73, 1.67, 1.63, 2.43, .76, .29], [.80, 1.04, .84, .5, .08], 'hub', 'door:.95 thind smooth', 'a cube; wraparound rear glass'),
  front(['box', .34, .72, -.04, -.17, 2], [.3, -.06, -.14, 'h', 'chrome', .3], [.44, -.34, -.44]),
  rear([.62, .76, -.1, -.34, { r: .03, round: [[.69, -.17, .045]] }]), { style: { rc: .22, sr: .12, tumble: .045, bumper: 'paint' } });
car('Fiat|126', row('box', [3.11, 1.38, 1.34, 1.84, .62, .26], [.68, .84, .84, .5, .34], 'hub', 'twodoor door:.95 blackmirrors boot:.18 chromeline', 'tiny rear-engined box'),
  front(['box', .34, .56, -.02, -.16, 1, 0], [0], [0, 0, 0]),
  rear([.46, .62, -.03, -.22, { r: .015, amber: [-.1, -.04] }], { panel: [-.3, .3, -.14, -.02, '#101114'] }), { style: { rc: .12, sr: .08, bumper: 'chrome' } });
car('Austin|Metro 1.3', row('box', [3.41, 1.55, 1.36, 2.25, .62, .28], [.72, .90, .85, .66, .24], 'hub', 'twodoor door:1.05 blackbumper blackmirrors rub', 'short, upright and very British'),
  front(['box', .34, .7, -.04, -.16], [.3, -.05, -.15, 'h', 'black', .3], [.4, -.3, -.37], { black: [[-.73, .73, -.45, -.23]] }),
  rear([.52, .72, -.02, -.22, { r: .012, amber: [-.09, -.04], white: [-.14, -.09] }]), { style: { rc: .12, sr: .07 } });
car('Austin|Maxi 1750', row('box', [4.04, 1.63, 1.40, 2.64, .66, .29], [.70, .90, 1.0, .72, .6], 'hub', 'door:1.0 chrome chromewin boot:.06', 'long wheelbase; six side windows'),
  front(['egg', .4, .66, -.02, -.18, 1, 0], [.36, -.03, -.17, 'h', 'chrome', .36], [0, 0, 0]),
  rear([.56, .74, -.02, -.22, { r: .02, amber: [-.09, -.03] }]), { style: { rc: .12, sr: .09, bumper: 'chrome' } });
car('Chrysler|PT Cruiser 2.0', row('mpv', [4.29, 1.70, 1.60, 2.62, .86, .31], [.78, 1.06, 1.22, .72, .3], 'five', 'door:1.05 thickd flare arch:.08', 'hot-rod nose; tall grille; humped roof'),
  front(['almond', .4, .7, -.02, -.18], [.24, .0, -.26, 'v', 'chrome', .14], [.3, -.34, -.45], { fog: [.6, -.38, .07, .045] }),
  rear([.58, .74, .1, -.2, { shape: 'egg', white: [-.08, -.02] }]), { style: { rc: .34, sr: .18, tumble: .15, crown: .09 } });
car('Citroen|AX GT 1.4', row('wedge', [3.50, 1.60, 1.35, 2.29, .68, .28], [.66, .89, .9, .76, .2], 'five', 'twodoor door:1.1 thind blackbumper rub spoiler sideskirt blackmirrors', 'grey plastic lower half; three-spoke wheels'),
  front(['wedge', .26, .72, -.04, -.14], [.18, -.05, -.1, 'h', 'black'], [.5, -.24, -.38], { fog: [.55, -.31, .09, .035] }),
  rear([.58, .76, .06, -.2, { r: .02, white: [-.1, -.05] }], { panel: [-.56, .56, -.22, -.04, '#2a2d31'] }), { style: { rc: .16, sr: .08 } });
car('Citroen|BX GTi 16v', row('box', [4.24, 1.68, 1.37, 2.65, .88, .30], [.66, .92, 1.1, .78, .5], 'mesh', 'door:1.12 rub spoiler sideskirt boot:.14 blackmirrors', 'sharp Gandini wedge; half-covered rear wheels'),
  front(['box', .3, .74, -.04, -.14], [.2, -.06, -.11, 'h', 'black', .2], [.52, -.24, -.39], { fog: [.58, -.32, .09, .035] }),
  rear([.5, .76, -.02, -.22, { r: .015, amber: [-.1, -.04] }], { panel: [-.5, .5, -.2, -.06, '#5d1016'] }), { style: { rc: .12, sr: .06, bumper: 'paint' } });
car('Yugo|45', row('box', [3.49, 1.54, 1.39, 2.15, .72, .28], [.70, .87, 1.0, .7, .5], 'hub', 'twodoor door:1.02 blackbumper blackmirrors rub', 'square lamps; very plain'),
  front(['box', .36, .66, -.04, -.17], [.34, -.05, -.16, 'h', 'black', .34], [.34, -.3, -.37]),
  rear([.46, .68, -.04, -.18, { r: .012, amber: [-.1, -.05] }]), { style: { rc: .08, sr: .05 } });
car('Volkswagen|Fox 1.2', row('modern', [3.83, 1.66, 1.54, 2.47, .73, .29], [.76, 1.02, .88, .84, .18], 'hub', 'twodoor door:1.18 thickd', 'tall short-nosed VW'),
  front(['drop', .28, .72, -.02, -.19], [.2, -.07, -.13, 'h', 'chrome'], [.44, -.28, -.43]),
  rear([.62, .77, .1, -.18, { r: .05, white: [-.07, -.01] }]), { style: { rc: .3, sr: .12, tumble: .11 } });
car('Volkswagen|Lupo 1.0', row('modern', [3.53, 1.64, 1.46, 2.32, .72, .28], [.72, .96, .86, .86, .18], 'hub', 'twodoor door:1.12 thickd rub', 'round twin lamps; stubby'),
  front(['egg', .3, .68, .0, -.18, 2, 0], [.17, -.07, -.13, 'h', 'black'], [.4, -.29, -.42]),
  rear([.6, .76, .08, -.16, { r: .05, white: [-.07, -.01] }]), { style: { rc: .34, sr: .14 } });
car('SEAT|Arosa 1.0', row('modern', [3.55, 1.64, 1.46, 2.32, .72, .28], [.72, .96, .86, .86, .18], 'hub', 'twodoor door:1.12 thickd rub', 'stubby city car'),
  front(['almond', .24, .68, -.02, -.17], [.17, -.07, -.14, 'mesh', 'chrome'], [.4, -.29, -.42]),
  rear([.6, .76, .08, -.16, { r: .06, white: [-.07, -.01] }]), { style: { rc: .34, sr: .14 } });
car('Kia|Rio 1.1 CRDi', row('modern', [4.05, 1.72, 1.46, 2.57, .83, .29], [.72, .99, 1.02, 1.04, .34], 'hub', 'door:1.05 thickd', 'pinched grille; swept lamps'),
  front(['swept', .26, .72, .01, -.14], [.24, -.05, -.12, 'mesh', 'chrome', .18], [.48, -.27, -.43], { fog: [.62, -.35, .06, .04] }),
  rear([.54, .79, .04, -.12, { shape: 'swept', white: [-.04, .0] }]), { style: { rc: .34, sr: .13 } });
car('Suzuki|Swift 1.2 SZ2', row('modern', [3.85, 1.70, 1.51, 2.43, .80, .29], [.76, .99, 1.02, .84, .2], 'hub', 'door:1.05 thickd', 'blacked-out pillars; upright tail lamps'),
  front(['drop', .34, .76, .03, -.18], [.22, -.1, -.15, 'h', 'black'], [.46, -.28, -.45]),
  rear([.58, .77, .16, -.14, { shape: 'drop', r: .06, white: [-.05, .0] }]), { style: { rc: .3, sr: .12, crown: .045 } });
car('Renault|Megane 1.6 RXT', row('round', [4.13, 1.70, 1.42, 2.58, .84, .29], [.68, .94, 1.08, .92, .42], 'hub', 'door:1.08 thickd rub', 'split nose; rounded five-door'),
  front(['swept', .26, .72, -.02, -.15], [.2, -.07, -.13, 'h', 'black'], [.46, -.27, -.42]),
  rear([.54, .78, .0, -.16, { r: .06, white: [-.09, -.04] }]), { style: { rc: .32, sr: .13 } });
car('BMW|325ti Compact', row('modern', [4.26, 1.75, 1.41, 2.73, .72, .32], [.70, .95, 1.28, .88, .42], 'multi', 'twodoor door:1.2 thickd spoiler sideskirt fogs boot:.1', 'long bonnet; short tail; twin kidneys'),
  front(['egg', .3, .76, -.03, -.17, 2, 0], [.22, -.05, -.17, 'v', 'chrome', .18], [.46, -.3, -.45], { fog: [.64, -.37, .07, .035] }),
  rear([.5, .8, .02, -.18, { r: .06, round: [[.6, -.08, .06], [.73, -.08, .05]] }]), { style: { rc: .28, sr: .11 } });
car('MG|ZR 160', row('round', [3.99, 1.69, 1.40, 2.50, .83, .31], [.68, .95, 1.08, .92, .36], 'multi', 'twodoor door:1.18 thickd spoiler sideskirt fogs', 'mesh grille; big wing; clear tail lamps'),
  front(['swept', .26, .72, -.02, -.15, 2], [.2, -.06, -.14, 'mesh', 'black'], [.52, -.26, -.45], { fog: [.62, -.35, .07, .04] }),
  rear([.52, .77, -.02, -.19, { r: .08, c: '#c9ced4', round: [[.6, -.1, .048, red], [.72, -.1, .04, red]] }]), { style: { rc: .32, sr: .13 } });
car('SEAT|Supercopa Mk3', row('round', [4.18, 1.74, 1.42, 2.51, .88, .31], [.70, .96, 1.1, .94, .36], 'multi', 'twodoor door:1.2 thickd spoiler sideskirt fogs', 'race-series Leon; deep bumper and wing'),
  front(['swept', .28, .74, -.02, -.16, 2], [.18, -.08, -.14, 'mesh', 'black'], [.58, -.26, -.47], { lip: 1 }),
  rear([.52, .78, .02, -.16, { r: .06, round: [[.65, -.07, .055]] }]), { style: { rc: .32, sr: .13 } });

// ---- hot hatches and the rest ----
// the same shell with its own wheels, additions and nose
function like(name, base, o = {}) {
  const d = CASTS[base].slice(); if (o.wheels) d[5] = o.wheels; if (o.add) d[6] += ' ' + o.add; if (o.drop) d[6] = d[6].split(' ').filter(x => !o.drop.includes(x.split(':')[0])).join(' '); if (o.dims) d[1] = o.dims;
 car(name, d, o.front || CAST_FACES[base].front, o.rear || CAST_FACES[base].rear, { style: CAST_FACES[base].style });
}

// Volkswagen
const golfMk1Rear = rear([.54, .73, -.02, -.2, { r: .012, amber: [-.08, -.03] }]);
car('Volkswagen|Golf Mk1 GTI 1.6', row('box', [3.82, 1.63, 1.39, 2.40, .73, .29], [.70, .92, 1.02, .66, .26], 'slots', 'twodoor door:1.12 thickd blackbumper blackmirrors rub flare', 'round lamps; red-framed grille; thickd rear pillar'),
  front(['egg', .5, .69, -.04, -.22, 1, 0], [.48, -.04, -.21, 'h', 'black', .48], [.36, -.33, -.4], { lip: 1 }), golfMk1Rear, { style: { rc: .09, sr: .05 } });
like('Volkswagen|Golf GTI Mk1', 'Volkswagen|Golf Mk1 GTI 1.6');
car('Volkswagen|Golf Mk2 GTI 16v', row('wedge', [3.99, 1.68, 1.41, 2.47, .80, .30], [.68, .92, 1.08, .7, .26], 'mesh', 'twodoor door:1.14 thickd blackbumper blackmirrors rub sideskirt flare', 'four round lamps; grey arches'),
  front(['egg', .34, .72, -.04, -.2, 2, 0], [.33, -.04, -.19, 'h', 'black', .33], [.46, -.3, -.42], { fog: [.6, -.35, .08, .035] }),
  rear([.46, .76, -.03, -.21, { r: .012, amber: [-.09, -.04], white: [-.15, -.1] }], { panel: [-.46, .46, -.18, -.06, '#141518'] }), { style: { rc: .14, sr: .08 } });
like('Volkswagen|Golf GTI Mk2 16V', 'Volkswagen|Golf Mk2 GTI 16v');
car('Volkswagen|Golf VR6 Mk3', row('round', [4.02, 1.70, 1.41, 2.47, .84, .30], [.68, .94, 1.06, .84, .28], 'five', 'twodoor door:1.16 thickd spoiler fogs', 'rounded Golf; oval lamps'),
  front(['swept', .3, .74, -.03, -.16, 2, 0], [.2, -.06, -.13, 'mesh', 'black'], [.44, -.28, -.42], { fog: [.62, -.34, .08, .035] }),
  rear([.52, .76, -.02, -.19, { r: .02, c: '#8f0c14', white: [-.14, -.09] }]), { style: { rc: .24, sr: .11 } });
car('Volkswagen|Golf Mk4 R32', row('modern', [4.15, 1.74, 1.43, 2.51, .87, .32], [.72, .97, 1.08, .86, .24], 'multi', 'twodoor door:1.2 thickd spoiler sideskirt twinpipe fogs', 'clean shape; wide C-pillar; big lower intakes'),
  front(['drop', .3, .74, -.02, -.18, 2, 0], [.22, -.07, -.16, 'h', 'chrome'], [.6, -.28, -.45], { fog: [.66, -.36, .06, .035] }),
  rear([.56, .8, -.01, -.19, { r: .05, round: [[.64, -.09, .045], [.74, -.09, .045, red]] }]), { style: { rc: .24, sr: .1 } });
like('Volkswagen|Golf R32 Mk4', 'Volkswagen|Golf Mk4 R32');
car('Volkswagen|Golf GTI Mk6 Edition 35', row('modern', [4.21, 1.78, 1.45, 2.58, .88, .32], [.70, .99, 1.05, .98, .28], 'five', 'door:1.1 thickd spoiler sideskirt twinpipe', 'slim grille with a red line; honeycomb mouth'),
  front(['wedge', .3, .76, -.01, -.14, 2, 0], [.3, -.05, -.11, 'h', 'chrome', .3], [.5, -.24, -.45], { fog: [.66, -.36, .06, .06] }),
  rear([.52, .82, .0, -.14, { r: .05, white: [-.09, -.05] }]), { style: { rc: .28, sr: .11 } });
car('Volkswagen|Golf R Mk7', row('modern', [4.28, 1.80, 1.44, 2.63, .87, .33], [.68, .98, 1.1, 1.0, .3], 'six', 'door:1.1 thickd spoiler sideskirt quad', 'low wide face; chrome-edged grille'),
  front(['wedge', .34, .8, .0, -.11, 2, 0], [.33, -.02, -.09, 'h', 'chrome', .33], [.66, -.22, -.45], { lip: 1 }),
  rear([.48, .84, .02, -.11, { r: .03, c: '#8f0c14' }]), { style: { rc: .26, sr: .1 } });
like('Volkswagen|Golf GTI TCR', 'Volkswagen|Golf R Mk7', { drop: ['quad'], add: 'twinpipe' });
car('Volkswagen|Polo GTI 2.0 TSI', row('modern', [4.07, 1.75, 1.43, 2.55, .84, .32], [.70, .98, 1.02, .98, .28], 'six', 'door:1.05 thickd spoiler sideskirt twinpipe', 'red stripe lamp to lamp; wide lower mouth'),
  front(['wedge', .32, .78, .0, -.12, 2, 0], [.34, -.02, -.07, 'h', 'chrome', .34], [.62, -.2, -.45]),
  rear([.5, .82, .02, -.12, { r: .03 }]), { style: { rc: .3, sr: .12 } });
like('Volkswagen|Polo 1.0 TSI Trendline', 'Volkswagen|Polo GTI 2.0 TSI', { wheels: 'hub', drop: ['spoiler', 'sideskirt', 'twinpipe'] });
car('Volkswagen|Up! GTI', row('modern', [3.60, 1.64, 1.48, 2.41, .66, .30], [.74, 1.0, .78, .92, .14], 'six', 'twodoor door:1.1 thickd spoiler', 'tiny; black glass tailgate'),
  front(['drop', .34, .68, .02, -.15], [.3, -.02, -.1, 'h', 'black', .3], [.46, -.25, -.45], { fog: [.6, -.33, .07, .06] }),
  rear([.56, .73, .12, -.14, { r: .03 }], { panel: [-.54, .54, -.16, .14, '#0e1014'] }), { style: { rc: .28, sr: .11 } });
car('Volkswagen|ID.3 Pro S', row('mpv', [4.26, 1.81, 1.55, 2.77, .80, .34], [.70, 1.02, .9, 1.2, .34], 'six', 'door:1.05 thickd spoiler smooth whiteroof', 'no grille; very short bonnet'),
  front(['wedge', .34, .78, .02, -.09, 2, 0], [0], [.5, -.3, -.45]),
  rear([.3, .82, .02, -.1, { r: .03 }], { panel: [-.3, .3, -.1, .02, '#101216'] }), { style: { rc: .36, sr: .15 } });
car('Volkswagen|Scirocco Mk1 GTI', row('box', [3.89, 1.64, 1.31, 2.40, .78, .29], [.66, .88, 1.1, .86, .6], 'slots', 'twodoor door:1.2 thickd blackbumper blackmirrors rub', 'low wedge coupe-hatch; four round lamps'),
  front(['egg', .32, .68, -.04, -.18, 2, 0], [.3, -.04, -.17, 'h', 'black', .3], [.4, -.28, -.38]),
  rear([.4, .76, -.03, -.18, { r: .012, amber: [-.09, -.04] }]), { style: { rc: .1, sr: .06 } });
car('Volkswagen|Beetle 1300', row('round', [4.07, 1.55, 1.50, 2.40, .70, .32], [.68, .94, 1.02, .5, .9], 'hub', 'twodoor door:.95 thickd fenders arch:.2 boot:.14 smooth chrome chromewin', 'separate wings; round dome of a roof'),
  front(['egg', .4, .6, -.02, -.2, 1, 0], [0], [0, 0, 0]),
  rear([.46, .62, -.06, -.3, { shape: 'egg', amber: [-.16, -.1] }]), { style: { rc: .4, sr: .22, tumble: .16, crown: .09, rn: .2, rt: .2, bumper: 'chrome' } });

// Ford
car('Ford|Escort XR3i', row('wedge', [4.06, 1.64, 1.39, 2.40, .82, .29], [.68, .91, 1.05, .8, .5], 'slots', 'twodoor door:1.18 blackbumper blackmirrors rub spoiler sideskirt', 'bustle tail; black tail spoiler'),
  front(['box', .3, .72, -.04, -.15], [.26, -.08, -.13, 'h', 'black', .26], [.44, -.28, -.4], { fog: [.58, -.33, .1, .03] }),
  rear([.46, .76, -.03, -.22, { r: .012, amber: [-.09, -.04], white: [-.15, -.1] }]), { style: { rc: .14, sr: .08 } });
car('Ford|Escort RS Cosworth', row('round', [4.21, 1.74, 1.42, 2.55, .85, .32], [.70, .94, 1.14, .92, .44], 'five', 'twodoor door:1.2 flare spoiler sideskirt fogs vents', 'huge tail wing; bonnet vents'),
  front(['swept', .28, .74, -.03, -.15], [.2, -.08, -.13, 'mesh', 'black'], [.6, -.26, -.46], { fog: [.62, -.36, .08, .05], lip: 1 }),
  rear([.3, .76, -.03, -.16, { r: .02 }], { panel: [-.3, .3, -.16, -.03, '#8f0c14'] }), { style: { rc: .24, sr: .11 } });
car('Ford|Sierra XR4i', row('round', [4.46, 1.72, 1.40, 2.61, .90, .30], [.66, .91, 1.2, .86, .66], 'slots', 'twodoor door:1.1 rub spoiler sideskirt blackbumper blackmirrors', 'jelly-mould shape; double wing'),
  front(['wedge', .26, .76, -.05, -.15], [.22, -.09, -.13, 'none', 'black'], [.5, -.27, -.4], { fog: [.6, -.33, .09, .03] }),
  rear([.44, .76, -.02, -.22, { r: .02, amber: [-.09, -.04] }]), { style: { rc: .26, sr: .12 } });
car('Ford|Fiesta XR2 Mk2', row('box', [3.71, 1.62, 1.33, 2.29, .72, .28], [.70, .89, 1.0, .64, .24], 'mesh', 'twodoor door:1.1 thind blackbumper blackmirrors rub flare spoiler', 'round lamps; black arches'),
  front(['egg', .5, .68, -.02, -.2, 1, 0], [.44, -.04, -.18, 'h', 'black', .44], [.4, -.3, -.4], { fog: [.45, -.34, .1, .05] }), golfMk1Rear, { style: { rc: .12, sr: .06 } });
car('Ford|Focus RS Mk1', row('modern', [4.15, 1.76, 1.43, 2.62, .86, .33], [.70, .98, 1.1, .96, .36], 'multi', 'twodoor door:1.2 thickd spoiler sideskirt flare twinpipe fogs', 'wide arches; tail lamps up the pillars'),
  front(['swept', .28, .74, .02, -.17], [.22, -.1, -.15, 'mesh', 'black'], [.6, -.25, -.46], { fog: [.67, -.36, .06, .05], lip: 1 }),
  CAST_FACES['Ford|Focus ST170'].rear, { style: { rc: .3, sr: .12, crown: .06 } });
car('Ford|Focus RS Mk2', row('modern', [4.40, 1.84, 1.45, 2.64, .92, .34], [.72, .99, 1.15, 1.0, .34], 'multi', 'twodoor door:1.22 thickd spoiler sideskirt flare vents twinpipe', 'giant mouth; wing; bonnet vents'),
  front(['swept', .36, .8, .03, -.15], [.26, -.16, -.4, 'mesh', 'black', .2], [.7, -.22, -.45], { lip: 1 }),
  rear([.58, .82, .12, -.1, { shape: 'swept', white: [-.04, .0] }]), { style: { rc: .32, sr: .13 } });
like('Ford|Focus RS500', 'Ford|Focus RS Mk2', { add: 'blackmirrors' });
car('Ford|Focus RS Mk3', row('modern', [4.39, 1.82, 1.47, 2.65, .92, .34], [.72, .99, 1.12, 1.04, .34], 'six', 'door:1.12 thickd spoiler sideskirt flare twinpipe', 'trapezium grille; big roof spoiler'),
  front(['swept', .38, .8, .02, -.11], [.3, -.05, -.32, 'mesh', 'black', .2], [.72, -.25, -.45], { lip: 1 }),
  rear([.52, .82, .04, -.08, { r: .03 }]), { style: { rc: .32, sr: .13 } });
car('Ford|Fiesta ST Mk7', row('modern', [3.98, 1.72, 1.45, 2.49, .84, .32], [.72, 1.0, 1.0, 1.06, .34], 'five', 'twodoor door:1.2 thickd spoiler sideskirt twinpipe', 'honeycomb mouth; rising waist'),
  front(['swept', .32, .76, .04, -.14], [.3, -.2, -.4, 'mesh', 'black', .18], [0, 0, 0], { fog: [.62, -.34, .08, .05] }), CAST_FACES['Ford|Fiesta 1.0 EcoBoost'].rear, { style: { rc: .36, sr: .14 } });
like('Ford|Fiesta ST Mk8', 'Ford|Fiesta ST Mk7', { wheels: 'six', dims: [4.07, 1.74, 1.47, 2.49, .86, .32], rear: rear([.5, .8, .04, -.09, { r: .03 }]) });

// Honda
car('Honda|Civic Type R EK9', row('round', [4.19, 1.70, 1.36, 2.62, .84, .30], [.64, .90, 1.05, .9, .4], 'five', 'twodoor door:1.2 spoiler sideskirt fogs', 'very low bonnet; glassy cabin'),
  front(['swept', .26, .72, -.02, -.14], [.16, -.05, -.1, 'mesh', 'black'], [.44, -.24, -.38], { fog: [.62, -.31, .06, .04], lip: 1 }),
  rear([.56, .76, .02, -.2, { r: .03, white: [-.14, -.09] }]), { style: { rc: .24, sr: .11 } });
car('Honda|Civic Type R EP3', row('mpv', [4.14, 1.69, 1.43, 2.57, .85, .31], [.68, .98, .95, 1.0, .24], 'five', 'twodoor door:1.2 thickd spoiler sideskirt', 'one-box nose; tall tail'),
  front(['drop', .3, .74, .0, -.18], [.16, -.07, -.13, 'h', 'black'], [.48, -.27, -.45], { fog: [.62, -.36, .07, .05], lip: 1 }),
  rear([.6, .77, .06, -.18, { r: .05, white: [-.08, -.02] }]), { style: { rc: .32, sr: .12 } });
car('Honda|Civic Type R FN2', row('mpv', [4.27, 1.79, 1.45, 2.64, .91, .33], [.68, .99, .95, 1.2, .5], 'six', 'twodoor door:1.2 thickd spoiler sideskirt', 'spaceship face; wing across the rear glass'),
  front(['wedge', .26, .76, -.01, -.13], [.26, -.02, -.12, 'h', 'chrome', .26], [.6, -.26, -.45], { lip: 1 }),
  rear([.14, .84, .04, -.08, { r: .02 }], { panel: [-.14, .14, -.08, .04, '#8f0c14'] }), { style: { rc: .36, sr: .14 } });
car('Honda|Civic Type R FK2', row('modern', [4.39, 1.88, 1.46, 2.60, .98, .34], [.66, .98, 1.1, 1.08, .36], 'six', 'door:1.05 thickd spoiler sideskirt flare vents quad', 'aggressive splitter; tall wing'),
  front(['swept', .34, .82, .02, -.11], [.3, -.02, -.09, 'h', 'black', .3], [.7, -.2, -.45], { lip: 1, fog: [.66, -.32, .08, .07] }),
  rear([.52, .84, .06, -.1, { shape: 'swept' }]), { style: { rc: .3, sr: .12 } });
car('Honda|Civic Type R FK8', row('modern', [4.56, 1.88, 1.43, 2.70, 1.0, .34], [.64, .96, 1.18, 1.1, .7], 'six', 'door:1.1 spoiler sideskirt flare scoop quad boot:.06', 'fastback; three exhausts; towering wing'),
  front(['wedge', .34, .84, .02, -.09, 2, 0], [.32, .0, -.09, 'h', 'black', .28], [.74, -.19, -.45], { lip: 1, fog: [.64, -.34, .12, .09] }),
  rear([.5, .86, .04, -.1, { shape: 'swept' }]), { style: { rc: .28, sr: .11 } });
like('Honda|Civic Type R FL5', 'Honda|Civic Type R FK8', { drop: ['flare'], front: front(['wedge', .34, .8, .0, -.09, 2, 0], [.28, -.02, -.08, 'h', 'black', .28], [.6, -.18, -.45], { lip: 1 }) });
car('Honda|CRX Si EF8', row('wedge', [3.77, 1.68, 1.27, 2.30, .80, .28], [.60, .84, 1.05, .9, .3], 'slots', 'twodoor door:1.3 thickd rub spoiler', 'tiny low wedge with a chopped tail'),
  front(['wedge', .32, .72, -.02, -.11], [.2, -.04, -.08, 'h', 'black'], [.44, -.22, -.33]),
  rear([.22, .76, .0, -.14, { r: .015 }], { panel: [-.22, .22, -.14, .0, '#5d1016'] }), { style: { rc: .2, sr: .09 } });
car('Honda|Accord Type R CH1', row('round', [4.60, 1.71, 1.41, 2.67, .94, .31], [.68, .94, 1.2, .96, .7], 'five', 'door:1.12 spoiler sideskirt fogs boot:.45', 'saloon-shaped; red-badge wing'),
  front(['swept', .3, .74, -.03, -.15], [.2, -.05, -.13, 'h', 'chrome'], [.46, -.26, -.42], { fog: [.62, -.35, .07, .04], lip: 1 }),
  rear([.42, .78, -.03, -.2, { r: .02, white: [-.14, -.09] }]), { style: { rc: .24, sr: .1 } });

// Renault
car('Renault|5 GT Turbo', row('box', [3.59, 1.60, 1.36, 2.41, .66, .28], [.68, .89, .98, .74, .28], 'slots', 'twodoor door:1.14 thickd paintbumper blackmirrors sideskirt flare spoiler vents', 'tall vertical tail lamps; deep skirts'),
  front(['box', .28, .7, -.04, -.15], [.22, -.08, -.13, 'h', 'black'], [.46, -.28, -.42], { fog: [.6, -.34, .1, .035] }),
  rear([.62, .75, .12, -.22, { r: .02, white: [-.1, -.04] }]), { style: { rc: .14, sr: .08 } });
car('Renault|5 Turbo', row('box', [3.66, 1.75, 1.32, 2.43, .66, .30], [.66, .89, .98, .74, .32], 'slots', 'twodoor door:1.14 thickd flare sideskirt blackbumper vents spoiler', 'engine in the back; very wide hips'),
  front(['box', .3, .72, -.04, -.15], [.24, -.08, -.13, 'h', 'black'], [.46, -.27, -.4], { fog: [.6, -.33, .1, .035] }),
  rear([.68, .85, .12, -.2, { r: .02 }]), { style: { rc: .14, sr: .08 } });
like('Renault|5 Turbo 2', 'Renault|5 Turbo');
car('Renault|Clio 16v', row('round', [3.72, 1.66, 1.37, 2.47, .72, .29], [.66, .91, 1.0, .82, .3], 'slots', 'twodoor door:1.14 thickd rub flare powerbulge spoiler sideskirt', 'bonnet bulge; blistered arches'),
  front(['wedge', .24, .7, -.03, -.14], [.2, -.05, -.11, 'h', 'black'], [.46, -.26, -.42], { fog: [.6, -.33, .09, .035] }),
  rear([.52, .76, -.01, -.18, { r: .03, amber: [-.07, -.02] }]), { style: { rc: .22, sr: .11 } });
like('Renault|Clio Williams', 'Renault|Clio 16v', { wheels: 'five' });
car('Renault|Clio V6 Phase 1', row('round', [3.81, 1.81, 1.36, 2.51, .72, .34], [.68, .92, .98, .94, .28], 'multi', 'twodoor door:1.1 thickd flare sideskirt spoiler twinpipe fogs', 'mid-engined; enormous arches and side scoops'),
  front(['drop', .3, .76, .0, -.18], [.18, -.07, -.14, 'h', 'black'], [.56, -.28, -.45], { fog: [.66, -.37, .06, .04] }),
  rear([.66, .84, .06, -.14, { r: .05, white: [-.05, .0] }]), { style: { rc: .32, sr: .13 } });
car('Renault|Clio 197', row('modern', [3.99, 1.77, 1.46, 2.58, .86, .31], [.70, .99, 1.02, .98, .28], 'multi', 'twodoor door:1.2 thickd spoiler sideskirt flare twinpipe', 'arched Clio with front vents'),
  front(['swept', .32, .78, .02, -.17], [.14, -.06, -.11, 'h', 'black'], [.56, -.26, -.45]),
  rear([.62, .8, .1, -.14, { shape: 'drop', white: [-.05, .0] }]), { style: { rc: .34, sr: .13 } });
like('Renault|Clio 200 Cup', 'Renault|Clio 197', { wheels: 'five' });
car('Renault|Clio RS 220 Trophy', row('modern', [4.09, 1.73, 1.43, 2.59, .83, .32], [.70, .98, 1.0, 1.08, .34], 'six', 'door:1.05 thickd spoiler sideskirt twinpipe', 'big diamond badge on a black band; hidden rear handles'),
  front(['drop', .34, .78, .02, -.15], [.3, -.03, -.11, 'h', 'black', .24], [.5, -.26, -.45], { lip: 1 }),
  rear([.54, .8, .06, -.08, { r: .05 }]), { style: { rc: .36, sr: .14 } });
like('Renault|Clio RS Line 1.3', 'Renault|Clio RS 220 Trophy', { wheels: 'multi', front: front(['wedge', .32, .78, .02, -.13, 2, 0], [.26, -.03, -.12, 'mesh', 'chrome', .2], [.48, -.28, -.45]) });
car('Renault|Megane RS Trophy', row('modern', [4.23, 1.78, 1.43, 2.63, .88, .32], [.70, .98, 1.02, 1.0, .5], 'five', 'twodoor door:1.22 thickd spoiler sideskirt twinpipe kick', 'sheer upright rear glass with a jutting tail'),
  front(['swept', .32, .76, .02, -.16], [.16, -.05, -.11, 'h', 'black'], [.52, -.26, -.45], { lip: 1 }),
  rear([.56, .8, .0, -.13, { r: .03, white: [-.08, -.04] }]), { style: { rc: .3, sr: .12 } });
car('Renault|Megane RS 250', row('modern', [4.30, 1.85, 1.43, 2.64, .92, .34], [.68, .98, 1.08, 1.05, .42], 'multi', 'twodoor door:1.22 thickd spoiler sideskirt flare', 'blade splitter; central exhaust'),
  front(['swept', .36, .8, .03, -.13], [.2, -.04, -.1, 'h', 'black'], [.56, -.22, -.45], { lip: 1, fog: [.66, -.32, .07, .05] }),
  rear([.54, .84, .06, -.1, { shape: 'swept' }]), { style: { rc: .32, sr: .13 } });
like('Renault|Megane RS 265', 'Renault|Megane RS 250', { wheels: 'five' });
like('Renault|Megane RS 280 Trophy', 'Renault|Megane RS 250', { wheels: 'six', drop: ['twodoor'], add: 'twinpipe', rear: rear([.34, .86, .03, -.08, { r: .02 }]) });
car('Renault|Twingo GT', row('modern', [3.60, 1.65, 1.55, 2.49, .60, .31], [.74, 1.02, .72, .9, .16], 'six', 'door:.95 thickd sideskirt twinpipe spoiler', 'engine in the back; round corner lamps'),
  front(['wedge', .34, .66, .02, -.12, 2, 0], [.3, .0, -.08, 'h', 'black', .3], [.4, -.28, -.45], { fog: [.6, -.28, .07, .07] }),
  rear([.56, .74, .12, -.12, { r: .05 }], { panel: [-.54, .54, -.14, .14, '#0e1014'] }), { style: { rc: .32, sr: .13 } });
car('Renault|Zoe ZE50 R135', row('mpv', [4.09, 1.73, 1.56, 2.59, .84, .31], [.72, 1.02, .9, 1.12, .34], 'six', 'door:1.05 thickd spoiler smooth', 'rounded electric hatch'),
  front(['drop', .32, .76, .04, -.14], [.2, -.04, -.1, 'h', 'chrome', .14], [.4, -.28, -.45], { fog: [.62, -.34, .06, .05] }),
  rear([.58, .78, .08, -.14, { shape: 'drop' }]), { style: { rc: .38, sr: .16 } });

// Peugeot
car('Peugeot|205 GTI 1.6', row('box', [3.71, 1.59, 1.36, 2.42, .70, .29], [.68, .89, 1.0, .72, .28], 'slots', 'twodoor door:1.16 thickd blackbumper blackmirrors rub flare spoiler fogs', 'red-lined bumpers; black arches'),
  front(['box', .3, .72, -.04, -.15], [.27, -.06, -.13, 'h', 'black', .27], [.46, -.28, -.4], { fog: [.56, -.34, .1, .035] }),
  rear([.34, .76, -.03, -.2, { r: .012, amber: [-.09, -.04], white: [-.14, -.09] }], { panel: [-.34, .34, -.2, -.04, '#5d1016'] }), { style: { rc: .13, sr: .07 } });
like('Peugeot|205 GTI 1.9', 'Peugeot|205 GTI 1.6', { wheels: 'multi' });
like('Peugeot|106 Rallye S1', 'Peugeot|106 XSi 1.4', { wheels: 'hub', add: 'flare' });
like('Peugeot|106 Rallye S2', 'Peugeot|106 XSi 1.4', { wheels: 'hub' });
car('Peugeot|309 GTI 16', row('wedge', [4.05, 1.63, 1.38, 2.47, .80, .29], [.68, .91, 1.06, .78, .42], 'slots', 'twodoor door:1.16 blackbumper blackmirrors rub spoiler sideskirt', 'glass hatch with a stubby tail'),
  front(['wedge', .3, .72, -.04, -.14], [.26, -.06, -.12, 'h', 'black', .26], [.46, -.27, -.4], { fog: [.58, -.33, .1, .035] }),
  rear([.44, .76, -.02, -.2, { r: .012, amber: [-.08, -.03] }]), { style: { rc: .16, sr: .08 } });
car('Peugeot|306 GTI-6', row('round', [4.03, 1.69, 1.38, 2.58, .80, .31], [.66, .92, 1.1, .92, .34], 'five', 'twodoor door:1.18 thickd rub spoiler sideskirt fogs', 'slim lamps; smooth flowing shape'),
  front(['swept', .26, .74, -.03, -.14], [.18, -.07, -.11, 'h', 'black'], [.46, -.26, -.42], { fog: [.6, -.33, .08, .04] }),
  rear([.46, .78, -.03, -.18, { r: .025, white: [-.13, -.08] }]), { style: { rc: .26, sr: .11 } });
like('Peugeot|306 Rallye', 'Peugeot|306 GTI-6', { wheels: 'hub', drop: ['spoiler', 'fogs'] });
like('Peugeot|206 GTI 180', 'Peugeot|206 1.1 Independence', { wheels: 'multi', add: 'spoiler sideskirt twinpipe fogs' });
car('Peugeot|308 GTI 270', row('modern', [4.25, 1.80, 1.44, 2.62, .90, .33], [.68, .98, 1.08, 1.02, .3], 'six', 'door:1.08 thickd spoiler sideskirt quad', 'upright chrome grille; claw tail lamps'),
  front(['swept', .34, .78, .02, -.12], [.22, -.03, -.2, 'mesh', 'chrome', .16], [.6, -.24, -.45], { lip: 1 }),
  rear([.54, .82, .02, -.14, { r: .03 }]), { style: { rc: .3, sr: .12 } });
like('Peugeot|308 GTI 250', 'Peugeot|308 GTI 270', { wheels: 'multi' });
car('Peugeot|208 GTI by Peugeot Sport', row('modern', [3.96, 1.74, 1.45, 2.54, .80, .32], [.70, .99, 1.0, 1.02, .32], 'six', 'twodoor door:1.2 thickd spoiler sideskirt flare twinpipe', 'floating grille; rising side window'),
  front(['swept', .3, .76, .02, -.15], [.24, -.05, -.2, 'mesh', 'chrome', .16], [.46, -.28, -.45], { fog: [.64, -.34, .07, .04] }),
  rear([.56, .8, .08, -.1, { shape: 'swept' }]), { style: { rc: .34, sr: .13 } });
car('Peugeot|e-208 EV', row('modern', [4.06, 1.75, 1.43, 2.54, .86, .32], [.72, .99, 1.1, 1.0, .3], 'six', 'door:1.05 thickd spoiler sideskirt', 'fang daytime lamps; black tail band'),
  front(['wedge', .34, .78, .02, -.12, 2, 0], [.3, -.02, -.22, 'h', 'black', .2], [.5, -.3, -.45], { black: [[.6, .66, -.34, -.1]] }),
  rear([.48, .8, .02, -.08, { r: .01 }], { panel: [-.8, .8, -.12, .06, '#0e1014'] }), { style: { rc: .3, sr: .12 } });

// Mini
car('Mini|Cooper Mk1', row('round', [3.05, 1.41, 1.35, 2.04, .48, .25], [.66, .88, .78, .42, .2], 'slots', 'twodoor door:.95 thind whiteroof chrome chromewin flare smooth', 'tiny wheels at the very corners; white roof'),
  front(['egg', .4, .6, -.02, -.2, 1, 0], [.34, -.04, -.22, 'h', 'chrome', .28], [0, 0, 0]),
  rear([.5, .62, -.04, -.24, { r: .05, amber: [-.11, -.06] }]), { style: { rc: .2, sr: .1, tumble: .07, crown: .06, bumper: 'chrome' } });
like('Mini|Cooper S Mk1', 'Mini|Cooper Mk1');
like('Mini|1275GT', 'Mini|Cooper Mk1', { drop: ['whiteroof'], wheels: 'five', front: front(['egg', .4, .6, -.02, -.2, 1, 0], [.34, -.04, -.2, 'h', 'black', .34], [0, 0, 0]) });
like('Mini|Cooper S R53', 'Mini|Cooper D R50', { add: 'scoop spoiler' });
like('Mini|Cooper S R53 JCW', 'Mini|Cooper S R53', { wheels: 'multi' });
car('Mini|Cooper S R56 JCW', row('round', [3.73, 1.68, 1.41, 2.47, .72, .31], [.76, .97, 1.02, .66, .18], 'six', 'twodoor door:1.14 thind whiteroof chromewin spoiler scoop sideskirt twinpipe flare', 'bigger face; bonnet scoop'),
  front(['egg', .4, .68, .02, -.19, 1, 0], [.3, -.05, -.2, 'h', 'chrome', .2], [.4, -.3, -.46], { fog: [.6, -.35, .06, .05] }),
  rear([.56, .75, .08, -.18, { shape: 'egg' }]), { style: { rc: .26, sr: .1, tumble: .08, crown: .045, bumper: 'paint' } });
like('Mini|Cooper S F56 JCW', 'Mini|Cooper S R56 JCW', { dims: [3.87, 1.73, 1.41, 2.50, .82, .32], rear: rear([.54, .78, .1, -.2, { r: .09, white: [-.07, -.01] }]) });
like('Mini|GP F56', 'Mini|Cooper S F56 JCW', { drop: ['whiteroof'], wheels: 'multi', add: 'wedgeroof' });

// Hyundai, Kia, Volvo
car('Hyundai|i30 N Performance', row('modern', [4.34, 1.80, 1.45, 2.65, .89, .33], [.70, .98, 1.1, 1.0, .36], 'five', 'door:1.08 thickd spoiler sideskirt twinpipe', 'cascading grille; triangular brake light'),
  front(['swept', .36, .8, .02, -.13], [.3, -.03, -.3, 'mesh', 'black', .18], [.7, -.24, -.45], { lip: 1 }),
  rear([.54, .82, .02, -.14, { r: .03 }]), { style: { rc: .32, sr: .12 } });
like('Hyundai|i30 N Project C', 'Hyundai|i30 N Performance', { wheels: 'multi', add: 'blackmirrors vents' });
car('Hyundai|i20 N', row('modern', [4.08, 1.78, 1.44, 2.58, .84, .33], [.72, .98, 1.02, 1.04, .34], 'six', 'door:1.08 thickd spoiler sideskirt twinpipe flare', 'jagged face; full-width tail lamp'),
  front(['wedge', .4, .8, .0, -.11, 2, 0], [.34, -.02, -.3, 'mesh', 'black', .24], [.7, -.24, -.45], { lip: 1 }),
  rear([.4, .84, .04, -.04, { r: .01 }], { panel: [-.45, .45, -.03, .01, '#b80f18'] }), { style: { rc: .3, sr: .12 } });
car('Hyundai|Veloster N', row('modern', [4.27, 1.81, 1.40, 2.65, .88, .34], [.68, .96, 1.12, 1.02, .5], 'five', 'door:1.15 thickd spoiler sideskirt twinpipe wedgeroof', 'low coupe roof; red splitter'),
  front(['wedge', .34, .8, .02, -.11], [.34, -.02, -.3, 'mesh', 'black', .2], [.68, -.22, -.45], { lip: 1 }),
  rear([.5, .84, .04, -.1, { shape: 'swept' }]), { style: { rc: .32, sr: .12 } });
car('Hyundai|Ioniq 5 N', row('box', [4.72, 1.94, 1.59, 3.0, .86, .37], [.76, 1.02, .98, .92, .4], 'six', 'door:1.08 thickd smooth spoiler sideskirt flare', 'big, angular, pixel lamps'),
  front(['box', .3, .86, .0, -.09, 3, 0], [0], [.7, -.28, -.46], { lip: 1 }),
  rear([.34, .86, .02, -.1, { r: .01 }], { panel: [-.86, .86, -.12, .04, '#101216'] }), { style: { rc: .16, sr: .07 } });
car('Hyundai|i10 1.0', row('mpv', [3.67, 1.68, 1.48, 2.43, .66, .30], [.74, 1.0, .86, 1.0, .22], 'hub', 'door:1.0 thickd', 'wide low grille; dot lamps in it'),
  front(['swept', .38, .72, .02, -.15], [.36, -.14, -.3, 'mesh', 'black', .26], [0, 0, 0]),
  rear([.58, .76, .08, -.14, { r: .05, white: [-.07, -.01] }]), { style: { rc: .32, sr: .13 } });
car('Hyundai|Kona N', row('modern', [4.22, 1.80, 1.54, 2.60, .88, .34], [.80, 1.05, 1.08, .96, .32], 'six', 'door:1.05 thickd clad flare spoiler twinpipe', 'slim upper lamps over big lower ones'),
  front(['wedge', .4, .78, .02, -.05], [.34, -.1, -.34, 'mesh', 'black', .26], [0, 0, 0], { black: [[.54, .76, -.24, -.12]], lip: 1 }),
  rear([.48, .82, .04, -.04, { r: .01 }]), { style: { rc: .3, sr: .12 } });
car('Kia|Ceed GT', row('modern', [4.33, 1.80, 1.44, 2.65, .88, .33], [.70, .98, 1.1, 1.0, .34], 'six', 'door:1.08 thickd spoiler sideskirt twinpipe', 'pinched grille with a red lower line'),
  front(['swept', .32, .8, .0, -.13, 2], [.3, -.04, -.14, 'mesh', 'black', .24], [.62, -.24, -.45], { lip: 1 }),
  rear([.48, .82, .02, -.1, { r: .03 }]), { style: { rc: .32, sr: .12 } });
car('Kia|Niro EV', row('mpv', [4.42, 1.83, 1.57, 2.72, .91, .34], [.76, 1.06, .98, 1.02, .28], 'six', 'door:1.05 thickd clad smooth spoiler', 'boomerang tail blades'),
  front(['wedge', .34, .8, .02, -.07], [0], [.5, -.3, -.46], { black: [[.0, .34, -.12, -.02]] }),
  rear([.7, .82, .3, -.16, { r: .02 }]), { style: { rc: .3, sr: .12 } });
car('Volvo|C30 T5', row('modern', [4.25, 1.78, 1.45, 2.64, .89, .33], [.70, .97, 1.1, .96, .34], 'five', 'twodoor door:1.22 thickd spoiler sideskirt twinpipe', 'glass tailgate framed by tall lamps; broad shoulders'),
  FACES['Volvo|V50 T5'].front,
  rear([.62, .8, .2, -.14, { shape: 'drop', r: .06 }], { panel: [-.56, .56, -.02, .2, '#0e1014'] }), { style: { rc: .34, sr: .13, tumble: .18 } });
car('Volvo|C40 Recharge', row('modern', [4.44, 1.87, 1.58, 2.70, .92, .36], [.82, 1.08, 1.05, 1.02, .9], 'six', 'door:1.05 thickd clad spoiler smooth', 'coupe-backed electric Volvo'),
  front(['wedge', .34, .8, .0, -.11], [.3, -.04, -.14, 'none', 'chrome', .28], [.5, -.3, -.46]),
  rear([.66, .84, .3, -.14, { r: .04 }]), { style: { rc: .32, sr: .13 } });

// Saab, Alfa Romeo
car('Saab|900 Turbo 16S', row('wedge', [4.69, 1.69, 1.42, 2.52, 1.02, .31], [.68, .93, 1.22, .5, .72], 'slots', 'twodoor door:1.15 blackbumper blackmirrors rub spoiler sideskirt boot:.14', 'upright wraparound screen; long sloping back'),
  front(['box', .32, .74, -.05, -.17], [.3, -.05, -.16, 'h', 'chrome', .3], [.46, -.28, -.4]),
  rear([.4, .76, -.02, -.18, { r: .015, amber: [-.08, -.03] }], { panel: [-.4, .4, -.18, -.02, '#5d1016'] }), { style: { rc: .14, sr: .09 } });
like('Saab|900 GLS Turbo', 'Saab|900 Turbo 16S', { wheels: 'hub', drop: ['twodoor', 'spoiler'] });
like('Saab|99 Turbo', 'Saab|900 Turbo 16S', { dims: [4.48, 1.69, 1.44, 2.47, .90, .31], wheels: 'five' });
car('Alfa Romeo|33 1.7 16v', row('wedge', [4.09, 1.61, 1.35, 2.47, .88, .29], [.64, .90, 1.02, .84, .3], 'five', 'door:1.05 blackmirrors rub spoiler sideskirt', 'thin nose with a shield grille'),
  front(['wedge', .24, .7, -.03, -.13], [.08, -.02, -.14, 'h', 'chrome', .01], [.46, -.24, -.38]),
  rear([.14, .76, -.03, -.15, { r: .012 }]), { style: { rc: .18, sr: .09 } });
car('Alfa Romeo|147 GTA', row('modern', [4.21, 1.76, 1.41, 2.55, .92, .33], [.68, .96, 1.08, .96, .34], 'five', 'twodoor door:1.2 flare spoiler sideskirt twinpipe', 'deep shield grille; wide arches'),
  front(['drop', .36, .76, .0, -.14, 2, 0], [.16, .0, -.34, 'h', 'chrome', .02], [.6, -.24, -.4], { fog: [.62, -.36, .08, .04] }),
  rear([.56, .8, .04, -.13, { shape: 'drop' }]), { style: { rc: .34, sr: .13 } });
like('Alfa Romeo|147 GTA 3.2 V6', 'Alfa Romeo|147 GTA');
car('Alfa Romeo|MiTo QV 1.4 Turbo', row('modern', [4.06, 1.72, 1.45, 2.51, .88, .32], [.70, .98, .98, 1.08, .34], 'multi', 'twodoor door:1.2 thickd spoiler sideskirt twinpipe', 'teardrop lamps; round tail lamps'),
  front(['egg', .4, .72, .06, -.13, 2, 0], [.13, -.02, -.33, 'h', 'chrome', .02], [.55, -.26, -.4]),
  rear([.56, .76, .08, -.12, { shape: 'egg', round: [[.66, -.02, .04]] }]), { style: { rc: .4, sr: .17 } });
car('Alfa Romeo|Giulietta QV', row('modern', [4.35, 1.80, 1.45, 2.63, .93, .33], [.70, .98, 1.12, 1.04, .38], 'multi', 'door:1.08 thickd spoiler sideskirt twinpipe', 'shield grille; hidden rear handles'),
  front(['swept', .38, .8, .02, -.12, 2], [.15, .0, -.34, 'h', 'chrome', .02], [.65, -.24, -.4]),
  rear([.52, .82, .04, -.1, { shape: 'swept' }]), { style: { rc: .36, sr: .14 } });

// Fiat
car('Fiat|500 F Classic', row('round', [2.97, 1.32, 1.33, 1.84, .55, .24], [.62, .86, .66, .46, .42], 'hub', 'twodoor door:.9 thickd arch:.14 boot:.16 smooth chrome chromewin', 'a tiny dome with a canvas roof'),
  front(['egg', .34, .52, .0, -.18, 1, 0], [0], [0, 0, 0]),
  rear([.46, .56, -.06, -.22, { r: .03 }]), { style: { rc: .36, sr: .18, tumble: .14, crown: .08, rn: .16, rt: .18, bumper: 'chrome' } });
car('Fiat|500 Abarth 135', row('mpv', [3.66, 1.63, 1.49, 2.30, .76, .30], [.70, .98, .86, .9, .28], 'multi', 'twodoor door:1.1 thickd arch:.1 spoiler sideskirt twinpipe', 'retro round lamps; bubble roof'),
  front(['egg', .36, .62, .03, -.13, 1, 0], [.14, -.13, -.17, 'h', 'chrome'], [.4, -.27, -.45], { fog: [.48, -.21, .06, .045] }),
  rear([.52, .71, .06, -.14, { shape: 'egg', round: [[.615, -.04, .035]] }]), { style: { rc: .38, sr: .17 } });
car('Fiat|Grande Punto Abarth', row('modern', [4.03, 1.72, 1.48, 2.51, .88, .31], [.70, .99, 1.02, 1.04, .26], 'multi', 'twodoor door:1.18 thickd spoiler sideskirt twinpipe fogs', 'big swept lamps; tail lamps up the pillars'),
  front(['swept', .28, .72, .06, -.14, 2], [.2, -.14, -.2, 'h', 'black', .16], [.5, -.28, -.46], { fog: [.62, -.35, .07, .045] }),
  CAST_FACES['Ford|Focus ST170'].rear, { style: { rc: .34, sr: .14 } });
like('Fiat|Panda 4x4 Sisley', 'Fiat|Panda 750', { add: 'lift rails flare' });

// Japan
car('Suzuki|Swift Sport (AZ31)', row('modern', [3.89, 1.74, 1.49, 2.45, .80, .32], [.74, .99, 1.0, .9, .26], 'six', 'door:1.05 thickd spoiler sideskirt twinpipe flare', 'floating roof; wide mouth'),
  front(['swept', .34, .78, .02, -.13], [.34, -.1, -.34, 'mesh', 'black', .24], [0, 0, 0], { lip: 1, fog: [.66, -.32, .06, .06] }),
  rear([.56, .8, .1, -.1, { shape: 'swept' }]), { style: { rc: .32, sr: .13 } });
car('Subaru|Vivio RX-R', row('round', [3.30, 1.40, 1.37, 2.31, .52, .27], [.66, .89, .78, .8, .22], 'five', 'twodoor door:1.05 thickd spoiler scoop blackmirrors', 'kei car with a bonnet scoop'),
  front(['egg', .32, .6, -.02, -.18, 1, 0], [.14, -.08, -.13, 'mesh', 'black'], [.36, -.28, -.38], { fog: [.48, -.33, .08, .04] }),
  rear([.46, .66, -.02, -.18, { r: .03, amber: [-.08, -.03] }]), { style: { rc: .24, sr: .11 } });
car('Subaru|Impreza WRX STI Hatch', row('modern', [4.42, 1.80, 1.48, 2.63, .93, .33], [.74, .99, 1.14, .96, .34], 'multi', 'door:1.08 thickd spoiler scoop sideskirt flare quad fogs', 'bonnet scoop; blistered arches'),
  front(['swept', .36, .8, .0, -.15, 2], [.3, -.05, -.16, 'mesh', 'chrome', .24], [.6, -.26, -.46], { fog: [.66, -.34, .07, .06] }),
  rear([.54, .82, .04, -.14, { r: .03, white: [-.08, -.02] }]), { style: { rc: .28, sr: .11 } });
like('Subaru|Impreza WRX STI (GH)', 'Subaru|Impreza WRX STI Hatch', { wheels: 'five' });
car('Subaru|Impreza P1', row('round', [4.35, 1.69, 1.40, 2.52, .92, .32], [.66, .93, 1.14, .92, .68], 'five', 'twodoor door:1.2 spoiler scoop sideskirt fogs boot:.42', 'two-door coupe body; scoop and wing'),
  front(['swept', .3, .74, -.02, -.16], [.22, -.06, -.13, 'mesh', 'black'], [.52, -.25, -.45], { fog: [.62, -.35, .09, .06], lip: 1 }),
  rear([.42, .76, -.04, -.18, { r: .02, amber: [-.1, -.05] }]), { style: { rc: .24, sr: .1 } });
car('Toyota|GR Yaris', row('modern', [4.0, 1.81, 1.45, 2.56, .84, .33], [.74, .99, 1.0, 1.04, .34], 'six', 'twodoor door:1.2 thickd wedgeroof flare spoiler sideskirt twinpipe', 'huge mouth; low roofline; wide hips'),
  front(['swept', .38, .8, .03, -.1], [.34, -.1, -.36, 'mesh', 'black', .26], [.76, -.22, -.45], { lip: 1 }),
  rear([.52, .84, .04, -.08, { shape: 'swept' }]), { style: { rc: .3, sr: .12 } });
like('Toyota|GR Yaris RZ', 'Toyota|GR Yaris');
car('Toyota|GR Corolla Circuit', row('modern', [4.41, 1.85, 1.45, 2.64, .92, .34], [.70, .98, 1.14, 1.04, .42], 'six', 'door:1.08 thickd flare spoiler sideskirt quad vents', 'open-mouthed; three tailpipes'),
  front(['swept', .36, .82, .02, -.09], [.36, -.1, -.37, 'mesh', 'black', .28], [.76, -.2, -.45], { lip: 1 }),
  rear([.5, .86, .03, -.09, { shape: 'swept' }]), { style: { rc: .3, sr: .12 } });
like('Toyota|GR Corolla Circuit Edition', 'Toyota|GR Corolla Circuit', { wheels: 'multi' });
car('Nissan|Pulsar GTI-R', row('round', [3.98, 1.69, 1.40, 2.43, .85, .30], [.68, .91, 1.08, .82, .34], 'five', 'twodoor door:1.18 spoiler scoop vents sideskirt fogs', 'bonnet scoop; wing on the roof'),
  front(['wedge', .26, .72, -.03, -.13], [.16, -.05, -.1, 'h', 'black'], [.52, -.24, -.44], { fog: [.62, -.33, .09, .045] }),
  rear([.44, .76, -.03, -.17, { r: .02, amber: [-.09, -.04] }], { panel: [-.44, .44, -.15, -.05, '#5d1016'] }), { style: { rc: .2, sr: .09 } });
car('Nissan|Pao', row('round', [3.74, 1.57, 1.48, 2.30, .72, .28], [.68, .94, .92, .5, .2], 'hub', 'twodoor door:1.05 thickd chrome chromewin smooth', 'retro corrugated look; round lamps'),
  front(['egg', .4, .62, -.02, -.2, 1, 0], [.26, -.06, -.18, 'h', 'chrome', .26], [0, 0, 0]),
  rear([.5, .66, -.06, -.3, { shape: 'egg', amber: [-.14, -.08] }]), { style: { rc: .3, sr: .15, bumper: 'chrome' } });
car('Mazda|323 GTX AWD Turbo', row('wedge', [3.99, 1.69, 1.39, 2.45, .80, .29], [.66, .90, 1.06, .84, .36], 'five', 'twodoor door:1.16 rub spoiler sideskirt fogs vents', 'late-80s rally homologation'),
  front(['wedge', .28, .72, -.03, -.13], [.14, -.05, -.1, 'h', 'black'], [.5, -.23, -.4], { fog: [.6, -.32, .09, .04] }),
  rear([.34, .76, -.02, -.18, { r: .015, amber: [-.08, -.03] }], { panel: [-.34, .34, -.16, -.04, '#5d1016'] }), { style: { rc: .18, sr: .08 } });
like('Mazda|323 Familia GT-R', 'Mazda|323 1.3 LX', { wheels: 'mesh', add: 'spoiler scoop sideskirt fogs', front: front(['wedge', .26, .72, -.03, -.13], [.2, -.05, -.11, 'mesh', 'black'], [.56, -.23, -.44], { fog: [.62, -.34, .09, .06] }) });
car('Mazda|3 MPS 2.3 Turbo', row('modern', [4.44, 1.76, 1.47, 2.64, .96, .33], [.70, .99, 1.14, 1.02, .34], 'five', 'door:1.08 thickd spoiler scoop sideskirt twinpipe', 'bonnet scoop; five-pointed mouth'),
  front(['swept', .34, .78, .02, -.13], [.2, -.1, -.34, 'mesh', 'black', .24], [.66, -.24, -.45]),
  rear([.56, .8, .06, -.14, { shape: 'drop', round: [[.68, -.05, .05]] }]), { style: { rc: .34, sr: .13 } });
like('Mazda|3 MPS', 'Mazda|3 MPS 2.3 Turbo', { wheels: 'six', front: front(['swept', .38, .8, .04, -.12], [.3, -.06, -.34, 'mesh', 'black', .22], [.68, -.24, -.45], { lip: 1 }) });
car('Mazda|Mazda6 MPS', row('modern', [4.75, 1.78, 1.43, 2.68, 1.0, .33], [.68, .96, 1.2, 1.02, .7], 'five', 'door:1.12 spoiler sideskirt twinpipe fogs boot:.4', 'turbo saloon with a bonnet bulge'),
  FACES['Mazda|Mazda6 2.0 Estate'].front,
  rear([.46, .8, .0, -.16, { r: .06, round: [[.6, -.08, .05], [.73, -.08, .045]] }]), { style: { rc: .3, sr: .12 } });
car('Mitsubishi|Space Star 1.0', row('mpv', [3.80, 1.67, 1.51, 2.45, .72, .30], [.76, 1.0, .9, .96, .24], 'hub', 'door:1.02 thickd spoiler', 'small round-nosed five-door'),
  front(['swept', .28, .72, .0, -.16], [.22, -.05, -.12, 'h', 'chrome', .18], [.42, -.28, -.45], { fog: [.6, -.35, .05, .04] }),
  rear([.56, .77, .06, -.16, { r: .05, white: [-.09, -.04] }]), { style: { rc: .34, sr: .13 } });
car('Daihatsu|Charade 1.0', row('mpv', [3.41, 1.50, 1.50, 2.36, .60, .27], [.72, .99, .76, .86, .14], 'hub', 'door:1.0 thickd', 'tall narrow city car'),
  front(['drop', .28, .62, .0, -.18], [.18, -.08, -.14, 'h', 'chrome'], [.34, -.29, -.42]),
  rear([.54, .7, .1, -.18, { r: .04, white: [-.08, -.02] }]), { style: { rc: .3, sr: .12 } });

// Lancia
car('Lancia|Delta HF Integrale 16V', row('box', [3.90, 1.70, 1.37, 2.48, .80, .30], [.68, .90, 1.04, .72, .26], 'mesh', 'door:1.05 flare sideskirt spoiler vents powerbulge fogs', 'boxy rally legend; four round lamps'),
  front(['egg', .34, .72, -.04, -.19, 2, 0], [.3, -.04, -.17, 'h', 'chrome', .3], [.56, -.28, -.45], { lip: 1 }),
  rear([.46, .76, -.03, -.17, { r: .012, amber: [-.08, -.03] }], { panel: [-.46, .46, -.15, -.05, '#5d1016'] }), { style: { rc: .1, sr: .06 } });
like('Lancia|Delta Integrale 8v', 'Lancia|Delta HF Integrale 16V', { drop: ['powerbulge'] });
like('Lancia|Delta HF Integrale Evo', 'Lancia|Delta HF Integrale 16V', { wheels: 'five', dims: [3.90, 1.77, 1.37, 2.48, .80, .31] });
like('Lancia|Delta HF Integrale Evo I', 'Lancia|Delta HF Integrale Evo');
like('Lancia|Delta HF Integrale Evo II', 'Lancia|Delta HF Integrale Evo', { wheels: 'multi' });
like('Lancia|Delta S4 Stradale', 'Lancia|Delta HF Integrale 16V', { dims: [4.0, 1.80, 1.39, 2.44, .80, .32], drop: ['door'], add: 'twodoor door:1.1 scoop', wheels: 'five' });

// SEAT and Skoda
car('SEAT|Leon Cupra R Mk1', row('modern', [4.18, 1.74, 1.44, 2.51, .88, .32], [.70, .97, 1.08, .94, .36], 'multi', 'door:1.08 thickd spoiler sideskirt twinpipe fogs', 'splitter and roof spoiler; hidden rear handles'),
  front(['swept', .28, .74, -.02, -.16, 2], [.18, -.06, -.13, 'mesh', 'black'], [.58, -.26, -.47], { lip: 1 }),
  rear([.52, .78, .02, -.16, { r: .06, round: [[.65, -.07, .055]] }]), { style: { rc: .32, sr: .13 } });
car('Seat|Leon 1.8 TSI FR', row('modern', [4.26, 1.82, 1.45, 2.64, .84, .33], [.70, .98, 1.1, 1.02, .34], 'six', 'door:1.08 thickd spoiler sideskirt twinpipe', 'sharp creases; triangular lamps'),
  front(['wedge', .28, .78, .0, -.12, 2, 0], [.22, -.03, -.14, 'mesh', 'chrome', .14], [.55, -.26, -.45], { fog: [.64, -.34, .08, .035] }),
  rear([.52, .82, .02, -.12, { shape: 'wedge' }]), { style: { rc: .28, sr: .11 } });
like('SEAT|Leon Cupra R 300', 'Seat|Leon 1.8 TSI FR', { wheels: 'multi', add: 'blackmirrors' });
car('Skoda|Fabia vRS 1.4 TSI', row('modern', [4.03, 1.64, 1.48, 2.46, .84, .31], [.74, 1.0, 1.0, .9, .24], 'six', 'door:1.05 thickd spoiler sideskirt twinpipe whiteroof', 'tall five-door; contrast roof'),
  front(['wedge', .3, .74, -.01, -.17, 2], [.2, -.04, -.18, 'v', 'chrome', .14], [.5, -.29, -.46], { fog: [.62, -.36, .08, .04] }),
  rear([.58, .76, .02, -.17, { r: .025, white: [-.1, -.04] }]), { style: { rc: .28, sr: .11 } });

// Germany
car('Audi|A1 1.4 TFSI', row('modern', [3.95, 1.74, 1.42, 2.47, .83, .31], [.70, .98, 1.0, .96, .3], 'five', 'twodoor door:1.2 thickd spoiler', 'single big grille; contrast roof arch'),
  front(['wedge', .34, .76, .0, -.14], [.28, -.03, -.26, 'h', 'chrome', .2], [.55, -.3, -.44]),
  rear([.52, .8, .0, -.13, { r: .03 }]), { style: { rc: .3, sr: .12 } });
car('Audi|RS3 8V Sportback', row('modern', [4.34, 1.80, 1.41, 2.63, .88, .33], [.68, .97, 1.12, 1.0, .34], 'six', 'door:1.08 thickd spoiler sideskirt twinpipe flare', 'huge hexagonal grille; oval tailpipes'),
  front(['wedge', .4, .8, .0, -.12], [.36, -.02, -.33, 'mesh', 'chrome', .24], [.74, -.2, -.45], { lip: 1 }),
  rear([.48, .84, .02, -.11, { r: .03 }]), { style: { rc: .26, sr: .1 } });
car('Mercedes-Benz|A45 AMG W176', row('modern', [4.36, 1.78, 1.42, 2.70, .91, .34], [.68, .98, 1.12, 1.02, .34], 'six', 'door:1.08 thickd spoiler sideskirt twinpipe', 'twin-blade grille; aggressive splitter'),
  front(['swept', .36, .8, .02, -.12], [.3, -.03, -.17, 'h', 'chrome', .24], [.68, -.24, -.45], { lip: 1 }),
  rear([.5, .82, .02, -.12, { shape: 'drop' }]), { style: { rc: .32, sr: .13 } });
like('Mercedes-Benz|A45 S AMG W177', 'Mercedes-Benz|A45 AMG W176', { wheels: 'multi', dims: [4.45, 1.85, 1.41, 2.73, .93, .34], front: front(['wedge', .38, .82, .0, -.11, 2, 0], [.34, -.02, -.24, 'v', 'chrome', .28], [.7, -.25, -.46], { lip: 1 }), rear: rear([.5, .86, .02, -.08, { r: .03 }]) });
car('Opel|Kadett GSi 16V', row('round', [3.99, 1.66, 1.39, 2.52, .80, .29], [.66, .90, 1.05, .84, .42], 'slots', 'twodoor door:1.18 blackbumper blackmirrors rub spoiler sideskirt', 'smooth late-80s aero shape'),
  front(['wedge', .26, .72, -.05, -.15], [.22, -.1, -.14, 'h', 'black'], [.48, -.28, -.4], { fog: [.6, -.33, .1, .03] }),
  rear([.44, .76, -.02, -.2, { r: .015, amber: [-.08, -.03], white: [-.14, -.09] }]), { style: { rc: .24, sr: .11 } });
like('Vauxhall|Astra GTE 16V Mk2', 'Opel|Kadett GSi 16V');
like('Vauxhall|Astra Mk2 GTE 16v', 'Opel|Kadett GSi 16V', { wheels: 'mesh' });
car('Vauxhall|Astra Mk1 GTE', row('box', [4.0, 1.64, 1.38, 2.51, .78, .29], [.68, .90, 1.04, .76, .38], 'slots', 'twodoor door:1.16 blackbumper blackmirrors rub spoiler sideskirt', 'square-cut early-80s GTE'),
  front(['box', .3, .72, -.05, -.16], [.28, -.07, -.14, 'h', 'black', .28], [.48, -.28, -.4], { fog: [.58, -.33, .1, .03] }),
  rear([.46, .74, -.03, -.22, { r: .012, amber: [-.09, -.04], white: [-.15, -.1] }]), { style: { rc: .1, sr: .06 } });
car('Vauxhall|Astra Mk5 VXR', row('modern', [4.29, 1.75, 1.41, 2.61, .91, .33], [.70, .97, 1.1, 1.06, .36], 'five', 'twodoor door:1.22 thickd spoiler sideskirt', 'chrome bar grille; exhaust in the middle'),
  front(['swept', .28, .76, .03, -.15], [.24, -.05, -.14, 'h', 'chrome', .2], [.56, -.27, -.46], { fog: [.66, -.36, .06, .06] }),
  rear([.56, .8, .02, -.16, { shape: 'drop', white: [-.09, -.04] }]), { style: { rc: .32, sr: .12 } });
car('Vauxhall|Astra Mk6 VXR', row('modern', [4.47, 1.84, 1.48, 2.70, .94, .35], [.72, 1.0, 1.14, 1.1, .5], 'six', 'twodoor door:1.25 spoiler sideskirt flare twinpipe', 'coupe-like roof; big corner intakes'),
  front(['swept', .34, .8, .03, -.13], [.26, -.04, -.15, 'h', 'chrome', .18], [.45, -.26, -.45], { fog: [.65, -.34, .11, .09] }),
  rear([.54, .84, .04, -.1, { shape: 'swept' }]), { style: { rc: .34, sr: .13 } });
car('Vauxhall|Corsa D VXR', row('modern', [4.04, 1.72, 1.48, 2.51, .84, .32], [.72, 1.0, 1.0, 1.04, .3], 'five', 'twodoor door:1.2 thickd spoiler sideskirt fogs', 'triangle fog surrounds; central exhaust'),
  front(['swept', .3, .74, .04, -.16], [.2, -.07, -.13, 'h', 'chrome'], [.4, -.28, -.45], { black: [[.5, .72, -.4, -.26]], lip: 1 }),
  rear([.6, .77, .1, -.14, { shape: 'drop', white: [-.05, .0] }]), { style: { rc: .34, sr: .14 } });

// the odd classics
car('AMC|Pacer', row('round', [4.36, 1.96, 1.34, 2.54, .84, .32], [.68, .88, 1.02, .9, .5], 'hub', 'twodoor door:1.25 thind chrome chromewin smooth arch:.1', 'a goldfish bowl: wider than it is tall'),
  front(['box', .56, .8, -.04, -.18], [.46, -.08, -.18, 'h', 'chrome', .46], [0, 0, 0]),
  rear([.42, .84, -.03, -.17, { r: .02 }]), { style: { rc: .34, sr: .16, tumble: .2, bumper: 'chrome' } });
car('BMW|Isetta 300', row('round', [2.29, 1.38, 1.34, 1.50, .38, .24], [.62, .86, .46, .5, .3], 'hub', 'twodoor door:.7 thickd arch:.2 pods smooth chrome chromewin', 'bubble car with the door on the front'),
  front(['egg', .1, .11, -.2, -.21, 1, 0], [0], [0, 0, 0]),
  rear([.42, .54, -.04, -.18, { shape: 'egg' }]), { style: { rc: .46, sr: .24, tumble: .2, crown: .1, rn: .2, rt: .2, bumper: 'chrome' } });
car('Peel|P50', row('round', [1.37, 1.04, 1.20, 1.0, .2, .17], [.56, .74, .18, .24, .1], 'hub', 'twodoor door:.55 rtrike smooth', 'the smallest road car ever made'),
  front(['egg', .12, .28, .02, -.14, 1, 0], [0], [0, 0, 0]),
  rear([.3, .4, -.04, -.14, { shape: 'egg' }]), { style: { rc: .24, sr: .14, tumble: .05, crown: .06, bumper: 'paint' } });

// ======== saloons ========
car('Mercedes-Benz|230E W124', row('wedge', [4.74, 1.74, 1.43, 2.80, .82, .31], [.70, .92, 1.25, .86, .55], 'hub', 'door:1.12 thickd boot:.5 rub chromeline clad', 'upright, solid three-box; ribbed tail lamps'),
  front(['box', .3, .76, -.04, -.18, 2], [.27, -.02, -.19, 'h', 'chrome', .24], [.5, -.3, -.4]),
  rear([.4, .78, -.02, -.2, { r: .012, amber: [-.09, -.02], white: [-.14, -.09] }]), { style: { rc: .14, sr: .08 } });
car('Jaguar|XJ8 X308', row('round', [5.02, 1.80, 1.32, 2.87, .88, .33], [.66, .86, 1.45, .92, .62], 'multi', 'door:1.12 boot:.72 chromewin chromeline paintbumper', 'long, low and sleek; four round lamps'),
  front(['egg', .34, .76, -.03, -.19, 2, 0], [.24, -.06, -.2, 'v', 'chrome', .2], [.5, -.3, -.42]),
  rear([.52, .8, -.01, -.2, { r: .06, white: [-.14, -.08] }]), { style: { rc: .3, sr: .14 } });
like('Jaguar|XJ6 X300', 'Jaguar|XJ8 X308', { wheels: 'hub' });
like('Jaguar|XJR X308', 'Jaguar|XJ8 X308', { wheels: 'mesh', add: 'spoiler' });
car('Audi|A6 4.2 Quattro C5', row('round', [4.80, 1.81, 1.44, 2.76, .97, .33], [.70, .96, 1.18, 1.0, .7], 'five', 'door:1.12 thickd boot:.46 rub flare', 'arched roofline; one tall grille'),
  front(['swept', .32, .78, -.02, -.15, 2], [.28, -.02, -.2, 'h', 'chrome', .24], [.55, -.29, -.44]),
  rear([.46, .8, -.02, -.17, { r: .04, white: [-.12, -.07] }]), { style: { rc: .3, sr: .13 } });
car('Citroen|XM V6', row('wedge', [4.71, 1.79, 1.39, 2.85, 1.0, .31], [.60, .92, 1.2, .9, .66], 'hub', 'door:1.12 boot:.28 rub blackmirrors kick', 'needle nose; kinked rear side window'),
  front(['wedge', .24, .78, -.03, -.11], [.18, -.05, -.09, 'h', 'black'], [.5, -.22, -.36]),
  rear([.3, .8, -.01, -.18, { r: .012 }], { panel: [-.3, .3, -.16, -.02, '#5d1016'] }), { style: { rc: .2, sr: .08 } });
car('Lexus|LS400', row('round', [5.0, 1.82, 1.42, 2.82, .98, .32], [.70, .92, 1.3, .94, .6], 'slots', 'door:1.12 boot:.62 rub chromeline paintbumper', 'quiet, smooth luxury saloon'),
  front(['box', .3, .8, -.04, -.17, 2], [.26, -.04, -.16, 'h', 'chrome', .24], [.5, -.3, -.42]),
  rear([.4, .82, -.02, -.18, { r: .03, white: [-.13, -.07] }], { panel: [-.4, .4, -.16, -.04, '#7a0b12'] }), { style: { rc: .24, sr: .12 } });
car('Audi|S4 B5', row('round', [4.49, 1.73, 1.42, 2.61, .93, .32], [.70, .95, 1.12, .96, .66], 'five', 'door:1.12 thickd boot:.46 spoiler sideskirt fogs', 'rounded B5 with silver mirrors'),
  front(['swept', .3, .74, -.02, -.16], [.24, -.04, -.17, 'h', 'chrome', .2], [.52, -.29, -.45], { fog: [.62, -.36, .07, .04] }),
  rear([.48, .77, -.02, -.16, { r: .05, white: [-.11, -.06] }]), { style: { rc: .32, sr: .13 } });
car('Saab|9-5 Aero', row('round', [4.83, 1.79, 1.45, 2.70, 1.02, .32], [.70, .95, 1.2, .96, .66], 'five', 'door:1.12 boot:.46 sideskirt chromeline fogs spoiler', 'three-part grille; chunky tail'),
  front(['swept', .34, .78, -.02, -.15], [.12, -.04, -.18, 'h', 'chrome', .09], [.55, -.29, -.45], { fog: [.62, -.35, .08, .04] }),
  rear([.46, .8, -.02, -.19, { r: .05, white: [-.13, -.08] }]), { style: { rc: .3, sr: .13 } });
like('Saab|9-5 Aero 2.3T', 'Saab|9-5 Aero', { wheels: 'multi' });
car('Jaguar|S-Type R', row('round', [4.86, 1.82, 1.42, 2.91, .86, .34], [.68, .93, 1.35, 1.0, .72], 'multi', 'door:1.12 boot:.48 chromewin spoiler sideskirt', 'retro oval grille; four oval lamps'),
  front(['egg', .34, .76, -.02, -.18, 2, 0], [.22, -.04, -.22, 'mesh', 'chrome', .18], [.56, -.3, -.44]),
  rear([.44, .76, -.04, -.14, { shape: 'egg' }]), { style: { rc: .36, sr: .16 } });
like('Jaguar|S-Type R 4.2 V8', 'Jaguar|S-Type R', { wheels: 'five' });
car('Rover|75 V6', row('round', [4.75, 1.78, 1.43, 2.75, .92, .31], [.68, .93, 1.2, .94, .62], 'multi', 'door:1.12 thickd boot:.5 chromewin chromeline', 'twin round lamps; chrome everywhere'),
  front(['egg', .4, .72, -.02, -.19, 2, 0], [.26, -.04, -.18, 'v', 'chrome', .2], [.45, -.29, -.42]),
  rear([.48, .77, -.02, -.19, { r: .08, white: [-.13, -.08] }]), { style: { rc: .32, sr: .14 } });
car('Vauxhall|Omega 3.0 V6', row('round', [4.89, 1.79, 1.45, 2.73, 1.0, .32], [.70, .95, 1.2, .94, .66], 'multi', 'door:1.12 thickd boot:.5 rub', 'big smooth Vauxhall'),
  front(['swept', .28, .78, -.02, -.15], [.24, -.07, -.15, 'h', 'chrome', .2], [.52, -.29, -.44]),
  rear([.4, .8, -.02, -.18, { r: .03, white: [-.12, -.07] }]), { style: { rc: .28, sr: .12 } });
like('Vauxhall|Omega 3.0 MV6', 'Vauxhall|Omega 3.0 V6', { wheels: 'five', add: 'spoiler fogs' });
car('Honda|Legend V6', row('wedge', [4.98, 1.81, 1.40, 2.91, 1.0, .32], [.66, .90, 1.3, .9, .6], 'five', 'door:1.12 thickd boot:.56 rub paintbumper', 'long flat executive saloon'),
  front(['box', .3, .78, -.04, -.15], [.24, -.05, -.14, 'h', 'chrome', .2], [.5, -.28, -.4]),
  rear([.36, .82, -.02, -.18, { r: .02, white: [-.13, -.07] }], { panel: [-.36, .36, -.16, -.04, '#7a0b12'] }), { style: { rc: .2, sr: .1 } });
car('Dodge|Neon SRT-4', row('round', [4.44, 1.71, 1.42, 2.67, .90, .32], [.66, .98, .95, 1.1, .7], 'five', 'door:1.15 boot:.45 spoiler scoop sideskirt fogs', 'bonnet scoop; tall wing'),
  front(['egg', .36, .72, .0, -.16, 1, 0], [.24, -.08, -.18, 'mesh', 'black'], [.55, -.27, -.45], { fog: [.62, -.36, .08, .06] }),
  rear([.46, .78, -.01, -.16, { r: .06, white: [-.11, -.06] }]), { style: { rc: .4, sr: .17 } });
car('Ford|Mondeo ST200', row('round', [4.56, 1.75, 1.38, 2.70, .92, .32], [.66, .94, 1.12, .98, .62], 'multi', 'door:1.12 thickd boot:.46 spoiler sideskirt fogs', 'oval-faced Mondeo with a body kit'),
  FACES['Ford|Mondeo ST200'].front, rear([.48, .78, -.02, -.19, { r: .06, white: [-.13, -.08] }]), { style: { rc: .34, sr: .14 } });
car('Vauxhall|Cavalier GSi 2000', row('wedge', [4.43, 1.70, 1.38, 2.60, .88, .30], [.62, .92, 1.1, .92, .6], 'five', 'door:1.12 boot:.42 spoiler sideskirt blackmirrors rub fogs', 'slim nose; GSi kit'),
  FACES['Vauxhall|Cavalier 2.0 Estate'].front, rear([.42, .78, -.02, -.19, { r: .012, amber: [-.08, -.03] }], { panel: [-.42, .42, -.17, -.05, '#5d1016'] }), { style: { rc: .18, sr: .08 } });
car('Vauxhall|Vectra B GSi 2.5 V6', row('round', [4.50, 1.71, 1.40, 2.64, .90, .31], [.66, .93, 1.1, 1.0, .64], 'five', 'door:1.12 thickd boot:.44 spoiler sideskirt fogs', 'mirrors flowing out of the bonnet'),
  front(['swept', .28, .74, -.03, -.14], [.2, -.06, -.14, 'h', 'chrome'], [.5, -.27, -.43], { fog: [.62, -.35, .07, .035] }),
  rear([.46, .78, -.02, -.18, { r: .04, white: [-.13, -.08] }]), { style: { rc: .32, sr: .13 } });
car('Renault|Laguna 2.0 16v', row('round', [4.51, 1.75, 1.43, 2.67, .94, .30], [.66, .94, 1.14, 1.0, .66], 'hub', 'door:1.12 thickd boot:.26 rub', 'smooth 1990s liftback'),
  front(['swept', .26, .72, -.03, -.13], [.1, -.06, -.11, 'h', 'black'], [.46, -.27, -.41]),
  rear([.44, .78, -.02, -.16, { r: .04, white: [-.11, -.06] }]), { style: { rc: .32, sr: .14 } });
car('Renault|Laguna 3.0 V6', row('modern', [4.70, 1.81, 1.45, 2.76, .96, .32], [.66, .96, 1.15, 1.08, .72], 'multi', 'door:1.12 thickd boot:.24', 'sloping liftback'),
  front(['swept', .34, .8, .02, -.11], [.14, -.04, -.1, 'h', 'chrome'], [.55, -.26, -.45]),
  rear([.46, .82, .02, -.11, { shape: 'swept' }]), { style: { rc: .34, sr: .14 } });
car('Volvo|940 Turbo', row('box', [4.87, 1.75, 1.41, 2.77, .88, .31], [.72, .93, 1.25, .66, .44], 'five', 'door:1.12 thickd boot:.72 blackbumper rub blackmirrors', 'the brick: upright and square'),
  FACES['Volvo|850 2.5 Estate'].front, rear([.5, .8, -.02, -.22, { r: .012, amber: [-.09, -.03], white: [-.15, -.09] }], { panel: [-.5, .5, -.2, -.06, '#5d1016'] }), { style: { rc: .1, sr: .05 } });
car('Toyota|Corolla E120 1.4 VVT-i', row('modern', [4.41, 1.71, 1.47, 2.60, .90, .30], [.72, .98, 1.05, 1.0, .6], 'hub', 'door:1.12 thickd boot:.42', 'plain, tall small saloon'),
  FACES['Toyota|Corolla 1.6 Estate'].front, rear([.5, .76, -.02, -.16, { r: .04, white: [-.11, -.06] }]), { style: { rc: .3, sr: .12 } });
car('Audi|A3 1.6 TDI', row('modern', [4.45, 1.80, 1.42, 2.64, .88, .31], [.70, .96, 1.12, 1.0, .64], 'multi', 'door:1.12 thickd boot:.42', 'neat small saloon'),
  front(['wedge', .36, .8, .0, -.13, 2, 0], [.3, -.02, -.26, 'h', 'chrome', .22], [.55, -.3, -.44]),
  rear([.46, .82, .0, -.13, { r: .03 }]), { style: { rc: .28, sr: .11 } });
car('Audi|80 Quattro 2.0', row('round', [4.39, 1.69, 1.40, 2.55, .92, .30], [.66, .92, 1.15, .86, .56], 'hub', 'door:1.1 thickd boot:.52 rub paintbumper', 'smooth jelly-mould saloon'),
  front(['box', .3, .72, -.04, -.15], [.27, -.03, -.16, 'h', 'chrome', .27], [.48, -.28, -.4]),
  rear([.36, .78, -.02, -.18, { r: .02, amber: [-.08, -.03] }], { panel: [-.36, .36, -.16, -.04, '#7a0b12'] }), { style: { rc: .2, sr: .1 } });
car('Mitsubishi|Carisma 1.6', row('round', [4.45, 1.71, 1.41, 2.55, .94, .30], [.68, .94, 1.1, .96, .62], 'hub', 'door:1.12 thickd boot:.4 rub', 'as ordinary as cars get'),
  front(['swept', .26, .72, -.03, -.15], [.18, -.06, -.13, 'h', 'chrome'], [.46, -.28, -.41]),
  rear([.5, .76, -.02, -.17, { r: .04, white: [-.11, -.06] }]), { style: { rc: .3, sr: .13 } });
car('Ford|Escort 1.3 LX', row('round', [4.30, 1.69, 1.40, 2.52, .86, .29], [.68, .93, 1.1, .92, .56], 'hub', 'door:1.08 thickd boot:.4 rub', 'oval-grilled Escort with a boot'),
  front(['swept', .28, .7, -.04, -.15], [.2, -.07, -.14, 'h', 'chrome', .14], [.44, -.27, -.4]),
  rear([.44, .76, -.02, -.18, { r: .06, white: [-.12, -.07] }]), { style: { rc: .32, sr: .13 } });
car('Lada|1200 S', row('box', [4.04, 1.61, 1.44, 2.42, .60, .30], [.74, .92, 1.0, .58, .42], 'hub', 'door:1.0 thind boot:.62 chrome chromewin chromeline', 'round lamps; chrome bumpers; very square'),
  front(['egg', .5, .68, -.02, -.2, 1, 0], [.46, -.03, -.2, 'h', 'chrome', .46], [0, 0, 0]),
  rear([.58, .74, -.02, -.24, { r: .012, amber: [-.09, -.02], white: [-.16, -.1] }]), { style: { rc: .07, sr: .05, bumper: 'chrome' } });
car('Austin|Allegro 1.1', row('round', [3.85, 1.61, 1.40, 2.44, .72, .29], [.68, .93, 1.0, .7, .7], 'hub', 'door:1.05 thickd boot:.3 chromewin', 'the dumpy one with the bulging sides'),
  front(['egg', .46, .66, -.02, -.2, 1, 0], [.4, -.05, -.18, 'h', 'chrome', .4], [0, 0, 0]),
  rear([.52, .72, -.03, -.17, { r: .05, amber: [-.09, -.03] }]), { style: { rc: .26, sr: .16, bumper: 'chrome' } });
car('Skoda|Estelle 130L', row('box', [4.20, 1.61, 1.40, 2.40, .78, .29], [.70, .90, 1.1, .6, .46], 'hub', 'door:1.0 thind boot:.66 blackbumper blackmirrors rub vents', 'engine in the back'),
  front(['box', .36, .7, -.04, -.17], [0], [.34, -.3, -.38]),
  rear([.48, .74, -.02, -.2, { r: .012, amber: [-.08, -.02] }], { panel: [-.46, .46, -.18, -.06, '#15161a'] }), { style: { rc: .1, sr: .07 } });
car('Citroen|C4 1.6 HDi', row('modern', [4.77, 1.77, 1.46, 2.71, .94, .31], [.68, .97, 1.05, 1.12, .7], 'hub', 'door:1.1 thickd boot:.4', 'long tail; chevron grille'),
  front(['swept', .34, .78, .02, -.16], [.3, -.05, -.09, 'h', 'chrome'], [.46, -.28, -.45]),
  rear([.52, .8, .02, -.14, { shape: 'swept' }]), { style: { rc: .36, sr: .15 } });
car('Lancia|Thema 2.0 Turbo', row('box', [4.59, 1.75, 1.43, 2.66, .96, .31], [.68, .93, 1.2, .72, .42], 'multi', 'door:1.12 thickd boot:.56 rub chromewin', 'crisp Italian three-box'),
  front(['box', .3, .76, -.04, -.15], [.26, -.04, -.15, 'h', 'chrome', .24], [.5, -.29, -.4]),
  rear([.44, .8, -.02, -.2, { r: .012, amber: [-.08, -.03] }], { panel: [-.44, .44, -.18, -.05, '#5d1016'] }), { style: { rc: .12, sr: .07 } });
car('Honda|Civic 1.4 LS', row('round', [4.45, 1.70, 1.38, 2.62, .88, .29], [.66, .90, 1.08, .92, .6], 'hub', 'door:1.12 thickd boot:.44', 'low-nosed saloon'),
  front(['swept', .26, .72, -.03, -.13], [.16, -.05, -.09, 'h', 'chrome'], [.44, -.25, -.39]),
  rear([.46, .76, -.02, -.17, { r: .03, amber: [-.07, -.02] }]), { style: { rc: .24, sr: .11 } });
car('Nissan|Primera 1.8 SE', row('round', [4.43, 1.72, 1.41, 2.60, .90, .30], [.68, .94, 1.08, .96, .6], 'multi', 'door:1.12 thickd boot:.42 rub', 'tidy Japanese family saloon'),
  front(['swept', .3, .74, -.02, -.15], [.22, -.05, -.13, 'mesh', 'chrome', .18], [.46, -.28, -.41]),
  rear([.48, .78, -.02, -.17, { r: .04, white: [-.11, -.06] }]), { style: { rc: .28, sr: .12 } });
car('Triumph|Herald 1200', row('box', [3.89, 1.52, 1.32, 2.33, .62, .29], [.70, .86, 1.05, .34, .2], 'hub', 'twodoor door:1.0 thind boot:.68 chrome chromewin chromeline', 'big glass; little tail fins'),
  front(['egg', .48, .66, -.01, -.19, 1, 0], [.42, -.04, -.17, 'h', 'chrome', .42], [0, 0, 0]),
  rear([.56, .7, .02, -.2, { r: .03, amber: [-.07, -.01] }]), { style: { rc: .14, sr: .08, bumper: 'chrome' } });
car('Austin|Princess 2200', row('wedge', [4.46, 1.73, 1.41, 2.67, .90, .31], [.64, .93, 1.15, .9, .62], 'hub', 'door:1.1 thickd boot:.34 chromewin rub', 'the wedge with a sloping tail'),
  front(['wedge', .3, .76, -.03, -.16, 2, 0], [.26, -.05, -.15, 'h', 'chrome', .24], [.46, -.29, -.39]),
  rear([.46, .78, -.02, -.18, { r: .02, amber: [-.08, -.03] }]), { style: { rc: .16, sr: .1, bumper: 'chrome' } });
car('Hillman|Imp', row('box', [3.58, 1.53, 1.38, 2.08, .62, .27], [.68, .88, .92, .46, .22], 'hub', 'twodoor door:.95 thind boot:.62 chrome chromewin chromeline', 'tiny rear-engined saloon'),
  front(['egg', .48, .66, -.01, -.19, 1, 0], [.3, -.07, -.12, 'h', 'chrome', .3], [0, 0, 0]),
  rear([.56, .7, -.02, -.22, { r: .04, amber: [-.09, -.03] }]), { style: { rc: .14, sr: .09, bumper: 'chrome' } });
car('Trabant|601', row('box', [3.56, 1.50, 1.44, 2.02, .68, .28], [.70, .91, .92, .46, .22], 'hub', 'twodoor door:.95 thind boot:.56 chrome chromewin', 'plastic-bodied; oval grille'),
  front(['egg', .46, .64, -.03, -.21, 1, 0], [.42, -.05, -.19, 'h', 'chrome', .34], [0, 0, 0]),
  rear([.58, .7, -.02, -.28, { r: .02, amber: [-.1, -.02] }]), { style: { rc: .12, sr: .09, bumper: 'chrome' } });
car('Wartburg|353', row('box', [4.22, 1.64, 1.49, 2.45, .72, .31], [.74, .95, 1.05, .52, .36], 'hub', 'door:1.0 thind boot:.7 chrome chromewin chromeline', 'square East German saloon'),
  front(['box', .48, .72, -.04, -.18], [.46, -.04, -.18, 'h', 'chrome', .46], [0, 0, 0]),
  rear([.56, .74, -.02, -.24, { r: .012, amber: [-.09, -.02] }]), { style: { rc: .08, sr: .06, bumper: 'chrome' } });
car('Moskvich|412', row('box', [4.09, 1.55, 1.48, 2.40, .68, .31], [.76, .95, 1.02, .52, .4], 'hub', 'door:1.0 thind boot:.64 chrome chromewin chromeline', 'tall Soviet saloon'),
  front(['egg', .48, .66, -.02, -.2, 1, 0], [.44, -.04, -.19, 'v', 'chrome', .44], [0, 0, 0]),
  rear([.58, .72, -.02, -.28, { r: .02, amber: [-.1, -.02] }]), { style: { rc: .08, sr: .07, bumper: 'chrome' } });
car('Chrysler|300C 3.0 CRD', row('box', [5.0, 1.88, 1.48, 3.05, .96, .36], [.82, 1.06, 1.4, .72, .56], 'five', 'door:1.15 thickd boot:.55 chromewin chromeline flare', 'slab sides; tiny windows; huge grille'),
  front(['box', .5, .86, -.02, -.19, 2], [.44, -.01, -.26, 'mesh', 'chrome', .4], [.6, -.34, -.46]),
  rear([.62, .86, -.02, -.24, { r: .03, white: [-.14, -.08] }]), { style: { rc: .18, sr: .08 } });

// ======== coupes ========
const coupe = (dims, shape, wheels, extras, look) => row('round', dims, shape, wheels, 'twodoor thickd ' + extras, look);
car('Honda|Prelude Mk4 VTEC', coupe([4.44, 1.77, 1.29, 2.55, .94, .31], [.58, .84, 1.25, .92, .6], 'five', 'door:1.3 boot:.38 spoiler', 'very low, wide coupe'),
  front(['wedge', .28, .76, -.01, -.11], [.18, -.04, -.08, 'h', 'black'], [.48, -.22, -.36]),
  rear([.28, .84, -.02, -.14, { r: .03 }], { panel: [-.28, .28, -.12, -.02, '#5d1016'] }), { style: { rc: .32, sr: .13 } });
car('Toyota|Soarer 2.5 GT', coupe([4.86, 1.79, 1.34, 2.69, 1.0, .32], [.62, .87, 1.4, .98, .66], 'five', 'door:1.35 boot:.5 spoiler', 'long, smooth grand tourer'),
  front(['egg', .34, .78, -.02, -.14, 2, 0], [.16, -.05, -.1, 'mesh', 'black'], [.5, -.24, -.4]),
  rear([.3, .82, -.02, -.15, { r: .04 }], { panel: [-.3, .3, -.13, -.03, '#7a0b12'] }), { style: { rc: .36, sr: .15 } });
car('Vauxhall|Astra Coupe Turbo', coupe([4.27, 1.71, 1.39, 2.61, .88, .31], [.66, .94, 1.12, 1.02, .7], 'five', 'door:1.3 boot:.34 spoiler sideskirt fogs', 'arched coupe roof'),
  front(['swept', .26, .72, -.03, -.15], [.22, -.07, -.14, 'h', 'black'], [.5, -.26, -.45], { fog: [.62, -.36, .07, .045] }),
  rear([.54, .79, -.01, -.17, { r: .04, white: [-.12, -.07] }]), { style: { rc: .32, sr: .13 } });
car('Saab|9-3 Viggen', coupe([4.63, 1.71, 1.42, 2.60, .98, .32], [.70, .95, 1.15, .94, .7], 'five', 'door:1.3 boot:.34 spoiler sideskirt fogs', 'three-door Saab with a floating wing'),
  front(['swept', .32, .76, -.02, -.14], [.11, -.03, -.17, 'h', 'chrome', .08], [.55, -.28, -.45], { lip: 1 }),
  rear([.48, .8, -.02, -.17, { r: .04, white: [-.12, -.07] }]), { style: { rc: .28, sr: .12 } });
car('Peugeot|406 Coupe V6', coupe([4.62, 1.78, 1.35, 2.70, .98, .32], [.62, .90, 1.25, 1.02, .72], 'multi', 'door:1.35 boot:.52', 'Italian-styled; slim lamps'),
  front(['swept', .28, .78, -.01, -.11], [.2, -.1, -.16, 'mesh', 'chrome'], [.52, -.26, -.4]),
  rear([.42, .82, -.02, -.13, { r: .02, white: [-.09, -.05] }]), { style: { rc: .36, sr: .15 } });
like('Peugeot|406 Coupe 3.0 V6', 'Peugeot|406 Coupe V6', { wheels: 'five' });
car('Mazda|RX-8 231', row('round', [4.43, 1.77, 1.34, 2.70, .85, .33], [.60, .90, 1.25, 1.06, .72], 'five', 'door:1.2 thickd boot:.34 flare spoiler', 'bulging arches; rear half-doors'),
  front(['egg', .4, .76, .0, -.14, 1, 0], [.3, -.14, -.3, 'mesh', 'black', .2], [0, 0, 0], { fog: [.62, -.32, .08, .05] }),
  rear([.5, .8, -.01, -.15, { shape: 'egg', round: [[.65, -.08, .05]] }]), { style: { rc: .4, sr: .16 } });
car('Mitsubishi|FTO GPX MIVEC', coupe([4.32, 1.74, 1.30, 2.50, .92, .31], [.60, .88, 1.15, .96, .6], 'five', 'door:1.3 boot:.34 spoiler sideskirt', 'short-tailed Japanese coupe'),
  front(['wedge', .3, .74, -.01, -.11], [.14, -.04, -.08, 'h', 'black'], [.52, -.23, -.38]),
  rear([.3, .8, -.02, -.14, { r: .03 }], { panel: [-.3, .3, -.12, -.02, '#5d1016'] }), { style: { rc: .32, sr: .14 } });
car('Ford|Puma 1.7', coupe([3.98, 1.67, 1.34, 2.45, .76, .30], [.66, .94, .95, 1.02, .74], 'five', 'door:1.25 boot:.2 flare', 'big cat-eye lamps; curvy little coupe'),
  front(['swept', .3, .7, .04, -.14], [.18, -.1, -.14, 'h', 'black'], [.42, -.26, -.4], { fog: [.6, -.34, .06, .04] }),
  rear([.52, .77, -.01, -.14, { shape: 'almond', white: [-.09, -.05] }]), { style: { rc: .42, sr: .18 } });
car('Alfa Romeo|GTV 2.0 Twin Spark', row('wedge', [4.29, 1.73, 1.32, 2.54, .92, .31], [.58, .88, 1.2, 1.0, .5], 'five', 'twodoor door:1.3 thickd boot:.4', 'wedge with a slash up the side; twin round lamps'),
  front(['egg', .34, .66, -.04, -.14, 2, 0], [.1, -.02, -.16, 'h', 'chrome', .02], [.5, -.24, -.36]),
  rear([.14, .84, -.03, -.1, { r: .01 }]), { style: { rc: .28, sr: .1 } });
car('Citroen|Xsara VTS 2.0', coupe([4.17, 1.71, 1.39, 2.54, .86, .31], [.66, .94, 1.08, 1.0, .68], 'five', 'door:1.25 spoiler sideskirt fogs rub', 'sporty three-door'),
  front(['swept', .24, .72, -.03, -.14], [.18, -.06, -.11, 'h', 'black'], [.48, -.26, -.42], { fog: [.6, -.33, .08, .04] }),
  rear([.52, .78, .0, -.15, { shape: 'wedge', white: [-.11, -.07] }]), { style: { rc: .28, sr: .12 } });
car('Audi|TT 225 Quattro', row('mpv', [4.04, 1.76, 1.35, 2.42, .89, .33], [.66, .94, 1.12, .78, .62], 'five', 'twodoor door:1.2 thickd arch:.14 boot:.3 flare twinpipe', 'domed roof; round everything'),
  front(['wedge', .36, .78, -.01, -.14, 1, 0], [.3, -.05, -.16, 'h', 'black', .26], [.55, -.28, -.45]),
  rear([.46, .8, -.02, -.14, { shape: 'egg' }]), { style: { rc: .42, sr: .18, tumble: .2 } });
car('Toyota|Celica 1.8 VVT-i', row('modern', [4.34, 1.73, 1.31, 2.60, .90, .32], [.56, .90, 1.1, 1.1, .7], 'five', 'twodoor door:1.3 thickd boot:.24 spoiler', 'sharp nose; tall claw-like lamps'),
  front(['swept', .32, .74, .06, -.14], [.2, -.14, -.24, 'mesh', 'black'], [0, 0, 0], { fog: [.6, -.3, .1, .07] }),
  rear([.52, .8, -.01, -.14, { shape: 'drop', white: [-.09, -.05] }]), { style: { rc: .34, sr: .12 } });
car('Toyota|Paseo 1.5', coupe([4.16, 1.66, 1.30, 2.38, .86, .29], [.62, .86, 1.05, .92, .6], 'hub', 'door:1.25 boot:.44', 'small soft-shaped coupe'),
  front(['almond', .28, .7, -.02, -.13], [.14, -.06, -.1, 'h', 'black'], [.4, -.24, -.36]),
  rear([.34, .76, -.02, -.14, { r: .05 }]), { style: { rc: .36, sr: .15 } });
car('Mazda|MX-3 1.8 V6', coupe([4.21, 1.70, 1.31, 2.46, .86, .30], [.60, .88, 1.05, .98, .56], 'five', 'door:1.3 boot:.26 spoiler', 'slim-faced coupe'),
  front(['wedge', .26, .7, -.01, -.1], [.1, -.04, -.07, 'h', 'black'], [.44, -.22, -.36]),
  rear([.3, .78, -.02, -.14, { r: .02 }], { panel: [-.3, .3, -.12, -.03, '#5d1016'] }), { style: { rc: .34, sr: .14 } });
car('Chrysler|Crossfire 3.2', row('round', [4.06, 1.77, 1.31, 2.40, .80, .34], [.66, .92, 1.45, .8, .9], 'six', 'twodoor door:1.1 thickd boot:.1 flare smooth vents arch:.08', 'long bonnet; boat tail'),
  front(['swept', .36, .76, .0, -.13], [.3, -.04, -.14, 'h', 'chrome', .22], [.6, -.26, -.42]),
  rear([.34, .8, -.06, -.16, { r: .03 }]), { style: { rc: .4, sr: .16, tumble: .2 } });

// ======== off-roaders ========
const truck = (dims, shape, wheels, extras, look) => row('box', dims, shape, wheels, 'lift flare blackhandles ' + extras, look);
car('Land Rover|Range Rover P38 4.6 HSE', truck([4.71, 1.89, 1.82, 2.75, .90, .38], [.98, 1.18, 1.1, .5, .12], 'five', 'door:1.05 thind clad', 'square and stately'),
  front(['box', .48, .86, -.04, -.18, 2], [.44, -.04, -.18, 'h', 'black', .44], [.6, -.34, -.46]),
  rear([.66, .88, -.02, -.3, { r: .012, amber: [-.1, -.03], white: [-.18, -.1] }]), { style: { rc: .1, sr: .08 } });
car('Land Rover|Discovery 1 V8', truck([4.52, 1.79, 1.93, 2.54, .84, .38], [.98, 1.18, 1.0, .46, .1], 'five', 'door:1.0 thind spare rails step', 'stepped roof; spare on the back door'),
  front(['box', .44, .76, -.04, -.18], [.4, -.04, -.18, 'h', 'black', .4], [.5, -.32, -.42]),
  rear([.66, .82, -.3, -.5, { r: .012, amber: [-.38, -.32] }]), { style: { rc: .08, sr: .07 } });
like('Land Rover|Discovery 1 3.9 V8', 'Land Rover|Discovery 1 V8', { wheels: 'six' });
car('Land Rover|Freelander 2 TD4', row('modern', [4.50, 1.91, 1.74, 2.66, .90, .38], [.90, 1.14, 1.12, .7, .14], 'five', 'door:1.08 thickd lift flare clad', 'chunky modern SUV'),
  front(['wedge', .46, .86, -.02, -.16, 2, 0], [.42, -.03, -.16, 'mesh', 'chrome', .4], [.6, -.32, -.45]),
  rear([.66, .88, .06, -.2, { r: .04, white: [-.1, -.05] }]), { style: { rc: .24, sr: .11 } });
car('Suzuki|SJ410', truck([3.43, 1.46, 1.69, 2.03, .58, .34], [.96, 1.10, .9, .24, .06], 'hub', 'twodoor door:.9 thind spare open tonneau', 'tiny upright soft-top four-wheel drive'),
  front(['egg', .4, .56, -.05, -.21, 1, 0], [.34, -.03, -.24, 'v', 'black', .34], [0, 0, 0]),
  rear([.56, .68, -.14, -.3, { r: .02 }]), { style: { rc: .06, sr: .05, tumble: .03 } });
car('Suzuki|SJ413 Samurai', truck([3.43, 1.53, 1.67, 2.03, .58, .35], [.96, 1.10, .9, .26, .06], 'five', 'twodoor door:.9 thind spare', 'tiny upright four-wheel drive'),
  front(['box', .44, .62, -.05, -.19], [.4, -.04, -.22, 'h', 'black', .4], [0, 0, 0]),
  rear([.6, .72, -.14, -.3, { r: .02 }]), { style: { rc: .06, sr: .05, tumble: .04 } });
car('Lada|Niva 1600', truck([3.72, 1.68, 1.64, 2.20, .70, .34], [.92, 1.08, 1.0, .44, .26], 'hub', 'twodoor door:1.0 thind', 'the Soviet mountain goat'),
  front(['egg', .48, .68, -.03, -.21, 1, 0], [.44, -.04, -.2, 'h', 'chrome', .44], [0, 0, 0]),
  rear([.64, .76, -.02, -.28, { r: .012, amber: [-.1, -.03] }]), { style: { rc: .07, sr: .06 } });
car('Suzuki|Vitara 1.6', truck([3.62, 1.63, 1.66, 2.20, .66, .34], [.88, 1.06, .95, .6, .14], 'five', 'twodoor door:1.0 thind spare', 'short three-door with a spare'),
  front(['box', .42, .7, -.04, -.17], [.38, -.04, -.17, 'h', 'black', .38], [.44, -.3, -.4]),
  rear([.6, .76, -.2, -.36, { r: .012, amber: [-.26, -.21] }]), { style: { rc: .16, sr: .08 } });
car('Hyundai|Santa Fe 2.2 CRDi', row('round', [4.68, 1.89, 1.73, 2.70, .94, .37], [.90, 1.14, 1.15, .86, .2], 'five', 'door:1.08 thickd lift flare clad rails', 'big soft-edged seven-seater'),
  front(['swept', .44, .86, -.01, -.16], [.4, -.05, -.16, 'h', 'chrome', .34], [.6, -.32, -.45]),
  rear([.66, .88, .08, -.22, { r: .06, white: [-.12, -.06] }]), { style: { rc: .3, sr: .14 } });
car('Toyota|RAV4 Mk1 3-Door', row('round', [3.75, 1.70, 1.66, 2.20, .78, .33], [.88, 1.08, .9, .76, .14], 'five', 'twodoor door:1.05 thickd lift flare clad spare', 'rounded little SUV'),
  front(['swept', .34, .74, -.02, -.15], [.26, -.05, -.13, 'mesh', 'black'], [.5, -.28, -.44], { fog: [.62, -.34, .06, .04] }),
  rear([.64, .8, -.14, -.32, { r: .06, white: [-.22, -.17] }]), { style: { rc: .32, sr: .15 } });
car('Mitsubishi|Shogun 3.2 DI-D', truck([4.80, 1.90, 1.89, 2.78, .90, .39], [1.0, 1.20, 1.15, .66, .08], 'five', 'door:1.05 thickd spare clad rails', 'big square-arched 4x4'),
  front(['wedge', .42, .86, -.03, -.19, 2, 0], [.36, -.03, -.19, 'h', 'chrome', .34], [.6, -.34, -.46]),
  rear([.7, .9, -.02, -.34, { r: .03, white: [-.2, -.12] }]), { style: { rc: .16, sr: .09 } });
car('Nissan|Terrano II 2.7 TDi', truck([4.67, 1.76, 1.83, 2.65, .84, .37], [.94, 1.15, 1.1, .6, .18], 'five', 'door:1.05 thind spare rails clad', 'kicked-up rear windows'),
  front(['box', .4, .78, -.04, -.18], [.36, -.05, -.17, 'v', 'chrome', .34], [.5, -.32, -.43]),
  rear([.66, .82, -.3, -.5, { r: .012, amber: [-.38, -.32] }]), { style: { rc: .12, sr: .08 } });
car('Jeep|Cherokee XJ 4.0', truck([4.25, 1.79, 1.62, 2.58, .70, .37], [.92, 1.06, 1.05, .46, .18], 'five', 'door:1.05 thind rails blackbumper', 'flat slab sides; slatted grille'),
  front(['box', .5, .76, -.03, -.17], [.44, -.02, -.18, 'v', 'chrome', .44], [0, 0, 0]),
  rear([.68, .84, -.02, -.3, { r: .012, amber: [-.1, -.03], white: [-.18, -.11] }]), { style: { rc: .06, sr: .05 } });
car('Isuzu|Trooper 3.0 DTi', truck([4.66, 1.84, 1.84, 2.76, .84, .38], [.98, 1.18, 1.1, .56, .06], 'five', 'door:1.05 thind spare clad', 'very square off-roader'),
  front(['box', .48, .82, -.04, -.18], [.44, -.04, -.18, 'h', 'chrome', .44], [.56, -.34, -.45]),
  rear([.68, .86, -.3, -.5, { r: .012 }]), { style: { rc: .1, sr: .08 } });
car('Vauxhall|Frontera Sport 2.2', truck([4.27, 1.79, 1.72, 2.46, .80, .37], [.94, 1.14, 1.05, .76, .12], 'five', 'twodoor door:1.1 thind spare clad', 'short sporty off-roader'),
  front(['swept', .42, .8, -.02, -.16], [.36, -.05, -.16, 'h', 'chrome', .32], [.54, -.3, -.44]),
  rear([.66, .84, -.2, -.42, { r: .03, white: [-.3, -.24] }]), { style: { rc: .2, sr: .1 } });

// ======== roadsters ========
const roadster = (dims, shape, wheels, extras, look) => row('round', dims, shape, wheels, 'twodoor open tonneau ' + extras, look);
car('BMW|Z3 1.9', roadster([4.02, 1.69, 1.29, 2.45, .74, .31], [.64, .88, 1.5, .62, .2], 'five', 'door:1.05 boot:.62 flare', 'long bonnet; side gills'),
  front(['swept', .3, .72, -.04, -.14, 2, 0], [.2, -.06, -.17, 'v', 'chrome', .17], [.46, -.27, -.4]),
  rear([.4, .76, -.02, -.16, { r: .04, white: [-.11, -.06] }]), { style: { rc: .34, sr: .14 } });
car('Mercedes-Benz|SLK 230 Kompressor', roadster([4.0, 1.72, 1.29, 2.40, .80, .31], [.64, .92, 1.3, .7, .2], 'five', 'door:1.15 boot:.55 spoiler sideskirt', 'bonnet with twin ridges'),
  front(['swept', .28, .76, -.02, -.15, 2], [.22, -.06, -.14, 'h', 'chrome', .18], [.5, -.28, -.42]),
  rear([.4, .8, -.02, -.16, { r: .04, white: [-.11, -.06] }]), { style: { rc: .32, sr: .13 } });
car('Mazda|MX-5 NB', roadster([3.96, 1.68, 1.23, 2.27, .80, .29], [.58, .82, 1.3, .66, .2], 'five', 'door:1.1 boot:.55', 'small, low and smiling'),
  front(['almond', .28, .72, -.01, -.13], [.24, -.14, -.24, 'h', 'black', .18], [0, 0, 0], { fog: [.58, -.28, .07, .05] }),
  rear([.4, .76, -.02, -.15, { shape: 'egg', white: [-.1, -.06] }]), { style: { rc: .42, sr: .17 } });
car('Smart|Roadster', roadster([3.43, 1.62, 1.19, 2.36, .46, .28], [.60, .80, .8, .84, .18], 'six', 'door:1.15 boot:.5 smooth', 'tiny wheels-at-corners sports car'),
  front(['egg', .34, .66, .0, -.13, 2, 0], [.2, -.14, -.22, 'mesh', 'black'], [.34, -.26, -.36]),
  rear([.4, .74, -.02, -.14, { shape: 'egg', round: [[.5, -.08, .04], [.64, -.08, .04]] }]), { style: { rc: .36, sr: .15 } });
car('Peugeot|307 CC 2.0', roadster([4.35, 1.76, 1.42, 2.61, .93, .31], [.68, .98, 1.02, 1.1, .3], 'multi', 'door:1.3 boot:.85', 'folding hard-top with a long tail'),
  front(['swept', .28, .76, .04, -.14], [.22, -.14, -.3, 'mesh', 'black'], [0, 0, 0], { fog: [.62, -.34, .08, .05] }),
  rear([.52, .82, .02, -.12, { shape: 'swept' }]), { style: { rc: .36, sr: .15 } });
car('MG|Midget 1500', roadster([3.58, 1.53, 1.23, 2.03, .66, .28], [.66, .80, 1.2, .36, .14], 'hub', 'door:.9 boot:.55 blackbumper', 'tiny British sports car'),
  front(['egg', .46, .66, -.01, -.19, 1, 0], [.34, -.07, -.17, 'mesh', 'chrome', .3], [0, 0, 0]),
  rear([.52, .68, -.03, -.19, { r: .03, amber: [-.08, -.03] }]), { style: { rc: .2, sr: .12, bumper: 'black' } });
car('MG|MGF 1.8i', roadster([3.91, 1.63, 1.26, 2.37, .78, .29], [.60, .86, 1.0, .72, .2], 'six', 'door:1.15 boot:.7', 'mid-engined with side intakes'),
  front(['almond', .26, .7, -.01, -.13], [.16, -.12, -.18, 'mesh', 'black'], [.4, -.26, -.38]),
  rear([.4, .76, -.02, -.15, { r: .06, white: [-.1, -.06] }]), { style: { rc: .4, sr: .16 } });

// ======== vans and pickups ========
car('Bedford|Rascal Van', row('van', [3.30, 1.40, 1.77, 1.84, .50, .27], [.80, 1.02, .45, .42, .04], 'hub', 'van door:.8 thind blackbumper blackmirrors blackhandles', 'tiny forward-control van'),
  front(['box', .36, .6, -.05, -.17], [.3, -.07, -.14, 'h', 'black', .3], [.3, -.3, -.4]),
  rear([.54, .66, -.04, -.3, { r: .012, amber: [-.12, -.05] }]), { style: { rc: .1, sr: .07 } });
car('Honda|Acty Kei Van', row('van', [3.29, 1.40, 1.86, 1.90, .48, .26], [.80, 1.02, .42, .42, .04], 'hub', 'van door:.8 thind blackmirrors', 'Japanese microvan'),
  front(['box', .38, .62, -.05, -.18], [.3, -.07, -.13, 'h', 'black', .3], [.3, -.3, -.4]),
  rear([.56, .66, .02, -.3, { r: .012 }]), { style: { rc: .12, sr: .08, bumper: 'paint' } });
car('Toyota|Previa 2.4', row('mpv', [4.75, 1.80, 1.80, 2.86, .90, .33], [.76, 1.06, .9, 1.25, .26], 'hub', 'door:1.05 thickd', 'one big egg'),
  front(['wedge', .3, .76, -.02, -.12], [.2, -.05, -.11, 'h', 'black'], [.5, -.28, -.42]),
  rear([.62, .82, .06, -.28, { r: .03, white: [-.14, -.08] }], { panel: [-.62, .62, -.12, .0, '#5d1016'] }), { style: { rc: .4, sr: .2, crown: .1 } });
car('Ford|P100 Pickup', row('wedge', [4.73, 1.70, 1.57, 2.90, .80, .30], [.70, .98, 1.15, .7, .08], 'hub', 'twodoor door:1.05 thind bed boot:1.9 blackbumper blackmirrors rub', 'Sierra nose with a load bed'),
  FACES['Ford|Sierra 2.0 GLS Estate'].front, rear([.62, .8, -.02, -.28, { r: .012, amber: [-.1, -.03] }]), { style: { rc: .14, sr: .08 } });
car('Suzuki|Carry Kei Truck', row('box', [3.20, 1.40, 1.77, 1.90, .42, .26], [.82, 1.04, .34, .36, .04], 'hub', 'twodoor door:.7 thind bed boot:1.8 blackmirrors', 'cab-over micro pickup'),
  front(['box', .4, .62, -.05, -.18], [.3, -.06, -.13, 'h', 'black', .3], [.3, -.3, -.4]),
  rear([.52, .66, -.3, -.42, { r: .012 }]), { style: { rc: .08, sr: .06, bumper: 'black' } });

// ======== the rest of the off-roaders, pickups and vans ========
const suv = (name, dims, shape, wheels, extras, look, f, b, style = { rc: .28, sr: .13 }) => car(name, row('modern', dims, shape, wheels, 'door:1.08 thickd lift flare clad ' + extras, look), f, b, { style });
const squareRear = (x0, x1, top, bottom) => rear([x0, x1, top, bottom, { r: .012, amber: [(top + bottom) / 2, top - .03] }]);
// the faces that repeat
const slats = front(['egg', .5, .66, -.03, -.17, 1, 0], [.34, -.02, -.2, 'v', 'black', .34], [0, 0, 0]);
const range = front(['box', .46, .86, -.02, -.15, 2], [.42, -.02, -.15, 'mesh', 'chrome', .4], [.6, -.34, -.46]);
const sharp = front(['swept', .44, .88, -.01, -.11], [.34, -.04, -.14, 'mesh', 'black', .3], [.64, -.28, -.45]);

car('Land Rover|Series I 80', truck([3.35, 1.55, 1.93, 2.03, .46, .37], [.96, 1.08, 1.0, .12, .04], 'hub', 'twodoor door:.85 thind fenders spare open', 'flat wings and flat panels'), front(['egg', .3, .44, -.04, -.18, 1, 0], [.44, -.02, -.24, 'mesh', 'chrome', .44], [0, 0, 0]), squareRear(.62, .7, -.12, -.24), { style: { rc: .04, sr: .03, tumble: .02 } });
car('Land Rover|Range Rover Classic', truck([4.45, 1.78, 1.80, 2.54, .84, .37], [.96, 1.14, 1.05, .46, .12], 'slots', 'twodoor door:1.25 thind clad', 'thin pillars; flat clamshell bonnet'), front(['egg', .52, .68, -.04, -.18, 1, 0], [.46, -.03, -.19, 'v', 'black', .46], [0, 0, 0]), squareRear(.68, .82, -.06, -.3), { style: { rc: .06, sr: .05 } });
car('Land Rover|Defender 90', truck([3.89, 1.79, 2.0, 2.36, .52, .39], [1.04, 1.18, 1.0, .2, .03], 'slots', 'twodoor door:.95 thind spare clad ', 'square box, flat glass, spare on the door'), slats, squareRear(.72, .84, -.12, -.3), { style: { rc: .04, sr: .04, tumble: .02 } });
like('Land Rover|Defender 90 Td5', 'Land Rover|Defender 90', { wheels: 'five' });
like('Land Rover|Defender 90 2.5 TDi', 'Land Rover|Defender 90', { wheels: 'hub' });
car('Land Rover|Defender 110 V8', truck([5.02, 2.0, 1.97, 3.02, .90, .40], [1.02, 1.20, 1.25, .5, .06], 'five', 'door:1.05 thickd spare rails clad', 'new Defender: upright, rounded-square'), front(['egg', .5, .82, -.02, -.18, 2, 0], [.36, -.04, -.14, 'h', 'black', .34], [.6, -.32, -.45]), squareRear(.74, .88, -.04, -.26), { style: { rc: .18, sr: .09, tumble: .05 } });
like('Land Rover|Defender 90 D240', 'Land Rover|Defender 110 V8', { wheels: 'six', add: 'twodoor door:1.2', dims: [4.58, 2.0, 1.97, 2.59, .9, .40] });
suv('Land Rover|Range Rover Sport SVR', [4.88, 2.0, 1.78, 2.92, .90, .41], [.94, 1.16, 1.3, .86, .3], 'five', 'scoop twinpipe sideskirt', 'vented bonnet; sloped roof', range, rear([.64, .92, .0, -.14, { r: .03 }]));
like('Land Rover|Range Rover Sport SVR (L461)', 'Land Rover|Range Rover Sport SVR', { wheels: 'multi' });
like('Land Rover|Range Rover Sport Supercharged', 'Land Rover|Range Rover Sport SVR', { wheels: 'multi', drop: ['scoop'] });
like('Land Rover|Range Rover Sport 2.7 TDV6', 'Land Rover|Range Rover Sport SVR', { wheels: 'five', drop: ['scoop', 'twinpipe'] });
suv('Land Rover|Range Rover 4.4 V8', [4.95, 1.92, 1.86, 2.88, .92, .40], [.98, 1.18, 1.2, .62, .12], 'five', 'vents', 'tall flat-sided Range Rover', range, squareRear(.66, .9, -.02, -.3), { rc: .14, sr: .09 });
suv('Land Rover|Range Rover Velar SVAutobiography', [4.80, 1.93, 1.66, 2.87, .88, .41], [.86, 1.08, 1.3, 1.02, .5], 'five', 'twinpipe', 'sleek sloping Range Rover', sharp, rear([.5, .92, -.02, -.1]));
car('Land Rover|Discovery 3 TDV6', truck([4.84, 1.92, 1.89, 2.89, .90, .39], [.98, 1.16, 1.15, .66, .08], 'five', 'door:1.05 thickd rails step clad', 'stepped roof, very square'), front(['box', .46, .84, -.03, -.16, 2], [.42, -.03, -.16, 'h', 'black', .42], [.55, -.34, -.45]), squareRear(.72, .9, -.04, -.32), { style: { rc: .1, sr: .07, tumble: .04 } });
car('Lamborghini|LM002', truck([4.90, 2.0, 1.85, 2.95, .96, .42], [.96, 1.14, 1.35, .72, .08], 'five', 'door:1.0 thind bed boot:1.2 powerbulge rails', 'military-style Italian pickup'), front(['box', .5, .8, -.04, -.18, 2], [.4, -.04, -.18, 'v', 'black', .4], [.6, -.34, -.46]), squareRear(.74, .9, -.06, -.3), { style: { rc: .05, sr: .04 } });
suv('Jaguar|F-Pace S 3.0 V6', [4.73, 1.94, 1.65, 2.87, .88, .40], [.90, 1.10, 1.3, 1.0, .5], 'five', 'spoiler twinpipe', 'Jaguar SUV with a raked screen', front(['swept', .42, .86, .0, -.11], [.3, -.01, -.2, 'mesh', 'chrome', .26], [.6, -.29, -.45]), rear([.46, .9, -.02, -.11]));
suv('Volvo|XC90 T8 Recharge', [4.95, 1.93, 1.77, 2.98, .84, .39], [.90, 1.14, 1.35, .84, .2], 'multi', 'rails', 'big Volvo; tall tail lamps to the roof', front(['wedge', .4, .86, -.02, -.13, 1, 0], [.32, -.02, -.2, 'v', 'chrome', .3], [.6, -.31, -.45]), rear([.7, .9, .28, -.24, { r: .03 }]));
car('Suzuki|Jimny JB74', truck([3.48, 1.65, 1.72, 2.25, .52, .35], [.94, 1.10, .85, .24, .03], 'six', 'twodoor door:.95 thind spare clad', 'square little box; round lamps'), front(['egg', .5, .7, -.04, -.2, 1, 0], [.44, -.03, -.22, 'v', 'black', .44], [0, 0, 0]), rear([.5, .66, -.32, -.42, { r: .02 }]), { style: { rc: .07, sr: .06, tumble: .03 } });
suv('SEAT|Arona FR 1.0 TSI', [4.14, 1.78, 1.55, 2.57, .80, .33], [.78, 1.02, .95, .98, .34], 'multi', 'door:1.0 rails whiteroof', 'small crossover with a contrast roof', sharp, rear([.46, .8, -.01, -.13]));
suv('SEAT|Ateca Cupra', [4.38, 1.84, 1.60, 2.63, .88, .37], [.84, 1.06, 1.05, .9, .26], 'five', 'spoiler quad rails', 'hot crossover', sharp, rear([.5, .86, -.01, -.13]));
suv('Skoda|Kodiaq RS 2.0 BiTDI', [4.70, 1.88, 1.68, 2.79, .88, .38], [.88, 1.10, 1.2, .9, .2], 'five', 'rails spoiler', 'long seven-seat Skoda', front(['wedge', .4, .84, -.01, -.11, 2, 0], [.32, -.01, -.19, 'v', 'chrome', .28], [.56, -.3, -.45]), rear([.5, .88, .0, -.13]));
suv('Dodge|Durango SRT Hellcat', [5.11, 1.93, 1.78, 3.04, .96, .39], [.94, 1.14, 1.45, .84, .24], 'five', 'scoop spoiler twinpipe', 'long bonnet with scoop', front(['wedge', .46, .86, -.02, -.12], [.4, -.01, -.19, 'mesh', 'black', .38], [.62, -.3, -.46]), rear([.3, .88, -.02, -.12], { panel: [-.3, .3, -.11, -.03, '#8a1018'] }));
suv('Bentley|Bentayga W12', [5.14, 2.0, 1.74, 3.0, .92, .41], [.94, 1.14, 1.45, .88, .28], 'multi', 'twinpipe chromeline', 'big round lamps; upright mesh grille', front(['egg', .5, .86, -.01, -.19, 2, 0], [.34, -.01, -.21, 'mesh', 'chrome', .3], [.62, -.31, -.46]), rear([.5, .9, -.02, -.14, { shape: 'egg' }]));
suv('Rolls-Royce|Cullinan', [5.34, 2.0, 1.84, 3.29, .84, .42], [1.02, 1.20, 1.5, .66, .16], 'multi', 'chromeline chromewin', 'tall flat face; temple grille', front(['box', .56, .9, -.04, -.14], [.38, .02, -.26, 'v', 'chrome', .38], [.62, -.33, -.46]), rear([.76, .9, .08, -.24, { r: .012 }]), { rc: .1, sr: .08 });
car('Toyota|Land Cruiser 100 4.7 V8', truck([4.89, 1.94, 1.86, 2.85, .92, .40], [.98, 1.18, 1.25, .72, .12], 'five', 'door:1.05 thickd rails clad', 'big rounded-square Land Cruiser'), front(['wedge', .46, .9, -.03, -.19, 2, 0], [.4, -.03, -.19, 'h', 'chrome', .38], [.6, -.34, -.46]), squareRear(.68, .92, -.02, -.24), { style: { rc: .2, sr: .11 } });
car('Toyota|Hilux Mk7 2.5 D-4D', truck([5.13, 1.84, 1.81, 3.09, .92, .38], [.96, 1.14, 1.2, .76, .06], 'six', 'door:1.0 thind bed boot:1.5 clad', 'double-cab pickup'), front(['swept', .44, .84, -.02, -.17], [.38, -.03, -.17, 'h', 'chrome', .32], [.56, -.32, -.45]), squareRear(.72, .9, -.04, -.32), { style: { rc: .14, sr: .09 } });
suv('Toyota|bZ4X AWD', [4.69, 1.86, 1.65, 2.85, .90, .39], [.82, 1.06, 1.1, 1.14, .52], 'five', 'spoiler', 'hammerhead electric SUV', front(['wedge', .34, .86, .0, -.09], [0], [.6, -.24, -.44]), rear([.0, .88, .0, -.07], { panel: [-.86, .86, -.05, .0, '#8a1018'] }));
car('Subaru|Forester XT 2.0', row('box', [4.45, 1.74, 1.59, 2.53, .92, .32], [.80, 1.00, 1.1, .76, .2], 'five', 'door:1.08 thickd scoop rails clad', 'tall estate with a bonnet scoop'), front(['swept', .34, .78, -.02, -.16], [.3, -.05, -.14, 'h', 'chrome', .24], [.5, -.3, -.43]), rear([.56, .8, -.02, -.26, { r: .03, white: [-.17, -.11] }]), { style: { rc: .22, sr: .11 } });
suv('Nissan|Juke Nismo RS', [4.17, 1.77, 1.57, 2.53, .84, .34], [.82, 1.06, 1.0, .96, .46], 'five', 'door:1.05 spoiler sideskirt', 'slim upper lamps, big round ones below', front(['wedge', .44, .8, .03, -.03], [.26, -.06, -.15, 'mesh', 'chrome', .18], [.5, -.3, -.45], { fog: [.6, -.17, .12, .1] }), rear([.5, .84, .1, -.12, { shape: 'swept' }]), { rc: .42, sr: .18 });
suv('Porsche|Cayenne Turbo S', [4.79, 1.93, 1.70, 2.86, .94, .38], [.88, 1.12, 1.3, .9, .34], 'five', 'powerbulge quad', 'Porsche lamps on a big SUV', front(['egg', .44, .86, .02, -.12], [0], [.64, -.24, -.45]), rear([.52, .9, -.02, -.16, { r: .05 }]), { rc: .34, sr: .15 });
suv('Ferrari|Purosangue', [4.97, 2.0, 1.59, 3.02, .96, .41], [.78, 1.04, 1.7, 1.0, .5], 'five', 'spoiler quad', 'long bonnet, low roof', front(['wedge', .46, .86, .03, -.01], [.4, -.14, -.28, 'mesh', 'black', .3], [.62, -.3, -.44]), rear([.4, .86, -.02, -.08]), { rc: .4, sr: .17 });
suv('Lamborghini|Urus Performante', [5.14, 2.0, 1.62, 3.0, .98, .42], [.80, 1.06, 1.3, 1.1, .72], 'five', 'spoiler quad scoop sideskirt', 'wedge SUV', front(['wedge', .46, .88, .0, -.07], [.38, -.14, -.34, 'mesh', 'black', .5], [.64, -.3, -.45]), rear([.4, .92, -.02, -.07], { panel: [-.4, .4, -.07, -.03, '#8a1018'] }), { rc: .22, sr: .1 });
like('Lamborghini|Urus 4.0 V8', 'Lamborghini|Urus Performante', { wheels: 'multi', drop: ['scoop'] });
suv('Aston Martin|DBX707', [5.04, 2.0, 1.68, 3.06, .90, .42], [.82, 1.08, 1.4, 1.02, .5], 'multi', 'spoiler twinpipe', 'huge grille; flicked tail', front(['swept', .5, .84, .01, -.09], [.42, -.02, -.24, 'mesh', 'chrome', .28], [.66, -.3, -.45]), rear([.42, .92, .02, -.06], { panel: [-.42, .42, -.02, .02, '#a01018'] }));
car('Mercedes-Benz|G55 AMG W463', truck([4.66, 1.86, 1.96, 2.85, .74, .39], [1.04, 1.20, 1.2, .2, .03], 'five', 'door:1.0 thind spare rub', 'flat box; round lamps; wing-top indicators'), front(['egg', .48, .72, -.03, -.19, 1, 0], [.4, -.03, -.18, 'h', 'chrome', .4], [.5, -.3, -.42]), squareRear(.7, .84, -.36, -.48), { style: { rc: .04, sr: .04, tumble: .02 } });
like('Mercedes-Benz|G-Wagen 300GD', 'Mercedes-Benz|G55 AMG W463', { wheels: 'hub' });
suv('Mercedes-Benz|GLE 63 S AMG', [4.82, 1.95, 1.77, 2.92, .90, .41], [.90, 1.12, 1.3, .86, .3], 'multi', 'quad ', 'big AMG SUV', front(['swept', .46, .88, -.01, -.14], [.4, -.02, -.16, 'h', 'chrome', .34], [.62, -.3, -.46]), rear([.56, .92, -.02, -.14, { r: .05 }]));
suv('BMW|X5 M Competition F95', [4.94, 2.0, 1.75, 2.98, .90, .42], [.90, 1.12, 1.3, .9, .34], 'five', 'quad spoiler powerbulge', 'twin kidneys; wide arches', front(['wedge', .4, .86, -.02, -.12, 2, 0], [.34, .0, -.18, 'v', 'chrome', .28], [.66, -.28, -.46]), rear([.46, .9, -.01, -.11]));
suv('Volkswagen|Touareg R 4.2 V8', [4.80, 1.94, 1.71, 2.89, .90, .39], [.90, 1.12, 1.2, .86, .24], 'five', 'twinpipe spoiler', 'smooth big Volkswagen', front(['wedge', .38, .84, -.01, -.14, 2, 0], [.36, -.02, -.15, 'h', 'chrome', .34], [.56, -.3, -.45]), rear([.54, .88, .0, -.15]));
like('Volkswagen|Touareg V10 TDI', 'Volkswagen|Touareg R 4.2 V8', { wheels: 'multi', dims: [4.75, 1.93, 1.73, 2.86, .9, .39] });
suv('Volkswagen|T-Roc R', [4.23, 1.82, 1.55, 2.59, .84, .37], [.82, 1.02, 1.0, 1.0, .46], 'five', 'spoiler quad whiteroof', 'small coupe-roofed crossover', front(['wedge', .36, .8, .0, -.11, 2, 0], [.34, -.01, -.09, 'h', 'black', .34], [.54, -.24, -.44], { fog: [.6, -.3, .07, .08] }), rear([.46, .82, .0, -.12]));
suv('Audi|RS Q8', [5.01, 2.0, 1.69, 3.0, .92, .43], [.86, 1.08, 1.3, 1.0, .55], 'five', 'quad spoiler sideskirt', 'huge octagon grille; light bar', front(['swept', .5, .86, .0, -.1], [.46, -.01, -.3, 'mesh', 'black', .32], [.66, -.34, -.46]), rear([.3, .92, -.01, -.08], { panel: [-.86, .86, -.06, -.03, '#a01018'] }));
suv('Audi|Q3 Sportback 35 TFSI', [4.50, 1.84, 1.57, 2.68, .88, .35], [.82, 1.04, 1.05, 1.05, .62], 'multi', 'spoiler', 'coupe-roofed small Audi', front(['wedge', .42, .82, .0, -.11], [.38, -.01, -.2, 'h', 'black', .28], [.56, -.3, -.44]), rear([.48, .86, .0, -.11]));
suv('Mazda|CX-5 2.5 AWD', [4.55, 1.84, 1.68, 2.70, .94, .37], [.86, 1.08, 1.1, .98, .34], 'multi', 'twinpipe spoiler', 'shield grille; slim lamps', front(['wedge', .4, .82, .0, -.09], [.34, -.02, -.2, 'mesh', 'chrome', .2], [.54, -.3, -.44]), rear([.5, .86, .0, -.1]));
suv('Citroen|C3 Aircross 1.2 PureTech', [4.16, 1.76, 1.64, 2.60, .82, .33], [.86, 1.08, .85, .86, .18], 'six', 'door:1.0 rails whiteroof', 'split lamps; chunky', front(['box', .44, .76, -.07, -.17], [.34, .02, -.03, 'h', 'chrome', .34], [.46, -.27, -.42]), rear([.54, .8, .02, -.14, { r: .05 }]));
suv('Tesla|Model X Plaid', [5.06, 2.0, 1.68, 2.96, .98, .41], [.76, 1.06, .9, 1.4, .62], 'multi', 'blackhandles', 'egg-shaped, huge screen, no grille', front(['swept', .38, .82, .0, -.11], [0], [.5, -.25, -.42]), rear([.4, .88, .0, -.1, { shape: 'swept' }]), { rc: .46, sr: .2 });
suv('BMW|XM Label Red', [5.11, 2.0, 1.76, 3.10, .90, .42], [.94, 1.14, 1.35, .86, .34], 'five', 'quad sideskirt', 'vast kidneys; split lamps', front(['wedge', .5, .9, .02, -.04], [.44, .0, -.24, 'v', 'chrome', .36], [.68, -.28, -.46], { black: [[.5, .9, -.18, -.08]] }), rear([.44, .9, -.01, -.11]));
suv('Ford|Puma ST', [4.23, 1.81, 1.53, 2.59, .84, .35], [.80, 1.02, 1.0, 1.04, .42], 'five', 'spoiler sideskirt', 'headlamps up on the wings', front(['egg', .42, .76, .06, -.1], [.3, -.11, -.24, 'mesh', 'black', .22], [.3, -.3, -.4]), rear([.48, .82, .01, -.12, { shape: 'swept' }]));
suv('Hyundai|Tucson 1.6 CRDI', [4.50, 1.87, 1.65, 2.68, .90, .36], [.86, 1.08, 1.05, .98, .3], 'five', 'rails spoiler', 'jewel grille; blade tail lights', front(['wedge', .52, .84, -.1, -.22], [.5, .01, -.18, 'mesh', 'chrome', .36], [.5, -.32, -.45]), rear([.5, .88, .02, -.04], { panel: [-.5, .5, .0, .03, '#8a1018'] }));
suv('Honda|CR-V 2.2 i-DTEC', [4.57, 1.82, 1.68, 2.62, .94, .35], [.86, 1.08, 1.0, .92, .18], 'multi', 'rails', 'tail lamps up the pillars', front(['swept', .34, .8, -.02, -.13], [.3, -.03, -.19, 'h', 'chrome', .24], [.52, -.3, -.43]), rear([.68, .84, .34, -.1, { r: .04 }]));
suv('Toyota|C-HR 1.8 Hybrid', [4.36, 1.80, 1.56, 2.64, .92, .35], [.80, 1.06, .95, 1.06, .56], 'five', 'spoiler whiteroof', 'angular crossover', front(['swept', .26, .84, .01, -.08], [.24, -.16, -.28, 'mesh', 'black', .34], [0, 0, 0]), rear([.48, .88, .06, -.1, { shape: 'swept' }]));
suv('VinFast|VF 8 Plus', [4.75, 1.93, 1.67, 2.95, .88, .39], [.84, 1.08, 1.05, 1.08, .4], 'five', 'spoiler', 'V-shaped light bar', front(['wedge', .52, .86, -.08, -.17], [.5, .0, -.02, 'h', 'chrome', .1], [.56, -.3, -.44]), rear([.0, .88, .0, -.05], { panel: [-.86, .86, -.04, .0, '#a01018'] }));
suv('BYD|Atto 3', [4.46, 1.88, 1.62, 2.72, .90, .36], [.80, 1.04, 1.0, 1.08, .36], 'five', 'rails spoiler', 'smooth electric crossover', front(['swept', .34, .84, -.01, -.1], [.32, -.03, -.06, 'h', 'chrome', .32], [.5, -.28, -.42]), rear([.0, .86, .0, -.07], { panel: [-.84, .84, -.05, -.01, '#8a1018'] }));
suv('Alfa Romeo|Tonale PHEV Q4', [4.53, 1.84, 1.60, 2.64, .92, .37], [.82, 1.04, 1.1, 1.02, .46], 'five', 'spoiler twinpipe', 'triangle grille; three-lamp eyes', front(['wedge', .34, .82, .0, -.09, 3, 0], [.18, .0, -.28, 'mesh', 'chrome', .03], [.56, -.3, -.44]), rear([.3, .86, -.01, -.08]));

car('Toyota|Land Cruiser FJ40', truck([3.84, 1.67, 1.95, 2.29, .56, .39], [.98, 1.12, 1.0, .2, .03], 'hub', 'twodoor door:.9 thind spare fenders whiteroof', 'round lamps; white roof'), front(['egg', .46, .62, .0, -.16, 1, 0], [.44, .0, -.2, 'h', 'chrome', .44], [0, 0, 0]), squareRear(.64, .72, -.14, -.28), { style: { rc: .1, sr: .1 } });
car('Toyota|Land Cruiser 60 Diesel', truck([4.75, 1.80, 1.89, 2.73, .82, .39], [.98, 1.14, 1.15, .44, .1], 'hub', 'door:1.05 thind rails blackmirrors', 'boxy wagon; square lamps'), front(['box', .44, .78, -.04, -.18, 2], [.4, -.04, -.18, 'h', 'chrome', .4], [0, 0, 0]), squareRear(.68, .84, -.06, -.3), { style: { rc: .08, sr: .06 } });
car('Toyota|Land Cruiser 80 4.2 TD', truck([4.82, 1.93, 1.87, 2.85, .86, .40], [.98, 1.16, 1.2, .66, .1], 'five', 'door:1.05 thickd rails clad', 'rounded wagon'), front(['box', .46, .86, -.03, -.17, 1], [.42, -.03, -.17, 'h', 'chrome', .4], [.6, -.34, -.45]), squareRear(.68, .9, -.04, -.28), { style: { rc: .18, sr: .11 } });
car('Mitsubishi|Pajero Evolution', truck([4.07, 1.88, 1.92, 2.42, .80, .40], [.96, 1.16, 1.1, .68, .1], 'six', 'twodoor door:1.1 thickd scoop spoiler spare clad', 'wide arches; bonnet scoop; rear fins'), front(['wedge', .42, .86, -.03, -.18], [.36, -.03, -.17, 'h', 'black', .34], [.62, -.3, -.46], { fog: [.62, -.34, .09, .07] }), squareRear(.68, .9, -.04, -.34), { style: { rc: .14, sr: .08 } });
car('Nissan|Patrol GR 2.8 TD', truck([4.97, 1.93, 1.84, 2.97, .86, .40], [.98, 1.14, 1.25, .6, .08], 'six', 'door:1.05 thickd rails clad', 'long square 4x4'), front(['box', .46, .86, -.03, -.17], [.42, -.03, -.17, 'h', 'chrome', .4], [.6, -.34, -.45]), squareRear(.68, .9, -.08, -.32), { style: { rc: .12, sr: .08 } });
car('Jeep|Wrangler YJ 4.0', truck([3.88, 1.68, 1.75, 2.38, .60, .39], [.90, 1.02, 1.15, .24, .04], 'five', 'twodoor door:.85 thind spare fenders open tonneau', 'square lamps; seven slots'), front(['box', .44, .66, -.03, -.17], [.34, .0, -.2, 'v', 'black', .34], [0, 0, 0]), squareRear(.64, .74, -.1, -.26), { style: { rc: .05, sr: .04, tumble: .02 } });
car('Jeep|Wrangler JK Sahara', truck([4.22, 1.87, 1.80, 2.42, .68, .41], [.96, 1.08, 1.15, .36, .04], 'six', 'twodoor door:.95 thind spare fenders:1 ', 'round lamps; seven slots; flat arches'), front(['egg', .44, .66, -.01, -.19, 1, 0], [.36, .0, -.22, 'v', 'black', .36], [.5, -.32, -.44]), squareRear(.7, .84, -.12, -.3), { style: { rc: .07, sr: .06, tumble: .03 } });
car('Hummer|H1 6.5 Diesel', truck([4.69, 2.0, 1.90, 3.30, .66, .46], [1.0, 1.14, 1.5, .24, .14], 'six', 'door:.85 thickd spare', 'enormously wide and flat'), front(['egg', .56, .72, -.04, -.18, 1, 0], [.44, -.01, -.22, 'v', 'black', .44], [.6, -.32, -.42]), squareRear(.8, .92, -.08, -.22), { style: { rc: .04, sr: .03, tumble: .02 } });
car('Hummer|H3 3.7', truck([4.74, 1.90, 1.86, 2.84, .84, .41], [1.04, 1.22, 1.15, .42, .06], 'six', 'door:1.0 thind spare rails clad', 'slot windows; chrome slats'), front(['box', .52, .82, -.04, -.18], [.46, -.02, -.2, 'v', 'chrome', .46], [.6, -.34, -.46]), squareRear(.72, .88, -.06, -.3), { style: { rc: .1, sr: .07 } });
car('Ford|Bronco 5.0 XLT', truck([4.57, 2.0, 1.88, 2.66, .84, .39], [.98, 1.14, 1.3, .6, .1], 'slots', 'twodoor door:1.15 thind spare chromeline', 'big two-door American'), front(['box', .54, .9, -.03, -.19, 2], [.5, -.02, -.2, 'h', 'chrome', .5], [.6, -.34, -.45]), squareRear(.76, .92, -.06, -.34), { style: { rc: .1, sr: .07 } });
car('Ineos|Grenadier 3.0 Diesel', truck([4.90, 1.93, 2.0, 2.92, .84, .40], [1.02, 1.18, 1.25, .26, .03], 'six', 'door:1.0 thind rails spare clad rub', 'Defender-like box; round lamps'), front(['egg', .5, .72, -.03, -.19, 1, 0], [.44, -.02, -.2, 'h', 'black', .44], [.5, -.32, -.44]), squareRear(.74, .86, -.12, -.3), { style: { rc: .06, sr: .05, tumble: .02 } });

// pickups
const pickup = (name, dims, shape, wheels, extras, look, f, b, style) => car(name, row('box', dims, shape, wheels, 'thind bed ' + extras, look), f, b, { style: style || { rc: .12, sr: .08 } });
pickup('Toyota|Hilux N50 Diesel Pickup', [4.69, 1.69, 1.70, 2.80, .72, .36], [.88, 1.04, 1.1, .5, .05], 'hub', 'twodoor door:1.05 boot:2.0 lift blackmirrors', 'square old Hilux', front(['box', .42, .76, -.03, -.16], [.38, -.03, -.16, 'h', 'chrome', .38], [0, 0, 0]), squareRear(.66, .8, -.05, -.28), { rc: .07, sr: .05 });
pickup('Toyota|Hilux Invincible 3.0', [5.26, 1.83, 1.85, 3.09, .92, .39], [.96, 1.14, 1.2, .76, .06], 'five', 'door:1.0 boot:1.5 lift flare ', 'double cab with chrome', front(['swept', .44, .84, -.02, -.17], [.38, -.02, -.18, 'h', 'chrome', .34], [.56, -.32, -.45]), squareRear(.72, .9, -.04, -.32));
pickup('Mitsubishi|L200 Warrior', [5.0, 1.80, 1.78, 3.0, .86, .38], [.92, 1.12, 1.1, .9, .2], 'five', 'door:1.0 boot:1.3 lift flare ', 'curved cab', front(['swept', .34, .82, -.01, -.17], [.3, -.02, -.19, 'h', 'chrome', .26], [.56, -.32, -.45]), rear([.7, .88, .0, -.3, { r: .06 }]), { rc: .3, sr: .13 });
pickup('Nissan|Navara D40 2.5 dCi', [5.22, 1.85, 1.79, 3.2, .90, .39], [.96, 1.14, 1.2, .74, .06], 'six', 'door:1.0 boot:1.55 lift flare rails', 'tall square-shouldered pickup', front(['wedge', .42, .84, -.02, -.19], [.38, -.02, -.19, 'v', 'chrome', .3], [.56, -.33, -.45]), squareRear(.72, .9, -.04, -.3));
pickup('Ford|Ranger Raptor', [5.36, 2.0, 1.87, 3.22, .94, .42], [1.0, 1.18, 1.3, .8, .06], 'five', 'door:1.0 boot:1.5 lift flare ', 'wide arches; block lettering grille', front(['wedge', .52, .88, -.01, -.18, 2, 0], [.48, -.02, -.2, 'h', 'black', .44], [.64, -.33, -.46]), squareRear(.76, .92, -.04, -.3));
pickup('Ford|F-150 Raptor', [5.89, 2.0, 1.99, 3.71, 1.0, .44], [1.06, 1.22, 1.5, .72, .05], 'six', 'door:1.05 boot:1.8 lift flare ', 'huge American pickup', front(['box', .56, .9, .01, -.2, 2], [.5, .01, -.22, 'h', 'black', .48], [.66, -.33, -.46]), squareRear(.78, .92, -.02, -.34));
pickup('Ford|F-100 Pickup', [4.80, 1.98, 1.80, 2.92, .76, .39], [.92, 1.08, 1.4, .34, .08], 'hub', 'twodoor door:1.0 boot:2.1 fenders chrome', 'round lamps; wide chrome grille', front(['egg', .56, .74, -.05, -.21, 1, 0], [.5, -.05, -.21, 'h', 'chrome', .5], [0, 0, 0]), rear([.72, .84, -.1, -.24, { r: .05 }]), { rc: .2, sr: .14 });
pickup('Chevrolet|C10 Stepside', [4.75, 2.0, 1.76, 2.92, .74, .39], [.92, 1.08, 1.45, .4, .06], 'five', 'twodoor door:1.0 boot:2.0 fenders ', 'stepside bed with separate wings', front(['egg', .56, .76, -.05, -.2, 1, 0], [.72, -.03, -.22, 'h', 'chrome', .72], [0, 0, 0]), squareRear(.74, .86, -.08, -.28), { rc: .16, sr: .1 });
pickup('Volkswagen|Caddy Mk1 Pickup', [4.38, 1.64, 1.49, 2.63, .68, .29], [.72, .95, .95, .6, .06], 'hub', 'twodoor door:1.1 boot:1.9 blackbumper blackmirrors rub', 'Golf nose with a load bed', front(['egg', .5, .66, -.02, -.18, 1, 0], [.64, -.03, -.17, 'h', 'black', .64], [0, 0, 0]), squareRear(.62, .76, -.02, -.24), { rc: .1, sr: .07 });

// vans
car('Volkswagen|T2 Bay Camper', row('van', [4.50, 1.72, 1.98, 2.40, 1.0, .33], [1.0, 1.14, .2, .3, .05], 'hub', 'door:.8 thind chrome chromeline whiteroof', 'split colour, round lamps, white roof'), front(['egg', .5, .7, -.06, -.24, 1, 0], [0], [.34, -.34, -.42]), rear([.66, .76, -.06, -.3, { r: .05 }]), { style: { rc: .3, sr: .2, crown: .09 } });
car('Volkswagen|T4 Transporter 2.5 TDI', row('van', [4.71, 1.84, 1.94, 2.92, .86, .34], [.90, 1.10, .7, .55, .03], 'hub', 'van door:1.0 thind blackbumper blackmirrors rub', 'short sloping nose'), front(['swept', .44, .84, -.02, -.15], [.38, -.03, -.14, 'h', 'black', .36], [.56, -.3, -.45]), squareRear(.72, .88, .06, -.28), { style: { rc: .16, sr: .1 } });
car('Volkswagen|T3 Syncro', row('van', [4.57, 1.85, 1.99, 2.46, 1.02, .37], [1.04, 1.18, .25, .22, .03], 'slots', 'door:.9 thind blackbumper blackmirrors lift', 'box on tall wheels; flat face'), front(['egg', .52, .7, -.05, -.21, 1, 0], [.76, -.03, -.23, 'h', 'black', .76], [.5, -.34, -.42]), squareRear(.7, .86, -.06, -.3), { style: { rc: .08, sr: .08 } });
car('Ford|Transit Mk2 Van', row('van', [4.60, 1.95, 2.0, 2.69, .80, .33], [.84, 1.08, .75, .45, .04], 'hub', 'van door:.9 thind blackbumper blackmirrors', 'classic British van'), front(['box', .52, .76, -.04, -.18], [.48, -.04, -.18, 'h', 'black', .48], [0, 0, 0]), squareRear(.76, .9, -.04, -.32), { style: { rc: .12, sr: .09 } });
car('Ford|SuperVan 3', row('van', [4.85, 2.0, 1.55, 2.95, .95, .36], [.62, .94, .8, .9, .06], 'five', 'van door:1.0 thind flare spoiler sideskirt', 'very low racing van'), front(['swept', .4, .86, -.02, -.1], [.34, -.04, -.1, 'mesh', 'black', .34], [.7, -.18, -.34]), rear([.64, .9, .0, -.16, { r: .03 }]), { style: { rc: .3, sr: .14 } });
car('Citroen|H Van', row('van', [4.26, 1.99, 2.34, 2.50, .80, .35], [.98, 1.34, .55, .12, .03], 'hub', 'van door:.8 thind gutter fenders', 'corrugated snub-nosed van'), front(['egg', .6, .76, -.12, -.28, 1, 0], [.26, -.04, -.3, 'h', 'chrome', .26], [0, 0, 0]), rear([.8, .9, -.3, -.42, { r: .03 }]), { style: { rc: .1, sr: .14 } });
car('Nissan|S-Cargo', row('van', [3.48, 1.60, 1.86, 2.26, .60, .29], [.78, .98, .65, .5, .05], 'hub', 'van door:.95 thind arch:.2 pods', 'snail shape; lamps on stalks'), front(['egg', .2, .24, -.3, -.34, 1, 0], [.22, -.08, -.12, 'h', 'chrome', .22], [.4, -.3, -.38]), rear([.6, .72, -.08, -.26, { shape: 'egg' }]), { style: { rc: .4, sr: .3, crown: .12 } });
like('Mitsubishi|Delica L300 4x4', 'Volkswagen|T3 Syncro', { wheels: 'five', add: 'rails', drop: ['blackbumper'], front: front(['box', .48, .76, -.05, -.17], [.44, -.05, -.16, 'h', 'chrome', .42], [.5, -.3, -.4]), dims: [4.38, 1.69, 1.96, 2.24, 1.0, .36] });
