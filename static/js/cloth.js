// Schematic in-browser blanket simulator (position-based dynamics).
// Not the paper's FEM simulator or learned dynamics model: it only illustrates
// the task, the grasp-and-release action, coverage and the entropy measure.
// Frame: metres; x across the bed (-0.44..0.44), y head (-1.05) to foot (1.05), z up from the mattress.

export const BED = { hx: 0.44, hy: 1.05 };

// ---------------------------------------------------------------- body
// Capsules: [x0,y0,x1,y1,radius,part]; "right" is x < 0.
const CAPS = [
  [0, -0.88, 0, -0.84, 0.085, 'head'],
  [0, -0.66, 0, -0.30, 0.165, 'chest'],
  [0, -0.30, 0, 0.04, 0.15, 'abdomen'],
  [-0.215, -0.62, -0.245, -0.34, 0.048, 'r_upperarm'],
  [-0.245, -0.34, -0.255, -0.08, 0.042, 'r_forearm'],
  [-0.255, -0.08, -0.255, -0.01, 0.038, 'r_hand'],
  [0.215, -0.62, 0.245, -0.34, 0.048, 'l_upperarm'],
  [0.245, -0.34, 0.255, -0.08, 0.042, 'l_forearm'],
  [0.255, -0.08, 0.255, -0.01, 0.038, 'l_hand'],
  [-0.09, 0.04, -0.11, 0.47, 0.082, 'r_thigh'],
  [-0.11, 0.47, -0.12, 0.86, 0.058, 'r_shin'],
  [-0.12, 0.86, -0.12, 0.94, 0.045, 'r_foot'],
  [0.09, 0.04, 0.11, 0.47, 0.082, 'l_thigh'],
  [0.11, 0.47, 0.12, 0.86, 0.058, 'l_shin'],
  [0.12, 0.86, 0.12, 0.94, 0.045, 'l_foot'],
];
export const CAPSULES = CAPS;

export const TARGETS = {
  'Right arm': ['r_upperarm', 'r_forearm', 'r_hand'],
  'Right lower leg': ['r_shin', 'r_foot'],
  'Right leg': ['r_thigh', 'r_shin', 'r_foot'],
  'Left arm': ['l_upperarm', 'l_forearm', 'l_hand'],
  'Left lower leg': ['l_shin', 'l_foot'],
  'Left leg': ['l_thigh', 'l_shin', 'l_foot'],
  'Both lower legs': ['r_shin', 'r_foot', 'l_shin', 'l_foot'],
  'Upper body': ['chest', 'abdomen', 'r_upperarm', 'r_forearm', 'r_hand', 'l_upperarm', 'l_forearm', 'l_hand'],
  'Lower body': ['r_thigh', 'r_shin', 'r_foot', 'l_thigh', 'l_shin', 'l_foot'],
  'Entire body': ['chest', 'abdomen', 'r_upperarm', 'r_forearm', 'r_hand', 'l_upperarm', 'l_forearm', 'l_hand',
                  'r_thigh', 'r_shin', 'r_foot', 'l_thigh', 'l_shin', 'l_foot'],
};

function segDist(px, py, c) {
  const [x0, y0, x1, y1] = c; const dx = x1 - x0, dy = y1 - y0;
  const L = dx * dx + dy * dy; let t = L > 0 ? ((px - x0) * dx + (py - y0) * dy) / L : 0;
  t = Math.max(0, Math.min(1, t)); const qx = x0 + t * dx - px, qy = y0 + t * dy - py;
  return Math.sqrt(qx * qx + qy * qy);
}

// height field at 1 cm
const HF = { res: 0.01, nx: 0, ny: 0, h: null };
(function buildHF() {
  HF.nx = Math.round(2 * BED.hx / HF.res) + 1; HF.ny = Math.round(2 * BED.hy / HF.res) + 1;
  HF.h = new Float32Array(HF.nx * HF.ny);
  for (let j = 0; j < HF.ny; j++) for (let i = 0; i < HF.nx; i++) {
    const x = -BED.hx + i * HF.res, y = -BED.hy + j * HF.res; let h = 0;
    for (const c of CAPS) {
      const d = segDist(x, y, c), r = c[4];
      if (d < r) { const flat = (c[5] === 'chest' || c[5] === 'abdomen') ? 0.62 : 0.95; h = Math.max(h, (r + Math.sqrt(r * r - d * d)) * flat); }
    }
    HF.h[j * HF.nx + i] = h;
  }
})();
export function bodyHeight(x, y) {
  if (Math.abs(x) > BED.hx || Math.abs(y) > BED.hy) return -0.55;
  const fi = (x + BED.hx) / HF.res, fj = (y + BED.hy) / HF.res;
  const i = Math.min(HF.nx - 2, Math.max(0, Math.floor(fi))), j = Math.min(HF.ny - 2, Math.max(0, Math.floor(fj)));
  const u = fi - i, v = fj - j, k = j * HF.nx + i;
  return HF.h[k] * (1 - u) * (1 - v) + HF.h[k + 1] * u * (1 - v) + HF.h[k + HF.nx] * (1 - u) * v + HF.h[k + HF.nx + 1] * u * v;
}

