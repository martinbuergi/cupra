/* eslint-disable */
/* global WebImporter */

/**
 * CUPRA cleanup transformer (model-overview template).
 *
 * beforeTransform:
 *  - removes everything outside the authorable `.container-body`: global header
 *    (`body > div:nth-child(4)` / `.iparys_inherited .header`), prefooter and
 *    footer (`footer.cmp-global-footer.section`), OneTrust cookie/consent
 *    overlays, the IND accessibility widget (#INDshadowRootWrap and friends),
 *    `ds-theme-provider`, tracking pixels and iframes.
 *  - moves the bottom anchor nav (`.anchor-nav`), which comes first in the
 *    source DOM, to the end of the page (as on Raval).
 *  - does NOT remove `.anchor` / `.ghost` grid items yet: the section
 *    selectors use `:nth-of-type()` inside `.aem-Grid` and the sections
 *    transformer reads the anchor ids from them.
 *
 * afterTransform:
 *  - removes leftover anchor targets, ghost spacers, the go-app QR dialog
 *    (folded into the mca block by its parser), scripts/styles and
 *    tracking/event attributes.
 *
 * preprocess (before the importer drops <script>):
 *  - copies the scrollytelling's inline {"configuration": …} JSON onto the component as
 *    `data-scrolly-config`, so the scrolly parser can still read the frame timing.
 */
export default function transform(hookName, element, payload) {
  if (hookName === 'preprocess') {
    element.querySelectorAll('[data-video-directory]').forEach((host) => {
      const raw = [...host.querySelectorAll('script')]
        .map((n) => n.textContent || '')
        .find((t) => t.includes('"configuration"'));
      if (raw) host.setAttribute('data-scrolly-config', raw.trim());
    });
    return;
  }
  const doc = element.ownerDocument || element;

  if (hookName === 'beforeTransform') {
    const body = doc.body || element;

    // Explicit non-authorable chrome.
    WebImporter.DOMUtils.remove(element, [
      '#INDshadowRootWrap',
      '#INDShadowRootHost',
      '[id^="INDdefault"]',
      '#onetrust-consent-sdk',
      '#onetrust-banner-sdk',
      '#onetrust-pc-sdk',
      '.onetrust-pc-dark-filter',
      'ds-theme-provider',
      '.iparys_inherited',
      '.global-header',
      'footer.cmp-global-footer',
      '.cmp-prefooter',
      '[id^="batBeacon"]',
      '[id^="universal_pixel"]',
    ]);

    // Anything else that is not the authorable page body (header/footer
    // parsys wrappers, empty `.section` placeholders, pixels, iframes).
    const containerBody = body.querySelector(':scope > .container-body');
    if (containerBody) {
      [...body.children].forEach((child) => {
        if (child !== containerBody) child.remove();
      });

      // Bottom anchor nav comes first in the source; place it last.
      const anchorNav = containerBody.querySelector(':scope > .anchor-nav');
      if (anchorNav) containerBody.append(anchorNav);
    }

    WebImporter.DOMUtils.remove(element, ['script', 'style', 'noscript', 'link']);
  }

  if (hookName === 'afterTransform') {
    WebImporter.DOMUtils.remove(element, [
      '.anchor.base-container',
      '.cmp-anchor',
      '.ghost',
      '.go-app',
      '.pin-spacer:empty',
      'script',
      'style',
      'noscript',
      'link',
      'iframe',
    ]);

    // Strip tracking / event attributes.
    element.querySelectorAll('*').forEach((el) => {
      [...el.attributes].forEach((attr) => {
        const n = attr.name;
        if (n.startsWith('on') || n.startsWith('data-track') || n.startsWith('data-analytics')
          || n === 'data-cmp-data-layer' || n === 'data-ot-ignore') {
          el.removeAttribute(n);
        }
      });
    });
  }
}
