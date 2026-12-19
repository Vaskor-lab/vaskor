import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { connectKnowledge } from '../connection/connect.mjs';
import { renderSelection } from '../presentation/render.mjs';

const dataset = JSON.parse(await readFile(new URL('../examples/synthetic-v1.0.json', import.meta.url), 'utf8'));
const clone = value => structuredClone(value);

test('processes a natural action and returns only traceable v1.0 records for presentation', () => {
  const original = clone(dataset);
  const selection = connectKnowledge(dataset, 'Ik wil iets weten over watervoorziening');
  assert.deepEqual(selection.intent.terms, ['watervoorziening']);
  assert.deepEqual(selection.objects.map(object => object.id), ['TEST-OBJECT-WATER']);
  assert.ok(selection.claims.some(claim => claim.id === 'TEST-CLAIM-LOCATION'));
  assert.ok(selection.claims.some(claim => claim.id === 'TEST-CLAIM-REPRESENTS'), 'relation support claim is included');
  assert.ok(selection.claims.some(claim => claim.id === 'TEST-CLAIM-OPEN-B'));
  assert.ok(selection.sources.some(source => source.id === 'TEST-SOURCE-B'), 'all referenced sources are included');
  assert.ok(selection.relations.some(relation => relation.id === 'TEST-RELATION-REPRESENTS'));
  assert.ok(selection.sources.some(source => source.id === 'TEST-SOURCE-A'));
  const html = renderSelection(selection);
  assert.match(html, /Synthetisch testobject: watervoorziening/);
  assert.match(html, /opening_hours/);
  assert.match(html, /TEST: fictieve bron A/);
  assert.match(html, /TEST: fictieve bron A \(A-001\) — represents → Synthetisch testobject: watervoorziening/);
  assert.deepEqual(dataset, original, 'connection must not mutate the knowledge layer');
});

test('one external representation may match multiple existing objects', () => {
  const selection = connectKnowledge(dataset, 'synthetisch');
  assert.deepEqual(selection.objects.map(object => object.id), [
    'TEST-OBJECT-WATER', 'TEST-OBJECT-SANITARY', 'TEST-OBJECT-CLIMBING', 'TEST-OBJECT-ARTWORK'
  ]);
  assert.deepEqual(selection.relations.map(relation => relation.id), ['TEST-RELATION-REPRESENTS']);
});

test('does not assume a missing relation or add unrelated knowledge', () => {
  const selection = connectKnowledge(dataset, 'kunstwerk');
  assert.deepEqual(selection.objects.map(object => object.id), ['TEST-OBJECT-ARTWORK']);
  assert.deepEqual(selection.relatedObjects, []);
  assert.deepEqual(selection.relations, []);
  assert.deepEqual(selection.claims.map(claim => claim.id), ['TEST-CLAIM-ARTWORK']);
  assert.deepEqual(selection.sources, []);
  const html = renderSelection(selection);
  assert.match(html, /Geen aanvullende relaties vastgelegd/);
  assert.match(html, /Geen bronverwijzing vastgelegd/);
});

test('returns no relevant knowledge for an unmatched action', () => {
  const selection = connectKnowledge(dataset, 'Ik wil iets weten over gitaar');
  assert.deepEqual(selection.objects, []);
  assert.deepEqual(selection.relatedObjects, []);
  assert.deepEqual(selection.claims, []);
  assert.deepEqual(selection.relations, []);
  assert.deepEqual(selection.sources, []);
  assert.match(renderSelection(selection), /Geen overeenkomst gevonden/);
});

test('matches any exact meaningful query term without partial matches', () => {
  assert.deepEqual(connectKnowledge(dataset, 'watervoorziening sanitair').objects.map(object => object.id), ['TEST-OBJECT-WATER', 'TEST-OBJECT-SANITARY']);
  assert.deepEqual(connectKnowledge(dataset, 'voorziening').objects, []);
});

test('recognizes strength training exactly, case-insensitively and in a longer question', () => {
  for (const query of ['KRACHTTRAINING', 'krachttraining', 'Wat kan krachttraining betekenen?']) {
    assert.deepEqual(connectKnowledge(dataset, query).objects.map(object => object.id), ['STRENGTH-TRAINING']);
  }
});

test('matches multiple relevant topics and returns only existing connected records', () => {
  const selection = connectKnowledge(dataset, 'krachttraining en flexibiliteit');
  assert.deepEqual(selection.objects.map(object => object.id), ['STRENGTH-TRAINING', 'FLEXIBILITY']);
  assert.deepEqual(selection.relations.map(relation => relation.id), ['REL-STRENGTH-FUNCTION', 'REL-STRENGTH-FLEXIBILITY']);
  assert.ok(selection.claims.some(claim => claim.id === 'CLAIM-FLEXIBILITY'));
  assert.ok(selection.sources.some(source => source.id === 'BAKER-PUBLICATION'));
});

test('does not mutate the dataset when searching the new knowledge collection', () => {
  const original = clone(dataset);
  connectKnowledge(dataset, 'Wat kan krachttraining betekenen?');
  assert.deepEqual(dataset, original);
});

test('empty and non-text input returns no matches', () => {
  assert.deepEqual(connectKnowledge(dataset, '  ').objects, []);
  assert.deepEqual(connectKnowledge(dataset, null).objects, []);
  assert.deepEqual(connectKnowledge(dataset, 42).objects, []);
});
