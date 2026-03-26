import { getServerSession } from "next-auth/next";

export function getRateLimitKey(req) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() 
    || req.headers.get("x-real-ip") 
    || req.ip 
    || "unknown";
  
  return `rate_limit:${ip}`;
}

export function getUserIdentifier(req, session = null) {
  if (session?.user?.id) {
    return `user:${session.user.id}`;
  }
  
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() 
    || req.headers.get("x-real-ip") 
    || req.ip 
    || "unknown";
  
  return `ip:${ip}`;
}
