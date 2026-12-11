import { mountSandbox } from './sandbox.js';
import CHAPTERS from '../static/film/chapters.json';
import SIM_PHASES from '../static/data/sim_phases.json';
import VTT from '../static/film/en.vtt';

// captions: built from the embedded WebVTT text (no network request; works in sandboxed hosting)
(function captions() {
  const v = document.getElementById('film'); if (!v || !window.VTTCue) return;
  const tr = v.addTextTrack('subtitles', 'English', 'en'); tr.mode = 'showing';
  const t = s => { const [h, m, x] = s.split(':'); return +h * 3600 + +m * 60 + parseFloat(x); };
  VTT.split(/\r?\n\r?\n/).forEach(block => {
    const lines = block.trim().split(/\r?\n/); const i = lines.findIndex(l => l.includes('-->'));
    if (i < 0) return; const [a, b] = lines[i].split('-->').map(s => s.trim().split(' ')[0]);
    tr.addCue(new VTTCue(t(a), t(b), lines.slice(i + 1).join('\n')));
  });
})();

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// sticky bar
const bar = $('.bar');
addEventListener('scroll', () => bar.classList.toggle('scrolled', scrollY > 260), { passive: true });

// film chapters
const NAMES = { title: 'Title', motivation: 'Motivation', problem: 'Problem', approach: 'Approach', dynamics: 'Dynamics',
  entropy: 'Entropy', finetune: 'Fine-tuning', real: 'Real robot', human: 'Human study', conclusion: 'Takeaway' };
const film = $('#film');
// some caches answer the video with a plain 200 (no byte ranges), which makes it unseekable;
// if that happens, reload it once under a fresh URL so the host serves ranges again.
let refetched = false;
function ensureSeekable(then) {
  const ok = film.seekable.length && film.seekable.end(0) > 1;
  if (ok || refetched || !film.currentSrc) { then && then(); return; }
  refetched = true;
  const src = film.currentSrc.replace(/([?&])r=\d+/, '').replace(/\?$/, '');
  const t = film.currentTime, paused = film.paused;
  film.src = src + (src.includes('?') ? '&' : '?') + 'r=' + Date.now();
  film.addEventListener('loadedmetadata', () => {
    if (t) film.currentTime = t;
    if (then) then(); else if (!paused) film.play();
  }, { once: true });
  film.load();
}
if (film.readyState >= 1) ensureSeekable(); else film.addEventListener('loadedmetadata', () => ensureSeekable(), { once: true });
Promise.resolve(CHAPTERS).then(ch => {
  const ol = $('#chapters');
  ch.forEach(c => {
    const li = document.createElement('li'), b = document.createElement('button');
    const m = Math.floor(c.start / 60), s = String(Math.floor(c.start % 60)).padStart(2, '0');
    b.type = 'button'; b.textContent = `${m}:${s} ${NAMES[c.id]}`; b.dataset.t = c.start;
    b.onclick = () => ensureSeekable(() => { film.currentTime = c.start + 0.05; film.play(); });
    li.append(b); ol.append(li);
  });
  film.addEventListener('timeupdate', () => {
    let cur = null; for (const b of $$('button', ol)) if (film.currentTime + 0.1 >= +b.dataset.t) cur = b;
    $$('button', ol).forEach(b => b.setAttribute('aria-current', String(b === cur)));
  });
});

// sandbox
mountSandbox($('.sandbox'));

// paired entropy simulation
(async () => {
  const phases = SIM_PHASES;
  const img200 = $('#pair img[data-w="200"]'), img0 = $('#pair img[data-w="0"]'), mark = $('#pair .drag-mark');
  const range = $('[data-act=scrub]'), out = $('[data-out=phase]'), play = $('[data-act=play]');
  const label = p => ({ uncover_initial: 'Before uncovering', uncover_translate: 'Uncovering', uncover_pre_release_settle: 'Uncovering: release',
    uncover_release: 'Uncovering: release', uncover_intermediate: 'After uncovering', recover_lift: 'Re-covering: lift',
    recover_translate: 'Re-covering', recover_pre_release_settle: 'Re-covering: settle', recover_release: 'Re-covering: release' }[p] || p);
  // preload
  for (let i = 5; i < 23; i++) for (const w of [0, 200]) { const im = new Image(); im.src = `static/img/sim/w${w}_${String(i).padStart(2, '0')}.jpg`; }
  function show(i) {
    const end = i >= 23;
    const k = Math.min(22, i), pad = String(k).padStart(2, '0');
    img200.src = `static/img/sim/w200_${pad}.jpg`;
    img0.src = end ? 'static/img/sim/w0_end.jpg' : `static/img/sim/w0_${pad}.jpg`;
    img200.alt = `γ = 200, ${label(phases['200'][k])}`; img0.alt = end ? 'γ = 0 re-covering endpoint: cloth dragged across the chest' : `γ = 0, ${label(phases['0'][k])}`;
    mark.hidden = !end; out.textContent = end ? 'Re-covering endpoint' : label(phases['0'][k]);
    range.value = i;
  }
  let timer = null;
  function stop() { clearInterval(timer); timer = null; play.textContent = 'Play'; play.setAttribute('aria-label', 'Play'); }
  play.onclick = () => {
    if (timer) return stop();
    let i = +range.value >= 23 ? 5 : +range.value; play.textContent = 'Pause'; play.setAttribute('aria-label', 'Pause');
    timer = setInterval(() => { show(i); if (i >= 23) stop(); i++; }, i >= 21 ? 900 : 420);
  };
  range.oninput = () => { stop(); show(+range.value); };
  show(5);
  // autoplay once when first seen
  if (!reduce) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); play.click(); } }, { threshold: .6 }).observe($('#pair'));
})();

