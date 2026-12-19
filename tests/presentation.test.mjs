import test from 'node:test';
import assert from 'node:assert/strict';
import { renderSelection } from '../presentation/render.mjs';
const selection = {
  objects: [{ id: 'KO1', label: '<Watervoorziening>', type_id: 'TYPE1' }],
  relatedObjects: [{ id: 'KO2', label: 'Klimwand', type_id: 'TYPE2' }],
  relations: [{ id: 'R1', subject_id: 'KO1', predicate: 'is verbonden met', object_id: 'KO2', supporting_claim_ids: ['C1'] }],
  claims: [{ id: 'C1', subject_id: 'KO1', property: 'opening_hours', value: { state: 'unknown' }, source_ids: ['SRC1'] }],
  sources: [{ id: 'SRC1', provider: 'Test bron', record_id: 'X1' }]
};
test('renders selected and relation-connected knowledge with claims, sources and predicate', () => {
  const html = renderSelection(selection);
  assert.match(html, /&lt;Watervoorziening&gt;/);
  assert.match(html, /opening_hours/);
  assert.match(html, /Test bron \(X1\)/);
  assert.match(html, /is verbonden met/);
  assert.match(html, /Klimwand/);
  assert.match(html, /Verbonden via bestaande relatie/);
});
test('renders a clear no-match response', () => {
  assert.match(renderSelection({ objects: [] }), /Geen overeenkomst gevonden/);
});
test('escapes object supplied content', () => {
  const html = renderSelection({ objects: [{ label: '<img src=x onerror=alert(1)>', id: 'X', type_id: 'T' }] });
  assert.doesNotMatch(html, /<img/);
  assert.match(html, /&lt;img/);
});
