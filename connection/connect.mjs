const STOP_WORDS = new Set([
  'ik', 'wil', 'iets', 'weten', 'over', 'het', 'de', 'een', 'wat', 'hoe',
  'kan', 'te', 'van', 'voor', 'in', 'op', 'is', 'zijn', 'met', 'naar', 'bij'
]);

function terms(text) {
  return [...new Set((String(text ?? '').normalize('NFKC').toLocaleLowerCase('nl-NL').match(/[\p{L}\p{N}]+/gu) ?? [])
    .filter(term => term.length > 2 && !STOP_WORDS.has(term)))];
}

const idsIn = (list, ids) => list.filter(record => ids.has(record.id));

/**
 * Process a temporary user action against a v1.0 dataset.
 * Matching is intentionally literal: an object is selected when any meaningful
 * query term occurs in its label. No data or relationships are generated or modified.
 */
export function connectKnowledge(dataset, externalRepresentation) {
  const queryTerms = terms(externalRepresentation);
  const objects = queryTerms.length
    ? (dataset.knowledge_objects ?? []).filter(object => {
      const labelTerms = new Set(terms(object.label));
      return queryTerms.some(term => labelTerms.has(term));
    })
    : [];
  const selectedIds = new Set(objects.map(object => object.id));
  const relations = (dataset.relations ?? []).filter(relation =>
    selectedIds.has(relation.subject_id) || selectedIds.has(relation.object_id));

  const relatedIds = new Set();
  const sourceEndpointIds = new Set();
  const objectIdsInData = new Set((dataset.knowledge_objects ?? []).map(object => object.id));
  const sourceIdsInData = new Set((dataset.source_representations ?? []).map(source => source.id));
  for (const relation of relations) {
    for (const endpointId of [relation.subject_id, relation.object_id]) {
      if (objectIdsInData.has(endpointId) && !selectedIds.has(endpointId)) relatedIds.add(endpointId);
      if (sourceIdsInData.has(endpointId)) sourceEndpointIds.add(endpointId);
    }
  }
  const relatedObjects = idsIn(dataset.knowledge_objects ?? [], relatedIds);
  const relevantObjectIds = new Set([...selectedIds, ...relatedIds]);
  const supportClaimIds = new Set(relations.flatMap(relation => relation.supporting_claim_ids ?? []));
  const claims = (dataset.claims ?? []).filter(claim =>
    relevantObjectIds.has(claim.subject_id) || supportClaimIds.has(claim.id));
  const sourceIds = new Set([
    ...claims.flatMap(claim => claim.source_ids ?? []),
    ...sourceEndpointIds
  ]);
  const sources = idsIn(dataset.source_representations ?? [], sourceIds);

  return {
    action: String(externalRepresentation ?? ''),
    intent: { terms: queryTerms, matched_object_ids: objects.map(object => object.id) },
    objects,
    relatedObjects,
    claims,
    relations,
    sources
  };
}
