import { v4 as uuidv4 } from "uuid";

export const LogLevel = {
  DEBUG: "DEBUG",
  INFO: "INFO",
  WARN: "WARN",
  ERROR: "ERROR",
};

export const LogCategory = {
  AUTH: "AUTH",
  ENROLLMENT: "ENROLLMENT",
  PROGRESS: "PROGRESS",
  COURSE: "COURSE",
  LESSON: "LESSON",
  API: "API",
  SYSTEM: "SYSTEM",
  SECURITY: "SECURITY",
};

class Logger {
  constructor() {
    this.logs = [];
    this.maxLogs = 1000;
  }

  formatLog(level, category, message, context = {}) {
    return {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      level,
      category,
      message,
      context: {
        ...context,
        userAgent: context.userAgent || "unknown",
        ip: context.ip || "unknown",
      },
    };
  }

  log(level, category, message, context = {}) {
    const entry = this.formatLog(level, category, message, context);
    this.logs.push(entry);

    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    const prefix = `[${entry.timestamp}] [${level}] [${category}]`;
    const logMessage = `${prefix} ${message}`;
    
    if (level === LogLevel.ERROR) {
      console.error(logMessage, context);
    } else if (level === LogLevel.WARN) {
      console.warn(logMessage, context);
    } else {
      console.log(logMessage);
    }

    return entry;
  }

  debug(category, message, context) {
    return this.log(LogLevel.DEBUG, category, message, context);
  }

  info(category, message, context) {
    return this.log(LogLevel.INFO, category, message, context);
  }

  warn(category, message, context) {
    return this.log(LogLevel.WARN, category, message, context);
  }

  error(category, message, context) {
    return this.log(LogLevel.ERROR, category, message, context);
  }

  getLogs(filters = {}) {
    let filtered = this.logs;

    if (filters.level) {
      filtered = filtered.filter((l) => l.level === filters.level);
    }
    if (filters.category) {
      filtered = filtered.filter((l) => l.category === filters.category);
    }
    if (filters.from) {
      filtered = filtered.filter((l) => new Date(l.timestamp) >= new Date(filters.from));
    }
    if (filters.to) {
      filtered = filtered.filter((l) => new Date(l.timestamp) <= new Date(filters.to));
    }

    return filtered;
  }

  clear() {
    this.logs = [];
  }
}

export const logger = new Logger();

export const logAuth = {
  login: (userId, email, ip, success = true) => {
    logger.info(LogCategory.AUTH, success ? "User logged in" : "Login failed", {
      userId,
      email,
      ip,
      success,
    });
  },
  logout: (userId, ip) => {
    logger.info(LogCategory.AUTH, "User logged out", { userId, ip });
  },
  register: (userId, email, ip) => {
    logger.info(LogCategory.AUTH, "User registered", { userId, email, ip });
  },
  failedAttempt: (email, ip, reason) => {
    logger.warn(LogCategory.SECURITY, "Failed login attempt", { email, ip, reason });
  },
};

export const logEnrollment = {
  enrolled: (userId, courseId, ip) => {
    logger.info(LogCategory.ENROLLMENT, "User enrolled in course", { userId, courseId, ip });
  },
  unenrolled: (userId, courseId, ip) => {
    logger.info(LogCategory.ENROLLMENT, "User unenrolled from course", { userId, courseId, ip });
  },
  failed: (userId, courseId, ip, reason) => {
    logger.warn(LogCategory.ENROLLMENT, "Enrollment failed", { userId, courseId, ip, reason });
  },
};

export const logProgress = {
  lessonStarted: (userId, lessonId, ip) => {
    logger.info(LogCategory.PROGRESS, "User started lesson", { userId, lessonId, ip });
  },
  lessonCompleted: (userId, lessonId, ip) => {
    logger.info(LogCategory.PROGRESS, "User completed lesson", { userId, lessonId, ip });
  },
  courseProgress: (userId, courseId, percentage, ip) => {
    logger.info(LogCategory.PROGRESS, "Course progress updated", { userId, courseId, percentage, ip });
  },
};

export const logCourse = {
  created: (userId, courseId, ip) => {
    logger.info(LogCategory.COURSE, "Course created", { userId, courseId, ip });
  },
  updated: (userId, courseId, ip) => {
    logger.info(LogCategory.COURSE, "Course updated", { userId, courseId, ip });
  },
  deleted: (userId, courseId, ip) => {
    logger.warn(LogCategory.COURSE, "Course deleted", { userId, courseId, ip });
  },
};

export const logApi = {
  request: (method, path, userId, ip, statusCode) => {
    logger.debug(LogCategory.API, `${method} ${path}`, { userId, ip, statusCode });
  },
  error: (method, path, userId, ip, error) => {
    logger.error(LogCategory.API, `${method} ${path} failed`, { userId, ip, error });
  },
  rateLimited: (ip, endpoint) => {
    logger.warn(LogCategory.SECURITY, "Rate limit exceeded", { ip, endpoint });
  },
};

export default logger;
