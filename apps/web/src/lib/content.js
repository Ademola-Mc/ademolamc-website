export function safeExternalUrl(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}
// A page's search and link-preview description: the text's first paragraph, cut at a word with an
// ellipsis if it is still longer than the limit, so a longer write-up never stops mid-word.
export function summary(text = '', limit = 170) {
  const first = String(text).trim().split(/\n\s*\n/)[0].replace(/\s+/g, ' ');
  if (first.length <= limit) return first;
  const cut = first.slice(0, limit - 1);
  return cut.slice(0, cut.lastIndexOf(' ') > 0 ? cut.lastIndexOf(' ') : cut.length).replace(/[\s,;:–—-]+$/, '') + '…';
}
// Pictures the site hosts itself come in two widths: `name.webp` and, when that is wider than 720px,
// `name-720.webp`. Browsers pick the smaller one for cards and phones.
export const SITE_PICTURES = 'https://ademolamc.com/images/projects/';
export function pictureSizes(url, width, sizes) {
  if (!url || !url.startsWith(SITE_PICTURES) || !url.endsWith('.webp') || !(width > 720)) return {};
  return {
    srcSet: `${url.replace(/\.webp$/, '-720.webp')} 720w, ${url} ${width}w`,
    sizes
  };
}
export const isYouTubeId = id => /^[a-zA-Z0-9_-]{11}$/.test(id || '');
// YouTube serves a still for every video. "mqdefault" is 16:9 with no black bars (for cards);
// "hqdefault" is larger but letterboxed, which a 16:9 frame crops away (for the player).
export function youtubeThumbnail(id, size = 'mqdefault') {
  return isYouTubeId(id) ? `https://i.ytimg.com/vi/${id}/${size}.jpg` : null;
}
// For a deleted or private video YouTube still answers, with a 120px grey placeholder.
export const isMissingYouTubeStill = img => img.currentSrc.startsWith('https://i.ytimg.com/') && img.naturalWidth <= 120;
export function textBlocks(value = '') {
  const blocks = [];
  let paragraph = [];
  let items = [];
  const flushP = () => {
    if (paragraph.length) {
      blocks.push({
        type: 'paragraph',
        text: paragraph.join(' ')
      });
      paragraph = [];
    }
  };
  const flushL = () => {
    if (items.length) {
      blocks.push({
        type: 'list',
        items
      });
      items = [];
    }
  };
  for (const raw of String(value).split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) {
      flushP();
      flushL();
      continue;
    }
    if (/^[-•]\s+/.test(line)) {
      flushP();
      items.push(line.replace(/^[-•]\s+/, ''));
    } else if (/^#{2,3}\s+/.test(line)) {
      flushP();
      flushL();
      blocks.push({
        type: 'heading',
        text: line.replace(/^#{2,3}\s+/, '')
      });
    } else {
      flushL();
      paragraph.push(line);
    }
  }
  flushP();
  flushL();
  return blocks;
}
export function formatDate(value) {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.valueOf()) ? '' : d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}
