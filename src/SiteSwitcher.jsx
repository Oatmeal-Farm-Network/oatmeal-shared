import React, { useEffect, useRef, useState } from 'react';
// Every site's icon ships in this package (owner, 2026-12-05: icons for all the sites on the band), so each
// site's build includes the same set and nothing has to be copied into each site's public/ folder any more.
import iconOfn from './icons/ofn.png';
import iconOfm from './icons/ofm.png';
import iconErp from './icons/erp.png';
import iconOatsense from './icons/oatsense.png';
import iconEvents from './icons/events.png';
import iconHv from './icons/hv.png';
import iconGroup from './icons/group.png';
import iconAi from './icons/ai.png';
// Each site's own logo, the one in its header, on a light background (owner, 2026-12-05: the band shows the
// websites' logos, every one a link). Trimmed, 96px tall (3x the 32px they show at).
import logoOfn from './logos/ofn.png';
import logoOfm from './logos/ofm.png';
import logoErp from './logos/erp.png';
import logoOatsense from './logos/oatsense.png';
import logoEvents from './logos/events.png';
import logoHv from './logos/hv.png';
import logoGroup from './logos/group.png';
import logoAi from './logos/ai.png';

// The Oatmeal sites, linked together across the very top of every page.
//
//   On the website: a slim band of links, plain links in the same tab.
//   In an installed app: a ☰ "Oatmeal Apps" menu in the same place. Its links open a new
//     window, so a phone that has the other Oatmeal app installed opens that app (each
//     site's manifest asks for its links to open in its app: "handle_links": "preferred").
//   /install (OatmealAppsPage): install this app, pick which of the others to install, and
//     how to keep them together in a folder. A browser cannot install another site's app or
//     make a home-screen folder itself, so each app has its own Install button.
//
// One copy for every site, in the oatmeal-shared package (a TypeScript copy is still in oatmeal_main
// for oatmeal-ai.com; keep it in step). Each site calls setThisSite('ofm' | 'hv' ...) once: the site a
// local dev server stands for ('ofn' when it doesn't).
// The icons are imported from src/icons/ here, so each site's build serves them from its own origin (a site
// may refuse to show its images on another site). Header.jsx pins the band and the header together.
const SITES = [
  { key: 'ofn', logo: logoOfn, label: 'Oatmeal Farm Network', short: 'Farm Network', href: 'https://oatmealfarmnetwork.com',
    icon: iconOfn, about: 'Farm, livestock and food-network tools for independent growers.' },
  { key: 'ofm', logo: logoOfm, label: 'Oatmeal Farmers Market', short: 'Farmers Market', href: 'https://oatmealfarmersmarket.com',
    icon: iconOfm, about: 'Point of sale, online store, inventory and accounting for independent retailers.' },
  // Every Oatmeal site is on the band, each a working link (owner, 2026-12-05). `noApp`: the site has no app to
  // install yet, so /install doesn't offer it; take it off once the site has a manifest and an /install page.
  { key: 'erp', logo: logoErp, label: 'Oatmeal ERP', short: 'Oatmeal ERP', href: 'https://oatmealerp.com', noApp: true, icon: iconErp,
    about: 'Work orders, equipment, safety and KPIs for farms and food businesses.' },
  { key: 'oatsense', logo: logoOatsense, label: 'OatSense Precision Ag', short: 'OatSense', href: 'https://oatsense.tech', noApp: true, icon: iconOatsense,
    about: 'Precision agriculture: fields, sensors, weather and crop health.' },
  { key: 'events', logo: logoEvents, label: 'Oatmeal Events', short: 'Oatmeal Events', href: 'https://oatmealevents.com', noApp: true, icon: iconEvents,
    about: 'Shows, auctions, workshops and farm events.' },
  { key: 'hv', logo: logoHv, label: 'Oatmeal Holiday Village', short: 'Holiday Village', href: 'https://www.oatmealholidayvillage.com', noApp: true,
    icon: iconHv, about: 'Christmas countdown, wish lists, Secret Santa, recipes and holiday music.' },
  { key: 'group', logo: logoGroup, label: 'The Oatmeal Group', short: 'Oatmeal Group', href: 'https://theoatmealgroup.com', noApp: true, icon: iconGroup,
    about: 'The company behind the Oatmeal sites.' },
  // Sits at the right-hand end of the band. `short` is shown on phones, where the full names do not fit.
  { key: 'ai', logo: logoAi, label: 'Oatmeal-AI.com', short: 'Oatmeal-AI', href: 'https://oatmeal-ai.com',
    icon: iconAi, about: 'AI agents and decision tools for small and medium farms.' },
];
const APP_SITES = SITES.filter(s => !s.noApp);
const GREEN = '#3D6B34';
// The installed app's menu bar uses Montserrat 14px; the website band shows logos (see Band).
const FONT = 'Montserrat, sans-serif';

