/* Shared by the two live scenes on The Velvet Four's page: loading the game's
   own models, giving them the soft velvet edge light the game gives them, and
   drawing the few surfaces that are painted rather than modelled. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

import { BASE } from './kit-base.js';
export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const time = { value: 0 };

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const files = new Map();
export function load(name) {
  if (!files.has(name)) files.set(name, loader.loadAsync(`${BASE}/models/${name}.glb`));
  return files.get(name);
}

/* The game lights cloth with a warm rim along its upper edges. Without it the
   dark coats disappear into a dark room. */
function velvet(m) {
  if (m.userData.velvet) return;
  m.userData.velvet = true;
  const cloth = m.name === 'silk';
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `
      #include <emissivemap_fragment>
      float vfEdge = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.);
      float vfTop = smoothstep(-.75, .82, normal.y - .54 * normal.x);
      totalEmissiveRadiance += diffuseColor.rgb * .1
        + vfEdge * vfTop * vec3(1., .62, .32) * .2
        + vfEdge * (1. - vfTop) * vec3(.08, .2, .3) * .35;`);
    if (!cloth) return;
    /* The scarf's second texture coordinate holds how far it is from the knot. */
    s.uniforms.vfTime = time;
    s.vertexShader = `attribute vec2 uv1;\nuniform float vfTime;\n${s.vertexShader}`.replace('#include <project_vertex>', `
      float vfEnd = clamp(uv1.x, 0., 1.);
      float vfPhase = vfTime * 4.2 - vfEnd * 4.4;
      transformed.y += vfEnd * vfEnd * (.05 * sin(vfPhase) + .03 * sin(vfPhase * 2.3) + .05);
      transformed.x += vfEnd * vfEnd * .04 * cos(vfPhase);
      #include <project_vertex>`);
  };
  m.customProgramCacheKey = () => (cloth ? 'vf-silk' : 'vf');
}

export function dress(root, { cast = true, receive = true } = {}) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = cast; o.receiveShadow = receive;
    if (o.isSkinnedMesh) o.frustumCulled = false;
    const m = o.material;
    if (m.name === 'gem') {
      m.color.set('#8f0420'); m.roughness = 0.04; m.metalness = 0.35; m.flatShading = true;
      m.emissive = new THREE.Color('#5c0014'); m.emissiveIntensity = 0.3; m.envMapIntensity = 8;
    } else if (m.name === 'gold' || m.name === 'brass') {
      m.metalness = 0.86; m.roughness = 0.28; m.color.set(m.name === 'gold' ? '#e9ad52' : '#b57a35'); m.envMapIntensity = 1.5;
    } else if (m.name === 'lamp') {
      m.emissive = new THREE.Color('#ffb75a'); m.emissiveIntensity = 1.5;
    } else velvet(m);
  });
  return root;
}

export class Actor {
  constructor(gltf) {
    this.root = new THREE.Group();
    /* A copy: the Ghost stands in both scenes, and a model has only one parent. */
    this.body = dress(clone(gltf.scene));
    this.root.add(this.body);
    this.mixer = new THREE.AnimationMixer(this.body);
    this.clips = Object.fromEntries(gltf.animations.map((a) => [a.name, this.mixer.clipAction(a)]));
    this.now = null;
  }
  play(name, fade = 0.25, speed = 1) {
    const next = this.clips[name];
    if (!next) return;
    next.timeScale = speed;
    if (this.now === next) return;
    next.reset().setEffectiveWeight(1).play();
    if (this.now && fade) next.fadeIn(fade);
    if (this.now) this.now.fadeOut(fade);
    this.now = next;
  }
  /* The models look down their own -Z, as they do in the game. */
  face(x, z) { this.aim = Math.atan2(-x, -z); }
  update(dt) {
    if (this.aim !== undefined) {
      let d = (this.aim - this.root.rotation.y) % (Math.PI * 2);
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      this.root.rotation.y += d * Math.min(1, dt * 9);
    }
    this.mixer.update(dt);
  }
}

export function stage(canvas, exposure = 1.1) {
  const small = window.innerWidth < 760;
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.6 : 1.75));
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = exposure;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(gl);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
  pm.dispose();
  return { gl, scene, small };
}

