'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

// Fetch all courses for the catalog
export async function getCourses(filters = {}) {
  try {
    const courses = await prisma.course.findMany({
      where: filters,
      include: {
        instructor: { select: { name: true, avatar: true } },
        _count: { select: { enrollments: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    return { success: true, courses };
  } catch (error) {
    console.error('Failed to fetch courses:', error);
    return { success: false, error: 'Database error' };
  }
}

// Fetch a single course with modules
export async function getCourseById(id) {
  try {
    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        instructor: { select: { name: true, avatar: true } },
        modules: {
          orderBy: { order: 'asc' },
          include: { 
            lessons: { orderBy: { order: 'asc' } }
          }
        },
        _count: { select: { enrollments: true } }
      }
    });

    if (!course) return { success: false, error: 'Course not found' };
    return { success: true, course };
  } catch (error) {
    console.error('Failed to fetch course detail:', error);
    return { success: false, error: 'Database error' };
  }
}

// Instructor: Create a new course
export async function createCourse(data) {
  try {
    const newCourse = await prisma.course.create({
      data: {
        title: data.title,
        description: data.description,
        discipline: data.discipline,
        level: data.level,
        price: parseFloat(data.price || 0),
        thumbnail: data.thumbnail,
        instructorId: data.instructorId
      }
    });
    
    revalidatePath('/dashboard/instructor');
    return { success: true, course: newCourse };
  } catch (error) {
    console.error('Failed to create course:', error);
    return { success: false, error: 'Database error' };
  }
}
