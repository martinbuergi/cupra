/* eslint-disable */
/* global WebImporter */

import cwheroParser from './parsers/cwhero.js';
import scrollyParser from './parsers/scrolly.js';
import ccliteParser from './parsers/cclite.js';
import trimsParser from './parsers/trims.js';
import abtParser from './parsers/abt.js';
import specsParser from './parsers/specs.js';
import cardsInfoParser from './parsers/cards-info.js';
import hscrollParser from './parsers/hscroll.js';
import dimsParser from './parsers/dims.js';
import esumParser from './parsers/esum.js';
import mcaParser from './parsers/mca.js';
import cmediaParser from './parsers/cmedia.js';
import stockParser from './parsers/stock.js';
import shortParser from './parsers/short.js';
import rdiscParser from './parsers/rdisc.js';
import anavParser from './parsers/anav.js';
import cupraCleanupTransformer from './transformers/cupra-cleanup.js';
import cupraSectionsTransformer from './transformers/cupra-sections.js';

const PAGE_TEMPLATE = {
  "name": "model-overview",
  "urls": [
    "https://www.cupra.com/es-es/coches/born",
    "https://www.cupra.com/es-es/coches/formentor",
    "https://www.cupra.com/es-es/coches/terramar"
  ],
  "representativeUrl": "https://www.cupra.com/es-es/coches/born",
  "description": "Car model overview page: video hero, colour picker, versions, cards carousels, dimensions, engines, specs, app promo and stock search (any subset and order)",
  "blocks": [
    {
      "name": "cwhero",
      "instances": [
        ".cw-hero.base-container"
      ]
    },
    {
      "name": "scrolly",
      "instances": [
        ".scrollytelling.base-container"
      ]
    },
    {
      "name": "cclite",
      "instances": [
        ".cc-lite.base-container"
      ]
    },
    {
      "name": "trims",
      "instances": [
        ".trim-table.base-container"
      ]
    },
    {
      "name": "abt",
      "instances": [
        ".slide-cards-center-click"
      ]
    },
    {
      "name": "specs",
      "instances": [
        ".specs-cards.base-container"
      ]
    },
    {
      "name": "cards-info",
      "instances": [
        ".info-cards.base-container"
      ]
    },
    {
      "name": "hscroll",
      "instances": [
        ".horizontal-scroll-cards.base-container"
      ]
    },
    {
      "name": "dims",
      "instances": [
        ".engine-dimensions.base-container"
      ]
    },
    {
      "name": "esum",
      "instances": [
        ".engine-summary.base-container"
      ]
    },
    {
      "name": "mca",
      "instances": [
        ".my-cupra-app.base-container"
      ]
    },
    {
      "name": "cmedia",
      "instances": [
        ".content-media.base-container"
      ]
    },
    {
      "name": "stock",
      "instances": [
        ".car-stock-search.base-container"
      ]
    },
    {
      "name": "short",
      "instances": [
        ".shortcuts-links.base-container"
      ]
    },
    {
      "name": "rdisc",
      "instances": [
        ".container-body > .disclaimer"
      ]
    },
    {
      "name": "anav",
      "instances": [
        ".anchor-nav.base-container"
      ]
    }
  ],
  "sections": [
    {
      "id": "s1",
      "name": "model-hero",
      "selector": [
        ".cw-hero.base-container"
      ],
      "style": null,
      "blocks": [
        "cwhero"
      ],
      "defaultContent": []
    },
    {
      "id": "s2",
      "name": "scrollytelling",
      "selector": [
        ".scrollytelling.base-container"
      ],
      "style": null,
      "blocks": [
        "scrolly"
      ],
      "defaultContent": []
    },
    {
      "id": "s3",
      "name": "colour-and-wheel-picker",
      "selector": [
        ".cc-lite.base-container"
      ],
      "style": null,
      "blocks": [
        "cclite"
      ],
      "defaultContent": []
    },
    {
      "id": "s4",
      "name": "versions",
      "selector": [
        ".trim-table.base-container"
      ],
      "style": null,
      "blocks": [
        "trims"
      ],
      "defaultContent": []
    },
    {
      "id": "s5",
      "name": "slide-cards",
      "selector": [
        ".slide-cards-center-click"
      ],
      "style": null,
      "blocks": [
        "abt"
      ],
      "defaultContent": []
    },
    {
      "id": "s6",
      "name": "specs-cards",
      "selector": [
        ".specs-cards.base-container"
      ],
      "style": null,
      "blocks": [
        "specs"
      ],
      "defaultContent": []
    },
    {
      "id": "s7",
      "name": "info-cards",
      "selector": [
        ".info-cards.base-container"
      ],
      "style": null,
      "blocks": [
        "cards-info"
      ],
      "defaultContent": []
    },
    {
      "id": "s8",
      "name": "horizontal-scroll-cards",
      "selector": [
        ".horizontal-scroll-cards.base-container"
      ],
      "style": null,
      "blocks": [
        "hscroll"
      ],
      "defaultContent": []
    },
    {
      "id": "s9",
      "name": "dimensions",
      "selector": [
        ".engine-dimensions.base-container"
      ],
      "style": null,
      "blocks": [
        "dims"
      ],
      "defaultContent": []
    },
    {
      "id": "s10",
      "name": "engine-summary",
      "selector": [
        ".engine-summary.base-container"
      ],
      "style": null,
      "blocks": [
        "esum"
      ],
      "defaultContent": []
    },
    {
      "id": "s11",
      "name": "my-cupra-app",
      "selector": [
        ".my-cupra-app.base-container"
      ],
      "style": null,
      "blocks": [
        "mca"
      ],
      "defaultContent": []
    },
    {
      "id": "s12",
      "name": "content-media",
      "selector": [
        ".content-media.base-container"
      ],
      "style": null,
      "blocks": [
        "cmedia"
      ],
      "defaultContent": []
    },
    {
      "id": "s13",
      "name": "stock-search",
      "selector": [
        ".car-stock-search.base-container"
      ],
      "style": null,
      "blocks": [
        "stock"
      ],
      "defaultContent": []
    },
    {
      "id": "s14",
      "name": "shortcut-links",
      "selector": [
        ".shortcuts-links.base-container"
      ],
      "style": null,
      "blocks": [
        "short"
      ],
      "defaultContent": []
    },
    {
      "id": "s15",
      "name": "legal-disclaimers",
      "selector": [
        ".container-body > .disclaimer"
      ],
      "style": null,
      "blocks": [
        "rdisc"
      ],
      "defaultContent": []
    },
    {
      "id": "s16",
      "name": "bottom-anchor-nav",
      "selector": [
        ".anchor-nav.base-container"
      ],
      "style": null,
      "blocks": [
        "anav"
      ],
      "defaultContent": []
    }
  ],
  "urlPattern": "/es-es/coches/*"
};

