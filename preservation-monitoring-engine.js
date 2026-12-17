/**
 * PreservationMonitoringEngine
 * Continuously monitors archived items for integrity, format obsolescence,
 * and storage health in the Archive of Rooms.
 */

class PreservationMonitoringEngine {
  constructor() {
    this.monitors = new Map(); // itemId -> monitor state
    this.alerts = [];
    this.checkInterval = 86400000; // daily
  }

  registerItem(itemId, metadata) {
    this.monitors.set(itemId, {
      itemId,
      metadata,
      lastCheck: 0,
      checksum: metadata.checksum || null,
      format: metadata.format,
      storageLocation: metadata.storageLocation,
      riskLevel: 'low',
      checksPerformed: 0
    });
  }

  performCheck(itemId) {
    const monitor = this.monitors.get(itemId);
    if (!monitor) return null;

    const now = Date.now();
    monitor.lastCheck = now;
    monitor.checksPerformed += 1;

    // Simulate checks
    const issues = [];
    if (monitor.format && ['doc', 'xls', 'ppt'].includes(monitor.format.toLowerCase())) {
      issues.push('legacy_format');
      monitor.riskLevel = 'medium';
    }
    if (!monitor.checksum) {
      issues.push('missing_checksum');
      monitor.riskLevel = 'high';
    }

    if (issues.length > 0) {
      this.alerts.push({
        itemId,
        issues,
        timestamp: now,
        severity: monitor.riskLevel
      });
    }

    return {
      itemId,
      status: issues.length === 0 ? 'healthy' : 'issues_detected',
      issues,
      riskLevel: monitor.riskLevel
    };
  }

  runBatchChecks() {
    const results = [];
    for (const [id] of this.monitors) {
      results.push(this.performCheck(id));
    }
    return results;
  }

  getAlerts(since = 0) {
    return this.alerts.filter(a => a.timestamp >= since);
  }

  getItemStatus(itemId) {
    return this.monitors.get(itemId) || null;
  }

  generateReport() {
    const total = this.monitors.size;
    const highRisk = Array.from(this.monitors.values()).filter(m => m.riskLevel === 'high').length;
    const mediumRisk = Array.from(this.monitors.values()).filter(m => m.riskLevel === 'medium').length;
    return {
      totalItems: total,
      highRisk,
      mediumRisk,
      lowRisk: total - highRisk - mediumRisk,
      recentAlerts: this.alerts.slice(-10),
      lastBatch: Date.now()
    };
  }

  // Suggest migration for at-risk formats
  suggestMigration(itemId) {
    const monitor = this.monitors.get(itemId);
    if (!monitor || monitor.riskLevel === 'low') return null;
    return {
      itemId,
      currentFormat: monitor.format,
      suggestedFormat: 'pdfa' ,
      reason: 'Long-term preservation standard'
    };
  }
}

module.exports = PreservationMonitoringEngine;
