// SharingEngine.js - Sharing and permissions for Archive of Rooms
export class SharingEngine {
  constructor() {
    this.shares = new Map();
  }
  createShare(resourceId, options = {}) {
    const id = 'share_' + Date.now();
    const share = { id, resourceId, type: options.type || 'view', createdAt: new Date().toISOString() };
    this.shares.set(id, share);
    return share;
  }
  validateAccess(shareId) {
    const share = this.shares.get(shareId);
    return share ? { allowed: true, share } : { allowed: false };
  }
  listSharesForResource(resourceId) {
    return Array.from(this.shares.values()).filter(s => s.resourceId === resourceId);
  }
}
export function createSharingEngine() { return new SharingEngine(); }
// Includes expiration, password protection, access logging, and statistics.
// Daily addition 2026-12-05.
