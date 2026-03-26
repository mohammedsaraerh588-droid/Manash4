import { v4 as uuidv4 } from "uuid";

export const AnalyticsEvent = {
  PAGE_VIEW: "page_view",
  USER_REGISTER: "user_register",
  USER_LOGIN: "user_login",
  COURSE_VIEW: "course_view",
  COURSE_ENROLL: "course_enroll",
  LESSON_START: "lesson_start",
  LESSON_COMPLETE: "lesson_complete",
  QUIZ_START: "quiz_start",
  QUIZ_COMPLETE: "quiz_complete",
  CERTIFICATE_GENERATED: "certificate_generated",
  SESSION_START: "session_start",
  SESSION_END: "session_end",
};

class Analytics {
  constructor() {
    this.events = [];
    this.sessions = new Map();
    this.maxEvents = 10000;
  }

  track(event, userId, data = {}) {
    const entry = {
      id: uuidv4(),
      event,
      userId,
      data,
      timestamp: new Date().toISOString(),
    };

    this.events.push(entry);

    if (this.events.length > this.maxEvents) {
      this.events = this.events.slice(-this.maxEvents);
    }

    console.log(`[ANALYTICS] ${event}`, { userId, ...data });
    return entry.id;
  }

  startSession(userId, metadata = {}) {
    const sessionId = uuidv4();
    this.sessions.set(sessionId, {
      userId,
      startTime: new Date().toISOString(),
      pageViews: 0,
      events: [],
      metadata,
    });
    this.track(AnalyticsEvent.SESSION_START, userId, { sessionId });
    return sessionId;
  }

  endSession(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) return null;

    const endTime = new Date();
    const startTime = new Date(session.startTime);
    const duration = Math.round((endTime - startTime) / 1000);

    this.sessions.delete(sessionId);
    this.track(AnalyticsEvent.SESSION_END, session.userId, {
      sessionId,
      duration,
      pageViews: session.pageViews,
    });

    return { sessionId, duration, pageViews: session.pageViews };
  }

  getStats(period = "24h") {
    const now = new Date();
    let since;
    
    switch (period) {
      case "1h": since = new Date(now - 60 * 60 * 1000); break;
      case "24h": since = new Date(now - 24 * 60 * 60 * 1000); break;
      case "7d": since = new Date(now - 7 * 24 * 60 * 60 * 1000); break;
      case "30d": since = new Date(now - 30 * 24 * 60 * 60 * 1000); break;
      default: since = new Date(now - 24 * 60 * 60 * 1000);
    }

    const recentEvents = this.events.filter(e => new Date(e.timestamp) >= since);

    const uniqueUsers = new Set(recentEvents.map(e => e.userId).filter(Boolean)).size;
    
    const enrollments = recentEvents.filter(e => e.event === AnalyticsEvent.COURSE_ENROLL).length;
    const completions = recentEvents.filter(e => e.event === AnalyticsEvent.LESSON_COMPLETE).length;
    const certificates = recentEvents.filter(e => e.event === AnalyticsEvent.CERTIFICATE_GENERATED).length;

    const sessions = recentEvents.filter(e => e.event === AnalyticsEvent.SESSION_START).length;
    const avgSessionDuration = this.calculateAvgSessionDuration(recentEvents);

    const dropOffPoints = this.findDropOffPoints(recentEvents);

    return {
      period,
      uniqueUsers,
      totalEvents: recentEvents.length,
      enrollments,
      completions,
      certificates,
      sessions,
      avgSessionDuration,
      dropOffPoints,
      topCourses: this.getTopCourses(recentEvents),
    };
  }

  calculateAvgSessionDuration(events) {
    const endEvents = events.filter(e => e.event === AnalyticsEvent.SESSION_END);
    if (endEvents.length === 0) return 0;
    
    const totalDuration = endEvents.reduce((sum, e) => sum + (e.data.duration || 0), 0);
    return Math.round(totalDuration / endEvents.length);
  }

  findDropOffPoints(events) {
    const enrollEvents = events.filter(e => e.event === AnalyticsEvent.COURSE_ENROLL);
    const completeEvents = events.filter(e => e.event === AnalyticsEvent.LESSON_COMPLETE);
    
    const enrolledCourses = new Set(enrollEvents.map(e => e.data.courseId));
    const completedCourses = new Set(completeEvents.map(e => e.data.courseId));

    let dropOff = 0;
    for (const courseId of enrolledCourses) {
      if (!completedCourses.has(courseId)) dropOff++;
    }

    return {
      enrolledNotCompleted: dropOff,
      completionRate: enrolledCourses.size > 0 
        ? Math.round(((enrolledCourses.size - dropOff) / enrolledCourses.size) * 100) 
        : 0,
    };
  }

  getTopCourses(events) {
    const courseViews = {};
    events.filter(e => e.event === AnalyticsEvent.COURSE_VIEW).forEach(e => {
      if (e.data.courseId) {
        courseViews[e.data.courseId] = (courseViews[e.data.courseId] || 0) + 1;
      }
    });

    return Object.entries(courseViews)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([courseId, views]) => ({ courseId, views }));
  }

  getDailyActiveUsers() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayEvents = this.events.filter(e => new Date(e.timestamp) >= today);
    const uniqueUsers = new Set(todayEvents.map(e => e.userId).filter(Boolean));
    
    return uniqueUsers.size;
  }
}

const analytics = new Analytics();

export const trackEvent = (event, userId, data) => analytics.track(event, userId, data);
export const startSession = (userId, metadata) => analytics.startSession(userId, metadata);
export const endSession = (sessionId) => analytics.endSession(sessionId);
export const getAnalyticsStats = (period) => analytics.getStats(period);
export const getDailyActiveUsers = () => analytics.getDailyActiveUsers();

export default analytics;
