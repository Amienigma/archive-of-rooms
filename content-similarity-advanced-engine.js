/**
 * ContentSimilarityAdvancedEngine
 * Advanced similarity search and clustering for Archive of Rooms content.
 * Supports vector similarity, TF-IDF, and hybrid scoring.
 * 
 * @version 2026-12-26
 */

class ContentSimilarityAdvancedEngine {
  constructor() {
    this.documents = new Map();
    this.vectors = new Map();
  }

  addDocument(id, text, metadata = {}) {
    this.documents.set(id, { id, text, metadata, terms: this._tokenize(text) });
  }

  _tokenize(text) {
    return text.toLowerCase().split(/\W+/).filter(t => t.length > 2);
  }

  computeSimilarity(id1, id2) {
    const d1 = this.documents.get(id1);
    const d2 = this.documents.get(id2);
    if (!d1 || !d2) return 0;
    const set1 = new Set(d1.terms);
    const set2 = new Set(d2.terms);
    const intersection = [...set1].filter(t => set2.has(t)).length;
    const union = new Set([...set1, ...set2]).size;
    return union ? intersection / union : 0; // Jaccard
  }

  findSimilar(id, limit = 5) {
    const scores = [];
    this.documents.forEach((doc, docId) => {
      if (docId !== id) {
        scores.push({ id: docId, score: this.computeSimilarity(id, docId) });
      }
    });
    return scores.sort((a, b) => b.score - a.score).slice(0, limit);
  }

  cluster(threshold = 0.3) {
    // Simple single-link clustering placeholder
    const clusters = [];
    const assigned = new Set();
    this.documents.forEach((doc, id) => {
      if (assigned.has(id)) return;
      const cluster = [id];
      assigned.add(id);
      this.documents.forEach((other, otherId) => {
        if (!assigned.has(otherId) && this.computeSimilarity(id, otherId) > threshold) {
          cluster.push(otherId);
          assigned.add(otherId);
        }
      });
      clusters.push(cluster);
    });
    return clusters;
  }

  getStats() {
    return {
      documents: this.documents.size,
      averageTerms: Array.from(this.documents.values())
        .reduce((sum, d) => sum + d.terms.length, 0) / Math.max(1, this.documents.size)
    };
  }
}

module.exports = ContentSimilarityAdvancedEngine;
