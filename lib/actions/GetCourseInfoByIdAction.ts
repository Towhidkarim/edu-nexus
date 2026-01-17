'use server';

import { db } from '@/drizzle/db';
import { courseTable, TCourse } from '@/drizzle/schema';
import { eq } from 'drizzle-orm';

export async function GetCourseInfoByIdAction(
  courseId: string
): Promise<TCourse | null> {
  try {
    const course = await db
      .select()
      .from(courseTable)
      .where(eq(courseTable.id, courseId))
      .limit(1);

    return course[0] || null;
  } catch (error) {
    console.error('Error fetching course info:', error);
    return null;
  }
}
