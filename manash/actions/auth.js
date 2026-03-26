'use server';

import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function registerUser(formData) {
  try {
    const { email, password, name, role } = formData;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return { success: false, error: 'User already exists with that email' };
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        role: role || 'STUDENT',
      }
    });

    revalidatePath('/admin'); // Revalidate admin page to show new user

    return { success: true, user: { id: user.id, email: user.email, name: user.name, role: user.role } };
  } catch (error) {
    console.error('Registration Error:', error);
    return { success: false, error: 'An error occurred during registration' };
  }
}
