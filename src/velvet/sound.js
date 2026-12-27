/* The game's own effects. Nothing is fetched or played until the visitor turns
   sound on. */
import { BASE } from './kit-base.js';

let ctx = null; const bank = {}; let on = false;
const NAMES = ['glass', 'alarm_short', 'notice', 'whistle', 'dial0', 'dial1', 'dial2', 'catch', 'hide', 'pickup', 'bolt'];

export async function setSound(v) {
  on = v;
  if (!v) return;
  ctx ||= new AudioContext();
  ctx.resume();
  await Promise.all(NAMES.filter((n) => !bank[n]).map(async (n) => {
    try {
      const r = await fetch(`${BASE}/sound/${n}.m4a`);
      bank[n] = await ctx.decodeAudioData(await r.arrayBuffer());
    } catch { /* a missing sound is only a quiet moment */ }
  }));
  play('pickup', 0.5);
}

export function play(name, volume = 0.7, delay = 0) {
  if (!on || !ctx || !bank[name]) return;
  const s = ctx.createBufferSource(); const g = ctx.createGain();
  s.buffer = bank[name]; g.gain.value = volume;
  s.connect(g).connect(ctx.destination); s.start(ctx.currentTime + delay);
}
