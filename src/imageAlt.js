// Alt text for a picture a member puts into their own text (a blog post, a profile, an animal's description).
//
// The editors used to insert <img> with no alt at all, so the picture said nothing to a screen reader or a
// search engine. The file's own name is usually the best words there are ("fall-apple-harvest.jpg" ->
// "fall apple harvest"); a camera's or an upload's made-up name ("IMG_2034", "a3f9c2e1...") is not, and
// gives "Photo". imageAlt is plain text (for img.alt = ...); imageAltHtml is the same ready to go inside alt="...".

const MADE_UP = /^(img|image|dsc|dscn|dcim|pxl|photo|picture|pic|screenshot|screen shot|whatsapp image|scan|untitled|file|upload)?[\s\d._()-]*$/i;

export function imageAlt(...names) {
  for (const name of names) {
    let base = String(name || '').split(/[?#]/)[0].split('/').pop() || '';
    try { base = decodeURIComponent(base); } catch { /* keep it as it is */ }
    const words = base.replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[_+-]+/g, ' ').replace(/\s+/g, ' ').trim();
    const hashLike = /^[0-9a-f]{8,}$/i.test(words.replace(/\s/g, ''));
    if (words && /[a-z]{3}/i.test(words) && !MADE_UP.test(words) && !hashLike) {
      return words.slice(0, 120);
    }
  }
  return 'Photo';
}

export function imageAltHtml(...names) {
  return imageAlt(...names).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
