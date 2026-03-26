import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";

export async function POST(req) {
  try {
    const body = await req.json();
    
    const { type, obj } = body;

    if (type !== "TRANSACTION") {
      return NextResponse.json({ success: true, message: "Ignored event type" });
    }

    const transaction = obj;
    const { order_id, amount_cents, success, merchant_id, payment_method_types, id } = transaction;

    if (!success) {
      logger.warn("PAYMENT", "Payment failed", { orderId: order_id, amount: amount_cents });
      return NextResponse.json({ success: true, message: "Payment failed" });
    }

    const courseId = transaction.extra?.courseId;
    const userId = transaction.extra?.userId;
    const courseTitle = transaction.extra?.courseTitle;

    if (!courseId || !userId) {
      logger.error("PAYMENT", "Missing course or user ID in payment", { orderId: order_id });
      return NextResponse.json(createErrorResponse("Error", "Invalid payment data", 400), { status: 400 });
    }

    const existingEnrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } }
    });

    if (!existingEnrollment) {
      await prisma.enrollment.create({
        data: { userId, courseId }
      });

      logger.info("PAYMENT", "Payment successful - enrollment created", {
        userId,
        courseId,
        amount: amount_cents / 100,
        transactionId: id
      });
    }

    return NextResponse.json({ success: true, message: "Payment processed" });
  } catch (error) {
    logger.error("PAYMENT", "Webhook error", { error: error.message, body: await req.text() });
    return NextResponse.json(createErrorResponse("Error", "Webhook processing failed", 500), { status: 500 });
  }
}

function createErrorResponse(error, message, statusCode) {
  return {
    success: false,
    error,
    message,
    timestamp: new Date().toISOString(),
    statusCode
  };
}
