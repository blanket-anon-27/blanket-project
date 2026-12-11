import * as THREE from '../static/vendor/three.bundle.js';
import META from '../static/data/trial.json';
import BIN from '../static/data/trial.bin';

const $ = (s, r = document) => r.querySelector(s);
const TEAL = 0x11686a, AMBER = 0xc2702a;

export async function mountViewer(root) {
  const host = $('.v3d-canvas', root);
  const meta = META, buf = BIN.buffer.slice(BIN.byteOffset, BIN.byteOffset + BIN.byteLength);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio)); host.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 20); camera.up.set(0, 0, 1);
  camera.position.set(1.9, 1.35, 1.75);
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.05, 0.05); controls.enableDamping = true; controls.minDistance = 0.8; controls.maxDistance = 5;
  controls.maxPolarAngle = Math.PI * 0.49;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  controls.autoRotate = !reduce; controls.autoRotateSpeed = 0.6;
  controls.addEventListener('start', () => { controls.autoRotate = false; });

  // bed
  const mat = new THREE.Mesh(new THREE.BoxGeometry(0.88, 2.1, 0.14), new THREE.MeshBasicMaterial({ color: 0xf4f6f6 }));
  mat.position.z = -0.07; scene.add(mat);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(mat.geometry), new THREE.LineBasicMaterial({ color: 0xc9d1d3 }));
  edges.position.copy(mat.position); scene.add(edges);
  const grid = new THREE.GridHelper(4, 40, 0xe3e7e8, 0xeef1f1); grid.rotation.x = Math.PI / 2; grid.position.z = -0.6; scene.add(grid);
  // head marker
  const headTxt = makeLabel('head'); headTxt.position.set(0, -1.18, 0.02); scene.add(headTxt);

  // stage clouds
  const stages = ['initial', 'intermediate', 'final'], clouds = {};
  for (const s of stages) {
    const st = meta.stages[s];
    const q = new Int16Array(buf, st.offset_xyz, st.n * 3), c = new Uint8Array(buf, st.offset_rgb, st.n * 3);
    const pos = new Float32Array(st.n * 3), col = new Float32Array(st.n * 3);
    for (let i = 0; i < st.n * 3; i++) pos[i] = q[i] / 1000;
    for (let i = 0; i < st.n; i++) {
      // lift the dark blanket colours so the folds read on a light page
      const z = pos[i * 3 + 2]; const k = 1.9 + z * 2.5;
      col[i * 3] = Math.min(1, c[i * 3] / 255 * k); col[i * 3 + 1] = Math.min(1, c[i * 3 + 1] / 255 * k); col[i * 3 + 2] = Math.min(1, c[i * 3 + 2] / 255 * k);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const m = new THREE.PointsMaterial({ size: 0.011, vertexColors: true, transparent: true, opacity: 0, depthWrite: false });
    clouds[s] = new THREE.Points(g, m); scene.add(clouds[s]);
  }

  // body points
  const B = meta.body; const nb = B.xy.length;
  const sph = new THREE.SphereGeometry(0.009, 10, 8);
  const bodyMesh = new THREE.InstancedMesh(sph, new THREE.MeshBasicMaterial(), nb);
  const tmp = new THREE.Object3D();
  B.xy.forEach(([x, y], i) => { tmp.position.set(x, y, 0.005); tmp.updateMatrix(); bodyMesh.setMatrixAt(i, tmp.matrix); });
  scene.add(bodyMesh);
  function colourBody(stage) {
    const cov = meta.stages[stage].covered; const c = new THREE.Color();
    for (let i = 0; i < nb; i++) {
      const lab = B.label[i];
      if (lab === -1) c.set(0x9aa3a8);
      else if (!cov[i]) c.set(lab === 1 ? AMBER : 0xc0392b);
      else c.set(lab === 1 ? 0xf0c9a3 : 0xdfe3e4);
      bodyMesh.setColorAt(i, c);
    }
    bodyMesh.instanceColor.needsUpdate = true;
  }

  // actions
  function arrowObj(a, color) {
    const g0 = new THREE.Vector3(a[0], a[1], 0.32), r0 = new THREE.Vector3(a[2], a[3], 0.32);
    const grp = new THREE.Group();
    const dir = r0.clone().sub(g0); const len = dir.length(); dir.normalize();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, len - 0.07, 12), new THREE.MeshBasicMaterial({ color }));
    shaft.position.copy(g0.clone().add(dir.clone().multiplyScalar((len - 0.07) / 2)));
    shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); grp.add(shaft);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 16), new THREE.MeshBasicMaterial({ color }));
    cone.position.copy(r0.clone().sub(dir.clone().multiplyScalar(0.04))); cone.quaternion.copy(shaft.quaternion); grp.add(cone);
    const ring = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), new THREE.MeshBasicMaterial({ color })); ring.position.copy(g0); grp.add(ring);
    const drop = new THREE.Line(new THREE.BufferGeometry().setFromPoints([g0, new THREE.Vector3(a[0], a[1], 0.05)]), new THREE.LineDashedMaterial({ color, dashSize: 0.02, gapSize: 0.015 }));
    drop.computeLineDistances(); grp.add(drop);
    scene.add(grp); return grp;
  }
  const arrows = { initial: arrowObj(meta.uncover_action, TEAL), intermediate: arrowObj(meta.recover_action, AMBER) };

  // model predictions (2D bed-plane nodes, drawn above the cloud)
  function predObj(p, color) {
    const pos = new Float32Array(p.length * 3); p.forEach(([x, y], i) => { pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = 0.36; });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const o = new THREE.Points(g, new THREE.PointsMaterial({ color, size: 0.016, transparent: true, opacity: 0.85 })); o.visible = false; scene.add(o); return o;
  }
  const preds = { initial: predObj(meta.pred_uncover.to, 0x3a3fd0), intermediate: predObj(meta.pred_recover.to, 0x3a3fd0) };

  // UI
  const out = { H: $('[data-out=H]', root), cap: $('[data-out=cap]', root) };
  let stage = 'initial', showPred = false;
  const caps = {
    initial: 'Initial blanket and the planned uncovering pull.',
    intermediate: `After uncovering (F₁ ${meta.f1.uncover.toFixed(2)}) and the planned re-covering pull.`,
    final: `After re-covering (F₁ ${meta.f1.recover.toFixed(2)}).`,
  };
  const btns = root.querySelectorAll('[data-stage]');
  function setStage(s) {
    stage = s; btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.stage === s)));
    colourBody(s); out.H.textContent = meta.stages[s].entropy.toFixed(3); out.cap.textContent = caps[s];
    for (const k of Object.keys(arrows)) arrows[k].visible = k === s;
    for (const k of Object.keys(preds)) preds[k].visible = showPred && k === s;
  }
  btns.forEach(b => b.onclick = () => setStage(b.dataset.stage));
  $('[data-act=pred]', root).onchange = e => { showPred = e.target.checked; setStage(stage); };
  $('[data-act=top]', root).onclick = () => { controls.autoRotate = false; camera.position.set(0.001, 0.0, 3.2); controls.target.set(0, 0, 0); };
  $('[data-act=persp]', root).onclick = () => { camera.position.set(1.9, 1.35, 1.75); controls.target.set(0, 0.05, 0.05); };
  setStage('initial');

  function size() { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  new ResizeObserver(size).observe(host); size();
  let visible = false; new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(host);
  (function loop() {
    requestAnimationFrame(loop); if (!visible) return;
    for (const s of stages) { const m = clouds[s].material; const tgt = s === stage ? 1 : 0; m.opacity += (tgt - m.opacity) * 0.15; clouds[s].visible = m.opacity > 0.01; }
    controls.update(); renderer.render(scene, camera);
  })();
  root.classList.add('ready');
}

function makeLabel(text) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 48; const g = c.getContext('2d');
  g.fillStyle = '#7b858b'; g.font = '500 26px Inter, sans-serif'; g.textAlign = 'center'; g.fillText(text, 64, 32);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true }));
  s.scale.set(0.2, 0.075, 1); return s;
}

window.__mountViewer = mountViewer;