// body points: uniform 3.2 cm grid inside capsules
export const BODY_POINTS = (() => {
  const pts = []; const s = 0.032;
  for (let y = -BED.hy; y <= BED.hy; y += s) for (let x = -BED.hx; x <= BED.hx; x += s) {
    let best = null, bd = 1e9;
    for (const c of CAPS) { const d = segDist(x, y, c) / c[4]; if (d < 1 && d < bd) { bd = d; best = c[5]; } }
    if (best) pts.push({ x, y, z: bodyHeight(x, y), part: best });
  }
  return pts;
})();

// ---------------------------------------------------------------- cloth
export function createSim() {
  const NX = 26, NY = 35, W = 1.25, L = 1.7, Y0 = -0.75;
  const n = NX * NY;
  const p = new Float32Array(n * 3), q = new Float32Array(n * 3), v = new Float32Array(n * 3);
  const sx = W / (NX - 1), sy = L / (NY - 1);
  const cons = []; // [i, j, rest, stiffness]
  const id = (i, j) => j * NX + i;
  function reset() {
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const k = id(i, j) * 3; p[k] = -W / 2 + i * sx; p[k + 1] = Y0 + j * sy; p[k + 2] = 0.32; v[k] = v[k + 1] = v[k + 2] = 0;
    }
    sim.grip = null; sim.time = 0;
    for (let s = 0; s < 260; s++) step(1 / 60);
    for (let k = 0; k < v.length; k++) v[k] = 0;
  }
  const add = (a, b, st) => {
    const dx = p[a * 3] - p[b * 3], dy = p[a * 3 + 1] - p[b * 3 + 1];
    cons.push([a, b, 0, st]);
  };
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    if (i < NX - 1) cons.push([id(i, j), id(i + 1, j), sx, 1]);
    if (j < NY - 1) cons.push([id(i, j), id(i, j + 1), sy, 1]);
    if (i < NX - 1 && j < NY - 1) { const dg = Math.hypot(sx, sy); cons.push([id(i, j), id(i + 1, j + 1), dg, 0.7]); cons.push([id(i + 1, j), id(i, j + 1), dg, 0.7]); }
    if (i < NX - 2) cons.push([id(i, j), id(i + 2, j), 2 * sx, 0.06]);
    if (j < NY - 2) cons.push([id(i, j), id(i, j + 2), 2 * sy, 0.06]);
  }
  const tris = [];
  for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) {
    tris.push([id(i, j), id(i + 1, j), id(i + 1, j + 1)]); tris.push([id(i, j), id(i + 1, j + 1), id(i, j + 1)]);
  }
  // spatial hash for self-repulsion
  const R = 0.038, cell = R, hash = new Map();
  function selfCollide() {
    hash.clear();
    for (let a = 0; a < n; a++) {
      const key = (Math.floor(q[a * 3] / cell) + 512) * 4096 + (Math.floor(q[a * 3 + 1] / cell) + 512);
      let b = hash.get(key); if (!b) hash.set(key, b = []); b.push(a);
    }
    for (let a = 0; a < n; a++) {
      const ci = Math.floor(q[a * 3] / cell) + 512, cj = Math.floor(q[a * 3 + 1] / cell) + 512;
      const ia = a % NX, ja = (a / NX) | 0;
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
        const bucket = hash.get((ci + di) * 4096 + cj + dj); if (!bucket) continue;
        for (const b of bucket) {
          if (b <= a) continue;
          const ib = b % NX, jb = (b / NX) | 0;
          if (Math.abs(ia - ib) <= 2 && Math.abs(ja - jb) <= 2) continue;
          const dx = q[b * 3] - q[a * 3], dy = q[b * 3 + 1] - q[a * 3 + 1], dz = q[b * 3 + 2] - q[a * 3 + 2];
          const d2 = dx * dx + dy * dy + dz * dz; if (d2 >= R * R || d2 < 1e-12) continue;
          const d = Math.sqrt(d2), c = (R - d) / d * 0.5;
          // mostly separate vertically so layers stack
          const wz = 1.0;
          q[a * 3] -= dx * c * 0.3; q[a * 3 + 1] -= dy * c * 0.3; q[a * 3 + 2] -= dz * c * wz;
          q[b * 3] += dx * c * 0.3; q[b * 3 + 1] += dy * c * 0.3; q[b * 3 + 2] += dz * c * wz;
        }
      }
    }
  }
  function collide(k, fric) {
    const x = q[k], y = q[k + 1]; const h = bodyHeight(x, y) + 0.008;
    if (q[k + 2] < h) {
      q[k + 2] = h;
      // friction: pull back part of the tangential motion
      q[k] = p[k] + (q[k] - p[k]) * fric; q[k + 1] = p[k + 1] + (q[k + 1] - p[k + 1]) * fric;
    }
    // keep hanging cloth outside the mattress footprint
    if (q[k + 2] < 0 && Math.abs(x) <= BED.hx + 0.005 && Math.abs(y) <= BED.hy + 0.005) {
      const ex = BED.hx + 0.012 - Math.abs(x), ey = BED.hy + 0.012 - Math.abs(y);
      if (ex < ey) q[k] = Math.sign(x || 1) * (BED.hx + 0.012); else q[k + 1] = Math.sign(y || 1) * (BED.hy + 0.012);
    }
  }
  function step(dt) {
    const sub = 3, h = dt / sub;
    for (let s = 0; s < sub; s++) {
      for (let a = 0; a < n; a++) {
        const k = a * 3;
        v[k + 2] -= 9.81 * h;
        q[k] = p[k] + v[k] * h; q[k + 1] = p[k + 1] + v[k + 1] * h; q[k + 2] = p[k + 2] + v[k + 2] * h;
      }
      const g = sim.grip;
      for (let it = 0; it < 4; it++) {
        for (const c of cons) {
          const a = c[0] * 3, b = c[1] * 3;
          const dx = q[b] - q[a], dy = q[b + 1] - q[a + 1], dz = q[b + 2] - q[a + 2];
          const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9;
          let diff = (d - c[2]) / d * 0.5 * c[3];
          if (c[3] < 0.5 && d < c[2]) diff *= 0.15;   // bending resists stretch more than compression
          let wa = 1, wb = 1;
          if (g) { if (c[0] === g.idx) { wa = 0; wb = 2; } else if (c[1] === g.idx) { wb = 0; wa = 2; } }
          q[a] += dx * diff * wa; q[a + 1] += dy * diff * wa; q[a + 2] += dz * diff * wa;
          q[b] -= dx * diff * wb; q[b + 1] -= dy * diff * wb; q[b + 2] -= dz * diff * wb;
        }
        if (g) { const k = g.idx * 3; q[k] = g.x; q[k + 1] = g.y; q[k + 2] = g.z; }
        for (let a = 0; a < n; a++) if (!g || a !== g.idx) collide(a * 3, 0.35);
      }
      selfCollide();
      for (let a = 0; a < n; a++) if (!g || a !== g.idx) collide(a * 3, 0.5);
      for (let k = 0; k < n * 3; k++) { v[k] = (q[k] - p[k]) / h * 0.985; p[k] = q[k]; }
    }
    sim.time += dt;
  }
  const sim = { NX, NY, n, p, tris, step, reset, grip: null, time: 0 };
  reset();
  return sim;
}

