// The home-page hero every Oatmeal site uses, copied from Oatmeal Farm Network's (src/App.jsx there):
// two columns on the page background. On the left: a coloured line, the h1, a bold lead sentence, a
// grey paragraph and a rounded button (or two). On the right: a rounded photo with a frosted quote card
// over its lower-left corner. Each site passes its own words, photo, quote and accent colour.
//
//   <SiteHero
//     accent="#3d6b34"                         // the line above the title and the main button
//     eyebrow="Connect, Grow, Thrive: The Oatmeal Farm Network"
//     title="The Online Network Connecting Farms, Ranches & the Food Industry"
//     lead="Oatmeal Farm Network is your all-in-one platform…"
//     body="Discover local connections…"
//     actions={[{ label: 'Explore Directory', to: '/directory' }, { label: 'Sign In', to: '/login' }]}
//     image={{ src: '/images/hero.webp', srcSet: '…', alt: 'Golden wheat field at sunset' }}
//     quote="The future of food is rooted in the precision of our past."
//     LinkComponent={Link}
//   />
//
// media: anything else in the photo's place (a live demo in a frame, say), same column and quote card.
import React from 'react';

const INK = '#2c2c2c';
const MUTED = '#6b6b6b';

function Action({ a, primary, accent, LinkComponent }) {
  // Both 48px tall, as OFN's button: the filled one has no border (py-3.5), the outlined one has a
  // 2px border and 2px less padding (py-3).
  const cls = `oat-btn-text inline-flex items-center justify-center rounded-full px-8 ${primary ? 'py-3.5' : 'py-3'} text-sm font-bold no-underline hover:opacity-90 transition`;
  const style = primary
    ? { background: accent, color: '#ffffff', border: 'none' }
    : { background: 'transparent', color: accent, border: `2px solid ${accent}` };
  if (a.onClick) return <button type="button" onClick={a.onClick} className={cls} style={style}>{a.label}</button>;
  if (a.href || !LinkComponent) return <a href={a.href || a.to} className={cls} style={style}>{a.label}</a>;
  return <LinkComponent to={a.to} className={cls} style={style}>{a.label}</LinkComponent>;
}

export default function SiteHero({
  accent = '#3d6b34',
  eyebrow,
  title,
  lead,
  body,
  actions = [],
  image,
  media = null,     // shown instead of the photo when given
  quote,
  children = null,   // anything else under the buttons (a small note, say)
  LinkComponent = null,
}) {
  return (
    <section className="oat-hero w-full">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 md:py-14 grid md:grid-cols-2 gap-8 md:gap-12 items-center">
        <div>
          {eyebrow && (
            <p className="mb-2" style={{ fontWeight: 700, fontSize: 'clamp(1.05rem, 1.6vw, 1.3rem)', color: accent }}>
              {eyebrow}
            </p>
          )}
          <h1 className="leading-[1.15] mb-4">{title}</h1>
          {lead && <p className="text-base md:text-lg font-semibold mb-3 leading-snug" style={{ color: INK }}>{lead}</p>}
          {body && <p className="text-sm md:text-base mb-7 leading-relaxed max-w-xl" style={{ color: MUTED }}>{body}</p>}
          {actions.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {actions.map((a, i) => <Action key={a.label} a={a} primary={i === 0} accent={accent} LinkComponent={LinkComponent} />)}
            </div>
          )}
          {children}
        </div>

        {(media || image) && (
          <div className="relative pb-5 pl-5 sm:pb-6 sm:pl-6 md:pb-8 md:pl-0">
            {media || (
            <div className="rounded-2xl overflow-hidden shadow-lg aspect-[4/3] md:aspect-[5/4]">
              <img
                src={image.src}
                srcSet={image.srcSet}
                sizes={image.srcSet ? '(min-width: 768px) 50vw, 100vw' : undefined}
                alt={image.alt || ''}
                loading="eager"
                fetchPriority="high"
                className="w-full h-full object-cover"
                style={image.position ? { objectPosition: image.position } : undefined}
              />
            </div>
            )}
            {quote && (
              <aside
                className="absolute bottom-0 left-0 z-10 max-w-[11rem] sm:max-w-[12.5rem] md:max-w-[13.5rem] rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 md:-bottom-3 md:-left-4"
                style={{
                  background: 'rgba(255, 255, 255, 0.58)',
                  backdropFilter: 'blur(14px) saturate(140%)',
                  WebkitBackdropFilter: 'blur(14px) saturate(140%)',
                  border: '1px solid rgba(255, 255, 255, 0.72)',
                  boxShadow: '0 12px 32px rgba(0, 0, 0, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
                }}
              >
                <p className="text-center italic text-[12px] sm:text-[13px] md:text-[14px] leading-snug m-0" style={{ color: '#4a4a4a' }}>
                  {quote}
                </p>
              </aside>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
