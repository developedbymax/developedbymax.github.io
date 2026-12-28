import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import '@fontsource-variable/jost/wght.css';
import '../velvet/velvet.css';
import useMeta from '../components/useMeta.js';
import { EMAIL } from '../components/Layout.jsx';
import { meta } from '../meta.js';
import { Gem } from '../velvet/Parts.jsx';

/* The policy for the game as it is built: Google AdMob set to non-personalised
   ads only, no tracking prompt, no advertising identifier, saves on the device
   two one-time purchases and three coin packs. Its source is ios/distribution/privacy-policy.md
   in the game's own repository. Change both together. */
const Out = ({ href, children }) => <a href={href} target="_blank" rel="noopener">{children}</a>;

export default function VelvetFourLegal() {
  useMeta(meta['/the-velvet-four/privacy']);
  useEffect(() => { const h = document.documentElement; const was = h.style.background; h.style.background = '#050d12'; return () => { h.style.background = was; }; }, []);
  return (
    <div className="vf vf-legal">
      <a className="skip" href="#policy">Skip to content</a>
      <header className="legal-head"><Link to="/the-velvet-four"><Gem /><span>The Velvet Four</span></Link><Link className="vf-line" to="/the-velvet-four">Back to the vault</Link></header>
      <main className="paper" id="policy">
        <h1>Privacy policy</h1>
        <p className="date">Effective 28 December 2026</p>
        <p>The Velvet Four: Museum Heist is published by <strong>developed by max</strong>, who is the data controller for this policy. It covers the game on iPhone, iPad and Android, and its pages on this website.</p>

        <section className="brief" aria-labelledby="short"><h2 id="short">In short</h2>
          <ul>
            <li>You can play without an account. We don’t ask for your name, email address or contacts.</li>
            <li>Your progress stays on your device. We don’t receive it.</li>
            <li>The free game shows ads from Google. The ads are not personalised, and the game does not track you across other companies’ apps and websites. Google’s ad software still receives some information, listed under <a href="#ads">Ads</a>.</li>
            <li>Apple or Google handles purchases, depending on your device. We don’t see your payment details.</li>
          </ul></section>

        <h2>What stays on your device</h2>
        <p>The game saves your progress, coins, settings, purchases you own and the evidence that Inspector Vale collects during a heist. Guards and the inspector use this record to decide what to do next. Those decisions run on your device. The record is not sent to us, to an AI service or to anyone else.</p>
        <p>If you back up your device with iCloud or a computer, Apple may include the game’s save in that backup. Your device settings control this. On Android the game’s save is left out of device backups.</p>
        <p>Deleting the game deletes its save from that device. It does not cancel a purchase, and Restore purchases does not bring back progress.</p>

        <h2 id="ads">Ads</h2>
        <p>If you have not bought Remove Ads or Velvet Edition, the game can show a full-screen ad between heists. You can also choose to watch a video for bonus coins. Google AdMob provides these ads.</p>
        <p>To choose, show and measure an ad, and to prevent fraud, Google’s software in the game may collect:</p>
        <ul>
          <li>your IP address, and an approximate location worked out from it</li>
          <li>identifiers for this app or device that are not the advertising identifier</li>
          <li>which ads were shown, watched or tapped, and basic use of the app such as when it opened</li>
          <li>crash, speed and other diagnostic information about the ad software</li>
        </ul>
        <p>We have set Google’s software to ask for non-personalised ads only, and turned off its first-party advertising identifier. The game does not ask for permission to track you, so iOS does not give Google your device’s advertising identifier. On Android the game leaves out the permission needed to read it. Non-personalised ads can still use an identifier to limit how often you see the same ad and to count ads. They can also use your approximate location and the fact that you are in this game.</p>
        <p>Google handles this information under its own terms and keeps it for its own retention periods. Read <Out href="https://policies.google.com/technologies/partner-sites">how Google uses information from apps that use its services</Out> and <Out href="https://policies.google.com/privacy">Google’s privacy policy</Out>. Google may process information in countries other than yours. Its ad software encrypts what it sends.</p>
        <p>In some places, such as the European Economic Area, the UK and Switzerland, the game asks for your choice before it requests ads. You can change that choice later in Wardrobe, under Ad privacy options. If you refuse, Google may show limited ads, which are not based on personal information, or no ads at all. Google still receives your IP address to deliver a limited ad and may check for fraud. Whatever you choose, and when you are offline, you can still play every heist.</p>
        <p>Once the game has confirmed your purchase, Remove Ads stops the full-screen ads and leaves the optional videos. Velvet Edition stops both. Google’s ad software still starts with the game after either purchase, so it may still receive the technical information listed above.</p>

        <h2>Purchases</h2>
        <p>Apple processes purchases, refunds and restores on iPhone and iPad. Google Play does so on Android. The game asks that store which items you own and keeps the answer on your device. We may see sales totals and reports from Apple and Google. They don’t tell us who you are.</p>
        <p>Coin packs are used up, so the stores don’t restore them. Your coins and the outfits you buy with them are part of the save on your device. The save also keeps the store’s number for each coin pack, so that the same purchase is not counted twice.</p>

        <h2>This website</h2>
        <p>This page sets no cookies and has no analytics or ads. Its fonts, pictures and film come from the same address as the page. GitHub hosts the site and, like any web host, receives your IP address and basic details of each request. Read <Out href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub’s privacy statement</Out>.</p>

        <h2>If you contact us</h2>
        <p>If you write to us, we receive your email address and whatever you include. Google provides our mailbox, so the message is stored there. We use it only to answer you and to fix problems. We don’t sell it or add you to a mailing list. We delete it when we no longer need it, or sooner if you ask.</p>

        <h2>Children</h2>
        <p>The game is made for players aged 13 and over. It is not directed at younger children, and we don’t knowingly collect personal information from them. If you think a child has sent us personal information, contact us and we will delete it.</p>

        <h2>Your rights</h2>
        <p>Depending on where you live, you may have the right to see, correct, delete or object to the use of information about you. We hold only the messages you send us, so write to us about those. There is no account to delete. To erase your progress, delete the game. For information Google collects through ads, use the tools in Google’s privacy policy. You can also complain to your local data protection authority.</p>

        <h2>Changes</h2>
        <p>If this policy changes, we will update this page and its date. If the game starts collecting something new, we will change this policy before that version is released.</p>

        <h2 id="contact">Contact</h2>
        <p>Write to <a href={`mailto:${EMAIL}?subject=The Velvet Four privacy`}>{EMAIL}</a>.</p>
      </main>
      <footer className="vf-foot"><Gem /><p>The Velvet Four: Museum Heist<br />Made by <Link to="/">developed by max</Link></p><nav aria-label="Footer"><Link to="/the-velvet-four">The game</Link><Link to="/the-velvet-four#information">Support</Link></nav></footer>
    </div>
  );
}