// Only on our own sites. Customer websites on their own domain, if they ever render
// this header, must not show Oatmeal's links.
const OWN_HOST = /(^|\.)((oatmealfarmnetwork|oatmealfarmersmarket|oatmealholidayvillage|oatmeal-ai|oatmealerp|oatmealevents|theoatmealgroup|oatmealhost)\.com|oatsense\.tech)$|^localhost$|^127\.0\.0\.1$|^oatmeal-(frontend|farmersmarket)/i;

let THIS_SITE = 'ofn';
/** Which site this build is, for hosts the band does not recognise (a local dev server). */
export function setThisSite(key) { THIS_SITE = key; }

function currentSite() {
  try {
    const h = window.location.hostname;
    if (/^holiday\.|oatmealholidayvillage/i.test(h)) return 'hv';
    if (/oatmealfarmersmarket/i.test(h)) return 'ofm';
    if (/oatmeal-ai/i.test(h)) return 'ai';
    if (/oatmealfarmnetwork/i.test(h)) return 'ofn';
    if (/oatmealerp/i.test(h)) return 'erp';
    if (/oatsense/i.test(h)) return 'oatsense';
    if (/oatmealevents/i.test(h)) return 'events';
    if (/theoatmealgroup|oatmealhost/i.test(h)) return 'group';
    return THIS_SITE;
  } catch {
    return THIS_SITE;
  }
}

/** Running as an installed app (home screen, dock or app window), not in a browser tab. */
function inApp() {
  try {
    return ['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay'].some(m => window.matchMedia(`(display-mode: ${m})`).matches)
      || window.navigator.standalone === true;
  } catch {
    return false;
  }
}

// The browser's offer to install this site, caught as early as possible (it can come before React runs).
let installOffer = null;
const offerListeners = new Set();
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installOffer = e; offerListeners.forEach(fn => fn()); });
  window.addEventListener('appinstalled', () => { installOffer = null; offerListeners.forEach(fn => fn()); });
}
// A site whose main.jsx stashes the offer as window.deferredInstallPrompt (and says so with
// 'ofn:installready') may have caught it before this file loaded; use that one then.
function useInstallOffer() {
  const [, tick] = useState(0);
  useEffect(() => {
    const fn = () => tick(n => n + 1);
    offerListeners.add(fn);
    window.addEventListener('ofn:installready', fn);
    // The offer may have come between the first render and now; look again.
    fn();
    return () => { offerListeners.delete(fn); window.removeEventListener('ofn:installready', fn); };
  }, []);
  return installOffer || (typeof window !== 'undefined' ? window.deferredInstallPrompt : null) || null;
}
const apple = () => {
  try { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); } catch { return false; }
};

const BAND_HEIGHT = '45px';   // h-11 plus the bottom border (taller since the band shows logos, 2026-12-05)

export default function SiteSwitcher() {
  let host = '';
  try { host = window.location.hostname; } catch { /* no window */ }
  const shown = OWN_HOST.test(host);
  const app = shown && inApp();
  // The signed-in layout fixes the header to the top and places everything below it by a pixel offset; tell it
  // how tall the band is so those places move down by the same amount (see AppShell.jsx).
  useEffect(() => {
    if (!shown) return undefined;
    document.documentElement.style.setProperty('--switcher-h', BAND_HEIGHT);
    return () => document.documentElement.style.removeProperty('--switcher-h');
  }, [shown]);
  if (!shown) return null;
  return app ? <AppMenu /> : <Band />;
}

