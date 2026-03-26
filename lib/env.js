import { z } from "zod";

export const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  NEXTAUTH_SECRET: z.string().min(32, "NEXTAUTH_SECRET must be at least 32 characters"),
  NEXTAUTH_URL: z.string().url().optional(),
  
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  
  RATE_LIMIT_ENABLED: z.string().optional(),
  RATE_LIMIT_MAX_REQUESTS: z.string().optional(),
  RATE_LIMIT_WINDOW_MS: z.string().optional(),
  
  INSTRUCTOR_EMAIL: z.string().email().optional(),
});

export function validateEnv() {
  const result = envSchema.safeParse(process.env);
  
  if (!result.success) {
    const errors = result.error.errors.map(e => `${e.path.join(".")}: ${e.message}`);
    throw new Error(`Environment validation failed:\n${errors.join("\n")}`);
  }
  
  return result.data;
}

export const requiredEnvVars = [
  { key: "DATABASE_URL", description: "Database connection string" },
  { key: "NEXTAUTH_SECRET", description: "Secret for NextAuth.js" },
];

export const optionalEnvVars = [
  { key: "NEXTAUTH_URL", description: "Base URL for NextAuth" },
  { key: "CLOUDINARY_CLOUD_NAME", description: "Cloudinary cloud name" },
  { key: "CLOUDINARY_API_KEY", description: "Cloudinary API key" },
  { key: "CLOUDINARY_API_SECRET", description: "Cloudinary API secret" },
  { key: "INSTRUCTOR_EMAIL", description: "Default instructor email" },
];

export function getEnv(key, defaultValue = null) {
  return process.env[key] || defaultValue;
}

export function isProduction() {
  return process.env.NODE_ENV === "production";
}

export function isDevelopment() {
  return process.env.NODE_ENV === "development";
}

export function isTest() {
  return process.env.NODE_ENV === "test";
}

try {
  validateEnv();
} catch (error) {
  console.error("Environment validation failed:", error.message);
}

export default { validateEnv, getEnv, isProduction, isDevelopment, isTest };
