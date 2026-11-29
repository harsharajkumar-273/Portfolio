import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSearchIndex, searchEntries } from './search.js';

const entries = buildSearchIndex({
  projects: [{ id: 'pulse', name: 'PulseStream', intro: 'Telemetry pipeline', stack: ['Kafka', 'TypeScript'], description: 'Durable writes', contribution: 'API and consumer', decision: 'Commit before resolving offsets', details: ['Safe retries'] }],
  moreProjects: [],
  jobs: [{ id: 'amplify', org: 'Amplify GenAI Innovation Center', role: 'Research Assistant', text: 'Software engineering at Vanderbilt', date: 'Present' }],
  contributions: [],
  toolkit: [['Languages', ['C++']]],
});
const documents = [...entries, { id: 'facebook', kind: 'Writing', title: 'How Facebook Scaled Memcache', summary: 'A historical system design', text: 'The user experience benefits from caching.', href: '/writing/facebook-memcache/index.html' }];

test('experience navigates to its section before roles and incidental article mentions', () => {
  const results = searchEntries(documents, 'experience');
  assert.equal(results[0].target, 'experience');
  assert.equal(results[1].target, 'job-amplify');
  assert.equal(results.at(-1).id, 'facebook');
});

test('section names and work-history aliases resolve to navigation targets', () => {
  for (const [query, target] of [['EXPERIENCE', 'experience'], ['work experience', 'experience'], ['Projects', 'work'], ['writing', 'writing'], ['open source', 'open-source'], ['currently', 'currently']]) {
    assert.equal(searchEntries(documents, query)[0].target, target, query);
  }
});

test('technology and article-content search still work', () => {
  assert.equal(searchEntries(documents, 'Kafka')[0].projectId, 'pulse');
  assert.equal(searchEntries(documents, 'historical caching')[0].id, 'facebook');
  assert.equal(searchEntries(documents, 'C++')[0].target, 'about');
  assert.equal(searchEntries(documents, 'unmatched').length, 0);
  assert.equal(searchEntries(documents, '[.*').length, 0);
});
