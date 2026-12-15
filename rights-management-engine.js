/**
 * RightsManagementEngine - Handles access rights, licensing, and provenance for Archive of Rooms
 */
class RightsManagementEngine {
  constructor() {
    this.rights = new Map(); // roomId -> rights object
    this.licenses = new Map();
    this.auditLog = [];
  }

  setRights(roomId, rights) {
    this.rights.set(roomId, {
      owner: rights.owner || 'unknown',
      license: rights.license || 'all-rights-reserved',
      access: rights.access || 'private',
      expiration: rights.expiration || null,
      created: Date.now()
    });
    this._log('setRights', roomId, rights);
  }

  checkAccess(roomId, userId, action = 'view') {
    const r = this.rights.get(roomId);
    if (!r) return { allowed: false, reason: 'no-rights-defined' };
    if (r.access === 'public' && action === 'view') return { allowed: true };
    if (r.owner === userId) return { allowed: true };
    if (r.expiration && Date.now() > r.expiration) return { allowed: false, reason: 'expired' };
    return { allowed: false, reason: 'insufficient-permissions' };
  }

  grantTemporary(roomId, userId, durationMs) {
    const r = this.rights.get(roomId) || {};
    r.tempAccess = r.tempAccess || {};
    r.tempAccess[userId] = Date.now() + durationMs;
    this.rights.set(roomId, r);
    this._log('grantTemporary', roomId, { userId, durationMs });
  }

  revoke(roomId, userId) {
    const r = this.rights.get(roomId);
    if (r?.tempAccess) delete r.tempAccess[userId];
    this._log('revoke', roomId, { userId });
  }

  getLicenseSummary(roomId) {
    const r = this.rights.get(roomId);
    if (!r) return null;
    return {
      license: r.license,
      commercialUse: !['all-rights-reserved', 'non-commercial'].includes(r.license),
      attributionRequired: true,
      shareAlike: r.license.includes('share-alike')
    };
  }

  _log(action, roomId, details) {
    this.auditLog.push({ action, roomId, details, ts: Date.now() });
    if (this.auditLog.length > 1000) this.auditLog.shift();
  }

  getAudit(roomId) {
    return this.auditLog.filter(e => e.roomId === roomId);
  }
}

module.exports = { RightsManagementEngine };
