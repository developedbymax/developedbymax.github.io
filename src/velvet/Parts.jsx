import { useEffect, useRef, useState } from 'react';
import { play } from './sound.js';

export const Gem = (p) => (
  <svg viewBox="0 0 512 512" aria-hidden="true" {...p}>
    <path fill="#edbf78" d="M77 152h62l117 235 117-235h62L256 455z" />
    <path fill="#ff5566" d="M194 105h124l50 58H145z" /><path fill="#ffa79c" d="M194 105h62l-46 58h-65z" />
    <path fill="#cf123f" d="m145 163 111 142-46-142z" /><path fill="#ff2a55" d="m210 163 46 142 46-142z" /><path fill="#8d0b3b" d="m302 163-46 142 112-142z" />
  </svg>
);

/* ------------------------------------------------- the display case ---- */
const WAYS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
const poly = (r, off = 22.5) => Array.from({ length: 8 }, (_, i) => {
  const a = ((i * 45 + off) * Math.PI) / 180; return [Math.sin(a) * r, -Math.cos(a) * r];
});
const pts = (list) => list.map((p) => p.map((n) => n.toFixed(2)).join(',')).join(' ');
const RED = ['#7c0f2d', '#a01638', '#c32146', '#93122f', '#6c0b26', '#86102f', '#b01a3f', '#98133a'];

function Ring({ out, inn, turn, name }) {
  const a = poly(out); const b = poly(inn);
  return (
    <g className="ring" style={{ transform: `rotate(${turn * 45}deg)` }} data-ring={name}>
      {a.map((p, i) => {
        const j = (i + 1) % 8;
        return <polygon key={i} points={pts([p, a[j], b[j], b[i]])} fill={i === 7 ? '#fff1ea' : RED[i]} stroke="#ff9fae" strokeWidth=".7" strokeOpacity=".5" />;
      })}
    </g>
  );
}

export function CaseLock({ children }) {
  const [clue, setClue] = useState(2);
  const [outer, setOuter] = useState(0);
  const [inner, setInner] = useState(7);
  const [result, setResult] = useState(null);
  const turn = (fn) => { if (result === 'open') return; fn((n) => n + 1); setResult(null); play('dial1', 0.6); };
  const lift = () => {
    if (outer % 8 === clue && inner % 8 === clue) { setResult('open'); play('glass', 0.8); play('pickup', 0.7, 0.4); }
    else { setResult('stuck'); play('bolt', 0.6); }
  };
  const again = () => { setClue((c) => (c + 3) % 8); setResult(null); play('dial2', 0.6); };
  return (
    <div className={`lock ${result || ''}`}>
      <div className="lock-gem">
        <svg viewBox="-150 -150 300 300" role="img" aria-label={`The ruby. Outer facet faces ${WAYS[outer % 8]}, second facet faces ${WAYS[inner % 8]}.`}>
          <g className="rays" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <path key={i} d="M0-104 7-146H-7z" transform={`rotate(${i * 22.5})`} />)}</g>
          <circle r="128" fill="none" stroke="#edbf78" strokeWidth="1.5" strokeOpacity=".5" />
          {['N', 'E', 'S', 'W'].map((c, i) => <text key={c} x={Math.sin(i * Math.PI / 2) * 128} y={-Math.cos(i * Math.PI / 2) * 128 + 6} textAnchor="middle">{c}</text>)}
          <Ring out={106} inn={80} turn={outer} name="outer" />
          <Ring out={77} inn={52} turn={inner} name="second" />
          <polygon points={pts(poly(49))} fill="#d62a50" stroke="#ff9fae" strokeWidth="1" /><polygon points={pts(poly(49).slice(4).concat([[0, 0]]))} fill="#ef4a6a" opacity=".55" />
          <circle r="5" fill="#ffd694" />
        </svg>
      </div>
      <div className="lock-copy">{children}<div className="lock-side">
        <p className="ledger">Ledger: the ruby was valued facing {WAYS[clue]}</p>
        <div className="lock-row">
          <button type="button" onClick={() => turn(setOuter)} disabled={result === 'open'}><span>Outer</span><b>{WAYS[outer % 8]}</b></button>
          <button type="button" onClick={() => turn(setInner)} disabled={result === 'open'}><span>Second</span><b>{WAYS[inner % 8]}</b></button>
        </div>
        {result === 'open'
          ? <button type="button" className="vf-btn" onClick={again}>Try another ruby</button>
          : <button type="button" className="vf-btn" onClick={lift}>Lift the glass</button>}
        <p className="lock-say" aria-live="polite">
          {result === 'open' ? 'Not a sound. The ruby is yours.' : result === 'stuck' ? 'It holds. Both bright facets must face the way the ledger says.' : 'Turn both bright facets to the bearing in the ledger.'}
        </p>
      </div></div>
    </div>
  );
}

