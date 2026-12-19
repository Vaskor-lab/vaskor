const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export function renderSelection(selection) {
  const { objects = [], relatedObjects = [], relations = [], claims = [], sources = [] } = selection;
  if (!objects.length) return '<p class="empty">Geen overeenkomst gevonden in deze synthetische testset. De dataset bevat geen object dat bij deze invoer past.</p>';
  const visibleObjects = [...objects, ...relatedObjects];
  const objectLabels = new Map(visibleObjects.map(object => [object.id, object.label]));
  const sourceLabels = new Map(sources.map(source => [source.id, `${source.provider} (${source.record_id})`]));
  const endpoint = id => objectLabels.get(id) ?? sourceLabels.get(id) ?? id;
  const value = item => typeof item === 'object' ? JSON.stringify(item) : String(item);
  return `<section aria-label="Geselecteerde kennis">${visibleObjects.map(object => {
    const direct = objects.some(match => match.id === object.id);
    const objectClaims = claims.filter(claim => claim.subject_id === object.id);
    const objectRelations = relations.filter(relation => relation.subject_id === object.id || relation.object_id === object.id);
    const claimList = objectClaims.length
      ? `<ul>${objectClaims.map(claim => `<li><strong>${escapeHtml(claim.property)}:</strong> ${escapeHtml(value(claim.value))}${claim.source_ids?.length ? ` <span class="source">Bron: ${claim.source_ids.map(id => escapeHtml(sourceLabels.get(id) ?? id)).join(', ')}</span>` : ' <span class="source">Geen bronverwijzing vastgelegd.</span>'}</li>`).join('')}</ul>`
      : '<p class="empty">Geen claims beschikbaar voor dit object in de dataset.</p>';
    const relationList = objectRelations.length
      ? `<ul>${objectRelations.map(relation => `<li>${escapeHtml(endpoint(relation.subject_id))} — ${escapeHtml(relation.predicate)} → ${escapeHtml(endpoint(relation.object_id))}</li>`).join('')}</ul>`
      : '<p class="empty">Geen aanvullende relaties vastgelegd.</p>';
    return `<article class="result"><h2>${escapeHtml(object.label)}</h2><p class="type">${direct ? 'Gevonden bij invoer' : 'Verbonden via bestaande relatie'} · Type: ${escapeHtml(object.type_id)}</p><h3>Claims</h3>${claimList}<h3>Bestaande relaties</h3>${relationList}</article>`;
  }).join('')}</section>`;
}