// human study table + chart
const STUDY = [
  ['Right arm', .64, .26, .99, .01, .77, .26, .87, .19], ['Upper body', .96, .03, .87, .10, .95, .04, .59, .39],
  ['Right lower leg', .68, .14, .80, .21, .84, .16, .74, .26], ['Right leg', .64, .07, .75, .21, .66, .13, .64, .29],
  ['Both lower legs', .86, .11, .53, .24, .83, .23, .60, .29], ['Lower body', .76, .27, .48, .31, .82, .23, .44, .16],
  ['Entire body', .86, .08, .86, .19, .94, .03, .54, .22],
];
const OVERALL = ['Overall', .77, .19, .75, .26, .83, .19, .63, .30];
function chart() {
  const el = $('#chart'); const rows = [...STUDY, OVERALL]; const narrow = el.clientWidth < 620;
  const cols = [['Uncovering', 1, '#11686a'], ['Re-covering', 3, '#c2702a']];
  const W = narrow ? 360 : 1064, lw = narrow ? 118 : 150, rh = narrow ? 34 : 44, top = 34;
  const bw = narrow ? W - lw - 44 : (W - lw - 40) / 2 - 24;
  const block = top + rows.length * rh + 30, H = narrow ? block * 2 + 20 : block;
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
  cols.forEach(([name, k, c], ci) => {
    const x0 = narrow ? lw : lw + ci * (bw + 64), y0 = narrow ? ci * (block + 20) : 0;
    s += `<text x="${narrow ? 0 : x0}" y="${y0 + 14}" font-weight="600">${name} F₁</text>`;
    [0, .5, 1].forEach(v => { s += `<line x1="${x0 + v * bw}" x2="${x0 + v * bw}" y1="${y0 + top - 8}" y2="${y0 + block - 22}" stroke="#e3e7e8"/><text class="m" x="${x0 + v * bw}" y="${y0 + block - 6}" text-anchor="middle">${v}</text>`; });
    rows.forEach((r, i) => {
      const y = y0 + top + i * rh, ov = i === rows.length - 1, m = r[k], sd = r[k + 1], sim = r[k + 4], bh = narrow ? 12 : 16, cy = y + 10 + bh / 2;
      s += `<rect x="${x0}" y="${y + 10}" width="${m * bw}" height="${bh}" rx="${bh / 2}" fill="${c}" opacity="${ov ? 1 : .82}"/>`;
      s += `<line x1="${x0 + Math.max(0, m - sd) * bw}" x2="${x0 + Math.min(1, m + sd) * bw}" y1="${cy}" y2="${cy}" stroke="#14181b" stroke-opacity=".35" stroke-width="1.5"/>`;
      s += `<line x1="${x0 + sim * bw}" x2="${x0 + sim * bw}" y1="${y + 5}" y2="${y + 15 + bh}" stroke="#14181b" stroke-width="2.5"/>`;
      s += `<text x="${x0 + bw + 8}" y="${cy + 4}" class="m">${m.toFixed(2)}</text>`;
      if (narrow || ci === 0) s += `<text x="0" y="${cy + 4}"${ov ? ' font-weight="600"' : ''}>${r[0]}</text>`;
    });
    s += `<line x1="0" x2="${W}" y1="${y0 + top + (rows.length - 1) * rh + 2}" y2="${y0 + top + (rows.length - 1) * rh + 2}" stroke="#cfd6d8"/>`;
  });
  el.innerHTML = s + '</svg><p class="legend center"><span class="lg"><span class="bar-key"></span> human study, mean ± SD</span> <span class="lg"><span class="tick-key"></span> simulation</span></p>';
}
chart(); new ResizeObserver(() => chart()).observe($('#chart'));

// wall video plays only when visible
const wall = $('.wall video');
new IntersectionObserver(e => { if (e[0].isIntersecting && !reduce) wall.play().catch(() => {}); else wall.pause(); }, { threshold: .3 }).observe(wall);

// 3D viewer: load when near the viewport
const v3d = $('.v3d');
new IntersectionObserver(async (e, o) => {
  if (!e[0].isIntersecting) return; o.disconnect();
  try {
    await new Promise((ok, bad) => { const s = document.createElement('script'); s.src = 'static/js/viewer.js'; s.onload = ok; s.onerror = bad; document.head.append(s); });
    await window.__mountViewer(v3d);
  }
  catch (err) { $('.v3d-loading').textContent = 'The 3D viewer needs WebGL, which this browser has turned off.'; console.error(err); }
}, { rootMargin: '400px' }).observe(v3d);

// BibTeX
$('[data-act=copy]').onclick = async e => {
  try { await navigator.clipboard.writeText($('#bib').textContent); e.target.textContent = 'Copied'; }
  catch { e.target.textContent = 'Select the text to copy'; }
  setTimeout(() => e.target.textContent = 'Copy BibTeX', 1800);
};
