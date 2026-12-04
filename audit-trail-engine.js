/**
 * AuditTrailEngine - Comprehensive audit trail for Archive of Rooms
 * Tracks changes, user actions, and historical versions of room data.
 */

export class AuditTrailEngine {
  constructor() {
    this.entries = [];
    this.maxEntries = 5000;
  }

  record(action, userId, resourceId, changes = {}, metadata = {}) {
    const entry = {
      id: this.generateId(),
      timestamp: new Date().toISOString(),
      action,
      userId,
      resourceId,
      changes,
      metadata,
      ip: metadata.ip || null
    };
    this.entries.unshift(entry);
    if (this.entries.length > this.maxEntries) {
      this.entries.pop();
    }
    return entry;
  }

  generateId() {
    return `aud_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }

  getByResource(resourceId, limit = 50) {
    return this.entries.filter(e => e.resourceId === resourceId).slice(0, limit);
  }

  getByUser(userId, limit = 50) {
    return this.entries.filter(e => e.userId === userId).slice(0, limit);
  }

  getByAction(action, limit = 50) {
    return this.entries.filter(e => e.action === action).slice(0, limit);
  }

  getRecent(limit = 100) {
    return this.entries.slice(0, limit);
  }

  search(query, limit = 50) {
    const q = query.toLowerCase();
    return this.entries.filter(e => 
      e.action.toLowerCase().includes(q) ||
      (e.resourceId && e.resourceId.toLowerCase().includes(q)) ||
      (e.userId && e.userId.toLowerCase().includes(q)) ||
      JSON.stringify(e.changes).toLowerCase().includes(q)
    ).slice(0, limit);
  }

  computeDiff(oldObj, newObj) {
    const changes = {};
    const allKeys = new Set([...Object.keys(oldObj || {}), ...Object.keys(newObj || {})]);
    for (const key of allKeys) {
      if (JSON.stringify(oldObj?.[key]) !== JSON.stringify(newObj?.[key])) {
        changes[key] = { from: oldObj?.[key], to: newObj?.[key] };
      }
    }
    return changes;
  }

  recordUpdate(userId, resourceId, oldData, newData, metadata = {}) {
    const changes = this.computeDiff(oldData, newData);
    return this.record('UPDATE', userId, resourceId, changes, metadata);
  }

  recordCreate(userId, resourceId, data, metadata = {}) {
    return this.record('CREATE', userId, resourceId, { created: data }, metadata);
  }

  recordDelete(userId, resourceId, data, metadata = {}) {
    return this.record('DELETE', userId, resourceId, { deleted: data }, metadata);
  }

  getStats() {
    const actions = {};
    const users = new Set();
    for (const entry of this.entries) {
      actions[entry.action] = (actions[entry.action] || 0) + 1;
      if (entry.userId) users.add(entry.userId);
    }
    return {
      totalEntries: this.entries.length,
      uniqueUsers: users.size,
      actions,
      oldest: this.entries[this.entries.length - 1]?.timestamp,
      newest: this.entries[0]?.timestamp
    };
  }

  export(format = 'json') {
    if (format === 'json') {
      return JSON.stringify(this.entries, null, 2);
    }
    if (format === 'csv') {
      const headers = ['id', 'timestamp', 'action', 'userId', 'resourceId'];
      const rows = this.entries.map(e => headers.map(h => `"${e[h] || ''}"`).join(','));
      return [headers.join(','), ...rows].join('\n');
    }
    return this.entries;
  }

  clear() {
    this.entries = [];
  }
}

export default AuditTrailEngine;
