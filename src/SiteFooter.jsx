// The footer every Oatmeal site uses, laid out like Oatmeal Farm Network's (src/Footer.jsx there):
// link columns with Lora headings and small Montserrat links, then "Social Media" and "Our Sites",
// then a rule, the copyright line and the legal links, centred. Each site passes its own
// background colour and its own columns; the layout, type and spacing are the same everywhere.
//
//   <SiteFooter
//     background="#1a1a1a"
//     LinkComponent={Link}                      // react-router's Link, for links inside the site
//     columns={[{ heading: 'Site Links', links: [{ label: 'Home', to: '/' }, …] },
//               { heading: 'Directories', links: […], split: true, span: 5 }]}   // split: two sub-columns
//     legalLinks={[{ label: 'Privacy Policy', to: '/privacy' }, …]}
//     labels={{ socialMedia: 'Redes Sociales', ourSites: 'Nuestros Sitios', rightsReserved: 'Todos los derechos reservados.' }}
//   />                                          // labels: optional, for a translated footer
import React from 'react';
import { SITES, currentSite } from './SiteSwitcher.jsx';

export const SOCIAL_LINKS = [
  { label: 'Facebook', href: 'https://www.facebook.com/LivestockOfAmericaUS/' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/105635549/' },
];

const external = { target: '_blank', rel: 'noopener noreferrer' };
const headingStyle = { color: '#fff', marginTop: '1.5rem', marginBottom: '0.85rem' };  // as on OFN: 24px above each column heading
const linkClass = 'oat-footer-link block text-[0.8rem] leading-snug py-[0.12rem] no-underline hover:underline transition-colors';

function FooterLink({ link, LinkComponent }) {
  if (link.href || !LinkComponent) {
    const ext = link.href && /^https?:/i.test(link.href);
    return <a href={link.href || link.to} {...(ext ? external : {})} className={linkClass}>{link.label}</a>;
  }
  return <LinkComponent to={link.to} className={linkClass}>{link.label}</LinkComponent>;
}

function LinkList({ links, LinkComponent }) {
  return (
    <ul className="space-y-0.5 list-none p-0 m-0">
      {links.map(l => <li key={(l.to || l.href) + l.label}><FooterLink link={l} LinkComponent={LinkComponent} /></li>)}
    </ul>
  );
}

const SPAN = { 2: 'lg:col-span-2', 3: 'lg:col-span-3', 4: 'lg:col-span-4', 5: 'lg:col-span-5', 6: 'lg:col-span-6', 12: 'lg:col-span-12' };

/** The other Oatmeal sites, leaving this one out. */
export function sisterSites() {
  const here = currentSite();
  return SITES.filter(s => s.key !== here).map(s => ({ label: s.key === 'ai' ? 'Oatmeal AI' : s.label, href: s.href }));
}

export default function SiteFooter({
  background = '#1a1a1a',
  columns = [],
  legalLinks = [],
  LinkComponent = null,
  owner = 'Oatmeal AI',
  startYear = 2023,
  extra = null,          // an optional last column (a newsletter sign-up, say)
  className = 'mt-12',
  compact = false,       // signed-in pages: only the copyright line and links, as on OFN
  labels = {},           // translated text: { socialMedia, ourSites, rightsReserved }; English when left out
}) {
  const year = new Date().getFullYear();
  const L = { socialMedia: 'Social Media', ourSites: 'Our Sites', rightsReserved: 'All Rights Reserved.', ...labels };
  if (compact) {
    return (
      <footer className={`oat-footer text-white py-4 ${className}`} style={{ backgroundColor: background }}>
        <div className="text-center px-5">
          <p className="text-white/50 text-xs m-0">Copyright © {startYear} - {year} {owner}. {L.rightsReserved}</p>
          {legalLinks.length > 0 && (
            <p className="text-xs mt-2 mb-0 flex flex-wrap justify-center gap-x-4 gap-y-1">
              {legalLinks.map(l => (
                l.href || !LinkComponent
                  ? <a key={l.label} href={l.href || l.to} className="oat-footer-legal underline">{l.label}</a>
                  : <LinkComponent key={l.label} to={l.to} className="oat-footer-legal underline">{l.label}</LinkComponent>
              ))}
            </p>
          )}
          <p className="text-xs mt-2 mb-0 flex flex-wrap justify-center gap-x-4 gap-y-1">
            {[...sisterSites(), ...SOCIAL_LINKS].map(l => (
              <a key={l.href} href={l.href} {...external} className="oat-footer-legal underline">{l.label}</a>
            ))}
          </p>
        </div>
      </footer>
    );
  }
  const half = l => { const m = Math.ceil(l.length / 2); return [l.slice(0, m), l.slice(m)]; };
  // Columns share the 12-column grid; "Social Media" and "Our Sites" take the last part.
  const used = columns.reduce((n, c) => n + (c.span || 2), 0) + (extra ? 3 : 0);
  const tail = Math.max(2, Math.min(4, 12 - used));
  return (
    <footer className={`oat-footer text-white pt-10 pb-6 ${className}`} style={{ backgroundColor: background }}>
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-6 mb-8">
          {columns.map(c => (
            <div key={c.heading} className={SPAN[c.span || 2]}>
              <h3 style={headingStyle}>{c.heading}</h3>
              {c.split ? (
                <div className="grid grid-cols-2 gap-x-4">
                  {half(c.links).map((part, i) => <LinkList key={i} links={part} LinkComponent={LinkComponent} />)}
                </div>
              ) : <LinkList links={c.links} LinkComponent={LinkComponent} />}
            </div>
          ))}
          {extra && <div className="lg:col-span-3">{extra}</div>}
          <div className={`${SPAN[tail] || 'lg:col-span-4'} grid grid-cols-2 gap-x-4 content-start`}>
            <div>
              <h3 style={headingStyle}>{L.socialMedia}</h3>
              <LinkList links={SOCIAL_LINKS} />
            </div>
            <div>
              <h3 style={headingStyle}>{L.ourSites}</h3>
              <LinkList links={sisterSites()} />
            </div>
          </div>
        </div>

        <div className="border-t border-white/20 pt-5 text-center">
          <p className="text-white/55 text-xs tracking-wide m-0">
            Copyright © {startYear} - {year} {owner}. {L.rightsReserved}
          </p>
          {legalLinks.length > 0 && (
            <p className="text-xs mt-2 mb-0 flex flex-wrap justify-center gap-x-4 gap-y-1">
              {legalLinks.map(l => (
                l.href || !LinkComponent
                  ? <a key={l.label} href={l.href || l.to} className="oat-footer-legal underline">{l.label}</a>
                  : <LinkComponent key={l.label} to={l.to} className="oat-footer-legal underline">{l.label}</LinkComponent>
              ))}
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
