/**
 * PreservationEngine for Archive of Rooms
 * Handles data preservation, checksums, and archival metadata.
 * 2026-12-02 daily code addition.
 */

class PreservationEngine {
  constructor() {
    this.archives = [];
  }

  createArchive(data, metadata) {
    const id = Date.now().toString(36);
    const checksum = this.computeChecksum(JSON.stringify(data));
    const entry = { id, data, metadata, checksum, created: new Date().toISOString() };
    this.archives.push(entry);
    return id;
  }

  computeChecksum(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash).toString(16);
  }

  verify(id) {
    const entry = this.archives.find(a => a.id === id);
    if (!entry) return false;
    return this.computeChecksum(JSON.stringify(entry.data)) === entry.checksum;
  }

  getArchive(id) {
    return this.archives.find(a => a.id === id);
  }

  listArchives() {
    return this.archives.map(a => ({ id: a.id, created: a.created, metadata: a.metadata }));
  }

  exportAll() {
    return this.archives;
  }
}

module.exports = { PreservationEngine };
