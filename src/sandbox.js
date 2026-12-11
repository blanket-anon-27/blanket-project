import { createSim, planAction, advanceAction, coverage, entropy, f1Uncover, f1Recover, BODY_POINTS, CAPSULES, TARGETS, BED, bodyHeight } from './cloth.js';

const $ = (s, r = document) => r.querySelector(s);

export function mountSandbox(root) {
  const canvas = $('canvas', root), ctx = canvas.getContext('2d');
  const out = { H: $('[data-out=H]', root), fu: $('[data-out=fu]', root), fr: $('[data-out=fr]', root), hint: $('[data-out=hint]', root) };
  const targetSel = $('[data-target]', root);
  Object.keys(TARGETS).forEach(t => { const o = document.createElement('option'); o.textContent = t; targetSel.append(o); });
  targetSel.value = 'Both lower legs';
  const sim = createSim();
  let stage = 'uncover', act = null, drag = null, covU = null, cov = coverage(sim), H = entropy(sim), lastMetric = 0;
  let fu = null, fr = null, showPts = true, vertical = false;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- view transform: head on the right (landscape) or on top (portrait)
  let S = 300, cx = 0, cy = 0, dpr = 1;
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    vertical = h > w;
    const along = 2 * BED.hy + 0.45, across = 2 * BED.hx + 0.62;
    S = vertical ? Math.min(h / along, w / across) : Math.min(w / along, h / across);
    cx = w / 2; cy = h / 2;
  }
  const toS = (x, y) => vertical ? [cx + x * S, cy + y * S] : [cx - y * S, cy + x * S];
  const toW = (sx, sy) => vertical ? [(sx - cx) / S, (sy - cy) / S] : [(sy - cy) / S, -(sx - cx) / S];

  function capsule(c, fill) {
    const [a, b] = [toS(c[0], c[1]), toS(c[2], c[3])];
    ctx.lineCap = 'round'; ctx.strokeStyle = fill; ctx.lineWidth = 2 * c[4] * S;
    ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
  }

  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    // bed frame + mattress
    const m0 = toS(-BED.hx, -BED.hy), m1 = toS(BED.hx, BED.hy);
    const rx = Math.min(m0[0], m1[0]), ry = Math.min(m0[1], m1[1]), rw = Math.abs(m1[0] - m0[0]), rh = Math.abs(m1[1] - m0[1]);
    ctx.fillStyle = '#e9edee'; roundRect(rx - 10, ry - 10, rw + 20, rh + 20, 18); ctx.fill();
    ctx.fillStyle = '#ffffff'; roundRect(rx, ry, rw, rh, 12); ctx.fill();
    // pillow
    const pl = toS(-0.3, -1.0), pr = toS(0.3, -0.74);
    ctx.fillStyle = '#f3f5f5'; roundRect(Math.min(pl[0], pr[0]), Math.min(pl[1], pr[1]), Math.abs(pr[0] - pl[0]), Math.abs(pr[1] - pl[1]), 14); ctx.fill();
    // body
    const parts = new Set(TARGETS[targetSel.value]);
    for (const c of CAPSULES) capsule(c, '#d8c3ad');
    for (const c of CAPSULES) if (parts.has(c[5])) capsule([c[0], c[1], c[2], c[3], c[4] * 0.55, c[5]], '#e3a36a');
    // cloth: painter's order by height
    const P = sim.p, tris = sim.tris.map(t => [t, (P[t[0] * 3 + 2] + P[t[1] * 3 + 2] + P[t[2] * 3 + 2]) / 3]);
    tris.sort((a, b) => a[1] - b[1]);
    for (const [t] of tris) {
      const A = [P[t[0] * 3], P[t[0] * 3 + 1], P[t[0] * 3 + 2]], B = [P[t[1] * 3], P[t[1] * 3 + 1], P[t[1] * 3 + 2]], C = [P[t[2] * 3], P[t[2] * 3 + 1], P[t[2] * 3 + 2]];
      const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl; if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
      const lam = Math.max(0, 0.35 * nx - 0.45 * ny + 0.82 * nz);
      const zt = Math.max(0, Math.min(1, (A[2] + B[2] + C[2]) / 3 / 0.3));
      const k = 0.52 + 0.48 * lam + 0.10 * zt;
      ctx.fillStyle = `rgb(${(17 * k + 8) | 0},${(104 * k + 6) | 0},${(106 * k + 8) | 0})`;
      ctx.beginPath(); ctx.moveTo(...toS(A[0], A[1])); ctx.lineTo(...toS(B[0], B[1])); ctx.lineTo(...toS(C[0], C[1])); ctx.closePath();
      ctx.fill(); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.8; ctx.stroke();
    }
    // exposed body points
    if (showPts) {
      BODY_POINTS.forEach((b, i) => {
        if (cov[i] || b.part === 'head') return;
        const [x, y] = toS(b.x, b.y); const tgt = parts.has(b.part);
        const wasExposed = stage !== 'uncover' && covU && !covU[i];
        ctx.fillStyle = stage === 'uncover' ? (tgt ? '#c2702a' : '#c0392b') : (wasExposed ? '#c2702a' : '#c0392b');
        ctx.beginPath(); ctx.arc(x, y, Math.max(2, S * 0.008), 0, 7); ctx.fill();
      });
    }
    // gripper + planned line
    const g = sim.grip;
    if (drag) arrow(drag.gx, drag.gy, drag.rx, drag.ry, stage === 'uncover' ? '#11686a' : '#c2702a', true);
    if (act && !act.done) arrow(act.gx, act.gy, act.rx, act.ry, act.task === 'uncover' ? '#11686a' : '#c2702a', false, 0.35);
    if (g) {
      const [x, y] = toS(g.x, g.y); const r = 9 + g.z * 40;
      ctx.fillStyle = 'rgba(20,24,27,0.18)'; ctx.beginPath(); ctx.arc(x + g.z * 30, y + g.z * 30, r, 0, 7); ctx.fill();
      ctx.fillStyle = '#14181b'; ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, 7); ctx.stroke();
    }
    // head label
    ctx.fillStyle = '#7b858b'; ctx.font = '500 12px Inter, sans-serif'; ctx.textAlign = 'center';
    const hl = toS(0, -1.18); ctx.fillText('head', hl[0], hl[1] + 4);
  }
  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
  function arrow(x0, y0, x1, y1, col, dashed, alpha = 1) {
    const a = toS(x0, y0), b = toS(x1, y1); ctx.globalAlpha = alpha;
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3; ctx.setLineDash(dashed ? [7, 6] : []);
    ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(...a, 7, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(...b); ctx.lineTo(b[0] - ux * 14 - uy * 7, b[1] - uy * 14 + ux * 7); ctx.lineTo(b[0] - ux * 14 + uy * 7, b[1] - uy * 14 - ux * 7); ctx.fill();
    ctx.globalAlpha = 1;
  }

  function metrics() {
    cov = coverage(sim); H = entropy(sim);
    out.H.textContent = H.toFixed(3);
    if (stage !== 'uncover' && covU) { fu = f1Uncover(covU, targetSel.value); }
    if (stage === 'done') fr = f1Recover(covU, cov);
    out.fu.textContent = fu == null ? '–' : fu.toFixed(2);
    out.fr.textContent = fr == null ? '–' : fr.toFixed(2);
    root.dataset.stage = stage;
  }
  function setHint() {
    out.hint.textContent = act && !act.done ? (act.task === 'uncover' ? 'Uncovering…' : 'Re-covering…')
      : stage === 'uncover' ? 'Drag from the grasp point to the release point to uncover the highlighted target.'
      : stage === 'recover' ? 'Drag again to re-cover the exposed area. The gripper takes the top layer and lifts it.'
      : 'Done. Reset to try another pair of pulls.';
  }

  // input
  function pos(e) { const r = canvas.getBoundingClientRect(); return toW(e.clientX - r.left, e.clientY - r.top); }
  canvas.addEventListener('pointerdown', e => {
    if (act && !act.done || stage === 'done') return;
    const [x, y] = pos(e); if (Math.abs(x) > 0.7 || Math.abs(y) > 1.3) return;
    drag = { gx: x, gy: y, rx: x, ry: y }; canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => { if (!drag) return; const [x, y] = pos(e); drag.rx = clamp(x, -BED.hx, BED.hx); drag.ry = clamp(y, -BED.hy, BED.hy); });
  canvas.addEventListener('pointerup', () => {
    if (!drag) return; const d = drag; drag = null;
    if (Math.hypot(d.rx - d.gx, d.ry - d.gy) < 0.08) return;
    start(d.gx, d.gy, d.rx, d.ry);
  });
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function start(gx, gy, rx, ry) {
    const a = planAction(sim, gx, gy, rx, ry, stage === 'uncover' ? 'uncover' : 'recover');
    if (!a) { out.hint.textContent = 'Start the drag on the blanket so the gripper has cloth to grasp.'; return; }
    act = a; setHint();
  }
  $('[data-act=reset]', root).onclick = () => { sim.reset(); stage = 'uncover'; act = null; covU = null; fu = fr = null; metrics(); setHint(); };
  const EX = { both: [[0.0, 0.92, 0.0, 0.30], [0.0, 0.38, 0.0, 0.88]] };
  root.querySelectorAll('[data-example]').forEach(b => b.onclick = () => {
    const [u, r] = EX[b.dataset.example];
    sim.reset(); stage = 'uncover'; covU = null; fu = fr = null; targetSel.value = 'Both lower legs'; metrics();
    start(...u); queue = () => start(...r);
  });
  $('[data-act=points]', root).onchange = e => { showPts = e.target.checked; };
  targetSel.onchange = () => { if (stage === 'uncover') metrics(); };
  let queue = null;

  // loop
  let last = performance.now(), visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(canvas);
  function frame(now) {
    const dt = Math.min(1 / 30, (now - last) / 1000); last = now;
    if (visible) {
      if (act && !act.done) {
        advanceAction(sim, act, 1 / 60); sim.step(1 / 60);
        if (!reduce) { advanceAction(sim, act, 1 / 60); sim.step(1 / 60); }
        if (act.done) {
          if (act.task === 'uncover') { cov = coverage(sim); covU = cov.slice(); stage = 'recover'; }
          else stage = 'done';
          act = null; metrics(); setHint();
          if (queue) { const q = queue; queue = null; setTimeout(q, 500); }
        }
      }
      if (now - lastMetric > 220) { lastMetric = now; metrics(); }
      draw();
    }
    requestAnimationFrame(frame);
  }
  new ResizeObserver(resize).observe(canvas); resize(); metrics(); setHint();
  requestAnimationFrame(frame);
  // expose for testing
  root._sandbox = { sim, start, get stage() { return stage; }, get fu() { return fu; }, get fr() { return fr; } };
}
