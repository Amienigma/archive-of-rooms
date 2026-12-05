/**
 * SharingEngine - Collaborative sharing and access control for Archive of Rooms
 * Supports share links, permissions, and activity tracking.
 */

class SharingEngine {
  constructor() {
    this.shares = new Map();
    this.accessLog = [];
  }

  /**
   * Create a share link for a room or collection
   */
  createShare(resourceId, options = {}) {
    const shareId = this._generateShareId();
    const share = {
      id: shareId,
      resourceId,
      createdAt: Date.now(),
      expiresAt: options.expiresIn ? Date.now() + options.expiresIn : null,
      permissions: options.permissions || ['view'],
      password: options.password || null,
      maxViews: options.maxViews || null,
      viewCount: 0,
      createdBy: options.createdBy || 'system',
      active: true
    };

    this.shares.set(shareId, share);
    return share;
  }

  /**
   * Access a shared resource
   */
  access(shareId, password = null) {
    const share = this.shares.get(shareId);
    if (!share || !share.active) {
      return { success: false, error: 'Share not found or inactive' };
    }

    if (share.expiresAt && Date.now() > share.expiresAt) {
      share.active = false;
      return { success: false, error: 'Share has expired' };
    }

    if (share.password && share.password !== password) {
      return { success: false, error: 'Invalid password' };
    }

    if (share.maxViews && share.viewCount >= share.maxViews) {
      return { success: false, error: 'Maximum views reached' };
    }

    share.viewCount++;
    this.accessLog.push({
      shareId,
      resourceId: share.resourceId,
      timestamp: Date.now(),
      action: 'access'
    });

    return {
      success: true,
      resourceId: share.resourceId,
      permissions: share.permissions
    };
  }

  /**
   * Revoke a share
   */
  revoke(shareId) {
    const share = this.shares.get(shareId);
    if (share) {
      share.active = false;
      share.revokedAt = Date.now();
      return true;
    }
    return false;
  }

  /**
   * List all active shares for a resource
   */
  listShares(resourceId) {
    return Array.from(this.shares.values())
      .filter(s => s.resourceId === resourceId && s.active);
  }

  /**
   * Get access log for a share or resource
   */
  getAccessLog(shareId = null, resourceId = null, limit = 100) {
    let log = this.accessLog;
    if (shareId) log = log.filter(e => e.shareId === shareId);
    if (resourceId) log = log.filter(e => e.resourceId === resourceId);
    return log.slice(-limit);
  }

  /**
   * Update share permissions
   */
  updatePermissions(shareId, permissions) {
    const share = this.shares.get(shareId);
    if (share && share.active) {
      share.permissions = permissions;
      return true;
    }
    return false;
  }

  /**
   * Generate share URL (relative)
   */
  getShareUrl(shareId, baseUrl = '') {
    return `${baseUrl}/share/${shareId}`;
  }

  /**
   * Clean expired shares
   */
  cleanup() {
    let cleaned = 0;
    for (const [id, share] of this.shares) {
      if (share.expiresAt && Date.now() > share.expiresAt) {
        share.active = false;
        cleaned++;
      }
    }
    return cleaned;
  }

  _generateShareId() {
    return `share_${Date.now().toString(36)}_${Math.random().toString(36).substr(2, 8)}`;
  }

  /**
   * Get statistics
   */
  getStats() {
    const active = Array.from(this.shares.values()).filter(s => s.active).length;
    const totalViews = this.accessLog.length;
    return {
      totalShares: this.shares.size,
      activeShares: active,
      totalAccesses: totalViews
    };
  }
}

module.exports = SharingEngine;
export default SharingEngine;
