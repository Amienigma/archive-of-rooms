/**
 * ContentSimilarityEngine - Finds similar content in Archive of Rooms.
 * Uses cosine similarity on feature vectors or simple text overlap.
 */
class ContentSimilarityEngine {
  constructor() {
    this.documents = new Map();
    this.vectors = new Map();
  }

  addDocument(id, content, features = {}) {
    this.documents.set(id, { content, features, added: Date.now() });
    this.vectors.set(id, this.extractVector(content, features));
  }

  extractVector(content, features) {
    // Simple bag-of-words style vector
    const words = content.toLowerCase().split(/\W+/).filter(w => w.length > 3);
    const vector = {};
    words.forEach(w => {
      vector[w] = (vector[w] || 0) + 1;
    });
    // Add feature weights
    Object.entries(features).forEach(([k, v]) => {
      vector[`feat_${k}`] = Number(v) || 0;
    });
    return vector;
  }

  cosineSimilarity(vecA, vecB) {
    const allKeys = new Set([...Object.keys(vecA), ...Object.keys(vecB)]);
    let dot = 0, magA = 0, magB = 0;
    for (const key of allKeys) {
      const a = vecA[key] || 0;
      const b = vecB[key] || 0;
      dot += a * b;
      magA += a * a;
      magB += b * b;
    }
    if (magA === 0 || magB === 0) return 0;
    return dot / (Math.sqrt(magA) * Math.sqrt(magB));
  }

  findSimilar(id, limit = 5, minScore = 0.1) {
    const targetVec = this.vectors.get(id);
    if (!targetVec) return [];

    const results = [];
    for (const [otherId, vec] of this.vectors) {
      if (otherId === id) continue;
      const score = this.cosineSimilarity(targetVec, vec);
      if (score >= minScore) {
        results.push({ id: otherId, score, document: this.documents.get(otherId) });
      }
    }
    results.sort((a, b) => b.score - a.score);
    return results.slice(0, limit);
  }

  findByContent(content, limit = 5) {
    const tempId = 'temp_' + Date.now();
    this.addDocument(tempId, content);
    const similar = this.findSimilar(tempId, limit);
    this.removeDocument(tempId);
    return similar;
  }

  removeDocument(id) {
    this.documents.delete(id);
    this.vectors.delete(id);
  }

  getDocumentCount() {
    return this.documents.size;
  }

  // Clustering simple version
  clusterDocuments(threshold = 0.5) {
    const clusters = [];
    const visited = new Set();
    for (const id of this.vectors.keys()) {
      if (visited.has(id)) continue;
      const cluster = [id];
      visited.add(id);
      const similar = this.findSimilar(id, 20, threshold);
      similar.forEach(s => {
        if (!visited.has(s.id)) {
          cluster.push(s.id);
          visited.add(s.id);
        }
      });
      if (cluster.length > 1) clusters.push(cluster);
    }
    return clusters;
  }
}

module.exports = ContentSimilarityEngine;
