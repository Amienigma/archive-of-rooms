/**
 * Content Curation Engine for Archive of Rooms
 * Selects, ranks, and organizes room content based on relevance and quality signals.
 */

class ContentCurationEngine {
  constructor() {
    this.criteria = ['relevance', 'freshness', 'engagement', 'completeness'];
  }

  scoreItem(item, query = '') {
    let score = 0;
    if (query && item.title && item.title.toLowerCase().includes(query.toLowerCase())) score += 0.4;
    if (item.updated) score += Math.max(0, 0.3 - (Date.now() - new Date(item.updated)) / (1000 * 60 * 60 * 24 * 30));
    score += (item.views || 0) / 1000 * 0.2;
    score += (item.fields ? Object.keys(item.fields).length / 10 : 0) * 0.1;
    return Math.min(1, score);
  }

  curate(items, query, limit = 10) {
    return items
      .map(item => ({ item, score: this.scoreItem(item, query) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(x => x.item);
  }

  generateCollection(theme, items) {
    return {
      theme,
      items: this.curate(items, theme, 20),
      created: new Date().toISOString()
    };
  }

  updateCriteria(newCriteria) {
    this.criteria = newCriteria;
  }
}

module.exports = ContentCurationEngine;
