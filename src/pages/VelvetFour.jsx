import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import '@fontsource-variable/jost/wght.css';
import '../velvet/velvet.css';
import useMeta from '../components/useMeta.js';
import { EMAIL } from '../components/Layout.jsx';
import { meta } from '../meta.js';
import { BASE } from '../velvet/kit-base.js';
import { play, setSound } from '../velvet/sound.js';
import { CaseLock, Gem, Plan, STOPS } from '../velvet/Parts.jsx';

/* The Velvet Four's page is a small heist of its own. The 3D scenes use the
   game's models, the film is the game running, and the names, jobs and guards'
   lines are the game's own. three.js loads only here, after the page is up. */

/* No country in the address, so each visitor gets their own store. */
const APP_STORE = 'https://apps.apple.com/app/the-velvet-four-museum-heist/id6852952114';

const THIEVES = [
  { name: 'The Ghost', line: 'Slips past the guards', tricks: [['Veil', 'Softer steps, and guards see less far. Cameras miss you.'], ['Lure', 'A noise draws a guard to the room you choose.']] },
  { name: 'The Manipulator', line: 'Talks a way through', tricks: [['Bluff', 'Talk a nearby guard into letting you pass.'], ['Redirect', 'Send a guard you can see to another room.']] },
  { name: 'The Opportunist', line: 'Jams the cameras', tricks: [['Jam', 'Cameras, sensors and torches near you go dark for a while.'], ['Trace', 'See every guard and camera through the walls.']] },
  { name: 'The Escape Artist', line: 'Vaults the walls', tricks: [['Vault', 'Jump a marked wall from either side.'], ['Second wind', 'Sprint without a sound for a moment.']] },
];

const MUSEUMS = [
  { id: 'royal', name: 'Royal Meridian', line: 'Crowns and jewels. The stone is at the top of the grand stair, and someone has insured it three times.', jobs: ['Triple indemnity', 'Counterfeit crown', 'Coronation'] },
  { id: 'oriole', name: 'Oriole Museum of Art', line: 'Modern masterpieces round a garden court. A painter’s signature is hidden in the reeds.', jobs: ['Wet paint', 'A dark shipment', 'Missing inch'] },
  { id: 'kestrel', name: 'Kestrel Natural History', line: 'Bones, fossils and a live dig under the floor. Some of the plaster casts are not plaster.', jobs: ['Plaster king', 'Cold case', 'Red earth'] },
  { id: 'pelagos', name: 'Pelagos Maritime', line: 'Ships, sea charts and a harbour light that went dark on purpose. The ferry is your way out.', jobs: ['Wrong north', 'Dead air', 'All hands'] },
];

const OVERHEARD = [
  'Sixty million years, and still jumpy.', 'Floors don’t creak alone.', 'That is not modern art. It’s missing!', 'My coat! They left me the coat!',
  'Did that portrait blink?', 'Size nine. Heading in.', 'I need better shoes.', 'Lost at sea. Indoors.', 'Even the crowns are bored.', 'Just resting my eyes.',
];

const QUESTIONS = [
  ['When can I play it?', <>Now, on iPhone and iPad: <a href={APP_STORE} target="_blank" rel="noopener">get it on the App Store</a>. The Android version is being prepared for Google Play, and this page will link to it when it is out.</>],
  ['Which devices does it run on?', <>iPhone and iPad with iOS or iPadOS 16 or later, and phones and tablets with Android 10 or later.</>],
  ['Is it free?', <>Yes. The game shows some ads between heists, never during one, and offers videos for bonus coins. You never need to buy anything to finish a heist.</>],
  ['What can I buy?', <>Everything is optional, each a single payment and never a subscription. <strong>Remove Ads</strong> stops the full-screen ads and keeps the optional bonus videos. <strong>Velvet Edition</strong> has no ads at all, and adds velvet outfits for all four thieves and up to five automatic coin bonuses a day. It includes everything in Remove Ads, so you don’t need both. <strong>Coin packs</strong> add 1,000, 4,000 or 10,000 coins for more outfits. You earn the same coins by playing, and outfits never make a heist easier.</>],
  ['I bought something and it isn’t there', <>Connect to the internet, open the hideout, tap your coins to open Wardrobe, then tap Restore purchases. Use the Apple Account or Google Account that made the purchase. If a parent has to approve it, it arrives after they do. Purchases don’t carry over between the App Store and Google Play. Coins and the outfits you buy with them are saved on your device, so a restore can’t bring them back after you delete the game.</>],
  ['Can I get a refund?', <>The store you bought from handles refunds. Go to <a href="https://reportaproblem.apple.com" target="_blank" rel="noopener">reportaproblem.apple.com</a> for the App Store, or <a href="https://play.google.com/store/account" target="_blank" rel="noopener">your Google Play account</a>.</>],
  ['Where is my progress saved?', <>On your device. There is no account, and the game does not sync between devices. The heists play offline. Deleting the game deletes your progress, and Restore purchases does not bring it back.</>],
  ['The game can’t read or save my progress', <>If it can’t read your save, tap Retry. If that fails you can start a new campaign, and the old file is kept. If it says the save is from a newer version, update the game. If it can’t save, free some storage and try again before you close the game.</>],
  ['How do I change my ad choices?', <>Where the game asks for a choice, open Wardrobe and tap Ad privacy options. The <Link to="/the-velvet-four/privacy#ads">privacy policy</Link> explains what the ads use.</>],
  ['Something else went wrong', <>Write to <a href={`mailto:${EMAIL}?subject=The Velvet Four`}>{EMAIL}</a>. Tell us your device, its system version, the game’s version and what happened. If it was an ad, add the time, your country and a screenshot if you have one. Please don’t send passwords or payment details.</>],
];

