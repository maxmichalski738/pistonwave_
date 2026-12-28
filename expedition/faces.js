// PISTONWAVE: the details painted onto each car's panels.
// Four drawings share one sheet: front, rear, top and side.
const BLACK = '#0a0b0e', DARK = '#1a1d23', CHROME = '#c9ced6', LENS = '#dfe9ff', RED = '#b4050c', AMBER = '#ff9a10', WHITE = '#f2f2ee', YELLOW = '#f2c200';
const LINE = 'rgba(8,8,12,.55)';

export function drawDecals(s, frame, info) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024;
  const g = cv.getContext('2d');
  g.lineJoin = 'round'; g.lineCap = 'round';
  const panel = (x0, y0, draw) => { g.save(); g.translate(x0, y0); g.beginPath(); g.rect(0, 0, 512, 512); g.clip(); draw(); g.restore(); };
  const low = info.fender(.03) < s.h * .47;
  if (!s.photoFace) {                                  // cars with their own drawn face don't get the generic one
    panel(0, 0, () => front(g, s, frame, low));
    panel(512, 0, () => rear(g, s, frame));
  }
  panel(0, 512, () => top(g, s, frame, info, low));
  panel(512, 512, () => side(g, s, frame, info));
  return cv;
}

// shapes are given as [a, v]: a = out from the centre line (0 to 1), v = up (0 to 1); they are mirrored
function pen(g, mapX, mapY) {
  const both = fn => { for (const k of [1, -1]) fn(k); };
  const path = (pts, k) => { g.beginPath(); pts.forEach(([a, v], i) => g[i ? 'lineTo' : 'moveTo'](mapX(a, k), mapY(v))); g.closePath(); };
  const paint = (fill, line, w) => { if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = w || 8; g.stroke(); } };
  return {
    poly: (pts, fill, line, w) => both(k => { path(pts, k); paint(fill, line, w); }),
    // a shape that runs across the middle of the car
    across: (half, fill, line, w) => { g.beginPath(); [...half.map(p => [p, 1]), ...half.slice().reverse().map(p => [p, -1])].forEach(([[a, v], k], i) => g[i ? 'lineTo' : 'moveTo'](mapX(a, k), mapY(v))); g.closePath(); paint(fill, line, w); },
    line: (pts, colour, w) => both(k => { g.beginPath(); pts.forEach(([a, v], i) => g[i ? 'lineTo' : 'moveTo'](mapX(a, k), mapY(v))); g.strokeStyle = colour; g.lineWidth = w; g.stroke(); }),
    oval: (a, v, rx, ry, fill, line, w) => both(k => { g.beginPath(); g.ellipse(mapX(a, k), mapY(v), rx, ry, 0, 0, Math.PI * 2); paint(fill, line, w); })
  };
}
const box = (a0, a1, v0, v1) => [[a0, v0], [a1, v0], [a1, v1], [a0, v1]];

