/**
 * MetadataEnrichmentEngine for Archive of Rooms
 * Enriches room metadata with auto-generated tags, categories, timestamps,
 * and cross-references based on content analysis.
 */

class MetadataEnrichmentEngine {
  constructor() {
    this.enrichmentRules = [];
    this.tagVocabulary = new Set(['abandoned', 'historic', 'residential', 'commercial', 'industrial', 'nature', 'urban', 'decay']);
  }

  addRule(predicate, enricher) {
    this.enrichmentRules.push({ predicate, enricher });
  }

  enrich(room) {
    let enriched = { ...room, enrichedAt: new Date().toISOString() };
    this.enrichmentRules.forEach(rule => {
      if (rule.predicate(enriched)) {
        enriched = rule.enricher(enriched);
      }
    });
    enriched.autoTags = this.generateTags(enriched);
    return enriched;
  }

  generateTags(room) {
    const tags = new Set();
    const text = (room.description || '') + ' ' + (room.name || '');
    this.tagVocabulary.forEach(tag => {
      if (text.toLowerCase().includes(tag)) tags.add(tag);
    });
    if (room.year && room.year < 1950) tags.add('historic');
    if (room.condition === 'poor') tags.add('decay');
    return Array.from(tags);
  }

  batchEnrich(rooms) {
    return rooms.map(r => this.enrich(r));
  }

  // Default rules
  loadDefaults() {
    this.addRule(
      r => r.location && r.location.includes('Dallas'),
      r => ({ ...r, region: 'Texas', country: 'USA' })
    );
    this.addRule(
      r => r.photos && r.photos.length > 5,
      r => ({ ...r, mediaRich: true, priority: 'high' })
    );
  }
}

export function createEnrichmentEngine() {
  const engine = new MetadataEnrichmentEngine();
  engine.loadDefaults();
  return engine;
}

module.exports = { MetadataEnrichmentEngine, createEnrichmentEngine };

console.log('MetadataEnrichmentEngine loaded');