/* ------------------------------------------------------ the floor plan -- */
const ROOMS = [
  ['Coach bays', 0, 0, 150, 120, 'out'], ['Fossil lobby', 150, 0, 170, 120, 'gold'], ['', 320, 0, 54, 120, 'step'], ['Bone lab', 374, 0, 146, 120, 'staff'],
  ['Quarry ramp', 0, 120, 120, 190, 'step'], ['Skeleton hall', 120, 120, 225, 190, 'room'], ['Freight lift', 345, 120, 175, 190, 'staff'],
  ['Dig trench', 0, 310, 156, 140, 'out'], ['Fossil store', 156, 310, 175, 140, 'room'], ['Truck yard', 331, 310, 189, 140, 'out'],
];
const ROUTE = 'M58 74 H150 L268 62 V120 L262 215 V310 L268 392 H331 L430 384';
export const STOPS = [
  ['Evidence', 'Find the papers first: a letter, a print, a name in the visitor book. They tell you how the case opens.'],
  ['Exhibit', 'Take the star exhibit. On some jobs you leave it hanging and only need the photograph.'],
  ['Exit', 'The doors lock behind you. Plan a second way out before you need one.'],
];

export function Plan({ progress }) {
  const path = useRef(null); const you = useRef(null); const guards = useRef([]);
  const [len, setLen] = useState(1000);
  useEffect(() => { setLen(path.current.getTotalLength()); }, []);
  useEffect(() => {
    const p = path.current; const l = p.getTotalLength(); const at = p.getPointAtLength(l * progress); const next = p.getPointAtLength(Math.min(l, l * progress + 2));
    const a = progress > 0.995 ? 0 : (Math.atan2(next.y - at.y, next.x - at.x) * 180) / Math.PI;
    you.current.setAttribute('transform', `translate(${at.x} ${at.y}) rotate(${a})`);
    const s = progress * Math.PI * 5;
    guards.current[0]?.setAttribute('transform', `translate(${185 + 110 * (0.5 + 0.5 * Math.cos(s * 0.8))} 262) rotate(${Math.sin(s * 0.8) > 0 ? 180 : 0})`);
    guards.current[1]?.setAttribute('transform', `translate(${452} ${168 + 90 * (0.5 + 0.5 * Math.sin(s * 0.7))}) rotate(${Math.cos(s * 0.7) > 0 ? 90 : -90})`);
  }, [progress]);
  const stop = progress < 0.3 ? 0 : progress < 0.66 ? 1 : 2;
  return (
    <svg className="plan" viewBox="-14 -14 548 478" role="img" aria-label="A museum floor plan. A route runs from the coach bays through the fossil lobby and the skeleton hall to the truck yard, past two guards.">
      <defs>
        <pattern id="vf-step" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 1H9" stroke="#c9a978" strokeOpacity=".4" /></pattern>
        <linearGradient id="vf-cone"><stop offset="0" stopColor="#ffe2a0" stopOpacity=".75" /><stop offset="1" stopColor="#ffe2a0" stopOpacity="0" /></linearGradient>
      </defs>
      {ROOMS.map(([n, x, y, w, h, kind], i) => (
        <g key={i} className={`room ${kind}`}>
          <rect x={x} y={y} width={w} height={h} />
          {kind === 'step' && <rect x={x + 12} y={y + (n ? 60 : 14)} width={w - 24} height={h - (n ? 76 : 28)} fill="url(#vf-step)" />}
          {n && <text x={x + 13} y={y + 25}>{n}</text>}
        </g>
      ))}
      {[[150, 74, 'v'], [268, 120, 'h'], [262, 310, 'h'], [331, 392, 'v'], [345, 215, 'v'], [60, 120, 'h'], [430, 310, 'h'], [320, 60, 'v'], [156, 392, 'v']].map(([x, y, d], i) => (
        <rect key={i} className="door" x={d === 'v' ? x - 2.5 : x - 13} y={d === 'v' ? y - 13 : y - 2.5} width={d === 'v' ? 5 : 26} height={d === 'v' ? 26 : 5} />
      ))}
      {[0, 1].map((i) => (
        <g key={i} ref={(e) => { guards.current[i] = e; }}><path d="M0 0 62-24A66 66 0 0 1 62 24Z" fill="url(#vf-cone)" /><path className="guard" d="M0-7 7 0 0 7-7 0z" /></g>
      ))}
      <path d={ROUTE} className="route ghosted" />
      <path ref={path} d={ROUTE} className="route" style={{ strokeDasharray: len, strokeDashoffset: len * (1 - progress) }} />
      {[[268, 62], [262, 215], [430, 384]].map(([x, y], i) => (
        <g key={i} className={`mark ${i < stop || (i === stop && progress > [0.24, 0.55, 0.97][i]) ? 'done' : ''}`} transform={`translate(${x} ${y})`}><circle r="13" /><text y="5" textAnchor="middle">{i + 1}</text></g>
      ))}
      <g ref={you}><circle r="14" className="halo" /><path className="you" d="M-6-7 9 0-6 7-2 0z" /></g>
    </svg>
  );
}
