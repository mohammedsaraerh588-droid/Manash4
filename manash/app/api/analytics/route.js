import { NextResponse } from "next/server";
import { createApiResponse } from "@/lib/validation";
import analytics from "@/lib/analytics";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const period = searchParams.get("period") || "24h";

    const stats = analytics.getStats(period);

    return NextResponse.json(createApiResponse(stats, "Analytics data"));
  } catch (error) {
    return NextResponse.json(
      createApiResponse({ error: "Failed to fetch analytics" }, "Error"),
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { event, userId, data } = body;

    if (!event) {
      return NextResponse.json(
        { success: false, error: "Event type required" },
        { status: 400 }
      );
    }

    const eventId = analytics.track(event, userId, data);

    return NextResponse.json(
      createApiResponse({ eventId }, "Event tracked")
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to track event" },
      { status: 500 }
    );
  }
}
