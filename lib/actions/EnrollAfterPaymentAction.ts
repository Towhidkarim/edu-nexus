'use server';
import { auth } from '@/auth/auth';
import { db } from '@/drizzle/db';
import { enrollments } from '@/drizzle/schema';
import { TActionResponse } from '@/lib/types';
import { eq, and } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import { headers } from 'next/headers';

export async function EnrollAfterPaymentAction({
  courseId,
}: {
  courseId: string;
}): Promise<TActionResponse<null>> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return { data: null, message: 'Unauthorized', success: false };
    }

    // Check if already enrolled
    const alreadyEnrolled = await db
      .select({ id: enrollments.id })
      .from(enrollments)
      .where(
        and(
          eq(enrollments.userId, session.user.id),
          eq(enrollments.courseId, courseId)
        )
      );

    if (alreadyEnrolled.length > 0) {
      return { data: null, message: 'Already Enrolled!', success: false };
    }

    // Create enrollment
    const id = nanoid(10);
    await db.insert(enrollments).values({
      courseId,
      id,
      userId: session.user.id,
      status: 'active',
    });

    return {
      data: null,
      message: 'Enrollment Successful!',
      success: true,
    };
  } catch (error) {
    console.error('Enrollment error:', error);
    return { data: null, message: 'Something went wrong', success: false };
  }
}
