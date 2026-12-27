/* The hideout stage: the four thieves on a turntable. The one in front gets
   the lamp, and can be turned with a drag. */
import * as THREE from 'three';
import { Actor, beam, calm, damask, dispose, load, loop, stage } from './kit.js';

export const ORDER = ['ghost', 'manipulator', 'opportunist', 'escape'];
const TRICK = { ghost: ['creep', 0.9], manipulator: ['point', 1], opportunist: ['question', 1], escape: ['sprint', 0.95] };

export async function crew(canvas, { onPick }) {
  const casts = await Promise.all(ORDER.map(load));
  const { gl, scene } = stage(canvas, 1.25);
  const still = calm();
  scene.background = new THREE.Color('#071a1b'); scene.fog = new THREE.Fog('#071a1b', 9, 17);
  scene.environmentIntensity = 0.22;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 30);
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const gold = std({ color: '#d9a052', metalness: 0.86, roughness: 0.3, envMapIntensity: 1.4 });

  const wall = new THREE.Mesh(new THREE.PlaneGeometry(20, 7), std({ map: damask([9, 2.4]), roughness: 0.8 }));
  wall.position.set(0, 3, -4.6); scene.add(wall);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 14), std({ color: '#3a0d18', roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  /* gilded arches along the back wall */
  for (let i = -3; i <= 3; i++) {
    const g = new THREE.Group(); g.position.set(i * 2.5, 0, -4.45);
    for (const r of [0.98, 1.08]) {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 8, 48, Math.PI), gold); arc.position.y = 2.5; g.add(arc);
      for (const x of [-r, r]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.5, 8), gold); p.position.set(x, 1.25, 0); g.add(p); }
    }
    scene.add(g);
  }

  const table = new THREE.Group(); table.position.z = -0.6; scene.add(table);
  const R = 1.95;
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.95, R + 1, 0.12, 96), std({ color: '#2b1210', roughness: 0.45 })); disc.position.y = 0.06; disc.receiveShadow = true; table.add(disc);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(R + 0.96, 0.022, 10, 120), gold); lip.rotation.x = Math.PI / 2; lip.position.y = 0.12; table.add(lip);
  const actors = casts.map((file, i) => {
    const seat = new THREE.Group(); const a = (i * Math.PI) / 2;
    seat.position.set(Math.sin(a) * R, 0.12, Math.cos(a) * R); seat.rotation.y = a; table.add(seat);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.72, 0.14, 64), std({ color: '#4b1c1c', roughness: 0.5 })); ped.position.y = 0.07; ped.receiveShadow = ped.castShadow = true; seat.add(ped);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.67, 0.02, 10, 72), gold.clone()); ring.rotation.x = Math.PI / 2; ring.position.y = 0.14; seat.add(ring);
    const act = new Actor(file); act.root.position.y = 0.14; act.root.rotation.y = Math.PI; seat.add(act.root); act.play('idle', 0);
    act.mixer.update(i * 0.7);
    return { act, ring };
  });

  scene.add(new THREE.HemisphereLight('#7fb6b4', '#5a1a22', 1.25));
  const key = new THREE.SpotLight('#ffdda8', 95, 11, 0.32, 0.75, 2); key.position.set(0.9, 5.2, 4); key.target.position.set(0, 0.9, 1.3);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.03; scene.add(key, key.target);
  const rim = new THREE.SpotLight('#59e0c0', 60, 10, 0.5, 0.8, 2); rim.position.set(-2.6, 3.2, -1.6); rim.target.position.set(0, 1, 1.3); scene.add(rim, rim.target);
  const warm = new THREE.PointLight('#ff9d4a', 26, 10, 1.8); warm.position.set(0, 2.6, -3.6); scene.add(warm);
  const shaft = beam(5, 1.1, '#ffd9a0', 0.12); shaft.position.set(0, 5.4, 1.35); scene.add(shaft);

  let pick = 0; let turn = 0; let spin = 0; let busy = 0;
  const size = () => {
    const w = canvas.clientWidth; const h = canvas.clientHeight; if (!w || !h) return;
    gl.setSize(w, h, false); camera.aspect = w / h;
    if (w > 900) camera.setViewOffset(w, h, -w * 0.2, 0, w, h); else camera.clearViewOffset();
    const d = w > 900 ? 8.1 : Math.max(7.4, 3.6 / camera.aspect + 3.4);
    camera.position.set(0, 1.55, d); camera.lookAt(0, w > 900 ? 1.18 : 1.15, 0); camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(size); ro.observe(canvas); size();

  /* Drag sideways to turn the thief round. A longer flick moves the table. */
  let from = null;
  const down = (e) => { from = { x: e.clientX, spin, t: performance.now() }; canvas.setPointerCapture?.(e.pointerId); };
  const drag = (e) => { if (from) spin = from.spin + (e.clientX - from.x) * 0.012; };
  const up = (e) => {
    if (!from) return; const dx = e.clientX - from.x; const quick = performance.now() - from.t < 300; from = null;
    if (quick && Math.abs(dx) > 45) { spin = 0; onPick((pick + (dx < 0 ? 1 : 3)) % 4); }
  };
  const drop = () => { from = null; };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', drag);
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', drop);

  const mint = new THREE.Color('#2fae87'); const off = new THREE.Color('#000000');
  const show = () => { const [clip, speed] = TRICK[ORDER[pick]]; actors[pick].act.play(clip, 0.25, speed); busy = 2.6; };
  let first = true;
  const stop = loop(canvas, (dt) => {
    if (first) { first = false; show(); }
    const want = (-pick * Math.PI) / 2; let d = (want - turn) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
    turn += still ? d : d * Math.min(1, dt * 4.2); table.rotation.y = turn;
    if (busy > 0) { busy -= dt; if (busy <= 0) actors[pick].act.play('idle', 0.4); }
    actors.forEach(({ act, ring }, i) => {
      const goal = Math.PI + (i === pick ? spin : 0);
      act.root.rotation.y += (goal - act.root.rotation.y) * Math.min(1, dt * 10);
      act.update(dt); ring.material.emissive.lerp(i === pick ? mint : off, Math.min(1, dt * 5));
    });
    gl.render(scene, camera);
  });

  return {
    pick(i) { if (i !== pick) { actors[pick].act.play('idle', 0.3); pick = i; spin = 0; } show(); },
    destroy() { stop(); ro.disconnect(); canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', drag); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', drop); dispose(gl, scene); },
  };
}
