/**
 * universe — "Explora el universo CUPRA": a rail of image + title cards, each card one link,
 * moving as a continuous marquee (source: swiper loop, autoplay delay 0, speed 5000 ms,
 * linear — here one slide pitch per 5 s linear transition, chained on a 5 s timer).
 * Decode tier: reconstructive — one card per row holding a picture (head = the row without).
 *
 * Authoring rows:
 *   head row: h2 title
 *   card rows: image cell (desktop picture, optional mobile picture second) |
 *     h3 title whose text is the link to the card's page (card-as-link, EW6)
 * The loop shows the last two cards first (the source's swiper loop arrangement).
 */

const STEP_MS = 5000;

function div(className, ...kids) {
  const d = document.createElement('div');
  d.className = className;
  d.append(...kids);
  return d;
}

function cellNodes(cell) {
  const kids = [...cell.children];
  const only = kids.length === 1 ? kids[0] : null;
  if (only && only.tagName === 'P' && only.querySelector('picture, img')
    && only.childNodes.length > 1) {
    return [...only.childNodes].map((n) => {
      if (n.nodeType === 1) return n;
      if (!n.textContent.trim()) return null;
      // harness-only fallback (EW5): move the bare text node into a <p>
      const p = document.createElement('p');
      p.append(n);
      return p;
    }).filter(Boolean);
  }
  return kids;
}

const pictureOf = (el) => {
  const m = el.matches('picture, img') ? el : el.querySelector('picture, img');
  return m ? (m.closest('picture') || m) : null;
};

function buildCard(nodes) {
  const pics = nodes.map(pictureOf).filter(Boolean);
  const image = div('ucard-image');
  pics.forEach((pic, i) => {
    let cls = 'media-all';
    if (pics.length > 1) cls = i === 0 ? 'media-d' : 'media-m';
    image.append(div(cls, pic));
  });
  const link = document.createElement('a');
  link.className = 'ucard-link';
  link.append(image);
  nodes.filter((n) => !pictureOf(n)).forEach((n) => {
    const a = n.matches('a') ? n : n.querySelector('a');
    if (a && !link.getAttribute('href')) {
      link.href = a.href;
      if (a.title) link.title = a.title;
      // EW6: card-as-link — the authored text stays, the inner anchor unwraps
      if (n !== a) a.replaceWith(...a.childNodes);
    }
    let title = n;
    if (n === a) {
      // harness-only fallback (EW5): a bare link — its text nodes move into a <p>
      title = document.createElement('p');
      title.append(...a.childNodes);
    }
    link.append(div('ucard-title', title));
  });
  try {
    const url = new URL(link.href, window.location.href);
    if (!/(^|\.)cupra\.com$/.test(url.hostname) && url.origin !== window.location.origin) {
      link.target = '_blank';
      link.rel = 'noopener';
    }
  } catch { /* no link authored */ }
  const card = div('ucard', link);
  card.setAttribute('role', 'group');
  return card;
}

function marquee(track) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mark = () => {
    [...track.children].forEach((c, i) => {
      c.classList.toggle('swiper-slide-prev', i === 0);
      c.classList.toggle('swiper-slide-active', i === 1);
      c.classList.toggle('swiper-slide-next', i === 2);
    });
  };
  let moved = false;
  const pitch = () => track.children[1].getBoundingClientRect().left
    - track.children[0].getBoundingClientRect().left;
  const step = () => {
    if (moved) {
      track.classList.remove('is-moving');
      track.append(track.children[0]);
      track.style.transform = '';
      track.getBoundingClientRect();
    }
    track.classList.add('is-moving');
    track.style.transform = `translateX(${-pitch()}px)`;
    moved = true;
    mark();
    setTimeout(step, STEP_MS);
  };
  mark();
  if (!reduce && track.children.length > 2) setTimeout(step, STEP_MS);
}

export default function decorate(block) {
  const rows = [...block.querySelectorAll(':scope > div')];
  const top = div('universe-top');
  const cards = [];
  rows.forEach((row) => {
    const nodes = [...row.children].flatMap(cellNodes);
    if (nodes.some(pictureOf)) cards.push(buildCard(nodes));
    else nodes.forEach((n) => top.append(div('universe-title', n)));
  });
  cards.forEach((c, i) => c.setAttribute('aria-label', `${i + 1} / ${cards.length}`));
  const lead = cards.length > 2 ? cards.slice(-2) : [];
  const track = div('universe-track', ...lead, ...cards.slice(0, cards.length - lead.length));
  block.replaceChildren(div('shell', top, div('universe-rail', track)));
  marquee(track);
}