function front(g, s, fr, low) {
  const X = (a, k) => 256 + k * a * 256, Y = v => 512 - v * 512, p = pen(g, X, Y);
  const mx = 256 / fr.half, my = 512 / (fr.noseTop - fr.low);
  const circle = (a, v, r, fill, line, w) => p.oval(a, v, r * mx, r * my, fill, line, w);
  const mesh = (a1, v0, v1) => { for (let v = v0 + .05; v < v1; v += .07) p.line([[0, v], [a1, v]], '#2a2e37', 4); };
  const chrome = s.chrome, rim = chrome ? CHROME : BLACK;
  // splitter and plate
  p.across(s.bumper === 'chrome' ? [[.9, .2], [.9, .34]] : s.bumper === 'black' ? [[.98, .08], [.98, .36]] : [[.82, 0], [.86, .07]], s.bumper === 'chrome' ? CHROME : s.bumper === 'black' ? '#15161a' : BLACK);
  const G = s.grille;
  const intakes = () => { p.poly([[.6, .1], [.9, .14], [.87, .36], [.64, .3]], BLACK); };
  if (G === 'K' || G === 'KE' || G === 'KW' || G === 'KT') {
    const [a1, v0, v1] = G === 'KT' ? [.34, .12, .94] : G === 'KW' ? [.5, .42, .88] : G === 'KE' ? [.36, .5, .84] : [.3, .48, .88];
    p.poly([[.03, v0], [a1 * .8, v0], [a1, v0 + (v1 - v0) * .45], [a1 * .9, v1], [.03, v1]], BLACK, '#9aa1ac', 17);
    for (let a = .08; a < a1 - .03; a += .055) p.line([[a, v0 + .04], [a, v1 - .04]], '#59606b', 4);
    p.across([[.5, .08], [.56, .3]], BLACK); intakes();
  } else if (G === 'F') { p.across([[.26, .1], [.44, .3], [.44, .66], [.34, .8]], BLACK, CHROME, 10); mesh(.4, .14, .76); intakes(); }
  else if (G === 'FO') { p.across([[.5, .56], [.5, .8]], BLACK); p.line([[0, .64], [.47, .64]], CHROME, 6); p.line([[0, .72], [.47, .72]], CHROME, 6); p.across([[.5, .12], [.55, .3]], BLACK); }
  else if (G === 'S') { p.across([[.44, .66], [.46, .78]], BLACK); p.line([[0, .72], [.45, .72]], CHROME, 5); p.across([[.5, .1], [.6, .36]], BLACK); mesh(.52, .12, .34); intakes(); }
  else if (G === 'ME') { p.across([[.32, .46], [.36, .9]], BLACK, CHROME, 14); for (const v of [.57, .68, .79]) p.line([[0, v], [.33, v]], CHROME, 6); p.line([[0, .48], [0, .9]], CHROME, 8); p.across([[.6, .1], [.64, .26]], BLACK); }
  else if (G === 'MS') { p.across([[.36, .34], [.5, .78]], BLACK, CHROME, 9); p.line([[0, .56], [.46, .58]], CHROME, 18); mesh(.4, .36, .54); p.across([[.5, .06], [.55, .22]], BLACK); intakes(); }
  else if (G === 'MP') { p.across([[.34, .16], [.46, .78]], BLACK, CHROME, 9); for (let a = 0; a < .4; a += .08) p.line([[a, .2], [a, .76]], CHROME, 8); intakes(); }
  else if (G === 'H') { p.across([[.15, .06], [.2, .55], [.17, .78], [.09, .88]], BLACK, CHROME, 14); mesh(.16, .1, .8); p.poly([[.35, .1], [.85, .12], [.8, .46], [.42, .4]], BLACK); }
  else if (G === 'A') { p.across([[.03, .08], [.17, .5], [.2, .74], [.05, .7]], BLACK, CHROME, 10); for (const v of [.3, .42, .54]) p.line([[0, v], [.13, v]], CHROME, 5); p.poly([[.34, .14], [.84, .16], [.8, .34], [.4, .34]], BLACK); }
  else if (G === 'T') { p.across([[.38, .14], [.38, .98]], '#aeb5be', CHROME, 16); for (let a = .03; a < .36; a += .06) p.line([[a, .18], [a, .94]], DARK, 6); p.across([[.62, .05], [.62, .12]], BLACK); }
  else if (G === 'B') { p.across([[.3, .16], [.48, .34], [.46, .66], [.26, .8]], '#3c414b', CHROME, 12); for (let a = .06; a < .44; a += .07) { p.line([[a, .2], [a + .06, .72]], CHROME, 3); p.line([[a + .06, .2], [a, .72]], CHROME, 3); } p.across([[.55, .03], [.6, .14]], BLACK); }
  else if (G === 'AS') { p.across([[.22, .2], [.46, .48], [.34, .72], [.16, .68]], BLACK, CHROME, 9); for (const v of [.32, .42, .52, .62]) p.line([[0, v], [.3, v]], CHROME, 4); p.across([[.58, .02], [.66, .14]], BLACK); intakes(); }
  else if (G === 'SP') { p.across([[.34, .06], [.16, .46], [.42, .8]], BLACK, CHROME, 9); mesh(.16, .1, .78); p.poly([[.62, .06], [.9, .12], [.82, .42], [.66, .32]], BLACK); }
  else if (G === 'O') { g.beginPath(); g.ellipse(256, Y(.34), .4 * 256, .19 * 512, 0, 0, 7); g.fillStyle = BLACK; g.fill(); g.strokeStyle = CHROME; g.lineWidth = 9; g.stroke(); p.line([[0, .34], [.4, .34]], CHROME, 6); }
  else if (G === 'Q') { p.across([[.4, .06], [.6, .28], [.46, .48]], BLACK); mesh(.5, .08, .46); p.poly([[.66, .08], [.95, .12], [.9, .44], [.72, .36]], BLACK); }
  else if (G === 'W') { p.across([[.42, .1], [.56, .26], [.44, .38]], BLACK); mesh(.46, .12, .36); p.poly([[.66, .12], [.9, .16], [.86, .3], [.7, .28]], BLACK); }
  else if (G === 'E') { p.across([[.3, .52], [.36, .66]], BLACK); p.across([[.5, .06], [.62, .3], [.46, .44]], BLACK); mesh(.54, .08, .42); p.poly([[.68, .12], [.94, .12], [.92, .34], [.74, .3]], BLACK); circle(.8, .22, .06, LENS, CHROME, 5); }
  else if (G === 'I') { p.across([[.34, .1], [.4, .28]], BLACK); intakes(); }
  else if (G === 'N') { p.across([[.42, .1], [.48, .2]], BLACK); }
  else if (G === 'FU') { p.across([[.95, .46], [.95, .86]], BLACK, CHROME, 8); for (const v of [.58, .66, .74]) p.line([[0, v], [.45, v]], '#4a505b', 5); p.line([[0, .46], [0, .86]], CHROME, 6); p.across([[.4, .08], [.45, .24]], BLACK); }
  else if (G === 'C') { p.across([[.38, .26], [.4, .62]], BLACK, CHROME, 10); for (const v of [.34, .42, .5]) p.line([[0, v], [.38, v]], CHROME, 6); }
  else if (G === 'J') { p.across([[.46, .46], [.46, .86]], BLACK); for (const v of [.54, .62, .7, .78]) p.line([[0, v], [.44, v]], '#8a9099', 6); }
  else if (G === 'R') { p.across([[.54, .54], [.56, .84]], BLACK, '#8a9099', 7); p.line([[0, .64], [.52, .64]], CHROME, 6); p.line([[0, .74], [.52, .74]], CHROME, 6); p.across([[.55, .1], [.65, .34]], BLACK); intakes(); }
  else if (G === 'TG') { p.across([[.1, .66], [.2, .62], [.44, .66], [.4, .8], [.18, .78], [.1, .74]], BLACK, CHROME, 7); p.across([[.46, .08], [.6, .3], [.44, .42]], BLACK); intakes(); }
  else if (G === 'PE') { p.across([[.2, .2], [.36, .76]], BLACK, CHROME, 8); for (const a of [.07, .16, .25]) p.line([[a, .24], [a + .05, .72]], '#7b828d', 4); intakes(); }
  else if (G === 'TY') { p.across([[.26, .66], [.34, .74]], BLACK); p.across([[.34, .06], [.54, .2], [.4, .48], [.2, .5]], BLACK); mesh(.42, .08, .46); intakes(); }
  else if (G === 'HX') { p.across([[.32, .2], [.5, .48], [.38, .72]], BLACK, CHROME, 6); mesh(.4, .24, .68); intakes(); }
  else if (G === 'LA') { p.across([[.17, .3], [.19, .62], [.08, .8]], BLACK, CHROME, 9); for (const v of [.4, .5, .6, .7]) p.line([[0, v], [.16, v]], CHROME, 4); p.across([[.62, .5], [.66, .72]], BLACK, CHROME, 5); p.across([[.5, .08], [.58, .26]], BLACK); }
  else if (G === 'SK') { p.across([[.24, .42], [.28, .72], [.14, .86]], BLACK, CHROME, 12); for (const a of [.04, .1, .16, .22]) p.line([[a, .46], [a, .8]], '#7b828d', 4); p.across([[.5, .1], [.56, .28]], BLACK); intakes(); }
  else if (G === 'MZ') { p.across([[.18, .24], [.4, .6], [.3, .66]], BLACK); p.line([[0, .24], [.2, .24], [.44, .62]], CHROME, 9); mesh(.26, .3, .6); intakes(); }
  // headlamps
  const amber = () => p.poly(box(.87, .96, .58, .72), AMBER);
  g.shadowColor = '#05060a'; g.shadowBlur = 26;
  for (let pass = 0; pass < 2; pass++) switch (s.lamp) {
    case 'a': circle(.7, .68, .1, LENS, rim === BLACK ? CHROME : rim, 9); circle(.7, .68, .035, '#f4f7ff'); break;
    case 'b': p.across([[.94, .52], [.94, .86]], BLACK); circle(.78, .69, .068, LENS, CHROME, 6); circle(.56, .69, .068, LENS, CHROME, 6); break;
    case 'c': p.poly(box(.5, .86, .56, .82), LENS, rim, 10); amber(); break;
    case 'd': p.poly([[.42, .55], [.96, .57], [.94, .84], [.44, .84]], LENS, DARK, 10); p.poly(box(.82, .94, .59, .81), AMBER); p.line([[.6, .57], [.6, .83]], '#6d7480', 5); break;
    case 'e': p.poly([[.44, .6], [.6, .76], [.86, .9], [.97, .82], [.88, .64], [.64, .57]], LENS, DARK, 9); circle(.66, .69, .05, '#8793a8'); circle(.82, .74, .045, '#8793a8'); break;
    case 'f': p.poly([[.36, .58], [.5, .84], [.95, .86], [.93, .6], [.66, .54]], '#1c2029', CHROME, 5); circle(.77, .71, .072, DARK, LENS, 9); circle(.55, .69, .062, DARK, LENS, 9); break;
    case 'g': p.poly([[.42, .68], [.62, .8], [.95, .9], [.96, .76], [.62, .62]], DARK, CHROME, 4); p.line([[.46, .69], [.62, .76], [.93, .86]], LENS, 11); circle(.78, .74, .042, LENS); break;
    case 'h': p.poly([[.36, .72], [.95, .83], [.96, .75], [.4, .66]], DARK); p.line([[.38, .7], [.94, .8]], LENS, 10); break;
    case 'i': p.poly(box(.55, .85, .34, .45), AMBER, DARK, 6); break;
    case 'j': p.poly(box(.55, .85, .4, .5), DARK); p.line([[.58, .45], [.82, .45]], LENS, 7); break;
    case 'k': p.poly([[.5, .6], [.7, .86], [.92, .9], [.9, .68], [.66, .55]], LENS, DARK, 9); break;
    case 'l': circle(.8, .66, .078, LENS, CHROME, 7); circle(.58, .66, .078, LENS, CHROME, 7); break;
    case 'm': p.line([[.42, .66], [.66, .76], [.95, .92]], LENS, 13); p.line([[.66, .76], [.9, .62]], LENS, 11); break;
    case 'n': p.poly([[.5, .42], [.66, .72], [.82, .92], [.94, .8], [.86, .56], [.68, .4]], BLACK); p.line([[.66, .7], [.82, .88], [.9, .78]], LENS, 10); break;
    case 'o': p.poly(box(.8, .93, .32, .92), LENS, DARK, 7); p.line([[.865, .36], [.865, .88]], '#7f899c', 6); break;
    case 'p': p.poly(box(.55, .86, .52, .86), '#9aa1ab', CHROME, 8); circle(.705, .69, .085, LENS, DARK, 5); break;
    case 'q': p.line([[.44, .84], [.92, .92]], LENS, 9); p.poly([[.62, .42], [.9, .46], [.88, .66], [.66, .62]], DARK); circle(.77, .54, .048, LENS); break;
    case 'r': p.poly([[.56, .56], [.66, .82], [.84, .86], [.86, .62]], LENS, CHROME, 8); break;
    case 's': p.poly([[.56, .56], [.94, .58], [.95, .84], [.6, .86]], DARK, CHROME, 7); circle(.83, .71, .065, LENS); circle(.67, .71, .055, LENS); p.line([[.6, .8], [.92, .8]], AMBER, 6); break;
    case 't': p.poly([[.34, .7], [.66, .82], [.97, .93], [.98, .78], [.62, .66]], DARK, CHROME, 3); p.line([[.4, .71], [.95, .86]], LENS, 9); circle(.76, .76, .038, LENS); break;
    case 'u': circle(.68, .7, .125, LENS, CHROME, 11); circle(.68, .7, .05, '#9aa6ba'); break;
  }
  g.shadowBlur = 0;
  if (!s.noPlate) { const w = .26 / fr.half, h = .11 * my / 512, v = G === 'KT' || G === 'H' || G === 'T' || G === 'O' ? .0 : .2; g.fillStyle = WHITE; g.fillRect(X(w, -1), Y(v + h), w * 512, h * 512); }
}

