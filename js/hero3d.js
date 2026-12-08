// Hero 3D — milkshake de cookies com canudo de biscoito comestível.
// Modelado 100% em código (sem arquivo .glb): copo, rótulo, chantilly, farofa e canudo.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js';

const stage = document.querySelector('[data-hero-stage]');
if (stage) init(stage).catch((err) => { stage.classList.add('no-3d'); console.warn('[hero3d] sem 3D, mostrando a foto:', err); });

async function init(stage) {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- renderer / cena ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.className = 'hero-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 1.5, 13);
  const target = new THREE.Vector3(-0.15, 1.3, 0);
  camera.lookAt(target);

  const key = new THREE.DirectionalLight(0xfff1dc, 1.7);
  key.position.set(4, 6, 6);
  scene.add(key);
  const rimLight = new THREE.PointLight(0xff4fa3, 40, 20);
  rimLight.position.set(-4.5, 3, -3);
  scene.add(rimLight);
  const fill = new THREE.PointLight(0xffd34d, 14, 18);
  fill.position.set(4, -1, 3);
  scene.add(fill);

  // fontes da página precisam estar prontas para o rótulo do copo
  await Promise.race([
    document.fonts.load('800 160px "Baloo 2"'),
    new Promise((r) => setTimeout(r, 600)),
  ]);

  // ---------- medidas ----------
  const H = 3.2, rTop = 1.35, rBot = 0.98;
  const cupTopY = H / 2;

  // inclinação para a esquerda com pivô na base do copo; o giro acontece dentro dela
  const lean = new THREE.Group();
  lean.position.y = -H / 2;
  lean.rotation.z = 0.1;
  scene.add(lean);
  const lift = new THREE.Group();
  lift.position.y = H / 2;
  lean.add(lift);
  const shake = new THREE.Group();
  shake.scale.setScalar(1.12);
  lift.add(shake);

  // ---------- perfil do copo de plástico (igual à foto) ----------
  // parede cônica, dois degraus ("níveis") logo abaixo da borda, aba fina em cima e pé rebaixado embaixo
  const STEP = 0.035;
  const y1 = cupTopY - 0.3, y2 = cupTopY - 0.6, yFoot = -H / 2 + 0.17;
  const wall = (y) => rBot + (rTop - 2 * STEP - rBot) * ((y + H / 2) / H);   // parede base
  const rAt = wall;
  const raw = [
    [0, -H / 2 + 0.02], [rBot - 0.07, -H / 2 + 0.02], [rBot - 0.055, -H / 2],
    [rBot - 0.04, -H / 2 + 0.01], [wall(yFoot - 0.03) - 0.035, yFoot - 0.03],   // pé
    [wall(yFoot), yFoot],
    [wall(y2), y2], [wall(y2 + 0.035) + STEP, y2 + 0.035],                      // 1º nível
    [wall(y1) + STEP, y1], [wall(y1 + 0.035) + 2 * STEP, y1 + 0.035],          // 2º nível
    [wall(cupTopY - 0.02) + 2 * STEP, cupTopY - 0.02], [0, cupTopY - 0.02],
  ];
  // reamostra por comprimento para a textura não esticar
  const dense = [];
  for (let i = 0; i < raw.length - 1; i++) {
    const [r0, a0] = raw[i], [r1, a1] = raw[i + 1];
    const n = Math.max(2, Math.ceil(Math.hypot(r1 - r0, a1 - a0) / 0.03));
    for (let k = 0; k < n; k++) dense.push(new THREE.Vector2(r0 + (r1 - r0) * k / n, a0 + (a1 - a0) * k / n));
  }
  dense.push(new THREE.Vector2(...raw[raw.length - 1]));
  const offsetProfile = (d) => dense.map((v) => new THREE.Vector2(v.x > 0.001 ? v.x + d : 0, v.y));

  // bebida encostada no plástico: é ela que mostra os níveis
  const liquid = new THREE.Mesh(
    new THREE.LatheGeometry(dense, 128),
    new THREE.MeshStandardMaterial({ map: cookiesCreamTexture(), roughness: 0.85, metalness: 0, envMapIntensity: 0.5 })
  );
  shake.add(liquid);

  // película de plástico fosca por cima (quase invisível, sem brilho)
  const film = new THREE.Mesh(
    new THREE.LatheGeometry(offsetProfile(0.01), 128),
    new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, roughness: 0.55, metalness: 0, envMapIntensity: 0.25, depthWrite: false })
  );
  film.renderOrder = 2;
  shake.add(film);

  // aba fina da borda, transparente
  const rimR = rTop + 0.05;
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xf2eeee, transparent: true, opacity: 0.55, roughness: 0.4, metalness: 0, envMapIntensity: 0.4, side: THREE.DoubleSide, depthWrite: false });
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(rimR, rimR - 0.015, 0.09, 128, 1, true), rimMat);
  rim.position.y = cupTopY + 0.015;
  rim.renderOrder = 2;
  shake.add(rim);
  const rimTop = new THREE.Mesh(new THREE.RingGeometry(rTop - 0.02, rimR, 128), rimMat);
  rimTop.rotation.x = -Math.PI / 2;
  rimTop.position.y = cupTopY + 0.06;
  shake.add(rimTop);

  // rótulo "MILK SHAKE MIX" impresso (tinta fosca)
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(wall(H / 2) + 0.012, wall(-H / 2) + 0.012, H, 128, 1, true, -Math.PI, Math.PI * 2),
    (() => { const t = labelTexture(); return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.05, toneMapped: false, transparent: true, roughness: 0.8, envMapIntensity: 0.2, depthWrite: false }); })()
  );
  label.renderOrder = 3;
  shake.add(label);

  // poucas gotinhas de condensação, discretas
  const DROPS = 70;
  const drops = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, transparent: true, opacity: 0.35, envMapIntensity: 0.8 }),
    DROPS
  );
  {
    const rnd = mulberry32(11), dm = new THREE.Matrix4(), dq = new THREE.Quaternion(), ds = new THREE.Vector3(), dp = new THREE.Vector3();
    const zAxis = new THREE.Vector3(0, 0, 1), n = new THREE.Vector3();
    for (let i = 0; i < DROPS; i++) {
      const y = yFoot + 0.1 + rnd() * (y2 - yFoot - 0.2);
      const a = rnd() * Math.PI * 2;
      const r = wall(y) + 0.018;
      dp.set(Math.sin(a) * r, y, Math.cos(a) * r);
      n.set(Math.sin(a), 0, Math.cos(a));
      dq.setFromUnitVectors(zAxis, n);
      const k = 0.01 + Math.pow(rnd(), 3) * 0.022;
      ds.set(k, k * (rnd() < 0.15 ? 1.8 : 1.05), k * 0.35);
      drops.setMatrixAt(i, dm.compose(dp, dq, ds));
    }
  }
  drops.renderOrder = 4;
  shake.add(drops);

  // ---------- chantilly (bico pitanga, em espiral) ----------
  const creamH = 2.1, creamR = rTop * 0.99, creamY = cupTopY - 0.04;
  const creamPoint = (u, v, out = new THREE.Vector3()) => {
    const a = u * Math.PI * 2;
    const tiers = 0.11 * Math.sin(v * Math.PI * 4.6) * (1 - v * 0.8);           // camadas da manga
    const ridges = 0.075 * Math.sin(9 * a + v * 16) * (1 - v * 0.7);       // estrias do bico
    const profile = Math.pow(Math.cos(v * Math.PI / 2), 0.62);
    const r = creamR * profile * (1 + tiers + ridges) + 0.02;
    const lean = v * v * 0.18;                                             // pontinha caída
    return out.set(Math.sin(a) * r + lean, creamY + v * creamH, Math.cos(a) * r);
  };
  const cream = new THREE.Mesh(
    new ParametricGeometry((u, v, t) => creamPoint(u, v, t), 160, 70),
    new THREE.MeshPhysicalMaterial({ color: 0xfffaf1, roughness: 0.62, sheen: 0.6, sheenColor: 0xffffff, clearcoat: 0.08 })
  );
  const creamGroup = new THREE.Group();
  creamGroup.add(cream);
  // base de chantilly que assenta na boca do copo (fecha o vão entre o sorvete e a borda)
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(rTop - 0.015, rTop - 0.04, 0.2, 96), cream.material);
  collar.position.y = cupTopY - 0.02;
  creamGroup.add(collar);
  shake.add(creamGroup);

  // ---------- farofa de biscoito ----------
  const crumbGeo = new THREE.IcosahedronGeometry(0.042, 0);
  const crumbMat = new THREE.MeshStandardMaterial({ color: 0x2b1a14, roughness: 0.95, flatShading: true });
  const COUNT = 520;
  const crumbs = new THREE.InstancedMesh(crumbGeo, crumbMat, COUNT);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const rand = mulberry32(7);
  for (let i = 0; i < COUNT; i++) {
    const v = 0.08 + Math.pow(rand(), 0.85) * 0.86;
    const u = rand();
    creamPoint(u, v, p);
    const outward = new THREE.Vector3(p.x, 0, p.z).normalize().multiplyScalar(0.035);
    p.add(outward).add(new THREE.Vector3(0, 0.03, 0));
    const big = rand() < 0.05 ? 2.2 : 1;
    const k = (0.6 + rand() * 1.1) * big;
    s.set(k * (0.8 + rand() * 0.6), k * (0.6 + rand() * 0.5), k * (0.8 + rand() * 0.6));
    q.setFromEuler(new THREE.Euler(rand() * 6, rand() * 6, rand() * 6));
    crumbs.setMatrixAt(i, m.compose(p, q, s));
  }
  creamGroup.add(crumbs);

  // ---------- canudo de biscoito (wafer enrolado) ----------
  const strawLen = 2.5, strawR = 0.115;
  const straw = new THREE.Group();
  const waferMat = new THREE.MeshStandardMaterial({ map: waferTexture(), roughness: 0.75 });
  straw.add(new THREE.Mesh(new THREE.CylinderGeometry(strawR, strawR, strawLen, 40, 1, true), waferMat));
  const hollow = new THREE.Mesh(
    new THREE.CylinderGeometry(strawR * 0.72, strawR * 0.72, strawLen, 32, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x3a2214, roughness: 0.9, side: THREE.BackSide })
  );
  straw.add(hollow);
  const ring = new THREE.Mesh(new THREE.RingGeometry(strawR * 0.72, strawR, 40), new THREE.MeshStandardMaterial({ color: 0xd9a55e, roughness: 0.8 }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = strawLen / 2;
  straw.add(ring);
  const strawPivot = new THREE.Group();          // eixo do canudo
  strawPivot.position.set(0.55, creamY + 0.7, 0.2);
  strawPivot.rotation.set(0.15, 0, -0.5);
  strawPivot.add(straw);
  straw.position.y = strawLen / 2 - 0.35;        // base enterrada no chantilly
  shake.add(strawPivot);

  // ---------- sombra de contato ----------
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 4.6),
    new THREE.MeshBasicMaterial({ map: radialShadowTexture(), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -H / 2 - 0.01;
  shadow.scale.setScalar(1.12);
  scene.add(shadow);

  // ---------- tamanho ----------
  stage.appendChild(renderer.domElement);
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = stage;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // em telas estreitas, afasta a câmera para o milkshake caber inteiro
    camera.position.z = w / h < 0.8 ? 17.2 : 13.6;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(stage);
  resize();

  // ---------- interação: arrastar para girar ----------
  let dragging = false, lastX = 0, spinVel = 0, userYaw = 0;
  const tilt = { x: 0, y: 0 };
  stage.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; stage.setPointerCapture(e.pointerId); stage.classList.add('is-dragging'); });
  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    tilt.x = ((e.clientY - r.top) / r.height - 0.5) * 0.18;
    tilt.y = ((e.clientX - r.left) / r.width - 0.5) * 0.25;
    if (!dragging) return;
    const dx = e.clientX - lastX; lastX = e.clientX;
    userYaw += dx * 0.012; spinVel = dx * 0.0009;
  });
  const end = () => { dragging = false; stage.classList.remove('is-dragging'); };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  stage.addEventListener('pointerleave', () => { tilt.x = tilt.y = 0; });

  // ---------- render loop (pausa fora da tela) ----------
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); }).observe(stage);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loop(); });

  const clock = new THREE.Clock();
  const introDur = reduceMotion ? 0 : 1.6;
  const easeOut = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
  let running = false, firstFrame = true;

  function loop() {
    if (running) return;
    running = true;
    clock.getDelta();
    renderer.setAnimationLoop(frame);
  }
  function frame() {
    if (!visible || document.hidden) { renderer.setAnimationLoop(null); running = false; return; }
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    // momento de entrada: o copo sobe girando e o canudo afunda no chantilly
    const k = introDur ? easeOut(t / introDur) : 1;
    const ks = introDur ? easeOut(Math.max(0, (t - 0.55) / 1.1)) : 1;
    shake.position.y = (1 - k) * -1.2;
    shake.scale.setScalar(1.12 * (0.86 + 0.14 * k));
    straw.position.y = strawLen / 2 - 0.35 + (1 - ks) * 2.4;

    if (!dragging && !reduceMotion) { userYaw += 0.18 * dt + spinVel; spinVel *= 0.94; }
    shake.rotation.y += ((-0.5 * (1 - k) + userYaw + tilt.y) - shake.rotation.y) * 0.12;
    shake.rotation.x += (tilt.x - shake.rotation.x) * 0.08;
    if (!reduceMotion) shake.position.y += Math.sin(t * 1.3) * 0.04 * k;

    renderer.render(scene, camera);
    if (firstFrame) { firstFrame = false; stage.classList.add('is-3d'); }
  }
  loop();
}

