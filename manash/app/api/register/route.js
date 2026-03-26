import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { createApiResponse, createErrorResponse, validateRequest, registerSchema } from "@/lib/validation";
import { logger, logAuth } from "@/lib/logger";
import { errorMonitor } from "@/lib/error-monitor";
import { sendEmailJob, EmailTemplates } from "@/lib/queue";

export async function POST(req) {
  try {
    const body = await req.json();
    const validation = validateRequest(registerSchema, body);
    
    if (!validation.valid) {
      return NextResponse.json(
        createErrorResponse("Validation Error", "Invalid data", 400, validation.errors),
        { status: 400 }
      );
    }

    const { name, email, password } = validation.data;

    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return NextResponse.json(
        createErrorResponse("Conflict", "Email already registered", 409),
        { status: 409 }
      );
    }

    const verificationToken = require("crypto").randomBytes(32).toString("hex");
    const tokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: await require("bcryptjs").hash(password, 10),
        role: "STUDENT",
        verificationToken,
        tokenExpiry,
      },
    });

    sendEmailJob(email, EmailTemplates.ACCOUNT_VERIFICATION, {
      userName: name,
      verificationUrl: `${process.env.NEXTAUTH_URL}/auth/verify?token=${verificationToken}`,
    });

    logAuth.register(user.id, email, "server");

    return NextResponse.json(
      createApiResponse(
        { 
          userId: user.id, 
          email: user.email,
          requiresVerification: true 
        },
        "Registration successful. Please verify your email.",
        201
      ),
      { status: 201 }
    );
  } catch (error) {
    errorMonitor.capture(error, { source: "API_ROUTE", path: "/api/auth/register", method: "POST" });
    logger.error("AUTH", "Registration failed", { error: error.message });
    return NextResponse.json(
      createErrorResponse("Error", "Registration failed", 500),
      { status: 500 }
    );
  }
}