function rear(g, s, fr) {
  const X = (a, k) => 256 + k * a * 256, Y = v => 512 - v * 512, p = pen(g, X, Y);
  const mx = 256 / fr.half, my = 512 / (fr.tailTop - fr.low);
  const circle = (a, v, r, fill, line, w) => p.oval(a, v, r * mx, r * my, fill, line, w);
  if (s.bumper === 'chrome') p.across([[.95, .18], [.95, .32]], CHROME);
  else p.across([[.82, 0], [.88, s.sporty ? .24 : .16]], s.bumper === 'black' ? '#15161a' : BLACK);
  if (s.sporty) for (const a of [.12, .3]) p.line([[a, 0], [a, .2]], '#3a3f49', 8);
  p.line([[0, .36], [.9, .36]], LINE, 4);
  switch (s.tail) {
    case '1': circle(.74, .68, .095, RED, CHROME, 8); circle(.74, .68, .035, AMBER); break;
    case '2': circle(.8, .7, .088, RED, BLACK, 9); circle(.52, .7, .088, RED, BLACK, 9); circle(.8, .7, .03, '#ff6a50'); circle(.52, .7, .03, '#ff6a50'); break;
    case '3': p.poly(box(.46, .93, .56, .8), RED, DARK, 8); p.poly(box(.82, .92, .59, .77), AMBER); p.poly(box(.48, .6, .59, .77), WHITE); break;
    case '4': p.across([[.96, .64], [.97, .8]], RED, BLACK, 9); p.line([[0, .72], [.9, .72]], '#5a0004', 5); break;
    case '5': p.poly([[.44, .68], [.45, .8], [.96, .86], [.97, .54], [.74, .55], [.72, .68]], RED, DARK, 6); p.line([[.5, .74], [.93, .77]], '#ff3040', 6); p.poly(box(.75, .93, .57, .64), WHITE); break;
    case '6': p.poly([[.36, .72], [.62, .8], [.96, .9], [.98, .72], [.66, .66]], RED, BLACK, 7); p.line([[.42, .73], [.94, .84]], '#ff3040', 6); break;
    case '7': p.poly([[.78, .46], [.97, .48], [.96, .98], [.84, .98]], RED, DARK, 7); p.poly(box(.82, .94, .6, .7), AMBER); break;
    case '8': for (const a of [.52, .66, .8]) p.poly(box(a, a + .09, .54, .84), RED, BLACK, 7); break;
    case '9': p.poly([[.45, .7], [.66, .76], [.96, .9], [.94, .62], [.7, .66]], BLACK); p.line([[.48, .71], [.7, .73], [.93, .86]], RED, 12); p.line([[.7, .73], [.9, .65]], RED, 10); break;
    case 'X': p.poly(box(.4, .95, .5, .82), RED, DARK, 8); for (const v of [.58, .66, .74]) p.line([[.42, v], [.93, v]], '#3c0004', 6); p.poly(box(.42, .52, .53, .79), WHITE); break;
    case 'T': p.across([[.95, .48], [.96, .82]], RED, BLACK, 8); for (const v of [.54, .61, .68, .75]) p.line([[0, v], [.95, v]], BLACK, 12); break;
    case 'F': p.poly([[.86, .34], [.97, .36], [.96, 1], [.9, 1]], RED, CHROME, 7); break;
    case 'O': p.oval(.72, .68, .2 * 256, .13 * 512, RED, CHROME, 7); p.oval(.72, .68, .07 * 256, .05 * 512, AMBER); break;
    case 'C': p.poly([[.56, .82], [.96, .88], [.96, .52], [.6, .56], [.62, .64], [.86, .63], [.86, .75], [.56, .74]], RED, DARK, 6); break;
    case 'B': p.across([[.98, .72], [.98, .8]], BLACK); p.line([[0, .76], [.93, .76]], RED, 9); p.poly([[.7, .72], [.96, .66], [.97, .84], [.72, .8]], RED); break;
  }
  const w = .26 / fr.half, h = .115 * my / 512, v = s.tail === '4' || s.tail === 'T' || s.tail === 'B' ? .4 : .5;
  g.fillStyle = YELLOW; g.fillRect(X(w, -1), Y(v + h), w * 512, h * 512);
}

