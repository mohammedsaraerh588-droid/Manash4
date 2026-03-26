import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { createApiResponse, createErrorResponse } from "@/lib/validation";
import { logger } from "@/lib/logger";
import { sendEmailJob, EmailTemplates } from "@/lib/queue";

export async function POST(req) {
  try {
    const body = await req.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        createErrorResponse("Bad Request", "Email is required", 400),
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return NextResponse.json(
        createApiResponse(
          { sent: true },
          "If the email exists, a reset link has been sent"
        )
      );
    }

    const resetToken = require("crypto").randomBytes(32).toString("hex");
    const tokenExpiry = new Date(Date.now() + 60 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        tokenExpiry,
      },
    });

    sendEmailJob(email, EmailTemplates.PASSWORD_RESET, {
      userName: user.name,
      resetUrl: `${process.env.NEXTAUTH_URL}/auth/reset-password?token=${resetToken}`,
    });

    return NextResponse.json(
      createApiResponse(
        { sent: true },
        "If the email exists, a reset link has been sent"
      )
    );
  } catch (error) {
    logger.error("AUTH", "Password reset request failed", { error: error.message });
    return NextResponse.json(
      createErrorResponse("Error", "Failed to process request", 500),
      { status: 500 }
    );
  }
}