// ---------------------------------------------------------------- actions
// Linear grasp-and-release like the paper: grasp the top-most layer near the grasp point,
// lift, translate in the bed plane, lower near the release point, let go.
export function planAction(sim, gx, gy, rx, ry, task) {
  let best = -1, bz = -1e9;
  for (let a = 0; a < sim.n; a++) {
    const dx = sim.p[a * 3] - gx, dy = sim.p[a * 3 + 1] - gy;
    if (dx * dx + dy * dy < 0.07 * 0.07 && sim.p[a * 3 + 2] > bz) { bz = sim.p[a * 3 + 2]; best = a; }
  }
  if (best < 0) return null;
  const z0 = sim.p[best * 3 + 2];
  const dist = Math.hypot(rx - gx, ry - gy), speed = 0.45;
  return { idx: best, gx, gy, rx, ry, task, z0, t: 0, lift: 0.5, move: Math.max(0.6, dist / speed), lower: 0.4, settle: 1.6, done: false };
}

export function advanceAction(sim, act, dt) {
  act.t += dt; const { lift, move, lower } = act; const t = act.t;
  const clear = (x, y) => act.task === 'recover' ? 0.40 : Math.max(0.05, bodyHeight(x, y) + 0.055);
  let x, y, z;
  if (t < lift) { const u = t / lift; x = act.gx; y = act.gy; z = act.z0 + (clear(x, y) - act.z0) * u; }
  else if (t < lift + move) {
    const u = (t - lift) / move, e = u * u * (3 - 2 * u); x = act.gx + (act.rx - act.gx) * e; y = act.gy + (act.ry - act.gy) * e; z = clear(x, y);
  } else if (t < lift + move + lower) {
    const u = (t - lift - move) / lower; x = act.rx; y = act.ry; const zz = clear(x, y), zr = Math.max(0.05, bodyHeight(x, y) + 0.05);
    z = act.task === 'recover' ? zz : zz + (zr - zz) * u;
  } else { sim.grip = null; act.releasedAt = act.releasedAt ?? t; if (t > lift + move + lower + act.settle) act.done = true; return; }
  sim.grip = { idx: act.idx, x, y, z };
}

