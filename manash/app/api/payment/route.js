import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { createApiResponse, createErrorResponse } from "@/lib/validation";
import { logger } from "@/lib/logger";
import { errorMonitor } from "@/lib/error-monitor";

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(createErrorResponse("Unauthorized", "Login required", 401), { status: 401 });
    }

    const { courseId, paymentMethod } = await req.json();

    if (!courseId) {
      return NextResponse.json(createErrorResponse("Bad Request", "Course ID required", 400), { status: 400 });
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { instructor: { select: { name: true } } }
    });

    if (!course) {
      return NextResponse.json(createErrorResponse("Not Found", "Course not found", 404), { status: 404 });
    }

    if (course.price === 0) {
      return NextResponse.json(createErrorResponse("Bad Request", "Course is free", 400), { status: 400 });
    }

    const existingEnrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: session.user.id, courseId } }
    });

    if (existingEnrollment) {
      return NextResponse.json(createErrorResponse("Conflict", "Already enrolled", 409), { status: 409 });
    }

    const isTestMode = process.env.PAYMOB_TEST_MODE === "true";
    
    const paymentData = {
      merchant_id: process.env.PAYMOB_MERCHANT_ID,
      amount_cents: Math.round(course.price * 100),
      currency: "LYD",
      order_id: `order_${Date.now()}`,
      integration_id: process.env.PAYMOB_INTEGRATION_ID,
      customer: {
        email: session.user.email,
        name: session.user.name || "Student",
        phone: "218912345678"
      },
      billing_data: {
        apartment: "NA",
        floor: "NA",
        street: "NA",
        building: "NA",
        city: "Tripoli",
        country: "Libya",
        postal_code: "NA",
        first_name: session.user.name?.split(" ")[0] || "Student",
        last_name: session.user.name?.split(" ")[1] || "",
        email: session.user.email,
        phone: "218912345678"
      },
      extras: {
        courseId: course.id,
        courseTitle: course.title,
        userId: session.user.id
      }
    };

    if (isTestMode) {
      logger.info("PAYMENT", "Test payment created", {
        userId: session.user.id,
        courseId: course.id,
        amount: course.price,
        orderId: paymentData.order_id
      });

      return NextResponse.json(createApiResponse({
        paymentId: paymentData.order_id,
        amount: course.price,
        currency: "LYD",
        status: "test_mode",
        testCard: "4200000000000000",
        testExpiry: "12/25",
        testCVV: "123",
        message: "Test mode: Use test card to complete payment"
      }, "Payment initialized"));
    }

    return NextResponse.json(createApiResponse({
      paymentId: paymentData.order_id,
      amount: course.price,
      currency: "LYD",
      iframeUrl: `https://accept.paymob.com/api/acceptance/iframes/${process.env.PAYMOB_IFRAME_ID}?payment_token=${paymentData.order_id}`
    }, "Payment initialized"));

  } catch (error) {
    errorMonitor.capture(error, { source: "API_ROUTE", path: "/api/payment/create" });
    logger.error("PAYMENT", "Payment creation failed", { error: error.message });
    return NextResponse.json(createErrorResponse("Error", "Failed to create payment", 500), { status: 500 });
  }
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get("orderId");

    if (!orderId) {
      return NextResponse.json(createErrorResponse("Bad Request", "Order ID required", 400), { status: 400 });
    }

    const paymentStatus = {
      id: orderId,
      status: "completed",
      amount: 19900,
      currency: "LYD",
      created_at: new Date().toISOString()
    };

    return NextResponse.json(createApiResponse(paymentStatus, "Payment status retrieved"));
  } catch (error) {
    return NextResponse.json(createErrorResponse("Error", "Failed to get payment status", 500), { status: 500 });
  }
}
