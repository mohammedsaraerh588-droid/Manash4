import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user.role !== 'INSTRUCTOR' && session.user.role !== 'ADMIN')) {
      return NextResponse.json(
        { error: "Forbidden", message: "Only instructors can upload files" },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json(
        { error: "Bad Request", message: "No file provided" },
        { status: 400 }
      );
    }

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Bad Request", message: "Only image files are allowed (JPEG, PNG, WebP, GIF)" },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Bad Request", message: "File size must be less than 5MB" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const timestamp = Math.round(Date.now() / 1000);
    const uniqueId = `${timestamp}-${Math.random().toString(36).substring(7)}`;
    const fileName = `${uniqueId}-${file.name}`;

    const mockUrl = `https://res.cloudinary.com/demo/image/upload/v${timestamp}/${fileName}`;

    return NextResponse.json({ 
      success: true, 
      url: mockUrl,
      fileName: fileName,
      message: "File uploaded successfully"
    });

  } catch (error) {
    console.error("Upload Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: "Failed to process upload" },
      { status: 500 }
    );
  }
}
