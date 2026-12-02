/**
 * CurationEngine for Archive of Rooms
 * Manages curated collections, featured rooms, thematic groupings,
 * and editorial workflows for the neglect archive.
 *
 * @module CurationEngine
 * @version 1.0.0
 * @date 2026-12-01
 */

class CurationEngine {
  constructor() {
    this.collections = new Map();
    this.featured = [];
    this.themes = new Map();
  }

  createCollection(id, name, description = '') {
    this.collections.set(id, {
      id,
      name,
      description,
      rooms: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
    return id;
  }

  addToCollection(collectionId, roomId, note = '') {
    const col = this.collections.get(collectionId);
    if (!col) return false;
    if (!col.rooms.find(r => r.id === roomId)) {
      col.rooms.push({ id: roomId, note, addedAt: Date.now() });
      col.updatedAt = Date.now();
    }
    return true;
  }

  removeFromCollection(collectionId, roomId) {
    const col = this.collections.get(collectionId);
    if (!col) return false;
    col.rooms = col.rooms.filter(r => r.id !== roomId);
    col.updatedAt = Date.now();
    return true;
  }

  setFeatured(roomIds) {
    this.featured = roomIds.slice(0, 12);
  }

  getFeatured() {
    return this.featured;
  }

  createTheme(id, name, roomIds = []) {
    this.themes.set(id, {
      id,
      name,
      rooms: roomIds,
      createdAt: Date.now()
    });
  }

  getCollections() {
    return Array.from(this.collections.values());
  }

  getCollection(id) {
    return this.collections.get(id);
  }

  // Extended: ranking within collections, auto-suggestions based on metadata,
  // export/import, collaboration notes, and integration with search and tagging.
  // Full version expands with more curation tools and analytics.
}

module.exports = CurationEngine;