/** The website: one line of links. */
function Band() {
  const here = currentSite();
  // Each site's logo, every one a link (owner, 2026-12-05). From 1024px: the logo from the site's own header,
  // 32px tall (Oatmeal-AI.com's single-line logo 24px, so it isn't twice as wide as the rest). Phones: the
  // square icons, since eight logos can't fit; the site you are on is marked with a ring. The name is the
  // link's accessible name and tooltip.
  const item = (s, extra = '') => {
    const current = s.key === here;
    const inner = (
      <>
        <img src={s.logo} alt="" className={`hidden lg:block w-auto ${s.key === 'ai' ? 'h-6' : 'h-8'}`} />
        <img src={s.icon} alt="" width="26" height="26" className={`lg:hidden h-[26px] w-[26px] rounded ${current ? 'ring-2 ring-offset-1' : ''}`}
          style={current ? { '--tw-ring-color': GREEN } : undefined} />
      </>
    );
    return current ? (
      <span key={s.key} className={`flex shrink-0 items-center ${extra}`} aria-current="page" title={s.label} aria-label={s.label}>{inner}</span>
    ) : (
      <a key={s.key} href={s.href} title={s.label} aria-label={s.label}
        className={`flex shrink-0 items-center rounded opacity-90 hover:opacity-100 focus-visible:outline-2 ${extra}`}>{inner}</a>
    );
  };
  return (
    <div className="w-full bg-white border-b border-gray-200" role="navigation" aria-label="Oatmeal sites">
      <div className="max-w-[1200px] mx-auto px-4 h-11 flex items-center justify-between gap-2 lg:gap-4 overflow-x-auto whitespace-nowrap">
        {SITES.map(s => item(s))}
      </div>
    </div>
  );
}

/** An installed app: a ☰ menu of the Oatmeal apps. (No install message pops up: the picker is under
 * "Get the other Oatmeal apps" here and on /install, so someone who has the apps never sees it.) */
