import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { createApiResponse, createErrorResponse } from "@/lib/validation";
import { logger, logAuth } from "@/lib/logger";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");

    if (!token) {
      return NextResponse.json(
        createErrorResponse("Bad Request", "Verification token required", 400),
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        verificationToken: token,
        tokenExpiry: { gte: new Date() },
      },
    });

    if (!user) {
      return NextResponse.json(
        createErrorResponse("Invalid Token", "Token is invalid or expired", 400),
        { status: 400 }
      );
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: new Date(),
        verificationToken: null,
        tokenExpiry: null,
      },
    });

    logAuth.login(user.id, user.email, "verified");

    return NextResponse.json(
      createApiResponse(
        { verified: true, email: user.email },
        "Email verified successfully"
      )
    );
  } catch (error) {
    logger.error("AUTH", "Verification failed", { error: error.message });
    return NextResponse.json(
      createErrorResponse("Error", "Verification failed", 500),
      { status: 500 }
    );
  }
}
