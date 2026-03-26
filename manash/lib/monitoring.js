import { createApiResponse } from "@/lib/validation";
import { logger } from "@/lib/logger";
import { errorMonitor } from "@/lib/error-monitor";
import { getQueueStats } from "@/lib/queue";
import prisma from "@/lib/prisma";

const ALERT_THRESHOLDS = {
  errorRate: { warning: 5, critical: 10 },
  responseTime: { warning: 500, critical: 1000 },
  dbLatency: { warning: 100, critical: 500 },
  queueFailed: { warning: 10, critical: 50 },
  queuePending: { warning: 100, critical: 500 },
};

class AlertSystem {
  constructor() {
    this.alerts = [];
    this.alertHistory = [];
    this.maxHistory = 100;
  }

  async checkHealth() {
    const checks = [];
    const timestamp = new Date().toISOString();

    try {
      const start = Date.now();
      await prisma.$queryRaw`SELECT 1`;
      const dbLatency = Date.now() - start;

      if (dbLatency > ALERT_THRESHOLDS.dbLatency.critical) {
        this.sendAlert({
          severity: "critical",
          type: "DATABASE_LATENCY",
          message: `Database latency critical: ${dbLatency}ms`,
          timestamp
        });
      } else if (dbLatency > ALERT_THRESHOLDS.dbLatency.warning) {
        this.sendAlert({
          severity: "warning",
          type: "DATABASE_LATENCY",
          message: `Database latency high: ${dbLatency}ms`,
          timestamp
        });
      }

      checks.push({ name: "database", status: "healthy", latency: dbLatency });
    } catch (error) {
      this.sendAlert({
        severity: "critical",
        type: "DATABASE_DOWN",
        message: "Database connection failed",
        timestamp
      });
      checks.push({ name: "database", status: "unhealthy", error: error.message });
    }

    const queueStats = getQueueStats();
    if (queueStats.failed > ALERT_THRESHOLDS.queueFailed.critical) {
      this.sendAlert({
        severity: "critical",
        type: "QUEUE_FAILURES",
        message: `Critical: ${queueStats.failed} failed jobs`,
        timestamp
      });
    }
    if (queueStats.pending > ALERT_THRESHOLDS.queuePending.critical) {
      this.sendAlert({
        severity: "warning",
        type: "QUEUE_BACKLOG",
        message: `Warning: ${queueStats.pending} pending jobs`,
        timestamp
      });
    }

    checks.push({ name: "queue", status: "healthy", stats: queueStats });

    const errorStats = errorMonitor.getStats();
    if (errorStats.unresolved > 50) {
      this.sendAlert({
        severity: "warning",
        type: "ERROR Spike",
        message: `${errorStats.unresolved} unresolved errors`,
        timestamp
      });
    }

    checks.push({ name: "errors", status: "healthy", stats: errorStats });

    return checks;
  }

  sendAlert(alert) {
    this.alerts.push(alert);
    this.alertHistory.push(alert);
    
    if (this.alertHistory.length > this.maxHistory) {
      this.alertHistory = this.alertHistory.slice(-this.maxHistory);
    }

    const alertMessage = `[${alert.severity.toUpperCase()}] ${alert.type}: ${alert.message}`;
    
    if (alert.severity === "critical") {
      logger.error("ALERT", alertMessage);
      this.notify(alert);
    } else {
      logger.warn("ALERT", alertMessage);
    }
  }

  async notify(alert) {
    const alertEmail = process.env.ALERT_EMAIL;
    if (!alertEmail) {
      console.log("No ALERT_EMAIL configured, skipping notification");
      return;
    }

    console.log(`[ALERT] Would send email to ${alertEmail}:`, alert.message);
  }

  getActiveAlerts() {
    return this.alerts;
  }

  getAlertHistory() {
    return this.alertHistory;
  }

  clearAlerts() {
    this.alerts = [];
  }

  acknowledgeAlert(alertId) {
    this.alerts = this.alerts.filter(a => a.timestamp !== alertId);
  }
}

const alertSystem = new AlertSystem();

export async function GET(req) {
  const checks = await alertSystem.checkHealth();
  
  const activeAlerts = alertSystem.getActiveAlerts();
  const hasCritical = activeAlerts.some(a => a.severity === "critical");
  const hasWarning = activeAlerts.some(a => a.severity === "warning");

  return NextResponse.json(createApiResponse({
    status: hasCritical ? "critical" : hasWarning ? "warning" : "healthy",
    timestamp: new Date().toISOString(),
    checks,
    alerts: {
      active: activeAlerts,
      count: activeAlerts.length,
    }
  }, "Monitoring data retrieved"));
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { action, alertId } = body;

    if (action === "acknowledge" && alertId) {
      alertSystem.acknowledgeAlert(alertId);
      return NextResponse.json(createApiResponse({ success: true }, "Alert acknowledged"));
    }

    if (action === "clear") {
      alertSystem.clearAlerts();
      return NextResponse.json(createApiResponse({ success: true }, "Alerts cleared"));
    }

    return NextResponse.json(createErrorResponse("Bad Request", "Invalid action", 400), { status: 400 });
  } catch (error) {
    return NextResponse.json(createErrorResponse("Error", "Failed to process request", 500), { status: 500 });
  }
}

function createErrorResponse(error, message, statusCode) {
  return { success: false, error, message, timestamp: new Date().toISOString(), statusCode };
}

export default alertSystem;
