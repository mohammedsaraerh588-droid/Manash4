import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { createApiResponse, createErrorResponse, validateRequest, enrollSchema } from "@/lib/validation";
import { logger, logEnrollment } from "@/lib/logger";
import { errorMonitor } from "@/lib/error-monitor";
import { sendEmailJob } from "@/lib/queue";
import { cacheService, invalidateCache } from "@/lib/cache";

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(createErrorResponse("Unauthorized", "Please login to enroll", 401), { status: 401 });
    }

    const body = await req.json();
    const validation = validateRequest(enrollSchema, body);
    
    if (!validation.valid) {
      return NextResponse.json(createErrorResponse("Validation Error", "Invalid request data", 400, validation.errors), { status: 400 });
    }

    const { courseId } = validation.data;

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true, title: true, instructorId: true }
    });

    if (!course) {
      return NextResponse.json(createErrorResponse("Not Found", "Course not found", 404), { status: 404 });
    }

    if (course.instructorId === session.user.id) {
      logEnrollment.failed(session.user.id, courseId, "self-enrollment", "Cannot enroll in own course");
      return NextResponse.json(createErrorResponse("Conflict", "Cannot enroll in your own course", 409), { status: 409 });
    }

    const existingEnrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: session.user.id, courseId } }
    });

    if (existingEnrollment) {
      return NextResponse.json(createApiResponse({ enrollment: existingEnrollment }, "Already enrolled"), { status: 200 });
    }

    const enrollment = await prisma.enrollment.create({
      data: { userId: session.user.id, courseId },
    });

    invalidateCache(`enrollment:${session.user.id}:${courseId}`);
    
    logEnrollment.enrolled(session.user.id, courseId, "server");
    
    const instructor = await prisma.user.findUnique({ where: { id: course.instructorId }, select: { email: true, name: true } });
    if (instructor?.email) {
      sendEmailJob(instructor.email, "New Enrollment", `Student ${session.user.name} enrolled in ${course.title}`, "enrollment");
    }

    return NextResponse.json(createApiResponse({ enrollment }, "Successfully enrolled", 201), { status: 201 });
  } catch (error) {
    errorMonitor.capture(error, { source: "API_ROUTE", path: "/api/enroll", method: "POST" });
    logger.error("API", "Enrollment failed", { error: error.message });
    return NextResponse.json(createErrorResponse("Internal Server Error", "Failed to enroll", 500), { status: 500 });
  }
}

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(createErrorResponse("Unauthorized", "Authentication required", 401), { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get("courseId");

    if (!courseId) {
      return NextResponse.json(createErrorResponse("Bad Request", "Course ID is required", 400), { status: 400 });
    }

    const cacheKey = `enrollment:${session.user.id}:${courseId}`;
    const cached = cacheService.get(cacheKey);
    if (cached) {
      return NextResponse.json(createApiResponse(cached, "Enrollment status"));
    }

    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: session.user.id, courseId } }
    });

    const result = { enrolled: !!enrollment, enrollment };
    cacheService.set(cacheKey, result, 30000);
    
    return NextResponse.json(createApiResponse(result, "Enrollment status fetched"));
  } catch (error) {
    errorMonitor.capture(error, { source: "API_ROUTE", path: "/api/enroll", method: "GET" });
    return NextResponse.json(createErrorResponse("Internal Server Error", "Failed to check enrollment", 500), { status: 500 });
  }
}
