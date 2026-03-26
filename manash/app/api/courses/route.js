import { NextResponse } from "next/server";
import { createApiResponse, createErrorResponse, validateRequest, courseFilterSchema, paginationSchema } from "@/lib/validation";
import { logger } from "@/lib/logger";
import { cacheService, cacheKeys, CACHE_TTL, invalidateCache } from "@/lib/cache";
import { errorMonitor } from "@/lib/error-monitor";
import prisma from "@/lib/prisma";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const mine = searchParams.get('mine');
    const courseId = searchParams.get('id');
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 20;
    const search = searchParams.get('search');
    const discipline = searchParams.get('discipline');
    const level = searchParams.get('level');
    
    if (courseId) {
      const cacheKey = cacheKeys.course(courseId);
      const cached = cacheService.get(cacheKey);
      if (cached) {
        return NextResponse.json(createApiResponse(cached, "Course fetched successfully"));
      }
      
      const course = await prisma.course.findUnique({
        where: { id: courseId },
        include: {
          instructor: { select: { id: true, name: true, avatar: true } },
          _count: { select: { modules: true, enrollments: true } }
        }
      });

      if (!course) {
        return NextResponse.json(createErrorResponse("Not Found", "Course not found", 404), { status: 404 });
      }

      cacheService.set(cacheKey, course, CACHE_TTL.COURSE_DETAILS * 1000);
      return NextResponse.json(createApiResponse(course, "Course fetched successfully"));
    }
    
    if (mine === 'true') {
      const session = await getServerSession(authOptions);
      if (!session) return NextResponse.json(createErrorResponse("Unauthorized", "Authentication required", 401), { status: 401 });
      
      const cacheKey = cacheKeys.instructorCourses(session.user.id);
      const cached = cacheService.get(cacheKey);
      if (cached) {
        return NextResponse.json(createApiResponse(cached, "Courses fetched successfully"));
      }
      
      const courses = await prisma.course.findMany({
        where: { instructorId: session.user.id },
        include: { _count: { select: { enrollments: true, modules: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      });

      cacheService.set(cacheKey, courses, CACHE_TTL.COURSE_LIST * 1000);
      return NextResponse.json(createApiResponse(courses, "Courses fetched successfully"));
    }

    const where = {};
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }
    if (discipline) where.discipline = discipline;
    if (level) where.level = level;

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where,
        include: {
          instructor: { select: { id: true, name: true, avatar: true } },
          _count: { select: { enrollments: true } }
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.course.count({ where }),
    ]);

    return NextResponse.json(createApiResponse({
      items: courses,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    }, "Courses fetched successfully"));
  } catch (error) {
    errorMonitor.capture(error, { source: "API_ROUTE", path: "/api/courses", method: "GET" });
    logger.error("API", "Failed to fetch courses", { error: error.message });
    return NextResponse.json(createErrorResponse("Internal Server Error", "Failed to fetch courses", 500), { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user.role !== 'INSTRUCTOR' && session.user.role !== 'ADMIN')) {
      return NextResponse.json(createErrorResponse("Forbidden", "Only instructors can create courses", 403), { status: 403 });
    }

    const body = await req.json();
    const validation = validateRequest(courseCreateSchema, body);
    
    if (!validation.valid) {
      return NextResponse.json(createErrorResponse("Validation Error", "Invalid request data", 400, validation.errors), { status: 400 });
    }

    const { title, description, discipline, level, price, thumbnail } = validation.data;

    const course = await prisma.course.create({
      data: {
        title,
        description,
        discipline,
        level: level || "Beginner",
        price: price || 0,
        thumbnail: thumbnail || null,
        instructorId: session.user.id,
      },
      include: { instructor: { select: { id: true, name: true } } }
    });

    invalidateCache("courses:*");
    
    return NextResponse.json(createApiResponse(course, "Course created successfully", 201), { status: 201 });
  } catch (error) {
    errorMonitor.capture(error, { source: "API_ROUTE", path: "/api/courses", method: "POST" });
    logger.error("API", "Failed to create course", { error: error.message });
    return NextResponse.json(createErrorResponse("Internal Server Error", "Failed to create course", 500), { status: 500 });
  }
}

import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { courseCreateSchema } from "@/lib/validation";
