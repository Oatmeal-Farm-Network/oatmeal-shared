// Plain helpers for the band (SiteSwitcher.jsx), kept apart so they can be tested without a browser.

// Each Oatmeal site's tab is named after the site, so the band can find it again (owner, 2026-12-05: "open up a
// new tab unless that website is already open, then it should just jump to that tab").
export const tabName = (key) => `oatmeal-site-${key}`;

/** Names this tab after the site it shows. A tab keeps its name when it moves to another of our sites, so the
 * name is set on every load; a name some other page gave the tab is left alone. */
export function nameThisTab(key, win = typeof window !== 'undefined' ? window : null) {
  try {
    if (win && (!win.name || win.name.startsWith('oatmeal-site-'))) win.name = tabName(key);
  } catch { /* ignore */ }
}

/**
 * A plain click on another site in the band: switch to that site's tab if it is open, else open it in a new tab.
 * window.open('', name) hands back the tab with that name without loading anything in it, or opens an empty one
 * (about:blank, which this page can still read) when there is none. A tab already showing the site belongs to
 * another origin, so reading its address throws: that is the tab to bring forward, as it is. A browser can only
 * find tabs related to this one (opened from it, or from a tab it opened); a tab someone opened by typing the
 * address is not found, and the site opens in a new tab. Ctrl-, Cmd-, Shift- and middle-clicks are left to the
 * browser. Returns what happened: 'browser', 'switched', 'opened' or 'here' (pop-ups blocked: opened in this tab).
 */
export function openSite(e, site, win = typeof window !== 'undefined' ? window : null) {
  if (!win || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return 'browser';
  e.preventDefault();
  let tab = null;
  try { tab = win.open('', tabName(site.key)); } catch { tab = null; }
  if (!tab) { win.location.href = site.href; return 'here'; }
  let fresh = false;
  try { fresh = tab.location.href === 'about:blank'; } catch { fresh = false; }
  // The new tab keeps this one as its opener. Without it, Chrome moves the tab to a browsing group of its own
  // when it loads the other site, and neither tab can find the other by name again (tested 2026-12-05). The
  // opener is one of our own sites, so the usual reason to drop it (a page you link to steering yours) doesn't apply.
  if (fresh) tab.location.href = site.href;
  try { tab.focus(); } catch { /* ignore */ }
  return fresh ? 'opened' : 'switched';
}
