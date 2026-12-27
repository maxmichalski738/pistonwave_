// How the cars move across the road. Speeds and finishing order come from race.js; this works out
// each car's path: off the grid, onto the racing line, and weaving through traffic where there is some.
// Rivals are ghosts, so the cars racing each other pass straight through one another.
const DT = 1 / 30;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const SPREAD = [0, -.8, .8, -1.4, 1.4];
const LANES = [-5.25, -1.75, 1.75, 5.25];

// distance(i, t) -> metres travelled. line(d) -> racing line offset there.
export function choreograph({ count, duration, distance, line, lanes, limit, traffic = [], trafficSpeed = 0, length = 1 }) {
  const steps = Math.ceil(duration / DT) + 1, out = Array.from({ length: count }, () => new Float32Array(steps));
  const off = lanes.slice(0, count), vel = new Array(count).fill(0), lane = off.slice();
  const road = traffic.length > 0;
  for (let k = 0; k < steps; k++) {
    const t = k * DT;
    for (let i = 0; i < count; i++) {
      const d = distance(i, t), v = (distance(i, t + .2) - d) / .2;
      let target;
      if (road) {
        // how far ahead the next vehicle is in each lane
        const closing = Math.max(0, v - trafficSpeed), window = closing * 2 + 20;
        const gap = LANES.map(() => 1e9);
        for (const c of traffic) {
          let rel = (c.d + trafficSpeed * t - d) % length;
          if (rel < -length / 2) rel += length; if (rel > length / 2) rel -= length;
          const tail = c.kind === 'lorry' ? 11 : 7;
          if (rel > -tail) { const n = LANES.indexOf(c.off); gap[n] = Math.min(gap[n], Math.max(0, rel)); }
        }
        const now = LANES.reduce((b, x, n) => Math.abs(x - lane[i]) < Math.abs(LANES[b] - lane[i]) ? n : b, 0);
        if (d > 25 && (Math.abs(LANES[now] - lane[i]) > .1 || gap[now] < window)) {
          let best = now, score = -1e9;
          LANES.forEach((x, n) => {
            const s = Math.min(gap[n], window * 1.5) - Math.abs(x - off[i]) * 3.5;
            if (s > score) { score = s; best = n; }
          });
          lane[i] = LANES[best];
        }
        target = lane[i];
      } else {
        const join = ease((d - 15) / 110);                 // leave the grid and feed into the racing line
        target = lanes[i] * (1 - join) + (line(d + clamp(v * .25, 2, 14)) + SPREAD[i % 5] * (limit > 3 ? 1 : .45)) * join;
      }
      target = clamp(target, -limit, limit);
      // steered like a real car: it builds up sideways movement and settles it, never jumps
      const strength = road ? 11 : 7;
      const acc = clamp((target - off[i]) * (road ? 10 : 7) - vel[i] * (road ? 5.6 : 4.6), -strength, strength);
      const fastest = Math.max(1, v * (road ? .2 : .16));
      vel[i] = clamp(vel[i] + acc * DT, -fastest, fastest);
      off[i] = clamp(off[i] + vel[i] * DT, -limit - .4, limit + .4);
      out[i][k] = off[i];
    }
  }
  // smooth the recorded paths so there is no twitching
  const smoothed = out.map(a => a.map((_, k) => { let s = 0, n = 0; for (let j = -6; j <= 6; j++) { const m = k + j; if (m >= 0 && m < a.length) { const w = 7 - Math.abs(j); s += a[m] * w; n += w; } } return s / n; }));
  return (i, t) => {
    const a = smoothed[i], f = clamp(t / DT, 0, a.length - 1.001), k = f | 0;
    return a[k] + (a[k + 1] - a[k]) * (f - k);
  };
}
