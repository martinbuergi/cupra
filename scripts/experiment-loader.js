/* eslint-disable import/no-relative-packages -- the plugin ships its own package.json */
/**
 * Checks if experimentation is enabled.
 * @returns {boolean} True if experimentation is enabled, false otherwise.
 */
const isExperimentationEnabled = () => document.head.querySelector('[name^="experiment"],[name^="campaign-"],[name^="audience-"],[property^="campaign:"],[property^="audience:"]')
  || [...document.querySelectorAll('.section-metadata div')].some((d) => d.textContent.match(/Experiment|Campaign|Audience/i));

/**
 * Loads the experimentation module (eager).
 * @param {Document} document The document object.
 * @param {Object} config The experimentation configuration.
 * @returns {Promise<void>} A promise that resolves when the experimentation module is loaded.
 */
export async function runExperimentation(document, config) {
  if (!isExperimentationEnabled()) {
    window.addEventListener('message', async (event) => {
      if (event.data?.type === 'hlx:experimentation-get-config') {
        event.source.postMessage({
          type: 'hlx:experimentation-config',
          config: { experiments: [], audiences: [], campaigns: [] },
          source: 'no-experiments',
        }, '*');
      }
    });
    return null;
  }

  try {
    const { loadEager } = await import(
      '../plugins/experimentation/src/index.js'
    );
    return loadEager(document, config);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to load experimentation module (eager):', error);
    return null;
  }
}

/**
 * Loads the experimentation simulation UI (lazy).
 * The simulation panel is an authoring aid, so this is a no-op in production —
 * the coarse check below avoids even fetching the plugin there, and the plugin
 * re-checks authoritatively before showing anything.
 * @param {Document} document The document object.
 * @param {Object} config The experimentation configuration.
 * @returns {Promise<void>} A promise that resolves when the simulation UI is loaded.
 */
export async function runExperimentationLazy(document, config) {
  const { host, hostname, origin } = window.location;
  const isPreview = hostname === 'localhost'
    || hostname.endsWith('.page')
    || (typeof config.isProd === 'function' && !config.isProd())
    || (config.prodHost && ![host, hostname, origin].includes(config.prodHost));
  if (!isPreview) {
    return null;
  }

  try {
    const { loadLazy } = await import(
      '../plugins/experimentation/src/index.js'
    );
    return loadLazy(document, config);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to load experimentation module (lazy):', error);
    return null;
  }
}

// OneTrust group that allows on-device personalisation memory (cohort-rules.js
// memory.requireConsent). C0003 = functional/personalisation; confirm with the privacy team.
const CONSENT_GROUP = 'C0003';

/**
 * Bridges the consent decision to the plugin (localStorage['experimentation-consented']).
 * OneTrust on www.cupra.com; off production `?consent=accept|decline` stands in for it
 * (the same flag scripts/martech.js reads).
 */
async function syncConsent() {
  const flag = new URLSearchParams(window.location.search).get('consent');
  let consented;
  if (flag !== null) {
    consented = ['accept', 'true', '1', 'yes'].includes(flag.toLowerCase());
  } else if (window.OnetrustActiveGroups !== undefined) {
    consented = String(window.OnetrustActiveGroups).split(',').includes(CONSENT_GROUP);
  } else {
    return;
  }
  let stored;
  try {
    stored = localStorage.getItem('experimentation-consented') === 'true';
  } catch (e) {
    return;
  }
  if (stored === consented) return;
  const { updateUserConsent } = await import('../plugins/experimentation/src/index.js');
  updateUserConsent(consented);
}
syncConsent();
window.addEventListener('OneTrustGroupsUpdated', syncConsent);
