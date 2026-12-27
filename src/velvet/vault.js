/* The crown vault at the top of the page. The room is lit by one lamp over the
   case, a guard's torch, and the torch the visitor is holding. */
import * as THREE from 'three';
import { Actor, beam, calm, carpet, damask, dispose, dress, glow, load, loop, marble, stage } from './kit.js';
import { play } from './sound.js';

const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const lerp = THREE.MathUtils.lerp;

export async function vault(canvas, { onState, bubble }) {
  const [regent, column, statue, chandelier, rope, lamp, curtain, beacon, ghostFile, guardFile] = await Promise.all(
    ['regent', 'column_palace', 'statue_guardian', 'chandelier', 'rope_line', 'wall_lamp', 'curtain_alcove', 'alarm_beacon', 'ghost', 'guard'].map(load));

  const { gl, scene, small } = stage(canvas, 1.2);
  const still = calm();
  scene.background = new THREE.Color('#050d12');
  scene.fog = new THREE.Fog('#050d12', 8, 17);
  scene.environmentIntensity = 0.14;
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);

  /* ---- the room ---- */
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const gold = std({ color: '#d9a052', metalness: 0.86, roughness: 0.3, envMapIntensity: 1.5 });
  const dark = std({ color: '#2a1512', roughness: 0.55 });
  const box = (w, h, d, m, x, y, z, parent = scene) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
  };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(22, 20), std({ map: marble([7, 6.4]), roughness: 0.32, metalness: 0.05, envMapIntensity: 1.6 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 16), std({ map: carpet([1, 6.4]), roughness: 0.95 }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.012, 0); rug.receiveShadow = true; scene.add(rug);

  const wall = new THREE.Mesh(new THREE.PlaneGeometry(22, 6.4), std({ map: damask([11, 2.3]), roughness: 0.75 }));
  wall.position.set(0, 3.2, -6.3); wall.receiveShadow = true; scene.add(wall);
  box(22, 1, 0.16, dark, 0, 0.5, -6.22); box(22, 0.07, 0.24, gold, 0, 1.03, -6.2);
  box(22, 0.3, 0.3, dark, 0, 5.3, -6.2); box(22, 0.07, 0.36, gold, 0, 5.12, -6.18);
  const place = (file, x, y, z, turn = 0, s = 1) => {
    const o = dress(file.scene.clone(true)); o.position.set(x, y, z); o.rotation.y = turn; o.scale.setScalar(s); scene.add(o); return o;
  };
  for (const x of [-7.4, -3.7, 3.7, 7.4]) place(column, x, 0, -5.3);
  for (const x of [-2.25, 2.25]) place(statue, x, 0, -5.35, Math.PI, 1.12);
  place(curtain, 0, 0, -5.55, Math.PI, 1.45);
  for (const x of [-5.55, 5.55]) {
    place(lamp, x, 2.5, -6.08, Math.PI, 1.3);
    const l = new THREE.PointLight('#ff9d4a', 5, 5, 2); l.position.set(x, 3, -5.5); scene.add(l);
  }
  for (const x of [-2.6, 2.6]) place(rope, x, 0, -1.2, 0, 1);
  place(chandelier, 0, 4.1, -3.4, 0, 1.25);
  const chLight = new THREE.PointLight('#ffb468', 7, 8, 2); chLight.position.set(0, 4.3, -3.4); scene.add(chLight);

  /* ---- the case ---- */
  const base = new THREE.Group(); scene.add(base);
  const white = std({ color: '#d9cfbd', roughness: 0.42 });
  box(1.22, 0.1, 1.22, gold, 0, 0.05, 0, base); box(1.1, 0.68, 1.1, white, 0, 0.44, 0, base);
  box(1.24, 0.08, 1.24, white, 0, 0.82, 0, base); box(1.26, 0.03, 1.26, gold, 0, 0.785, 0, base);
  for (const x of [-0.42, 0.42]) box(0.018, 0.5, 0.012, gold, x, 0.44, 0.555, base);
  for (const y of [0.2, 0.68]) box(0.858, 0.018, 0.012, gold, 0, y, 0.555, base);
  const crownSet = dress(regent.scene.clone(true)); crownSet.position.y = 0.86; scene.add(crownSet);
  crownSet.updateMatrixWorld(true);
  const crown = new THREE.Group(); scene.add(crown);
  const HOME = new THREE.Vector3(0, 1.45, 0); crown.position.copy(HOME); crown.updateMatrixWorld(true);
  crown.attach(crownSet.getObjectByName('prize'));

  const glass = new THREE.Group(); glass.position.y = 0.86; scene.add(glass);
  const W = 1.12; const H = 1.02;
  const pane = new THREE.Mesh(new THREE.BoxGeometry(W, H, W), new THREE.MeshPhysicalMaterial({
    color: '#bfe9e2', transparent: true, opacity: 0.075, roughness: 0.03, envMapIntensity: 5, depthWrite: false, side: THREE.DoubleSide }));
  pane.position.y = H / 2; glass.add(pane);
  const bar = (w, h, d, x, y, z) => { const o = box(w, h, d, gold, x, y, z, glass); o.receiveShadow = false; };
  for (const a of [-W / 2, W / 2]) {
    for (const b of [-W / 2, W / 2]) bar(0.026, H, 0.026, a, H / 2, b);
    for (const y of [0, H]) { bar(W, 0.026, 0.026, 0, y, a); bar(0.026, 0.026, W, a, y, 0); }
  }

  /* ---- lights ---- */
  const hemi = new THREE.HemisphereLight('#4d7f96', '#1a0f14', 0.55); scene.add(hemi);
  const key = new THREE.SpotLight('#ffd9a0', 85, 9, 0.36, 0.7, 2);
  key.position.set(0.5, 5, 1.5); key.target.position.set(0, 1.1, 0); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; scene.add(key, key.target);
  const shaft = beam(4.6, 1.15, '#ffcf8a', 0.17); shaft.position.set(0, 5.4, 0); scene.add(shaft);
  const moon = new THREE.DirectionalLight('#6fa3d6', 0.7); moon.position.set(-6, 6, 4); scene.add(moon);
  const hand = new THREE.SpotLight('#fff0cf', 46, 16, 0.2, 0.85, 1.6); scene.add(hand, hand.target);
  const red = new THREE.PointLight('#ff1530', 0, 14, 1.4); red.position.set(0, 3.6, -1.5); scene.add(red);
  const sirens = [-3.7, 3.7].map((x) => {
    const b = place(beacon, x, 3.6, -4.8, Math.PI, 1.5);
    const s = beam(6, 1.5, '#ff2238', 0); s.position.set(x, 3.6, -4.5); scene.add(s); return { b, s, x };
  });

  /* A spark on the stone, and dust in the lamp light. */
  const dot = glow();
  const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: '#ff5b72', transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
  spark.scale.setScalar(1.5); crown.add(spark);
  const N = small ? 70 : 150; const dust = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) dust.set([(Math.random() - 0.5) * 3, Math.random() * 4.5, (Math.random() - 0.5) * 3], i * 3);
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dust, 3));
  const motes = new THREE.Points(dg, new THREE.PointsMaterial({ map: dot, size: 0.03, color: '#ffdca4', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(motes);

  /* ---- the cast ---- */
  const ghost = new Actor(ghostFile); scene.add(ghost.root);
  const guard = new Actor(guardFile); scene.add(guard.root);
  const torch = beam(4.2, 1.05, '#ffe2a0', 0.32); torch.rotation.x = Math.PI / 2 - 0.2;
  const torchArm = new THREE.Group(); torchArm.position.set(0.3, 0.95, -0.3); torchArm.add(torch); guard.root.add(torchArm);
  const torchLight = new THREE.SpotLight('#ffe0a0', 26, 7, 0.3, 0.7, 1.4);
  torchLight.position.set(0, 0, 0); torchLight.target.position.set(0, -0.8, -4); torchArm.add(torchLight, torchLight.target);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.54, 64), new THREE.MeshBasicMaterial({ color: '#83f5ce', transparent: true, opacity: 0.75 }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.025; ghost.root.add(ring);

  const SPOT = { x: 1.42, z: 0.62 };
  let state = 'quiet'; let clock = 0; let beat = 0; let alarm = 0; let dir = 1; let pause = 0;
  const reset = () => {
    ghost.root.visible = true; ghost.root.position.set(SPOT.x, 0, SPOT.z); ghost.root.rotation.y = 0.9; ghost.face(-1, 0.55); ghost.play('low_idle', 0);
    scene.attach(crown); crown.position.copy(HOME); crown.quaternion.identity(); crown.scale.setScalar(1); crown.visible = true;
    glass.position.y = 0.86; glass.rotation.set(0, 0, 0);
  };
  reset();
  guard.root.position.set(-1.3, 0, -3.1); guard.play('walk', 0, 0.62); guard.face(1, 0);

  const set = (s) => { state = s; clock = 0; beat = 0; onState(s); };
  const say = (text, mark) => bubble(text, mark);

  function heist(dt) {
    clock += dt;
    const once = (n, at, fn) => { if (beat === n && clock >= at) { beat = n + 1; fn(); } };
    const g = guard.root.position; const t = ghost.root.position;
    if (state === 'taking') {
      once(0, 0, () => { play('glass', 0.8); ghost.play('creep', 0.2); });
      glass.position.y = 0.86 + ease(clock / 0.8) * 1.2; glass.rotation.z = ease(clock / 0.9) * -0.12;
      t.x = lerp(SPOT.x, 0.98, ease(clock / 0.8)); t.z = lerp(SPOT.z, 0.72, ease(clock / 0.8));
      const k = ease((clock - 0.6) / 0.6);
      crown.position.set(lerp(0, 0.72, k), HOME.y + Math.sin(k * Math.PI) * 0.35 - k * 0.72, lerp(0, 1.08, k));
      crown.scale.setScalar(lerp(1, 0.62, k)); crown.rotation.y = k * 2.4;
      if (clock > 1.25) {
        ghost.root.attach(crown); crown.position.set(0, 0.74, -0.5); crown.rotation.set(0.12, 0, 0);
        play('pickup', 0.8); play('alarm_short', 0.55, 0.25); play('whistle', 0.5, 0.7); set('alarm');
      }
    } else if (state === 'alarm') {
      once(0, 0.15, () => { guard.play('question', 0.15, 1.4); guard.face(-g.x, -g.z + 0.4); say('The stone! The stone is gone!', '!'); });
      once(1, 0.35, () => { ghost.play('sprint', 0.15, 1.15); ghost.face(1, 0.42); });
      once(2, 1.3, () => { guard.play('sprint', 0.2); });
      if (clock > 0.35) { t.x += dt * 2.5; t.z += dt * 1.1; ghost.face(1, 0.42); }
      if (clock > 1.3) {
        const tx = wide ? 1.35 : -0.2; const dx = tx - g.x; const dz = (g.x < tx - 0.7 ? -1.3 : 1.15) - g.z; const l = Math.hypot(dx, dz);
        if (l > 0.12) { g.x += (dx / l) * dt * 2.7; g.z += (dz / l) * dt * 2.7; guard.face(dx, dz); }
        else once(3, 0, () => { guard.play('question', 0.2); guard.face(-0.25, 1); });
      }
      if (clock > 3) ghost.root.visible = false;
      once(4, 4.4, () => { say('Where did you go?', '?'); });
      once(5, 6.6, () => { say('Nothing. Must be the wind.'); play('notice', 0.4); });
      if (clock > 9) { say(null); set('stolen'); }
    } else {
      if (state === 'stolen') { glass.position.y += (0.86 - glass.position.y) * Math.min(1, dt * 3); glass.rotation.z *= 1 - Math.min(1, dt * 3); }
      /* the round, along the back of the room, with a look into the dark at each end */
      if (g.z > -3.05) {
        const by = g.z > -0.9 && g.x < 2.3 && wide; const dx = (by ? 2.5 : dir * 3) - g.x; const dz = (by ? -1 : -3.1) - g.z; const l = Math.hypot(dx, dz) || 1;
        g.x += (dx / l) * dt * 1.3; g.z += (dz / l) * dt * 1.3; guard.face(dx, dz); guard.play('walk', 0.3, 0.62);
      } else if (pause > 0) { pause -= dt; if (pause <= 0) { dir *= -1; guard.face(dir, 0); guard.play('walk', 0.3, 0.62); } }
      else { g.x += dir * dt * 1.05; if (g.x * dir > (wide && dir < 0 ? 1.4 : 4.4)) { pause = 2.6; guard.play('idle', 0.3); guard.face(dir * 0.3, 1); } else guard.face(dir, 0.04); }
    }
    alarm += ((state === 'alarm' && clock < 7 ? 1 : 0) - alarm) * Math.min(1, dt * 2.6);
  }

  /* ---- framing ---- */
  const aim = { x: 0.35, y: 0.1 }; const see = { x: 0.35, y: 0.1 }; let scroll = 0; let wide = true;
  const size = () => {
    const w = canvas.clientWidth; const h = canvas.clientHeight; if (!w || !h) return;
    gl.setSize(w, h, false); camera.aspect = w / h; wide = w / h > 1;
    if (wide) camera.setViewOffset(w, h, -w * (w > 1100 ? 0.2 : 0.17), h * 0.01, w, h);
    else camera.setViewOffset(w, h, w * 0.06, h * 0.17, w, h);
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(size); ro.observe(canvas); size();
  const move = (e) => { const r = canvas.getBoundingClientRect(); aim.x = ((e.clientX - r.left) / r.width) * 2 - 1; aim.y = 1 - ((e.clientY - r.top) / r.height) * 2; };
  window.addEventListener('pointermove', move, { passive: true });
  const ray = new THREE.Raycaster(); const v2 = new THREE.Vector2(); const v3 = new THREE.Vector3();

  const stop = loop(canvas, (dt, t) => {
    heist(dt);
    ghost.update(dt); guard.update(dt);
    scroll += (Math.min(1, window.scrollY / (canvas.clientHeight || 1)) - scroll) * Math.min(1, dt * 7);
    const f = Math.min(1, dt * 5); see.x += (aim.x - see.x) * f; see.y += (aim.y - see.y) * f;
    const far = wide ? 6.4 : 8.6; const sway = still ? 0 : 1;
    camera.position.set(see.x * 0.45 * sway + scroll * -0.9, 1.75 + see.y * 0.16 * sway + scroll * 0.7, far - scroll * 1.9);
    camera.lookAt(0, 1.28 + scroll * 0.1, 0);
    camera.updateMatrixWorld();

    v2.set(see.x, see.y); ray.setFromCamera(v2, camera);
    hand.position.copy(camera.position).add(v3.set(0.3, -0.3, 0));
    hand.target.position.copy(ray.ray.origin).addScaledVector(ray.ray.direction, 9);

    if (crown.parent === scene && state !== 'taking') { crown.rotation.y = Math.sin(t * 0.35) * 0.5; crown.position.y = HOME.y; }
    spark.material.opacity = 0.3 + 0.12 * Math.sin(t * 1.7);
    motes.rotation.y = t * 0.02; motes.position.y = still ? 0 : Math.sin(t * 0.12) * 0.25;

    /* The siren turns slowly. It never flashes. */
    red.intensity = alarm * (still ? 40 : 40 + 12 * Math.sin(t * 3.2));
    hemi.color.setRGB(lerp(0.3, 0.85, alarm), lerp(0.5, 0.03, alarm), lerp(0.59, 0.08, alarm)); hemi.intensity = lerp(0.95, 2.1, alarm);
    key.intensity = lerp(85, 22, alarm); chLight.intensity = lerp(7, 2, alarm);
    for (const { s, x } of sirens) {
      s.material.uniforms.strength.value = alarm * 0.4;
      const a = still ? 0.6 : t * 1.9 + x; s.rotation.set(1.25, 0, 0); s.rotation.order = 'YXZ'; s.rotation.y = a;
    }
    /* The guard's speech, pinned over the hat. */
    v3.copy(guard.root.position); v3.y += 2.05; v3.project(camera);
    bubble.at?.((v3.x * 0.5 + 0.5) * canvas.clientWidth, (0.5 - v3.y * 0.5) * canvas.clientHeight);
    gl.render(scene, camera);
  });
  gl.compile(scene, camera);

  return {
    steal() { if (state === 'quiet') set('taking'); },
    putBack() { if (state === 'stolen') { reset(); play('catch', 0.6); set('quiet'); } },
    destroy() { stop(); ro.disconnect(); window.removeEventListener('pointermove', move); dispose(gl, scene); },
  };
}