// ---------------------------------------------------------------- metrics
// Body point coverage: rasterize cloth triangles on a 1.5 cm grid (cloth above the body point).
export function coverage(sim) {
  const res = 0.015, ox = -0.75, oy = -1.25, nx = 100, ny = 167;
  const top = new Float32Array(nx * ny).fill(-1);
  const P = sim.p;
  for (const t of sim.tris) {
    const ax = P[t[0] * 3], ay = P[t[0] * 3 + 1], az = P[t[0] * 3 + 2];
    const bx = P[t[1] * 3], by = P[t[1] * 3 + 1], bz = P[t[1] * 3 + 2];
    const cx = P[t[2] * 3], cy = P[t[2] * 3 + 1], cz = P[t[2] * 3 + 2];
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx, cx) - ox) / res)), i1 = Math.min(nx - 1, Math.ceil((Math.max(ax, bx, cx) - ox) / res));
    const j0 = Math.max(0, Math.floor((Math.min(ay, by, cy) - oy) / res)), j1 = Math.min(ny - 1, Math.ceil((Math.max(ay, by, cy) - oy) / res));
    const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(den) < 1e-10) continue;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const px = ox + (i + .5) * res, py = oy + (j + .5) * res;
      const l1 = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / den, l2 = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / den, l3 = 1 - l1 - l2;
      if (l1 < -0.02 || l2 < -0.02 || l3 < -0.02) continue;
      const z = l1 * az + l2 * bz + l3 * cz; const k = j * nx + i; if (z > top[k]) top[k] = z;
    }
  }
  return BODY_POINTS.map(b => {
    const i = Math.floor((b.x - ox) / res), j = Math.floor((b.y - oy) / res); const z = top[j * nx + i];
    return z > b.z - 0.01 && z > -0.5;
  });
}

// Normalized Shannon entropy of the cloth points on a 5 cm occupancy grid (paper Eq. for O_ent),
// over the bounds of the points with one cell of padding.
export function entropy(sim) {
  const P = sim.p; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let a = 0; a < sim.n; a++) { x0 = Math.min(x0, P[a * 3]); x1 = Math.max(x1, P[a * 3]); y0 = Math.min(y0, P[a * 3 + 1]); y1 = Math.max(y1, P[a * 3 + 1]); }
  const s = 0.05; x0 -= s; y0 -= s; const nx = Math.ceil((x1 + s - x0) / s), ny = Math.ceil((y1 + s - y0) / s);
  const cnt = new Map();
  for (let a = 0; a < sim.n; a++) { const k = Math.floor((P[a * 3] - x0) / s) * 10000 + Math.floor((P[a * 3 + 1] - y0) / s); cnt.set(k, (cnt.get(k) || 0) + 1); }
  let H = 0; for (const c of cnt.values()) { const p = c / sim.n; H -= p * Math.log(p); }
  return H / Math.log(nx * ny);
}

// Weighted F1 from the paper (Sec. IV-A).
export function f1Uncover(cov, target) {
  const parts = new Set(TARGETS[target]); let tp = 0, fn = 0, rho = 0, nt = 0;
  BODY_POINTS.forEach((b, i) => {
    if (b.part === 'head') return;
    if (parts.has(b.part)) { nt++; if (!cov[i]) tp++; else fn++; }
    else if (!cov[i]) rho++;
  });
  const w = nt / BODY_POINTS.length; let fp = 0; for (let i = 1; i <= rho; i++) fp += Math.min(w * i, 1);
  return tp / (tp + 0.5 * (fp + fn) || 1);
}
export function f1Recover(covBefore, cov) {
  let tp = 0, fn = 0, rho = 0, nu = 0;
  BODY_POINTS.forEach((b, i) => {
    if (b.part === 'head') return;
    if (!covBefore[i]) { nu++; if (cov[i]) tp++; else fn++; }
    else if (!cov[i]) rho++;
  });
  const w = nu / BODY_POINTS.length; let fp = 0; for (let i = 1; i <= rho; i++) fp += Math.min(w * i, 1);
  return nu ? tp / (tp + 0.5 * (fp + fn)) : 1;
}