function top(g, s, fr, info, low) {
  // here v runs from the nose (0) to the tail (1)
  const X = (a, k) => 256 + k * a * 256, Y = f => 512 - f * 512, p = pen(g, X, Y);
  const mx = 256 / fr.half, mz = 512 / fr.len;
  const oval = (a, f, rx, rz, fill, line, w) => p.oval(a, f, rx * mx, rz * mz, fill, line, w);
  const { cowlF, cRear } = info, nose = .035;
  // bonnet and boot shut lines
  if (!s.noBonnet) p.line([[.62, nose + .02], [.74, cowlF - .03]], LINE, 4);
  if (cRear < .9) p.line([[0, cRear + .03], [.7, cRear + .03], [.72, .97]], LINE, 4);
  if (s.stripes) { p.poly(box(.06, .17, 0, 1), WHITE); }
  // headlamps that sit on top of the wing
  switch (s.lamp) {
    case 'j': oval(.69, .085, .12, .16, LENS, CHROME, 8); oval(.69, .085, .045, .06, '#8d9ab0'); break;
    case 'k': p.poly([[.5, .025], [.66, .012], [.86, .06], [.84, .15], [.66, .12]], LENS, DARK, 8); oval(.68, .07, .05, .07, '#8d9ab0'); break;
    case 'r': oval(.66, .08, .1, .2, LENS, CHROME, 8); break;
    case 'i': p.poly(box(.42, .8, .07, .15), null, BLACK, 6); break;
    case 'm': p.line([[.45, .1], [.66, .075], [.9, .03]], LENS, 13); p.line([[.66, .075], [.86, .11]], LENS, 9); break;
    case 'n': p.poly([[.5, .02], [.8, .02], [.9, .1], [.76, .15], [.6, .09]], BLACK); p.line([[.56, .04], [.78, .08], [.86, .12]], LENS, 9); break;
    case 'g': case 't': if (low) { p.poly([[.45, .03], [.86, .045], [.9, .14], [.72, .11]], DARK, CHROME, 4); p.line([[.5, .04], [.82, .09]], LENS, 9); } break;
    case 'h': if (low) p.line([[.45, .045], [.86, .1]], LENS, 10); break;
    case 'e': if (low) p.poly([[.48, .03], [.74, .025], [.88, .11], [.7, .12]], LENS, DARK, 7); break;
    case 'a': case 'u': if (low) oval(.68, .07, .1, .14, LENS, CHROME, 7); break;
  }
  const v = s.vent, z0 = Math.max(.07, cowlF * .3), z1 = Math.max(z0 + .06, cowlF * .75);
  if (v === 'vs') p.across([[.26, z1 - .035], [.3, z1]], BLACK);
  if (v === 'vt') p.poly([[.2, z0], [.46, z0 + .02], [.4, z1], [.24, z1]], BLACK);
  if (v === 'vl') for (let k = 0; k < 4; k++) p.poly(box(.14, .56, z0 + k * .032, z0 + k * .032 + .016), BLACK);
  if (v === 'vn') p.poly([[.32, z0], [.46, z1], [.2, z1]], BLACK);
  if (v === 'v3') { p.poly(box(.18, .36, .05, .085), BLACK); g.fillStyle = BLACK; g.fillRect(256 - .09 * 256, Y(.085), .18 * 256, .035 * 512); }
  if (v === 'vf') p.poly([[.14, .05], [.52, .09], [.6, .19], [.34, .2], [.2, .14]], BLACK, '#2b2f38', 6);
  if (v === 'vp') p.line([[.28, z0], [.34, cowlF - .03]], 'rgba(0,0,0,.35)', 14);
  // engine cover behind the cabin
  if (s.engine) { p.across([[.34, s.engine[0]], [.3, s.engine[1]]], DARK); for (let f = s.engine[0] + .025; f < s.engine[1]; f += .035) p.line([[0, f], [.3, f]], BLACK, 8); }
  if (s.pickup) p.across([[.84, .63], [.84, .96]], '#202329', BLACK, 8);
  if (s.sunroof) p.across([[.34, (cowlF + cRear) / 2 - .02], [.34, (cowlF + cRear) / 2 + .08]], DARK);
}