const parsers = {
  'cwhero': cwheroParser,
  'scrolly': scrollyParser,
  'cclite': ccliteParser,
  'trims': trimsParser,
  'abt': abtParser,
  'specs': specsParser,
  'cards-info': cardsInfoParser,
  'hscroll': hscrollParser,
  'dims': dimsParser,
  'esum': esumParser,
  'mca': mcaParser,
  'cmedia': cmediaParser,
  'stock': stockParser,
  'short': shortParser,
  'rdisc': rdiscParser,
  'anav': anavParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [cupraSectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
const transformers = [cupraCleanupTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
    matches.forEach((element) => {
      if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
      pageBlocks.push({ name: blockDef.name, selector, element });
    });
  };
  template.blocks.forEach((blockDef) => {
    const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
    (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
  });
  template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
  return pageBlocks;
}

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  // A section rule can match several elements (a component repeated on the page): mark them all.
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const targets = (section.selector || []).map((s) => { try { return [...document.querySelectorAll(s)]; } catch { return []; } }).find((list) => list.length) || [];
    if (!targets.length) return section;
    targets.forEach((target) => target.setAttribute('data-excat-section', String(i)));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

export default {
  preprocess: (payload) => {
    // the importer removes <script> before transform: transformers can keep what they need here
    executeTransformers('preprocess', payload.document.body, payload);
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    const path = WebImporter.FileUtils.sanitizePath(rawPath === '' ? '/index' : rawPath);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};
