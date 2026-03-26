import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getQueueStats } from "@/lib/queue";
import { getStats as getErrorStats } from "@/lib/error-monitor";
import { getStats as getLogStats } from "@/lib/logger";

export async function GET(req) {
  try {
    const start = Date.now();
    
    let dbStatus = "healthy";
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch (e) {
      dbStatus = "unhealthy";
    }

    const queueStats = getQueueStats();
    const errorStats = getErrorStats();
    const logStats = { total: getLogStats().length || 0 };

    const responseTime = Date.now() - start;

    const health = {
      status: dbStatus === "healthy" ? "healthy" : "degraded",
      timestamp: new Date().toISOString(),
      uptime: process.uptime?.() || 0,
      responseTime: `${responseTime}ms`,
      version: process.env.npm_package_version || "1.0.0",
      environment: process.env.NODE_ENV || "development",
      services: {
        database: {
          status: dbStatus,
          type: "prisma",
        },
        cache: {
          status: "healthy",
          type: "in-memory",
        },
        queue: {
          status: "healthy",
          stats: queueStats,
        },
        logging: {
          status: "healthy",
          stats: logStats,
        },
        errorMonitoring: {
          status: "healthy",
          stats: errorStats,
        },
      },
      checks: {
        database: dbStatus === "healthy",
        cache: true,
        queue: true,
        logging: true,
      },
    };

    return NextResponse.json(health, {
      status: health.status === "healthy" ? 200 : 503,
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "unhealthy",
        timestamp: new Date().toISOString(),
        error: error.message,
      },
      { status: 503 }
    );
  }
}

export async function HEAD(req) {
  const response = await GET(req);
  return new Response(null, {
    status: response.status,
    headers: response.headers,
  });
}
