'use server';

import { db } from '@/drizzle/db';
import { lessonTable } from '@/drizzle/schema';
import { eq } from 'drizzle-orm';
import { TActionResponse } from '@/lib/types';

interface GetLessonVideoResponse {
  videoUrl: string | null;
  lessonTitle: string;
}

/**
 * Fetches the video URL for a lesson by its ID
 * Used by the video player to get the Cloudinary video URL
 */
export async function getLessonVideoUrl(
  lessonId: string
): Promise<TActionResponse<GetLessonVideoResponse>> {
  try {
    if (!lessonId || typeof lessonId !== 'string') {
      return {
        success: false,
        message: 'Invalid lesson ID provided',
        data: { videoUrl: null, lessonTitle: '' },
      };
    }

    const lesson = await db
      .select({
        videoUrl: lessonTable.videoUrl,
        title: lessonTable.title,
      })
      .from(lessonTable)
      .where(eq(lessonTable.id, lessonId))
      .limit(1);

    if (!lesson || lesson.length === 0) {
      return {
        success: false,
        message: 'Lesson not found',
        data: { videoUrl: null, lessonTitle: '' },
      };
    }

    const { videoUrl, title } = lesson[0];

    return {
      success: true,
      message: 'Lesson video URL retrieved successfully',
      data: {
        videoUrl: videoUrl || null,
        lessonTitle: title || '',
      },
    };
  } catch (error) {
    console.error('Error fetching lesson video URL:', error);
    return {
      success: false,
      message: 'Failed to fetch lesson video URL',
      data: { videoUrl: null, lessonTitle: '' },
    };
  }
}
