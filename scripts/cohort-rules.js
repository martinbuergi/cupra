/*
 * Cohort rules for the CUPRA Spain homepage (/es-es/), sized on www.cupra.com Optel data.
 * Order matters: the first rule that matches decides the experience.
 * Read by the browser (scripts/cohorts.js) and by the homepage-cohorts skill's size.js /
 * review.js on Optel bundles. Rule ids are measurement keys: never rename one.
 * Regexes are strings (case-insensitive) so the file stays plain data.
 */
const MODELS = 'raval|terramar|born|formentor|leon|tavascan';
const SHOP = 'ofertas|carshop|localizador-stock|renting|financ';
const ACT = 'carshop|localizador-stock|prueba|test-drive|/red|formulario|concesionario';

export default {
  experiment: 'homepage-cohorts',
  pocPath: '/es-es/',
  paths: ['/es-es/'],

  intents: [
    ['raval', 'raval'],
    ['terramar', 'terramar'],
    ['born', 'born'],
    ['formentor', 'formentor'],
    ['leon', 'leon'],
    ['tavascan', 'tavascan'],
    ['offers', 'ofertas|renting|financ|plan-auto'],
    ['stock', 'localizador-stock|stock'],
  ],

  insights: {
    src: '/cohorts/cohorts.json',
    notes: '/cohorts/insights.json',
    label: 'Optel',
    pages: {
      '/es-es/ofertas': 'Ofertas',
      '/es-es/carshop/w/model': 'Configurador',
      '/es-es/localizador-stock': 'Localizador de stock',
      '/es-es/red': 'Concesionarios',
    },
  },

  relationship: {
    groups: {
      loyalty: { label: 'Loyalty', sub: 'Owners, CRM contacts and visitors who came back', goalLabel: 'pick up where they left' },
      new: { label: 'New or unknown', sub: 'Nothing says they know us: the request is all we have', goalLabel: 'take the first step to a car' },
    },
    signals: [
      {
        id: 'email', label: 'Clicked a CUPRA email', strength: 'strong', when: { any: [{ referrer: ['communication.cupraofficial.es', 'sfmc-content.com'] }, { utm: { medium: '^e-?mail$' } }] },
      },
      {
        id: 'live-advisor', label: 'Talked to a live advisor (Onlive)', strength: 'strong', when: { referrer: ['onlive.ai'] },
      },
      {
        id: 'consent-before', label: 'Decided about cookies on an earlier visit', strength: 'medium', when: { consentBefore: true },
      },
      {
        id: 'repeat-visit', label: 'Visited before (on-device)', strength: 'weak', when: { visits: { min: 2 } },
      },
    ],
  },

  conversion: {
    click: ACT,
    path: '^/es-es/(carshop|localizador-stock|red|formulario|city-garage-madrid/test-drive)',
    label: 'configure, find stock, book a test drive or a dealer',
  },

  memory: {
    storeKey: 'cohorts-v1',
    sessionGapMs: 30 * 60 * 1000,
    // Spain (GDPR): on-device memory only after the visitor accepts cookies (OneTrust)
    requireConsent: true,
    signIn: 'a[href*="mi-cupra"], a[href*="mycupra"], a[href*="login"], [data-signin]',
  },

  experiences: {
    agent: { label: 'Personal agent: plain & actionable', sub: 'Models, prices and offers as text · labelled actions' },
    advisor: { label: 'After a live advisor: continue', sub: 'Your model · offer · test drive · dealer' },
    known: { label: 'Known contact: what is new', sub: 'News from the email · offers · owners' },
    shopper: { label: 'Shopper: offers first', sub: 'Offers · configurator · stock near you' },
    model: { label: 'Back for a model', sub: 'The model they read about first · its offer · configure' },
    mobile: { label: 'Mobile: quick tasks', sub: 'Thumb-sized top tasks · shorter page' },
  },

  sources: [
    { id: 'onlive', label: 'Back from a live advisor (Onlive)', referrer: ['onlive.ai'] },
    { id: 'crm-email', label: 'CUPRA email', referrer: ['communication.cupraofficial.es', 'sfmc-content.com'] },
  ],

  rules: [
    {
      id: 'personal-agent',
      label: 'A personal AI agent is browsing',
      experience: 'agent',
      intent: 'utm',
      when: { agent: true },
      goal: { click: `${SHOP}|${ACT}` },
    },
    {
      id: 'live-advisor',
      group: 'loyalty',
      label: 'Back from a live advisor (Onlive)',
      experience: 'advisor',
      when: { referrer: ['onlive.ai'] },
      goal: { click: ACT },
      goalLabel: 'configure, stock, test drive or dealer',
      support: { click: 'ofertas' },
      supportLabel: 'the offers',
    },
    {
      id: 'crm-email',
      group: 'loyalty',
      label: 'Clicked a CUPRA email',
      experience: 'known',
      intent: 'utm',
      when: { any: [{ referrer: ['communication.cupraofficial.es', 'sfmc-content.com'] }, { utm: { medium: '^e-?mail$' } }] },
      goal: { click: `${SHOP}|${ACT}` },
    },
    {
      id: 'ai-referred',
      group: 'new',
      label: 'Sent by an AI assistant',
      experience: 'shopper',
      when: { source: 'ai' },
      goal: { click: `${SHOP}|${ACT}` },
      support: { click: `coches/(${MODELS})|car-range` },
      supportLabel: 'a model page',
    },
    {
      id: 'brand-search-ad',
      group: 'new',
      label: 'Clicked a brand search ad',
      experience: 'shopper',
      intent: 'utm',
      when: { any: [{ paid: ['google', 'microsoft'] }, { utm: { medium: '^(cpc|ppc|paid)$' } }] },
      goal: { click: `${SHOP}|${ACT}` },
      goalLabel: 'offers, configurator or stock',
      support: { click: `coches/(${MODELS})|car-range` },
      supportLabel: 'a model page',
    },
    {
      id: 'returning-model',
      group: 'loyalty',
      label: 'Back with a model in mind',
      experience: 'model',
      intent: 'memory',
      when: { visits: { min: 2 }, interest: ['raval', 'terramar', 'born', 'formentor', 'leon', 'tavascan'], source: ['direct', 'search', 'other'] },
      // not in Optel: views that open a model today come back with that interest
      model: { click: `coches/(${MODELS})|#(${MODELS.toUpperCase()})` },
      goal: { click: `${SHOP}|${ACT}` },
    },
    {
      id: 'mobile-first-visit',
      group: 'new',
      label: 'First visit on a phone',
      experience: 'mobile',
      when: { device: 'mobile', visits: { max: 1 } },
      goal: { navigate: true },
    },
  ],

  scenarios: [
    ['No signal', {}],
    ['Back from a live advisor', { ref: 'solutions.onlive.ai' }],
    ['CUPRA email', { utm_source: 'sfmc', utm_medium: 'email', utm_campaign: 'raval-launch' }],
    ['From ChatGPT', { utm_source: 'chatgpt.com' }],
    ['A personal AI agent', { agent: 'chatgpt-agent' }],
    ['Brand search ad (Google)', { gclid: 'demo' }],
    ['Back for the Terramar', {}, { visits: 2, interests: { terramar: 3 } }],
    ['First visit on a phone', { cohort: 'mobile-first-visit' }],
    ['Came back, rejected cookies', { consent: 'rejected' }],
  ],
};
