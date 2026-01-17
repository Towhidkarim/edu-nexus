'use server';
import { db } from '@/drizzle/db';
import {
  lessonTable,
  moduleTable,
  courseTable,
  TLessonInsert,
  TModuleInsert,
  TCourseInsert,
} from '@/drizzle/schema';
import { nanoid } from 'nanoid';
import { eq } from 'drizzle-orm';

export async function AddModuleAction(moduleInfo: TModuleInsert) {
  try {
    moduleInfo.id = nanoid(10);
    await db.insert(moduleTable).values(moduleInfo);
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false };
  }
}

export async function AddLessonAction(lessonInfo: TLessonInsert) {
  try {
    lessonInfo.id = nanoid(10);
    await db.insert(lessonTable).values(lessonInfo);
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false };
  }
}

export async function EditLessonAction(lessonInfo: {
  id: string;
  title: string;
  content: string;
  videoUrl: string;
  durationMinutes: number;
}) {
  try {
    await db
      .update(lessonTable)
      .set({
        title: lessonInfo.title,
        content: lessonInfo.content,
        videoUrl: lessonInfo.videoUrl,
        durationMinutes: lessonInfo.durationMinutes,
      })
      .where(eq(lessonTable.id, lessonInfo.id));
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false };
  }
}

export async function UpdateCourseAction(courseInfo: TCourseInsert) {
  try {
    await db
      .update(courseTable)
      .set({
        // title: courseInfo.title,
        // subTitle: courseInfo.subTitle,
        // description: courseInfo.description,
        // courseDuration: courseInfo.courseDuration,
        // courseCategory: courseInfo.courseCategory,
        // difficultyLevel: courseInfo.difficultyLevel,
        // courseLanguage: courseInfo.courseLanguage,
        // prerequisites: courseInfo.prerequisites,
        // coursePrice: courseInfo.coursePrice,
        // status: courseInfo.status,
        ...courseInfo,
      })
      .where(eq(courseTable.id, courseInfo.id));
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false };
  }
}
