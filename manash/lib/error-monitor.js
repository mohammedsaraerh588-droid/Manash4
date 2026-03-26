import { v4 as uuidv4 } from "uuid";

export const ErrorSeverity = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
  CRITICAL: "CRITICAL",
};

export const ErrorSource = {
  API_ROUTE: "API_ROUTE",
  DATABASE: "DATABASE",
  AUTH: "AUTH",
  VALIDATION: "VALIDATION",
  CACHE: "CACHE",
  EXTERNAL: "EXTERNAL",
  UNKNOWN: "UNKNOWN",
};

class ErrorMonitor {
  constructor() {
    this.errors = [];
    this.maxErrors = 500;
  }

  capture(error, context = {}) {
    const errorEntry = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      name: error.name || "Error",
      message: error.message || "Unknown error",
      stack: error.stack || "",
      severity: this.determineSeverity(error, context),
      source: context.source || ErrorSource.UNKNOWN,
      context: {
        ...context,
        requestId: context.requestId || uuidv4(),
        userId: context.userId || null,
        userEmail: context.userEmail || null,
        ip: context.ip || "unknown",
        path: context.path || "unknown",
        method: context.method || "unknown",
        userAgent: context.userAgent || "unknown",
      },
      resolved: false,
    };

    this.errors.push(errorEntry);

    if (this.errors.length > this.maxErrors) {
      this.errors = this.errors.slice(-this.maxErrors);
    }

    console.error(`[ERROR CAPTURED] ${errorEntry.severity}: ${errorEntry.message}`, {
      id: errorEntry.id,
      source: errorEntry.source,
      path: errorEntry.context.path,
    });

    return errorEntry;
  }

  determineSeverity(error, context) {
    if (context.statusCode >= 500) return ErrorSeverity.CRITICAL;
    if (context.statusCode >= 400) return ErrorSeverity.HIGH;
    
    if (error.message?.includes("auth") || error.message?.includes("unauthorized")) {
      return ErrorSeverity.MEDIUM;
    }
    
    if (error.message?.includes("timeout")) {
      return ErrorSeverity.HIGH;
    }
    
    return ErrorSeverity.LOW;
  }

  getErrors(filters = {}) {
    let filtered = this.errors;

    if (filters.severity) {
      filtered = filtered.filter((e) => e.severity === filters.severity);
    }
    if (filters.source) {
      filtered = filtered.filter((e) => e.source === filters.source);
    }
    if (filters.unresolved) {
      filtered = filtered.filter((e) => !e.resolved);
    }
    if (filters.from) {
      filtered = filtered.filter((e) => new Date(e.timestamp) >= new Date(filters.from));
    }

    return filtered;
  }

  resolveError(errorId) {
    const error = this.errors.find((e) => e.id === errorId);
    if (error) {
      error.resolved = true;
      return true;
    }
    return false;
  }

  clear() {
    this.errors = [];
  }

  getStats() {
    const total = this.errors.length;
    const unresolved = this.errors.filter((e) => !e.resolved).length;
    const bySeverity = {};
    const bySource = {};

    for (const error of this.errors) {
      bySeverity[error.severity] = (bySeverity[error.severity] || 0) + 1;
      bySource[error.source] = (bySource[error.source] || 0) + 1;
    }

    return {
      total,
      unresolved,
      bySeverity,
      bySource,
    };
  }
}

export const errorMonitor = new ErrorMonitor();

export const withErrorMonitoring = async (fn, context = {}) => {
  try {
    return await fn();
  } catch (error) {
    errorMonitor.capture(error, context);
    throw error;
  }
};

export default errorMonitor;
