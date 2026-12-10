/**
 * ProvenanceEngine for Archive of Rooms
 * Tracks the origin, history, and chain of custody for archived items,
 * ensuring authenticity and supporting digital preservation standards.
 *
 * Features:
 * - Provenance chain recording
 * - Event logging (acquisition, transfer, modification)
 * - Verification and integrity checks
 * - Export for PREMIS or similar standards
 * - Query by actor, time, or action
 * - Batch updates
 */
class ProvenanceEngine {
  constructor() {
    this.chains = new Map(); // itemId -> events[]
    this.actors = new Map();
    this.events = [];
  }

  recordEvent(itemId, event) {
    if (!this.chains.has(itemId)) this.chains.set(itemId, []);
    const fullEvent = {
      ...event,
      id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: event.timestamp || new Date().toISOString(),
      recordedAt: new Date().toISOString()
    };
    this.chains.get(itemId).push(fullEvent);
    this.events.push({ itemId, ...fullEvent });
    return fullEvent;
  }

  getChain(itemId) {
    return this.chains.get(itemId) || [];
  }

  verifyChain(itemId) {
    const chain = this.getChain(itemId);
    if (chain.length === 0) return { valid: false, reason: 'no_events' };
    // Simple sequential check
    for (let i = 1; i < chain.length; i++) {
      if (new Date(chain[i].timestamp) < new Date(chain[i-1].timestamp)) {
        return { valid: false, reason: 'timestamp_order', index: i };
      }
    }
    return { valid: true, eventCount: chain.length };
  }

  queryEvents(filters = {}) {
    return this.events.filter(e => {
      if (filters.itemId && e.itemId !== filters.itemId) return false;
      if (filters.actor && e.actor !== filters.actor) return false;
      if (filters.action && e.action !== filters.action) return false;
      if (filters.since && new Date(e.timestamp) < new Date(filters.since)) return false;
      return true;
    });
  }

  registerActor(actorId, metadata) {
    this.actors.set(actorId, { id: actorId, ...metadata, registeredAt: new Date().toISOString() });
  }

  getActor(actorId) {
    return this.actors.get(actorId);
  }

  exportPREMIS(itemId) {
    const chain = this.getChain(itemId);
    return {
      objectIdentifier: itemId,
      events: chain.map(e => ({
        eventType: e.action,
        eventDateTime: e.timestamp,
        eventDetail: e.details || '',
        linkingAgentIdentifier: e.actor
      }))
    };
  }

  generateReport() {
    return {
      totalItems: this.chains.size,
      totalEvents: this.events.length,
      uniqueActors: this.actors.size,
      averageChainLength: this.computeAverageChainLength(),
      generatedAt: new Date().toISOString()
    };
  }

  computeAverageChainLength() {
    if (this.chains.size === 0) return 0;
    let total = 0;
    this.chains.forEach(chain => total += chain.length);
    return total / this.chains.size;
  }

  clearAll() {
    this.chains.clear();
    this.events = [];
    this.actors.clear();
  }

  batchRecord(events) {
    return events.map(e => this.recordEvent(e.itemId, e));
  }

  findGaps(itemId) {
    const chain = this.getChain(itemId);
    const gaps = [];
    for (let i = 1; i < chain.length; i++) {
      const diff = new Date(chain[i].timestamp) - new Date(chain[i-1].timestamp);
      if (diff > 30 * 24 * 60 * 60 * 1000) { // >30 days
        gaps.push({ from: chain[i-1].id, to: chain[i].id, days: Math.floor(diff / (24*60*60*1000)) });
      }
    }
    return gaps;
  }

  // Additional methods
  summarizeProvenance(itemId) {
    const chain = this.getChain(itemId);
    return {
      itemId,
      firstEvent: chain[0]?.timestamp,
      lastEvent: chain[chain.length - 1]?.timestamp,
      eventCount: chain.length,
      actors: [...new Set(chain.map(e => e.actor))]
    };
  }

  validateActor(actorId) {
    return this.actors.has(actorId);
  }

  getMetrics() {
    return {
      chains: this.chains.size,
      events: this.events.length,
      actors: this.actors.size
    };
  }
}

module.exports = ProvenanceEngine;