// =================== texturas desenhadas em canvas ===================
function canvasTex(w, h, draw, opts = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  Object.assign(t, opts);
  return t;
}

function cookiesCreamTexture() {
  return canvasTex(2048, 1024, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#cdc2b7');
    grad.addColorStop(1, '#bdb0a4');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    const rand = mulberry32(3);
    for (let i = 0; i < 34000; i++) {                       // pedacinhos de biscoito batido
      g.fillStyle = `rgba(${40 + rand() * 25},${24 + rand() * 15},${18 + rand() * 10},${0.35 + rand() * 0.55})`;
      g.beginPath();
      g.ellipse(rand() * w, rand() * h, 0.5 + rand() * rand() * 3.2, 0.4 + rand() * rand() * 2.2, rand() * 3, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,0.18)';                // gotinhas de condensação
    for (let i = 0; i < 260; i++) { g.beginPath(); g.arc(rand() * w, rand() * h, 1 + rand() * 2.2, 0, Math.PI * 2); g.fill(); }
  });
}

function labelTexture() {
  return canvasTex(2048, 1024, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.save();
    g.translate(w / 2, 0);
    g.scale(0.87, 1);                                      // compensa a curvatura do copo
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const line = (txt, y, size, color, rot) => {
      g.save(); g.translate(0, y); g.rotate(rot);
      g.font = `800 ${size}px "Baloo 2", "Arial Rounded MT Bold", sans-serif`;
      g.fillStyle = color; g.fillText(txt, 0, 0);
      g.restore();
    };
    line('MiLK', 400, 230, '#3d9420', -0.03);
    line('SHAKE', 585, 170, '#f09a00', 0.02);
    line('MiX', 770, 240, '#6a1460', -0.02);
    g.restore();
  });
}