/* Runs only while the canvas is on screen and the tab is in front. */
export function loop(canvas, frame) {
  let id = 0; let last = 0; let seen = false; let dead = false;
  const tick = (t) => {
    id = 0;
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
    last = t; time.value += dt;
    frame(dt, t / 1000);
    ask();
  };
  const ask = () => { if (!id && seen && !dead && !document.hidden) id = requestAnimationFrame(tick); };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; last = 0; ask(); }, { rootMargin: '80px' });
  io.observe(canvas);
  const vis = () => { last = 0; ask(); };
  document.addEventListener('visibilitychange', vis);
  return () => { dead = true; cancelAnimationFrame(id); io.disconnect(); document.removeEventListener('visibilitychange', vis); };
}

export function picture(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

export const damask = (repeat) => picture(256, 384, (g, w, h) => {
  g.fillStyle = '#0d4640'; g.fillRect(0, 0, w, h);
  /* An open fan, the shape on the game's plinths and balconies. */
  const fan = (x, y) => {
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + (i * Math.PI) / 8;
      g.beginPath(); g.moveTo(x, y + 26); g.arc(x, y + 26, i % 2 ? 66 : 80, a - 0.13, a + 0.13); g.closePath(); g.fill();
    }
    g.beginPath(); g.arc(x, y + 26, 17, 0, 7); g.fill();
  };
  g.fillStyle = '#135049';
  fan(w / 2, h * 0.3); fan(0, h * 0.8); fan(w, h * 0.8);
  g.strokeStyle = 'rgba(214,160,84,.16)'; g.lineWidth = 2;
  for (const [x, y] of [[w / 2, h * 0.3], [0, h * 0.8], [w, h * 0.8]]) {
    g.beginPath(); g.moveTo(x, y - 150); g.lineTo(x + 112, y); g.lineTo(x, y + 150); g.lineTo(x - 112, y); g.closePath(); g.stroke();
  }
}, repeat);

export const marble = (repeat) => picture(512, 512, (g, w) => {
  const half = w / 2; let s = 7;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 4; i++) {
    const x = (i % 2) * half; const y = (i >> 1) * half; const dark = (i % 2) ^ (i >> 1);
    g.save(); g.beginPath(); g.rect(x, y, half, half); g.clip();
    g.fillStyle = dark ? '#1b2432' : '#a39c91'; g.fillRect(x, y, half, half);
    for (let k = 0; k < 7; k++) {
      g.strokeStyle = dark ? 'rgba(140,160,185,.13)' : 'rgba(70,62,60,.15)'; g.lineWidth = 1 + rnd() * 3;
      g.beginPath(); let px = x + rnd() * half; let py = y; g.moveTo(px, py);
      while (py < y + half) { px += (rnd() - 0.4) * 46; py += 22; g.lineTo(px, py); } g.stroke();
    }
    g.restore();
  }
  g.strokeStyle = 'rgba(196,146,76,.55)'; g.lineWidth = 3; g.strokeRect(0, 0, half, half); g.strokeRect(half, half, half, half);
}, repeat);

export const carpet = (repeat) => picture(512, 512, (g, w, h) => {
  g.fillStyle = '#7d0f22'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#d6a054'; g.lineWidth = 7;
  for (const x of [34, w - 34]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  g.lineWidth = 3;
  for (const x of [86, w - 86]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  g.lineWidth = 4;
  for (const y of [128, 384]) for (const x of [60, w - 60]) {
    g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.strokeRect(-10, -10, 20, 20); g.restore();
  }
}, repeat);

export const glow = () => picture(128, 128, (g) => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
});

/* A beam of light in dusty air: brightest at the source, soft at its sides. */
export function beam(length, radius, color, strength) {
  const geo = new THREE.CylinderGeometry(0.05, radius, length, 40, 1, true);
  geo.translate(0, -length / 2, 0);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { tone: { value: new THREE.Color(color) }, strength: { value: strength } },
    vertexShader: 'varying vec3 n; varying vec3 v; varying float d; void main(){ d=uv.y; n=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); v=normalize(-p.xyz); gl_Position=projectionMatrix*p; }',
    fragmentShader: 'uniform vec3 tone; uniform float strength; varying vec3 n; varying vec3 v; varying float d; void main(){ float soft=pow(abs(dot(normalize(n),v)),2.2); gl_FragColor=vec4(tone, soft*pow(d,1.6)*strength); }',
  });
  return new THREE.Mesh(geo, mat);
}

export function dispose(gl, scene) {
  scene.traverse((o) => {
    if (o.geometry && !o.userData.keep) o.geometry.dispose();
    for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose(); }
  });
  scene.environment?.dispose();
  gl.dispose();
  files.clear();
}
