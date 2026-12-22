/**
 * ContentIndexingEngine - Advanced full-text and semantic indexing for Archive of Rooms
 * Supports inverted index, TF-IDF scoring, and incremental updates.
 * 
 * @module ContentIndexingEngine
 * @version 1.0.0
 * @date 2026-12-21
 */

export class ContentIndexingEngine {
  constructor() {
    this.inverted = new Map(); // term -> [{docId, freq, positions}]
    this.docs = new Map(); // docId -> {title, content, length}
    this.docCount = 0;
  }

  indexDocument(docId, title, content) {
    const tokens = this.tokenize(content);
    const termFreq = new Map();
    tokens.forEach((t, pos) => {
      if (!termFreq.has(t)) termFreq.set(t, { freq: 0, positions: [] });
      const entry = termFreq.get(t);
      entry.freq++;
      entry.positions.push(pos);
    });

    for (const [term, data] of termFreq) {
      if (!this.inverted.has(term)) this.inverted.set(term, []);
      this.inverted.get(term).push({ docId, freq: data.freq, positions: data.positions });
    }

    this.docs.set(docId, { title, content, length: tokens.length });
    this.docCount++;
  }

  tokenize(text) {
    return text.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(t => t.length > 2);
  }

  search(query, limit = 20) {
    const terms = this.tokenize(query);
    const scores = new Map();

    for (const term of terms) {
      const postings = this.inverted.get(term) || [];
      const idf = Math.log(this.docCount / (postings.length + 1));
      for (const post of postings) {
        const tf = post.freq / (this.docs.get(post.docId)?.length || 1);
        const score = tf * idf;
        scores.set(post.docId, (scores.get(post.docId) || 0) + score);
      }
    }

    return Array.from(scores.entries())
      .map(([docId, score]) => ({ docId, score, doc: this.docs.get(docId) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  updateDocument(docId, title, content) {
    this.removeDocument(docId);
    this.indexDocument(docId, title, content);
  }

  removeDocument(docId) {
    for (const [term, postings] of this.inverted) {
      const filtered = postings.filter(p => p.docId !== docId);
      if (filtered.length === 0) this.inverted.delete(term);
      else this.inverted.set(term, filtered);
    }
    this.docs.delete(docId);
    this.docCount = Math.max(0, this.docCount - 1);
  }

  getStats() {
    return {
      documents: this.docCount,
      uniqueTerms: this.inverted.size,
      avgDocLength: Array.from(this.docs.values()).reduce((s, d) => s + d.length, 0) / (this.docCount || 1)
    };
  }

  // Phrase search
  searchPhrase(phrase) {
    const terms = this.tokenize(phrase);
    if (terms.length === 0) return [];
    const firstPostings = this.inverted.get(terms[0]) || [];
    const results = [];
    for (const post of firstPostings) {
      let match = true;
      for (let i = 1; i < terms.length; i++) {
        const nextPostings = this.inverted.get(terms[i]) || [];
        const next = nextPostings.find(p => p.docId === post.docId);
        if (!next || !next.positions.some(pos => post.positions.some(pp => pos === pp + i))) {
          match = false;
          break;
        }
      }
      if (match) results.push(post.docId);
    }
    return results.map(id => ({ docId: id, doc: this.docs.get(id) }));
  }

  exportIndex() {
    return {
      inverted: Array.from(this.inverted.entries()),
      docs: Array.from(this.docs.entries()),
      docCount: this.docCount
    };
  }
}

export class SemanticIndexEngine extends ContentIndexingEngine {
  constructor(embedFn) {
    super();
    this.embedFn = embedFn;
    this.embeddings = new Map();
  }

  async indexDocument(docId, title, content) {
    super.indexDocument(docId, title, content);
    if (this.embedFn) {
      const emb = await this.embedFn(content.slice(0, 500));
      this.embeddings.set(docId, emb);
    }
  }

  async semanticSearch(query, limit = 10) {
    if (!this.embedFn) return this.search(query, limit);
    const qEmb = await this.embedFn(query);
    const scored = [];
    for (const [docId, emb] of this.embeddings) {
      const score = this.cosine(qEmb, emb);
      scored.push({ docId, score, doc: this.docs.get(docId) });
    }
    return scored.sort((a, b) => b.score - a.score).slice(0, limit);
  }

  cosine(a, b) {
    let dot = 0, na = 0, nb = 0;
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      dot += a[i] * b[i];
      na += a[i] * a[i];
      nb += b[i] * b[i];
    }
    return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-8);
  }
}

console.log('ContentIndexingEngine loaded - archive-of-rooms daily addition 2026-12-21');