function waferTexture() {
  const t = canvasTex(256, 1024, (g, w, h) => {
    g.fillStyle = '#e9c385'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#6b381c'; g.lineWidth = 34; g.lineCap = 'round';
    for (let y = -h; y < h * 2; y += 150) {                // espiral de chocolate
      g.beginPath(); g.moveTo(-20, y); g.lineTo(w + 20, y + 120); g.stroke();
    }
    g.strokeStyle = 'rgba(255,240,210,0.35)'; g.lineWidth = 6;
    for (let y = -h; y < h * 2; y += 150) { g.beginPath(); g.moveTo(-20, y + 40); g.lineTo(w + 20, y + 160); g.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 1.6);
  return t;
}

function streakAlpha() {
  return canvasTex(64, 256, (g, w, h) => {
    const v = g.createLinearGradient(0, 0, 0, h);
    v.addColorStop(0, '#000'); v.addColorStop(0.2, '#fff'); v.addColorStop(0.75, '#bbb'); v.addColorStop(1, '#000');
    g.fillStyle = v; g.fillRect(0, 0, w, h);
    const hz = g.createLinearGradient(0, 0, w, 0);
    hz.addColorStop(0, 'rgba(0,0,0,1)'); hz.addColorStop(0.5, 'rgba(0,0,0,0)'); hz.addColorStop(1, 'rgba(0,0,0,1)');
    g.fillStyle = hz; g.fillRect(0, 0, w, h);
  }, { colorSpace: THREE.NoColorSpace });
}

function radialShadowTexture() {
  return canvasTex(256, 256, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    r.addColorStop(0, 'rgba(40,0,30,0.55)');
    r.addColorStop(0.45, 'rgba(40,0,30,0.22)');
    r.addColorStop(1, 'rgba(40,0,30,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, h);
  });
}

function mulberry32(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
