'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

// Mark a lesson as completed for a user
export async function markLessonComplete(userId, lessonId) {
  try {
    const progress = await prisma.progress.upsert({
      where: {
        userId_lessonId: { userId, lessonId }
      },
      update: {
        completed: true
      },
      create: {
        userId,
        lessonId,
        completed: true
      }
    });

    revalidatePath(`/courses/[id]/learn`, 'page');
    revalidatePath(`/dashboard`);
    
    return { success: true, progress };
  } catch (error) {
    console.error('Failed to mark lesson complete:', error);
    return { success: false, error: 'Database error' };
  }
}

// Fetch user's enrolled courses with progress
export async function getUserDashboard(userId) {
  try {
    const enrollments = await prisma.enrollment.findMany({
      where: { userId },
      include: {
        course: { select: { title: true, discipline: true, id: true, thumbnail: true } }
      }
    });

    const progress = await prisma.progress.findMany({
      where: { userId, completed: true },
      select: { lessonId: true }
    });

    // Detailed analytics points would be calculated here
    return { success: true, enrollments, completedLessons: progress.length };
  } catch (error) {
    console.error('Failed to load dashboard:', error);
    return { success: false, error: 'Database error' };
  }
}
