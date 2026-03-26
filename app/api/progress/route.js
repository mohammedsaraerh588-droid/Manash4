import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { createApiResponse, createErrorResponse, validateRequest, progressSchema } from "@/lib/validation";
import { logger, logProgress } from "@/lib/logger";
import { errorMonitor } from "@/lib/error-monitor";
import { generateCertificateJob, sendEmailJob, EmailTemplates } from "@/lib/queue";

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

    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: session.user.id, courseId } },
      include: {
        course: {
          include: {
            modules: {
              include: {
                lessons: { select: { id: true, title: true, type: true, duration: true, order: true } },
              },
              orderBy: { order: "asc" },
            },
          },
        },
      },
    });

    if (!enrollment) {
      return NextResponse.json(createErrorResponse("Not Found", "Not enrolled in this course", 404), { status: 404 });
    }

    const progressRecords = await prisma.progress.findMany({
      where: {
        userId: session.user.id,
        lesson: { module: { courseId } },
      },
      select: { lessonId: true, completed: true, updatedAt: true },
    });

    const progressMap = new Map(progressRecords.map((p) => [p.lessonId, p]));
    const totalLessons = enrollment.course.modules.reduce((acc, mod) => acc + mod.lessons.length, 0);
    const completedLessons = progressRecords.filter((p) => p.completed).length;
    const progressPercentage = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    const modulesWithProgress = enrollment.course.modules.map((module) => ({
      moduleId: module.id,
      title: module.title,
      order: module.order,
      lessons: module.lessons.map((lesson) => ({
        lessonId: lesson.id,
        title: lesson.title,
        type: lesson.type,
        duration: lesson.duration,
        order: lesson.order,
        completed: progressMap.get(lesson.id)?.completed || false,
        updatedAt: progressMap.get(lesson.id)?.updatedAt || null,
      })),
      completedCount: module.lessons.filter((l) => progressMap.get(l.id)?.completed).length,
      totalLessons: module.lessons.length,
    }));

    return NextResponse.json(createApiResponse({
      courseId,
      courseTitle: enrollment.course.title,
      totalLessons,
      completedLessons,
      progressPercentage,
      modules: modulesWithProgress,
    }, "Progress fetched successfully"));
  } catch (error) {
    errorMonitor.capture(error, { source: "API_ROUTE", path: "/api/progress", method: "GET", userId: session?.user?.id });
    logger.error("API", "Failed to fetch progress", { error: error.message });
    return NextResponse.json(createErrorResponse("Internal Server Error", "Failed to fetch progress", 500), { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(createErrorResponse("Unauthorized", "Authentication required", 401), { status: 401 });
    }

    const body = await req.json();
    const validation = validateRequest(progressSchema, body);
    
    if (!validation.valid) {
      return NextResponse.json(createErrorResponse("Validation Error", "Invalid request data", 400, validation.errors), { status: 400 });
    }

    const { lessonId, completed } = validation.data;

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { module: { include: { course: true } } },
    });

    if (!lesson) {
      return NextResponse.json(createErrorResponse("Not Found", "Lesson not found", 404), { status: 404 });
    }

    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: session.user.id, courseId: lesson.module.courseId } },
    });

    if (!enrollment) {
      return NextResponse.json(createErrorResponse("Forbidden", "Not enrolled in this course", 403), { status: 403 });
    }

    const progress = await prisma.progress.upsert({
      where: { userId_lessonId: { userId: session.user.id, lessonId } },
      update: { completed },
      create: { userId: session.user.id, lessonId, completed },
    });

    const allCourseLessons = await prisma.lesson.findMany({
      where: { module: { courseId: lesson.module.courseId } },
      select: { id: true },
    });

    const completedProgress = await prisma.progress.count({
      where: { userId: session.user.id, lessonId: { in: allCourseLessons.map((l) => l.id) }, completed: true },
    });

    const totalLessons = allCourseLessons.length;
    const courseProgressPercentage = totalLessons > 0 ? Math.round((completedProgress / totalLessons) * 100) : 0;
    const isCourseCompleted = totalLessons > 0 && completedProgress === totalLessons;

    if (completed) {
      logProgress.lessonCompleted(session.user.id, lessonId, "server");
    }

    if (isCourseCompleted && completed) {
      generateCertificateJob(session.user.id, lesson.module.courseId);
      
      const user = await prisma.user.findUnique({ where: { id: session.user.id } });
      sendEmailJob(user.email, EmailTemplates.COURSE_COMPLETION, {
        userName: user.name,
        courseName: lesson.module.course.title,
        progressPercentage: courseProgressPercentage,
      });
      
      logger.info("COURSE", "Course completed", { userId: session.user.id, courseId: lesson.module.courseId });
    }

    return NextResponse.json(createApiResponse({
      progress: { lessonId, completed, updatedAt: progress.updatedAt },
      courseProgress: { completedLessons: completedProgress, totalLessons, percentage: courseProgressPercentage, isCompleted: isCourseCompleted },
    }, completed ? "Lesson completed" : "Progress updated"));
  } catch (error) {
    errorMonitor.capture(error, { source: "API_ROUTE", path: "/api/progress", method: "POST", userId: session?.user?.id });
    logger.error("API", "Failed to update progress", { error: error.message });
    return NextResponse.json(createErrorResponse("Internal Server Error", "Failed to update progress", 500), { status: 500 });
  }
}

export async function PUT(req) {
  return POST(req);
}