function AppMenu() {
  const here = currentSite();
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const away = e => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    const esc = e => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [open]);
  const self = SITES.find(s => s.key === here);
  return (
    // Above the site's own sticky header (some sites give it a very high z-index), so the menu is not covered.
    <div className="relative z-[10001] w-full bg-white border-b border-gray-200" role="navigation" aria-label="Oatmeal apps">
      <div ref={box} className="relative max-w-[1200px] mx-auto px-4 h-11 flex items-center gap-2 text-[14px] leading-none" style={{ fontFamily: FONT }}>
        <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="oatmeal-apps-menu"
          className="flex items-center gap-2 rounded-md px-2 py-1 font-semibold hover:bg-gray-100" style={{ color: GREEN }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
          Oatmeal Apps
        </button>
        <span className="truncate font-bold text-black">{self?.short}</span>
        {open && (
          <div id="oatmeal-apps-menu" className="absolute left-2 top-full z-[100] mt-1 w-72 rounded-xl border border-gray-200 bg-white py-1 shadow-xl sm:left-5 md:left-8">
            {SITES.map(s => (s.key === here ? (
              <span key={s.key} className="flex items-center gap-3 px-3 py-2.5 text-[15px] font-bold text-black" aria-current="true">
                {s.icon ? <img src={s.icon} alt="" width="28" height="28" className="h-7 w-7 rounded-md" /> : <span className="h-7 w-7" />}{s.label}
                <span className="ml-auto text-xs font-normal text-gray-500">This app</span>
              </span>
            ) : (
              // A new window: on a phone with that app installed, the app opens instead.
              <a key={s.key} href={s.href} target="_blank" rel="noopener" onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 text-[15px] font-semibold no-underline hover:bg-gray-100" style={{ color: GREEN }}>
                <img src={s.icon} alt="" width="28" height="28" className="h-7 w-7 rounded-md" />{s.label}
              </a>
            )))}
            <div className="my-1 border-t border-gray-200" />
            <a href="/install" className="block px-3 py-2.5 text-sm font-semibold no-underline hover:bg-gray-100" style={{ color: GREEN }}
              onClick={() => setOpen(false)}>
              Get the other Oatmeal apps
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

/** The other Oatmeal apps, each with its own Install button, and how to keep them in a folder. */
function AppsPicker() {
  const here = currentSite();
  const [group, setGroup] = useState(false);
  return (
    <>
      <ul className="mt-4 space-y-2">
        {APP_SITES.filter(s => s.key !== here).map(s => (
          <li key={s.key} className="flex items-center gap-3 rounded-xl border border-gray-200 p-3">
            <img src={s.icon} alt="" width="40" height="40" className="h-10 w-10 shrink-0 rounded-lg" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-gray-900">{s.label}</span>
              <span className="block text-xs text-gray-600">{s.about}</span>
            </span>
            <a href={`${s.href}/install`} target="_blank" rel="noopener" className="shrink-0 rounded-lg border-2 px-3 py-1.5 text-sm font-bold no-underline hover:bg-gray-50"
              style={{ borderColor: GREEN, color: GREEN }} aria-label={`Install ${s.label}`}>
              Install
            </a>
          </li>
        ))}
      </ul>
      <label className="mt-4 flex items-center gap-2 text-sm font-semibold text-gray-800">
        <input type="checkbox" checked={group} onChange={e => setGroup(e.target.checked)} className="h-4 w-4" />
        I want my Oatmeal apps together in one folder
      </label>
      {group && (
        <div className="mt-2 space-y-1.5 rounded-xl bg-gray-50 p-3 text-sm text-gray-700">
          <p><strong>Android:</strong> press and hold one Oatmeal app icon, drag it onto another, and name the folder “Oatmeal”.</p>
          <p><strong>iPhone and iPad:</strong> press and hold an icon until the icons jiggle, then drag one onto another to make a folder.</p>
          <p><strong>Computer:</strong> the apps are in your apps list (Start menu, Launchpad or Chrome’s apps page); pin them side by side on the taskbar or dock.</p>
          <p className="text-xs text-gray-500">Your phone or computer makes the folder; a website cannot do it for you.</p>
        </div>
      )}
    </>
  );
}

/** The /install page's content: install this app, then pick any of the others. */
export function OatmealAppsPage() {
  const here = currentSite();
  const self = SITES.find(s => s.key === here);
  const prompt = useInstallOffer();
  const [done, setDone] = useState(false);
  const installed = inApp();
  const install = async () => {
    if (!prompt) return;
    prompt.prompt();
    const choice = await prompt.userChoice.catch(() => null);
    if (choice?.outcome === 'accepted') setDone(true);
  };
  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center gap-4">
        <img src={self.icon} alt="" width="64" height="64" className="h-16 w-16 rounded-2xl shadow" />
        <div>
          <h1 className="text-3xl font-bold" style={{ color: GREEN }}>Get the {self.short} App</h1>
          <p className="mt-1 text-gray-600">{self.about}</p>
        </div>
      </div>
      <div className="mt-5 rounded-xl border border-gray-200 bg-white p-4">
        {installed || done ? (
          <p className="font-semibold text-gray-800">{installed ? 'You are using the app.' : 'Installed. You will find it with your other apps.'}</p>
        ) : prompt ? (
          <button type="button" onClick={install} className="rounded-lg px-5 py-2.5 text-base font-bold text-white" style={{ background: GREEN }}>
            Install {self.label}
          </button>
        ) : apple() ? (
          <p className="text-gray-800">On iPhone or iPad: tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.</p>
        ) : (
          <p className="text-gray-800">In Chrome or Edge, choose <strong>Install</strong> from the address bar or the browser’s menu. If you already installed it, it is with your other apps.</p>
        )}
      </div>
      <h2 className="mt-8 text-xl font-bold" style={{ color: GREEN }}>The Other Oatmeal Apps</h2>
      <p className="mt-1 text-sm text-gray-600">Choose the ones you want; each opens in its own window, where you can install it.</p>
      <AppsPicker />
    </div>
  );
}
