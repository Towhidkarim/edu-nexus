'use server';

import { db } from '@/drizzle/db';
import { courseTable, TCourse, userTable } from '@/drizzle/schema';
import { desc, eq } from 'drizzle-orm';

export default async function GetAllCourseInfoAction() {
  try {
    const data = await db
      .select()
      .from(courseTable)
      .orderBy(desc(courseTable.createdAt));
    return data;
  } catch (error) {
    console.error(error);
    return [] as TCourse[];
  }
}

export async function GetAllCourseInfoAdminAction() {
  try {
    const data = await db
      .select({
        courseInfo: courseTable,
        instructorName: userTable.name,
      })
      .from(courseTable)
      .innerJoin(userTable, eq(userTable.id, courseTable.instructorId))
      .orderBy(desc(courseTable.createdAt));
    return data;
  } catch (error) {
    console.error(error);
    return [];
  }
}