/* Film that runs only while it is on screen, and not at all for a visitor who
   has asked for less motion. */
function Clip({ name, rate = 1, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    v.playbackRate = rate; v.defaultPlaybackRate = rate;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { rootMargin: '400px 0px' });
    io.observe(v);
    return () => io.disconnect();
  }, [rate]);
  return <video ref={ref} className={className} src={`${BASE}/video/${name}.mp4`} poster={`${BASE}/img/${name}.webp`} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />;
}

function useScene(open, args) {
  const canvas = useRef(null); const scene = useRef(null); const [ready, setReady] = useState(false); const [failed, setFailed] = useState(false);
  useEffect(() => {
    let gone = false; const el = canvas.current;
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      try {
        const made = await open(el, args);
        if (gone) { made.destroy(); return; }
        scene.current = made; setReady(true);
      } catch (err) { console.warn('3D scene unavailable', err); if (!gone) setFailed(true); }
    }, { rootMargin: '500px' });
    io.observe(el);
    return () => { gone = true; io.disconnect(); scene.current?.destroy(); scene.current = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return { canvas, scene, ready, failed };
}

const openVault = async (el, args) => (await import('../velvet/vault.js')).vault(el, args);
const openCrew = async (el, args) => (await import('../velvet/crew.js')).crew(el, args);

function Hud({ state }) {
  const bar = useRef(null); const [sound, toggle] = useState(false); const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => {
      const all = document.documentElement.scrollHeight - window.innerHeight;
      bar.current.style.transform = `scaleX(${all > 0 ? Math.min(1, window.scrollY / all) : 0})`;
      setSolid(window.scrollY > 40);
    };
    on(); window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on);
  }, []);
  const status = { quiet: 'Undetected', taking: 'Careful now', alarm: 'Chased', stolen: 'Got away' }[state];
  return (
    <header className={`hud${solid ? ' solid' : ''}`}>
      <a className="hud-mark" href="#top" aria-label="The Velvet Four, back to the top"><Gem /><span>The Velvet Four</span></a>
      <nav aria-label="On this page"><a href="#trailer">Trailer</a><a href="#thieves">Thieves</a><a href="#museums">Museums</a><a href="#information">Information</a></nav>
      <div className="hud-end">
        <div className="hud-status"><span aria-live="polite">{status}</span><i><b ref={bar} /></i></div>
        <button type="button" className="hud-sound" aria-pressed={sound} onClick={() => { toggle(!sound); setSound(!sound); }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" />{sound ? <path d="M15 9a4 4 0 0 1 0 6M17.5 6.5a7.7 7.7 0 0 1 0 11" /> : <path d="m15.5 9.5 5 5m0-5-5 5" />}</svg>
          <span>{sound ? 'Sound on' : 'Sound off'}</span>
        </button>
      </div>
    </header>
  );
}