function side(g, s, fr, info) {
  const X = f => f * 512, Y = v => 512 - v * 512, H = fr.height;
  const { F, axF, axR, arch, cowlF, bPillar, re, fender, open } = info;
  const poly = (pts, fill, line, w) => { g.beginPath(); pts.forEach(([f, v], i) => g[i ? 'lineTo' : 'moveTo'](X(f), Y(v))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = w || 5; g.stroke(); } };
  const line = (pts, colour, w) => { g.beginPath(); pts.forEach(([f, v], i) => g[i ? 'lineTo' : 'moveTo'](X(f), Y(v))); g.strokeStyle = colour; g.lineWidth = w; g.stroke(); };
  const belt = f => fender(f) / H, sill = fr.low / H;
  const fa = F(axF) , ra = F(axR), aw = arch / fr.len;
  const d0 = Math.max(fa + aw + .015, cowlF - .03), dEnd = ra - aw - .012;
  const four = s.doors === 4;
  const d1 = four ? bPillar : Math.min(dEnd, Math.max(bPillar + .04, d0 + .27));
  const door = (a, b) => { line([[a, belt(a) - .02], [a - .008, sill + .12], [a + .012, sill + .05], [b - .012, sill + .05], [b, sill + .12], [b, belt(b) - .02]], LINE, 3.5); const h = b - .045; poly([[h, belt(h) - .1], [h + .03, belt(h) - .1], [h + .03, belt(h) - .075], [h, belt(h) - .075]], s.chrome ? CHROME : 'rgba(10,10,14,.8)'); };
  if (!s.noDoors) { door(d0, d1); if (four) door(d1, Math.max(d1 + .08, Math.min(dEnd + .045, re + .02))); }
  // lower trim
  if (s.clad) poly([[0, 0], [1, 0], [1, sill + .11], [0, sill + .11]], '#17181c');
  else if (s.sporty) poly([[fa, 0], [ra, 0], [ra, sill + .05], [fa, sill + .05]], BLACK);
  if (s.chrome) line([[.02, sill + .2], [.98, sill + .2]], CHROME, 5);
  if (s.stripes) line([[fa + aw, sill + .1], [ra - aw, sill + .1]], WHITE, 10);
  if (s.rub) line([[.03, sill + .22], [.97, sill + .22]], '#14151a', 9);
  const back = ra - aw - .012, rb = belt(back);
  switch (s.side) {
    case 'si': poly([[back - .11, sill + .24], [back, sill + .14], [back + .02, rb - .09], [back - .05, rb - .07]], BLACK, DARK, 6); break;
    case 'sb': poly([[back - .115, sill + .08], [back + .015, sill + .08], [back + .075, rb + .18], [back - .05, rb + .22]], '#2b2f37', '#0c0d10', 8); poly([[back - .03, sill + .2], [back - .002, sill + .2], [back + .03, rb - .06], [back + .002, rb - .05]], BLACK); break;
    case 'st': for (let k = 0; k < 5; k++) poly([[d0 + .12, sill + .2 + k * .07], [back + .02, sill + .2 + k * .07], [back + .02, sill + .235 + k * .07], [d0 + .14 + k * .012, sill + .235 + k * .07]], BLACK); break;
    case 'sg': { const z = fa + aw + .012; for (let k = 0; k < 3; k++) line([[z + k * .014, sill + .28], [z + k * .014 + .01, belt(z) - .2]], BLACK, 4); break; }
    case 'sc': g.beginPath(); g.moveTo(X(re + .05), Y(belt(re) + .26)); g.bezierCurveTo(X(d0 + .08), Y(belt(d0) + .12), X(d0 + .1), Y(sill + .1), X(back), Y(sill + .12)); g.strokeStyle = '#dfe3ea'; g.lineWidth = 13; g.stroke(); break;
    case 'sd': poly([[back - .09, rb - .14], [back + .02, rb - .04], [back + .02, rb - .14]], BLACK); poly([[back - .06, sill + .12], [back + .01, sill + .12], [back + .01, sill + .26]], BLACK); break;
    case 'sn': poly([[back - .14, sill + .34], [back, sill + .22], [back, sill + .42]], BLACK); break;
    case 'sl': poly([[fa + aw + .01, sill + .1], [back, sill + .28], [back, sill + .36], [fa + aw + .01, sill + .2]], 'rgba(0,0,0,.4)'); break;
  }
  if (!open) { const fuel = ra + .015; g.beginPath(); g.arc(X(fuel), Y(belt(fuel) - .09), 9, 0, 7); g.strokeStyle = LINE; g.lineWidth = 3; g.stroke(); }
}
