import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { createApiResponse, createErrorResponse } from "@/lib/validation";
import { logger } from "@/lib/logger";

const TICKET_CATEGORIES = [
  "TECHNICAL",    // Technical issues
  "BILLING",       // Payment issues
  "CONTENT",       // Course content questions
  "ACCOUNT",       // Account problems
  "SUGGESTION",    // Feature suggestions
  "OTHER"          // Other
];

const TICKET_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"];
const TICKET_STATUSES = ["OPEN", "IN_PROGRESS", "PENDING", "RESOLVED", "CLOSED"];

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(createErrorResponse("Unauthorized", "Login required", 401), { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 10;

    const where = session.user.role === "ADMIN" 
      ? (status ? { status } : {})
      : { userId: session.user.id };

    const [tickets, total] = await Promise.all([
      prisma.ticket.findMany({
        where,
        include: {
          user: { select: { name: true, email: true } }
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.ticket.count({ where })
    ]);

    return NextResponse.json(createApiResponse({
      tickets,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
    }, "Tickets retrieved"));
  } catch (error) {
    logger.error("SUPPORT", "Failed to fetch tickets", { error: error.message });
    return NextResponse.json(createErrorResponse("Error", "Failed to fetch tickets", 500), { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(createErrorResponse("Unauthorized", "Login required", 401), { status: 401 });
    }

    const body = await req.json();
    const { subject, description, category, priority } = body;

    if (!subject || !description) {
      return NextResponse.json(createErrorResponse("Bad Request", "Subject and description required", 400), { status: 400 });
    }

    if (category && !TICKET_CATEGORIES.includes(category)) {
      return NextResponse.json(createErrorResponse("Bad Request", "Invalid category", 400), { status: 400 });
    }

    if (priority && !TICKET_PRIORITIES.includes(priority)) {
      return NextResponse.json(createErrorResponse("Bad Request", "Invalid priority", 400), { status: 400 });
    }

    const ticket = await prisma.ticket.create({
      data: {
        userId: session.user.id,
        subject,
        description,
        category: category || "OTHER",
        priority: priority || "MEDIUM",
        status: "OPEN"
      }
    });

    logger.info("SUPPORT", "Ticket created", { ticketId: ticket.id, userId: session.user.id });

    return NextResponse.json(createApiResponse(ticket, "Ticket created", 201), { status: 201 });
  } catch (error) {
    logger.error("SUPPORT", "Failed to create ticket", { error: error.message });
    return NextResponse.json(createErrorResponse("Error", "Failed to create ticket", 500), { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(createErrorResponse("Unauthorized", "Login required", 401), { status: 401 });
    }

    const { id } = params;
    const body = await req.json();
    const { status, response } = body;

    const ticket = await prisma.ticket.findUnique({ where: { id } });

    if (!ticket) {
      return NextResponse.json(createErrorResponse("Not Found", "Ticket not found", 404), { status: 404 });
    }

    if (ticket.userId !== session.user.id && session.user.role !== "ADMIN") {
      return NextResponse.json(createErrorResponse("Forbidden", "Not authorized", 403), { status: 403 });
    }

    const updateData = {};
    
    if (status && TICKET_STATUSES.includes(status)) {
      updateData.status = status;
      if (status === "RESOLVED" || status === "CLOSED") {
        updateData.resolvedAt = new Date();
      }
    }

    const updatedTicket = await prisma.ticket.update({
      where: { id },
      data: updateData,
      include: {
        user: { select: { name: true, email: true } }
      }
    });

    return NextResponse.json(createApiResponse(updatedTicket, "Ticket updated"));
  } catch (error) {
    logger.error("SUPPORT", "Failed to update ticket", { error: error.message });
    return NextResponse.json(createErrorResponse("Error", "Failed to update ticket", 500), { status: 500 });
  }
}
