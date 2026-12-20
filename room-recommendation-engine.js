/**
 * RoomRecommendationEngine - Personalized room suggestions for Archive of Rooms
 * Uses similarity, history, and content features.
 * Daily addition 2026-12-19
 */

class RoomRecommendationEngine {
  constructor() {
    this.userHistory = new Map();
    this.roomFeatures = new Map();
  }

  recordVisit(userId, roomId, duration, rating) {
    if (!this.userHistory.has(userId)) {
      this.userHistory.set(userId, []);
    }
    this.userHistory.get(userId).push({
      roomId,
      duration,
      rating,
      timestamp: Date.now()
    });
  }

  setRoomFeatures(roomId, features) {
    this.roomFeatures.set(roomId, features);
  }

  recommend(userId, limit = 5) {
    const history = this.userHistory.get(userId) || [];
    const scored = [];
    for (const [roomId, features] of this.roomFeatures) {
      const score = this._scoreRoom(history, features, roomId);
      scored.push({ roomId, score, features });
    }
    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  _scoreRoom(history, features, roomId) {
    let score = 0;
    const visited = history.filter(h => h.roomId === roomId);
    if (visited.length > 0) {
      score += visited.reduce((s, v) => s + (v.rating || 3), 0) / visited.length * 10;
    }
    // Feature similarity bonus (placeholder)
    score += (features.popularity || 0) * 5;
    score += (features.recency || 0) * 2;
    return score;
  }

  getSimilarRooms(roomId, limit = 3) {
    const target = this.roomFeatures.get(roomId);
    if (!target) return [];
    const scored = [];
    for (const [id, features] of this.roomFeatures) {
      if (id === roomId) continue;
      const similarity = this._similarity(target, features);
      scored.push({ roomId: id, similarity });
    }
    return scored.sort((a, b) => b.similarity - a.similarity).slice(0, limit);
  }

  _similarity(a, b) {
    // Simple Jaccard-like for tags
    const tagsA = new Set(a.tags || []);
    const tagsB = new Set(b.tags || []);
    const intersection = [...tagsA].filter(t => tagsB.has(t)).length;
    const union = new Set([...tagsA, ...tagsB]).size;
    return union === 0 ? 0 : intersection / union;
  }
}

module.exports = { RoomRecommendationEngine };
