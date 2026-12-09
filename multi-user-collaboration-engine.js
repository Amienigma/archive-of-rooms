/**
 * MultiUserCollaborationEngine for Archive of Rooms
 * Manages multi-user collaboration, shared annotations, and real-time sync for archived rooms.
 */
class MultiUserCollaborationEngine {
  constructor() {
    this.sessions = new Map();
    this.annotations = new Map();
    this.users = new Map();
  }

  createSession(roomId, ownerId) {
    const sessionId = `sess_${Date.now()}`;
    this.sessions.set(sessionId, { roomId, ownerId, participants: [ownerId], created: Date.now() });
    return sessionId;
  }

  joinSession(sessionId, userId) {
    const session = this.sessions.get(sessionId);
    if (session && !session.participants.includes(userId)) {
      session.participants.push(userId);
    }
    return session;
  }

  addAnnotation(sessionId, userId, annotation) {
    if (!this.annotations.has(sessionId)) this.annotations.set(sessionId, []);
    this.annotations.get(sessionId).push({ userId, text: annotation, timestamp: Date.now() });
  }

  getAnnotations(sessionId) {
    return this.annotations.get(sessionId) || [];
  }

  leaveSession(sessionId, userId) {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.participants = session.participants.filter(id => id !== userId);
    }
  }

  listSessions(userId) {
    const result = [];
    for (const [id, sess] of this.sessions) {
      if (sess.participants.includes(userId)) result.push({ id, ...sess });
    }
    return result;
  }

  broadcastUpdate(sessionId, update) {
    return { sessionId, update, recipients: this.sessions.get(sessionId)?.participants || [] };
  }

  getSessionStats(sessionId) {
    const sess = this.sessions.get(sessionId);
    const anns = this.getAnnotations(sessionId);
    return { participants: sess?.participants.length || 0, annotations: anns.length };
  }

  closeSession(sessionId) {
    this.sessions.delete(sessionId);
    this.annotations.delete(sessionId);
  }

  registerUser(userId, name) {
    this.users.set(userId, { name, joined: Date.now() });
  }

  getUser(userId) {
    return this.users.get(userId);
  }

  mergeAnnotations(sessionId) {
    const anns = this.getAnnotations(sessionId);
    return anns.map(a => `[${a.userId}] ${a.text}`).join('\n');
  }

  setPermissions(sessionId, userId, level) {
    return { sessionId, userId, level };
  }

  exportSession(sessionId) {
    return {
      session: this.sessions.get(sessionId),
      annotations: this.getAnnotations(sessionId)
    };
  }

  reset() {
    this.sessions.clear();
    this.annotations.clear();
    this.users.clear();
  }
}

module.exports = MultiUserCollaborationEngine;
