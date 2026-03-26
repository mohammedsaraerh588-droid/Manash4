import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { createApiResponse, createErrorResponse } from "@/lib/validation";
import { logger } from "@/lib/logger";
import { sendEmailJob, EmailTemplates } from "@/lib/queue";

function generateVerificationCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 12; i++) {
    if (i > 0 && i % 4 === 0) code += '-';
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(createErrorResponse("Unauthorized", "Login required", 401), { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const certificateId = searchParams.get("id");

    if (certificateId) {
      const certificate = await prisma.certificate.findUnique({
        where: { id: certificateId },
        include: {
          course: { include: { instructor: { select: { name: true } } } },
          user: { select: { name: true } }
        }
      });

      if (!certificate) {
        return NextResponse.json(createErrorResponse("Not Found", "Certificate not found", 404), { status: 404 });
      }

      return NextResponse.json(createApiResponse(certificate, "Certificate retrieved"));
    }

    const certificates = await prisma.certificate.findMany({
      where: { userId: session.user.id },
      include: {
        course: { select: { title: true, instructor: { select: { name: true } } } }
      },
      orderBy: { issuedAt: 'desc' }
    });

    return NextResponse.json(createApiResponse(certificates, "Certificates retrieved"));
  } catch (error) {
    logger.error("CERTIFICATE", "Failed to fetch certificates", { error: error.message });
    return NextResponse.json(createErrorResponse("Error", "Failed to fetch certificates", 500), { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(createErrorResponse("Unauthorized", "Login required", 401), { status: 401 });
    }

    const { courseId } = await req.json();

    if (!courseId) {
      return NextResponse.json(createErrorResponse("Bad Request", "Course ID required", 400), { status: 400 });
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        modules: {
          include: { lessons: { select: { id: true } } }
        }
      }
    });

    if (!course) {
      return NextResponse.json(createErrorResponse("Not Found", "Course not found", 404), { status: 404 });
    }

    const totalLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
    const completedLessons = await prisma.progress.count({
      where: {
        userId: session.user.id,
        lessonId: { in: course.modules.flatMap(m => m.lessons.map(l => l.id)) },
        completed: true
      }
    });

    if (completedLessons < totalLessons) {
      return NextResponse.json(
        createErrorResponse("Incomplete", `Complete all ${totalLessons} lessons to get certificate. You have completed ${completedLessons}.`, 400),
        { status: 400 }
      );
    }

    const existingCert = await prisma.certificate.findFirst({
      where: { userId: session.user.id, courseId }
    });

    if (existingCert) {
      return NextResponse.json(createApiResponse(existingCert, "Certificate already issued"));
    }

    const verificationCode = generateVerificationCode();

    const certificate = await prisma.certificate.create({
      data: {
        userId: session.user.id,
        courseId,
        verificationCode
      }
    });

    const user = await prisma.user.findUnique({ where: { id: session.user.id } });

    sendEmailJob(user.email, EmailTemplates.CERTIFICATE_READY, {
      userName: user.name,
      courseName: course.title,
      certificateUrl: `${process.env.NEXTAUTH_URL}/certificates/${certificate.id}`,
    });

    logger.info("CERTIFICATE", "Certificate generated", {
      userId: session.user.id,
      courseId,
      verificationCode
    });

    return NextResponse.json(createApiResponse(certificate, "Certificate generated", 201), { status: 201 });
  } catch (error) {
    logger.error("CERTIFICATE", "Generation failed", { error: error.message });
    return NextResponse.json(createErrorResponse("Error", "Failed to generate certificate", 500), { status: 500 });
  }
}