function Hero({ state, setState }) {
  const bubble = useRef(null);
  const [say, setSay] = useState(null);
  const talk = useRef(null);
  if (!talk.current) {
    talk.current = (text, mark) => setSay(text ? { text, mark } : null);
    talk.current.at = (x, y) => { const el = bubble.current; if (el) { const w = window.innerWidth; el.style.transform = `translate(${Math.min(w - 130, Math.max(130, x))}px, ${Math.max(150, y)}px)`; } };
  }
  const { canvas, scene, ready, failed } = useScene(openVault, { onState: setState, bubble: talk.current });
  const label = { quiet: 'Steal the ruby', taking: 'Careful…', alarm: 'Run!', stolen: 'Put it back' }[state];
  return (
    <section className={`hero${ready ? ' ready' : ''}`} id="top">
      <canvas ref={canvas} aria-hidden="true" />
      <picture><source media="(max-aspect-ratio: 1/1)" srcSet={`${BASE}/img/vault-tall.webp`} /><img className="hero-still" src={`${BASE}/img/vault.webp`} alt="" fetchPriority="high" /></picture>
      <div className="hero-veil" aria-hidden="true" />
      <div ref={bubble} className="talk" aria-live="polite">{say && <p key={say.text}>{say.mark && <i className={say.mark === '?' ? 'ask' : undefined}>{say.mark}</i>}{say.text}</p>}</div>
      <div className="hero-copy">
        <h1>The Velvet Four<span>Museum Heist</span></h1>
        <p>Grab the ruby. Hide under a tablecloth. Blame the wind.</p>
        <div className="hero-act">
          {!failed && <button type="button" className="vf-btn" disabled={!ready || state === 'taking' || state === 'alarm'} onClick={() => (state === 'stolen' ? scene.current.putBack() : scene.current.steal())}>{label}</button>}
          <a className="vf-btn vf-store" href={APP_STORE} target="_blank" rel="noopener">Get it on the App Store</a>
          <a className="vf-line" href="#trailer">Watch the trailer</a>
        </div>
        <p className="soon">Free on iPhone and iPad. Coming soon to Android</p>
      </div>
    </section>
  );
}

function Trailer() {
  const video = useRef(null); const [on, setOn] = useState(false);
  const start = () => { setOn(true); video.current.controls = true; video.current.play().catch(() => {}); video.current.focus(); };
  return (
    <section className="trailer" id="trailer" aria-labelledby="trailer-h">
      <div className="lamp" aria-hidden="true" />
      <div className="frame">
        <video ref={video} poster={`${BASE}/img/trailer.webp`} preload="none" playsInline onEnded={() => { setOn(false); video.current.controls = false; video.current.load(); }}>
          <source src={`${BASE}/video/trailer.mp4`} type="video/mp4" /><track kind="captions" srcLang="en" label="English" src={`${BASE}/video/trailer.vtt`} />
        </video>
        {!on && <button type="button" className="frame-play" onClick={start} aria-label="Play the trailer, 48 seconds, with sound"><svg viewBox="0 0 80 80" aria-hidden="true"><path d="M40 3 77 40 40 77 3 40z" /><path className="tri" d="M33 27v26l21-13z" /></svg></button>}
      </div>
      <div className="plaque">
        <h2 id="trailer-h">The getaway, in 48 seconds</h2>
        <p>Filmed in the game. Please do not touch the alarm.</p>
      </div>
    </section>
  );
}

function Thieves() {
  const [pick, setPick] = useState(0);
  const choose = useCallback((i) => { setPick(i); play('dial0', 0.6); }, []);
  const { canvas, scene, ready, failed } = useScene(openCrew, { onPick: choose });
  useEffect(() => { if (ready) scene.current.pick(pick); }, [pick, ready, scene]);
  const t = THIEVES[pick];
  const keys = (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: 3, ArrowUp: 3 }[e.key]; if (!d) return;
    e.preventDefault(); const n = (pick + d) % 4; choose(n); document.getElementById(`thief-${n}`)?.focus();
  };
  return (
    <section className={`thieves${ready ? ' ready' : ''}`} id="thieves" aria-labelledby="thieves-h">
      <canvas ref={canvas} aria-hidden="true" />
      {(failed || !ready) && <picture><source media="(max-width: 900px)" srcSet={`${BASE}/img/crew-tall.webp`} /><img className="thieves-still" src={`${BASE}/img/crew.webp`} alt="" loading="lazy" /></picture>}
      <div className="thieves-copy">
        <h2 id="thieves-h">Pick your thief</h2>
        <div className="thieves-tabs" role="tablist" aria-label="Thieves" onKeyDown={keys}>
          {THIEVES.map((x, i) => <button key={x.name} id={`thief-${i}`} type="button" role="tab" aria-selected={i === pick} aria-controls="thief-panel" tabIndex={i === pick ? 0 : -1} onClick={() => choose(i)}>{x.name.replace('The ', '')}</button>)}
        </div>
        <div className="thief" id="thief-panel" role="tabpanel" aria-labelledby={`thief-${pick}`} key={pick}>
          <h3>{t.name}</h3><p>{t.line}</p>
          <dl>{t.tricks.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
      </div>
    </section>
  );
}

