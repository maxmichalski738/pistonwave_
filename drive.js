// How the cars move across the road. Speeds and finishing order come from race.js;
// this works out each car's path: off the grid, onto the racing line, and round each other.
const DT = 1 / 30, GAP = 2.25, LONG = 5.2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

// runs: one per car. distance(i, t) -> metres travelled. line(d) -> racing line offset there.
export function choreograph({ count, duration, distance, line, lanes, limit }) {
  const steps = Math.ceil(duration / DT) + 1, out = Array.from({ length: count }, () => new Float32Array(steps));
  const off = lanes.slice(0, count), vel = new Array(count).fill(0), side = new Array(count).fill(0);
  for (let k = 0; k < steps; k++) {
    const t = k * DT, d = [], v = [];
    for (let i = 0; i < count; i++) { d[i] = distance(i, t); v[i] = (distance(i, t + .2) - d[i]) / .2; }
    const want = d.map((di, i) => {
      // leave the grid in your own lane and feed into the racing line
      const join = ease((di - 15) / 130);
      return lanes[i] * (1 - join) + line(di + clamp(v[i] * .25, 2, 14)) * join;
    });
    // is anyone alongside, or about to be? agree which side each car takes, and stick to it
    for (let i = 0; i < count; i++) for (let j = i + 1; j < count; j++) {
      const now = d[i] - d[j], soon = now + (v[i] - v[j]) * 1.6;
      const close = Math.abs(now) < LONG || Math.abs(soon) < LONG || now * soon < 0;
      if (!close || Math.abs(want[i] - want[j]) >= GAP && Math.abs(off[i] - off[j]) >= GAP) continue;
      const dir = Math.abs(off[i] - off[j]) > .3 ? Math.sign(off[i] - off[j]) : (i < j ? -1 : 1);
      const short = GAP - (want[i] - want[j]) * dir;
      if (short <= 0) continue;
      const behind = now < 0 ? i : j, share = behind === i ? .8 : .2;    // the car behind does most of the moving
      want[i] += dir * short * share; want[j] -= dir * short * (1 - share);
    }
    for (let i = 0; i < count; i++) {
      const target = clamp(want[i], -limit, limit);
      // steered like a real car: it builds up sideways movement and settles it, never jumps
      const acc = clamp((target - off[i]) * 7 - vel[i] * 4.6, -7, 7);
      vel[i] = clamp(vel[i] + acc * DT, -Math.max(1, v[i] * .16), Math.max(1, v[i] * .16));
      off[i] = clamp(off[i] + vel[i] * DT, -limit - .4, limit + .4);
    }
    // never let two bodies overlap
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i < count; i++) for (let j = i + 1; j < count; j++) {
      const gap = Math.abs(d[i] - d[j]), dx = off[i] - off[j];
      if (gap >= LONG || Math.abs(dx) >= 2.05) continue;
      const push = (2.05 - Math.abs(dx)) * (1 - ease((gap - 3.8) / 1.4)) / 2, s = Math.sign(dx) || (i < j ? -1 : 1);
      off[i] += s * push; off[j] -= s * push;
      if (off[i] > limit + .4) { off[j] -= off[i] - limit - .4; off[i] = limit + .4; }
      if (off[i] < -limit - .4) { off[j] += -limit - .4 - off[i]; off[i] = -limit - .4; }
    }
    for (let i = 0; i < count; i++) out[i][k] = off[i];
  }
  // smooth the recorded paths so there is no twitching
  const smoothed = out.map(a => a.map((_, k) => { let s = 0, n = 0; for (let j = -6; j <= 6; j++) { const m = k + j; if (m >= 0 && m < a.length) { const w = 7 - Math.abs(j); s += a[m] * w; n += w; } } return s / n; }));
  return (i, t) => {
    const a = smoothed[i], f = clamp(t / DT, 0, a.length - 1.001), k = f | 0;
    return a[k] + (a[k + 1] - a[k]) * (f - k);
  };
}
