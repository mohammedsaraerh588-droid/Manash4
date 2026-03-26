import { NextResponse } from "next/server";
import { getRateLimitKey } from "./utils/rate-limit";

const RATE_LIMITS = {
  DEFAULT: { limit: 100, window: 60 },
  AUTH: { limit: 10, window: 60 },
  ENROLL: { limit: 20, window: 60 },
  PROGRESS: { limit: 50, window: 60 },
  UPLOAD: { limit: 10, window: 60 },
  COURSE_CREATE: { limit: 5, window: 300 },
};

const rateLimitStore = new Map();

function cleanExpiredEntries() {
  const now = Date.now();
  for (const [key, data] of rateLimitStore.entries()) {
    if (now > data.resetTime) {
      rateLimitStore.delete(key);
    }
  }
}

setInterval(cleanExpiredEntries, 60000);

export async function rateLimit(req, options = {}) {
  const { limit = RATE_LIMITS.DEFAULT.limit, window = RATE_LIMITS.DEFAULT.window } = options;
  
  const key = getRateLimitKey(req);
  const now = Date.now();
  const windowMs = window * 1000;
  
  let record = rateLimitStore.get(key);
  
  if (!record || now > record.resetTime) {
    record = {
      count: 0,
      resetTime: now + windowMs,
      firstRequest: now,
    };
    rateLimitStore.set(key, record);
  }
  
  record.count++;
  
  const remaining = Math.max(0, limit - record.count);
  const resetSeconds = Math.ceil((record.resetTime - now) / 1000);
  
  const response = NextResponse.next();
  
  response.headers.set("X-RateLimit-Limit", limit.toString());
  response.headers.set("X-RateLimit-Remaining", remaining.toString());
  response.headers.set("X-RateLimit-Reset", resetSeconds.toString());
  
  if (record.count > limit) {
    return NextResponse.json(
      {
        success: false,
        error: "Too Many Requests",
        message: `Rate limit exceeded. Please try again in ${resetSeconds} seconds.`,
        retryAfter: resetSeconds,
      },
      {
        status: 429,
        headers: {
          "X-RateLimit-Limit": limit.toString(),
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": resetSeconds.toString(),
          "Retry-After": resetSeconds.toString(),
        },
      }
    );
  }
  
  return response;
}

export function getRateLimitConfig(endpoint) {
  if (endpoint.includes("/auth") || endpoint.includes("/login") || endpoint.includes("/register")) {
    return RATE_LIMITS.AUTH;
  }
  if (endpoint.includes("/enroll")) {
    return RATE_LIMITS.ENROLL;
  }
  if (endpoint.includes("/progress")) {
    return RATE_LIMITS.PROGRESS;
  }
  if (endpoint.includes("/upload")) {
    return RATE_LIMITS.UPLOAD;
  }
  if (endpoint.includes("/courses") && ["POST", "PUT", "PATCH"].includes(endpoint)) {
    return RATE_LIMITS.COURSE_CREATE;
  }
  return RATE_LIMITS.DEFAULT;
}

export { RATE_LIMITS };
