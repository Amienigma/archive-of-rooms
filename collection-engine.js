/**
 * CollectionEngine - Manages collections, playlists, and grouped archives
 * of rooms in the Archive of Rooms.
 */
class CollectionEngine {
  constructor() {
    this.collections = new Map();
  }

  createCollection(id, name, description = '') {
    const collection = {
      id,
      name,
      description,
      rooms: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      tags: [],
      isPublic: false
    };
    this.collections.set(id, collection);
    return collection;
  }

  addRoomToCollection(collectionId, roomId, metadata = {}) {
    const collection = this.collections.get(collectionId);
    if (!collection) throw new Error('Collection not found');
    if (!collection.rooms.find(r => r.id === roomId)) {
      collection.rooms.push({ id: roomId, addedAt: Date.now(), ...metadata });
      collection.updatedAt = Date.now();
    }
    return collection;
  }

  removeRoomFromCollection(collectionId, roomId) {
    const collection = this.collections.get(collectionId);
    if (collection) {
      collection.rooms = collection.rooms.filter(r => r.id !== roomId);
      collection.updatedAt = Date.now();
    }
    return collection;
  }

  getCollection(collectionId) {
    return this.collections.get(collectionId);
  }

  listCollections() {
    return Array.from(this.collections.values());
  }

  searchCollections(query) {
    const q = query.toLowerCase();
    return this.listCollections().filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.tags.some(t => t.toLowerCase().includes(q))
    );
  }

  addTag(collectionId, tag) {
    const collection = this.collections.get(collectionId);
    if (collection && !collection.tags.includes(tag)) {
      collection.tags.push(tag);
      collection.updatedAt = Date.now();
    }
  }

  exportCollection(collectionId) {
    const collection = this.collections.get(collectionId);
    return collection ? JSON.stringify(collection, null, 2) : null;
  }

  importCollection(json) {
    const collection = JSON.parse(json);
    this.collections.set(collection.id, collection);
    return collection;
  }

  deleteCollection(collectionId) {
    return this.collections.delete(collectionId);
  }
}

module.exports = CollectionEngine;
