import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(req, { params }) {
  try {
    const { id: courseId } = await params;
    const session = await getServerSession(authOptions);

    if (!courseId) {
      return NextResponse.json(
        { 
          error: "Bad Request", 
          message: "Course ID is required",
          enrolled: false,
          canAccess: false 
        },
        { status: 400 }
      );
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { 
        id: true, 
        title: true,
        price: true,
        instructorId: true,
      },
    });

    if (!course) {
      return NextResponse.json(
        { 
          error: "Not Found", 
          message: "Course not found",
          enrolled: false,
          canAccess: false 
        },
        { status: 404 }
      );
    }

    if (!session) {
      return NextResponse.json(
        { 
          enrolled: false, 
          message: "Please log in to access this course",
          canAccess: false,
          courseId: courseId,
          courseTitle: course.title,
        },
        { status: 200 }
      );
    }

    const isCourseOwner = course.instructorId === session.user.id;
    const isAdmin = session.user.role === "ADMIN";

    if (isCourseOwner || isAdmin) {
      return NextResponse.json({
        enrolled: true,
        canAccess: true,
        courseId: courseId,
        courseTitle: course.title,
        role: isAdmin ? "ADMIN" : "INSTRUCTOR",
        isOwner: isCourseOwner,
        isAdmin: isAdmin,
        message: "You have owner/admin access to this course",
      });
    }

    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: session.user.id,
          courseId: courseId,
        },
      },
      select: {
        id: true,
        enrolledAt: true,
      },
    });

    const isEnrolled = !!enrollment;

    return NextResponse.json({
      enrolled: isEnrolled,
      canAccess: isEnrolled,
      courseId: courseId,
      courseTitle: course.title,
      enrolledAt: enrollment?.enrolledAt || null,
      message: isEnrolled 
        ? "User is enrolled in this course" 
        : "User is not enrolled in this course. Please enroll to access course content.",
    });
  } catch (error) {
    console.error("Enrollment Check Error:", error);
    return NextResponse.json(
      { 
        error: "Internal Server Error", 
        message: "Failed to check enrollment status",
        enrolled: false,
        canAccess: false
      },
      { status: 500 }
    );
  }
}

export async function HEAD(req, { params }) {
  const response = await GET(req, { params });
  return new Response(null, {
    status: response.status,
    headers: response.headers,
  });
}
