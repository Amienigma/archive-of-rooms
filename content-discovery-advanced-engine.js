/**
 * ContentDiscoveryAdvancedEngine - Advanced content discovery and recommendation
 * for Archive of Rooms.
 * Uses similarity, tagging, and user preference modeling.
 */

class ContentDiscoveryAdvancedEngine {
  constructor() {
    this.rooms = new Map();
    this.userPreferences = new Map();
    this.tagsIndex = new Map();
  }

  addRoom(id, metadata) {
    this.rooms.set(id, {
      id,
      ...metadata,
      tags: metadata.tags || [],
      views: 0,
      related: []
    });
    (metadata.tags || []).forEach(tag => {
      if (!this.tagsIndex.has(tag)) this.tagsIndex.set(tag, new Set());
      this.tagsIndex.get(tag).add(id);
    });
  }

  recordView(userId, roomId) {
    const room = this.rooms.get(roomId);
    if (room) room.views++;
    if (!this.userPreferences.has(userId)) {
      this.userPreferences.set(userId, { viewed: new Set(), preferredTags: {} });
    }
    const prefs = this.userPreferences.get(userId);
    prefs.viewed.add(roomId);
    (room?.tags || []).forEach(tag => {
      prefs.preferredTags[tag] = (prefs.preferredTags[tag] || 0) + 1;
    });
  }

  recommendForUser(userId, limit = 5) {
    const prefs = this.userPreferences.get(userId) || { preferredTags: {}, viewed: new Set() };
    const scores = new Map();
    this.rooms.forEach((room, id) => {
      if (prefs.viewed.has(id)) return;
      let score = room.views * 0.1; // popularity
      (room.tags || []).forEach(tag => {
        score += (prefs.preferredTags[tag] || 0) * 2;
      });
      scores.set(id, score);
    });
    return Array.from(scores.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([id]) => this.rooms.get(id));
  }

  findSimilarRooms(roomId, limit = 5) {
    const target = this.rooms.get(roomId);
    if (!target) return [];
    const scores = new Map();
    this.rooms.forEach((room, id) => {
      if (id === roomId) return;
      let score = 0;
      const commonTags = (target.tags || []).filter(t => (room.tags || []).includes(t));
      score += commonTags.length * 3;
      // Simple metadata similarity
      if (target.category === room.category) score += 2;
      scores.set(id, score);
    });
    return Array.from(scores.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([id]) => this.rooms.get(id));
  }

  searchByTag(tag) {
    const ids = this.tagsIndex.get(tag) || new Set();
    return Array.from(ids).map(id => this.rooms.get(id)).filter(Boolean);
  }

  // Advanced methods
  updateRelated(roomId) {
    const similar = this.findSimilarRooms(roomId, 3);
    const room = this.rooms.get(roomId);
    if (room) room.related = similar.map(r => r.id);
  }

  getTrending(limit = 10) {
    return Array.from(this.rooms.values())
      .sort((a, b) => b.views - a.views)
      .slice(0, limit);
  }

  exportIndex() {
    return {
      roomCount: this.rooms.size,
      tagCount: this.tagsIndex.size
    };
  }
}

module.exports = ContentDiscoveryAdvancedEngine;

// Helper functions
function calculateTagOverlap(tagsA, tagsB) {
  const setB = new Set(tagsB);
  return tagsA.filter(t => setB.has(t)).length;
}

/*
 * For Archive of Rooms:
 * - Power the discovery sidebar and recommendations
 * - Support curated collections via tags
 * - Track engagement for content prioritization
 * - Enable serendipitous exploration of related rooms
 */

// End of ContentDiscoveryAdvancedEngine.