function Museums() {
  return (
    <section className="museums" id="museums" aria-labelledby="museums-h">
      <div className="museums-head"><h2 id="museums-h">Four grand museums</h2><p>Galleries, gardens, cellars, lifts and service stairs. Each museum has six contracts and its own way of catching you.</p></div>
      {MUSEUMS.map((m) => (
        <article key={m.id} className={`museum ${m.id}`}>
          <Clip name={m.id} rate={0.6} />
          <div className="museum-copy"><h3>{m.name}</h3><p>{m.line}</p><ul aria-label="Some of its contracts">{m.jobs.map((j) => <li key={j}>{j}</li>)}</ul></div>
        </article>
      ))}
    </section>
  );
}

function Route() {
  const ref = useRef(null); const [p, setP] = useState(0);
  useEffect(() => {
    let id = 0;
    const on = () => { if (!id) id = requestAnimationFrame(() => { id = 0; const r = ref.current.getBoundingClientRect(); const run = r.height - window.innerHeight; setP(Math.min(1, Math.max(0, (-r.top + window.innerHeight * 0.12) / (run * 0.94)))); }); };
    on(); window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on);
    return () => { cancelAnimationFrame(id); window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }, []);
  const at = p < 0.3 ? 0 : p < 0.66 ? 1 : 2;
  return (
    <section className="route-run" ref={ref} aria-labelledby="route-h">
      <div className="route-pin">
        <div className="route-copy"><h2 id="route-h">Plan the way out</h2>
          <ol>{STOPS.map(([k, v], i) => <li key={k} className={i === at ? 'on' : i < at ? 'done' : ''}><h3>{k}</h3><p>{v}</p></li>)}</ol></div>
        <Plan progress={p} />
      </div>
    </section>
  );
}

export default function VelvetFour() {
  useMeta(meta['/the-velvet-four']);
  const [now, setState] = useState('quiet');
  /* The vault stops when it is off screen, so a chase left running ends there. */
  const [away, setAway] = useState(false);
  const state = away && (now === 'alarm' || now === 'taking') ? 'stolen' : now;
  useEffect(() => { const on = () => setAway(window.scrollY > window.innerHeight); on(); window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on); }, []);
  useEffect(() => { const h = document.documentElement; const was = h.style.background; h.style.background = '#050d12'; h.style.scrollPaddingTop = '0'; return () => { h.style.background = was; h.style.scrollPaddingTop = ''; }; }, []);
  return (
    <div className="vf" data-state={state}>
      <a className="skip" href="#trailer">Skip to content</a>
      <Hud state={state} />
      <main>
        <Hero state={state} setState={setState} />
        <Trailer />
        <Thieves />
        <Museums />
        <section className="crack" aria-labelledby="crack-h">
          <CaseLock><h2 id="crack-h">Every case has a secret</h2><p>Find the papers, read the clue, open the glass. This is the ruby case from Royal Meridian. Go on, nobody’s looking.</p></CaseLock>
        </section>
        <Route />
        <section className="overheard" aria-label="Things the guards say">
          {[0, 1].map((row) => <div key={row} className="overheard-row" aria-hidden={row === 1 ? 'true' : undefined}>{[0, 1].map((n) => <ul key={n} aria-hidden={n ? 'true' : undefined}>{(row ? [...OVERHEARD].reverse() : OVERHEARD).map((q) => <li key={q}>{q}</li>)}</ul>)}</div>)}
        </section>
        <section className="wind" aria-labelledby="wind-h">
          <Clip name="wind" />
          <div className="wind-copy"><h2 id="wind-h">Must be the wind</h2><p>34 heists. Ten of them tell the story of the Crimson Star. Out now on the <a href={APP_STORE} target="_blank" rel="noopener">App Store</a>, and coming soon to Google Play.</p></div>
        </section>
        <section className="info" id="information" aria-labelledby="info-h">
          <h2 id="info-h">Information desk</h2>
          <div>{QUESTIONS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </section>
      </main>
      <footer className="vf-foot">
        <Gem /><p>The Velvet Four: Museum Heist<br />Made by <Link to="/">developed by max</Link></p>
        <nav aria-label="Footer"><Link to="/the-velvet-four/privacy">Privacy policy</Link><a href="#information">Support</a><a href={`mailto:${EMAIL}`}>{EMAIL}</a></nav>
      </footer>
    </div>
  );
}
