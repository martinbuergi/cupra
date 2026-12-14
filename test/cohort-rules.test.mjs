import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchRule } from '../scripts/cohorts.js';
import rules from '../scripts/cohort-rules.js';

const s = (o) => ({
  refHost: '', source: 'direct', utm: {}, paid: [], device: 'desktop', bot: false, memory: {}, ...o,
});
const rule = (o) => matchRule(rules, s(o)).rule;

test('back from an Onlive session is the live-advisor cohort', () => {
  assert.equal(rule({ refHost: 'solutions.onlive.ai', source: 'other' }), 'live-advisor');
});

test('CUPRA emails are known contacts', () => {
  assert.equal(rule({ refHost: 'cloud.communication.cupraofficial.es', source: 'other' }), 'crm-email');
  assert.equal(rule({ utm: { source: 'sfmc', medium: 'email' } }), 'crm-email');
});

test('brand search ads are shoppers', () => {
  assert.equal(rule({ paid: ['google'], source: 'search' }), 'brand-search-ad');
  assert.equal(rule({ utm: { source: 'bing', medium: 'cpc' } }), 'brand-search-ad');
});

test('a live advisor visit wins over a phone', () => {
  assert.equal(rule({ refHost: 'solutions.onlive.ai', source: 'other', device: 'mobile' }), 'live-advisor');
});

test('first visit on a phone', () => {
  assert.equal(rule({ device: 'mobile' }), 'mobile-first-visit');
});

test('no signal on desktop keeps the original page', () => {
  assert.equal(rule({}), null);
});
