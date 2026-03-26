import { v4 as uuidv4 } from "uuid";

export const RolloutPhase = {
  CLOSED: "closed",
  BETA: "beta",
  PUBLIC: "public",
};

export const RolloutSettings = {
  MAX_USERS: {
    [RolloutPhase.CLOSED]: 5,
    [RolloutPhase.BETA]: 100,
    [RolloutPhase.PUBLIC]: -1,
  },
  FEATURES: {
    [RolloutPhase.CLOSED]: ["basic_learning", "progress_tracking"],
    [RolloutPhase.BETA]: ["basic_learning", "progress_tracking", "certificates", "quizzes"],
    [RolloutPhase.PUBLIC]: ["all"],
  },
};

class RolloutManager {
  constructor() {
    this.currentPhase = RolloutPhase.CLOSED;
    this.registeredUsers = new Set();
    this.betaUsers = new Set();
    this.feedback = [];
    this.issues = [];
    this.metrics = {
      totalSignups: 0,
      activeUsers: 0,
      dailyActive: 0,
      errorRate: 0,
      avgResponseTime: 0,
    };
  }

  setPhase(phase) {
    this.currentPhase = phase;
    console.log(`[ROLLOUT] Phase changed to: ${phase}`);
  }

  canRegister() {
    if (this.currentPhase === RolloutPhase.PUBLIC) return true;
    if (this.currentPhase === RolloutPhase.CLOSED) return false;
    
    const limit = RolloutSettings.MAX_USERS[this.currentPhase];
    return this.registeredUsers.size < limit;
  }

  registerUser(userId) {
    this.registeredUsers.add(userId);
    this.metrics.totalSignups++;
    this.metrics.activeUsers = this.registeredUsers.size;
    
    console.log(`[ROLLOUT] User registered: ${userId} (Total: ${this.registeredUsers.size})`);
  }

  addBetaUser(userId, email) {
    this.betaUsers.add(userId);
    this.registeredUsers.add(userId);
    console.log(`[ROLLOUT] Beta user added: ${email}`);
  }

  isFeatureEnabled(feature) {
    const features = RolloutSettings.FEATURES[this.currentPhase];
    return features.includes("all") || features.includes(feature);
  }

  addFeedback(userId, type, content) {
    const feedback = {
      id: uuidv4(),
      userId,
      type,
      content,
      timestamp: new Date().toISOString(),
      status: "new",
    };
    this.feedback.push(feedback);
    console.log(`[ROLLOUT] Feedback received from ${userId}`);
    return feedback;
  }

  addIssue(severity, description, details = {}) {
    const issue = {
      id: uuidv4(),
      severity,
      description,
      details,
      timestamp: new Date().toISOString(),
      status: "open",
    };
    this.issues.push(issue);
    
    if (severity === "critical") {
      console.error(`[ROLLOUT] CRITICAL ISSUE: ${description}`);
    }
    
    return issue;
  }

  updateMetrics(data) {
    this.metrics = { ...this.metrics, ...data };
  }

  getStatus() {
    return {
      phase: this.currentPhase,
      maxUsers: RolloutSettings.MAX_USERS[this.currentPhase],
      currentUsers: this.registeredUsers.size,
      availableSpots: RolloutSettings.MAX_USERS[this.currentPhase] === -1 
        ? "unlimited" 
        : RolloutSettings.MAX_USERS[this.currentPhase] - this.registeredUsers.size,
      features: RolloutSettings.FEATURES[this.currentPhase],
      metrics: this.metrics,
      openIssues: this.issues.filter(i => i.status === "open").length,
      criticalIssues: this.issues.filter(i => i.severity === "critical" && i.status === "open").length,
    };
  }

  getFeedback(filter = {}) {
    let filtered = this.feedback;
    if (filter.type) filtered = filtered.filter(f => f.type === filter.type);
    if (filter.status) filtered = filtered.filter(f => f.status === filter.status);
    return filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  resolveIssue(issueId) {
    const issue = this.issues.find(i => i.id === issueId);
    if (issue) {
      issue.status = "resolved";
      issue.resolvedAt = new Date().toISOString();
    }
  }

  shouldPause() {
    const criticalIssues = this.issues.filter(i => i.severity === "critical" && i.status === "open");
    if (criticalIssues.length > 0) {
      return { paused: true, reason: `${criticalIssues.length} critical issue(s) open` };
    }
    
    if (this.metrics.errorRate > 10) {
      return { paused: true, reason: "Error rate exceeds 10%" };
    }
    
    if (this.metrics.avgResponseTime > 2000) {
      return { paused: true, reason: "Response time exceeds 2 seconds" };
    }
    
    return { paused: false };
  }
}

const rolloutManager = new RolloutManager();

export const canUserRegister = () => rolloutManager.canRegister();
export const registerUser = (userId) => rolloutManager.registerUser(userId);
export const addBetaUser = (userId, email) => rolloutManager.addBetaUser(userId, email);
export const isFeatureEnabled = (feature) => rolloutManager.isFeatureEnabled(feature);
export const addFeedback = (userId, type, content) => rolloutManager.addFeedback(userId, type, content);
export const addIssue = (severity, description, details) => rolloutManager.addIssue(severity, description, details);
export const getRolloutStatus = () => rolloutManager.getStatus();
export const getFeedback = (filter) => rolloutManager.getFeedback(filter);
export const resolveIssue = (issueId) => rolloutManager.resolveIssue(issueId);
export const shouldPause = () => rolloutManager.shouldPause();
export const setRolloutPhase = (phase) => rolloutManager.setPhase(phase);
export const updateRolloutMetrics = (data) => rolloutManager.updateMetrics(data);

export default rolloutManager;
