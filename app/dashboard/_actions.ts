import { auth } from '@/auth/auth';
import { db } from '@/drizzle/db';
import {
  courseTable,
  enrollments,
  assignmentTable,
  assignmentSubmissionTable,
  moduleTable,
  lessonTable,
} from '@/drizzle/schema';
import { eq, and, desc, inArray } from 'drizzle-orm';
import { headers } from 'next/headers';

export async function getDashboardData() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session || !session.user) {
      return {
        user: null,
        enrolledCourses: [],
        completedCourses: [],
        upcomingAssignments: [],
        stats: {
          enrolledCount: 0,
          completedCount: 0,
          totalLessons: 0,
          averageGrade: 0,
        },
      };
    }

    const userId = session.user.id;

    // Get enrolled courses with course details
    const enrolledCoursesData = await db
      .select({
        enrollment: enrollments,
        course: courseTable,
      })
      .from(enrollments)
      .leftJoin(courseTable, eq(enrollments.courseId, courseTable.id))
      .where(eq(enrollments.userId, userId))
      .orderBy(desc(enrollments.enrolledAt));

    // Separate active and completed courses
    const activeCourses = enrolledCoursesData.filter(
      (e) => e.enrollment.status === 'active'
    );
    const completedCourses = enrolledCoursesData.filter(
      (e) => e.enrollment.status === 'completed'
    );

    // Get upcoming assignments for enrolled courses
    const courseIds = enrolledCoursesData
      .filter((e) => e.course)
      .map((e) => e.course!.id);

    let allAssignments: any[] = [];

    if (courseIds.length > 0) {
      allAssignments = await db
        .select({
          assignment: assignmentTable,
          course: courseTable,
        })
        .from(assignmentTable)
        .leftJoin(courseTable, eq(assignmentTable.courseId, courseTable.id))
        .where(inArray(assignmentTable.courseId, courseIds));
    }

    // Get submissions for current user
    const submissions = await db
      .select()
      .from(assignmentSubmissionTable)
      .where(eq(assignmentSubmissionTable.userId, userId));

    // Filter assignments: show upcoming and not submitted
    const submittedAssignmentIds = new Set(
      submissions.map((s) => s.assignmentId)
    );
    const now = new Date();
    const upcomingAssignments = allAssignments
      .filter(
        (a) =>
          a.assignment &&
          a.assignment.dueDate > now &&
          !submittedAssignmentIds.has(a.assignment.id)
      )
      .sort(
        (a, b) =>
          a.assignment!.dueDate.getTime() - b.assignment!.dueDate.getTime()
      )
      .slice(0, 5);

    // Calculate statistics
    const enrolledCount = enrolledCoursesData.filter(
      (e) => e.enrollment.status === 'active'
    ).length;
    const completedCount = completedCourses.length;

    // Calculate average grade from submissions
    const gradeSubmissions = submissions.filter((s) => s.grade !== null);
    const averageGrade =
      gradeSubmissions.length > 0
        ? Math.round(
            gradeSubmissions.reduce((sum, s) => sum + (s.grade || 0), 0) /
              gradeSubmissions.length
          )
        : 0;

    // Get total lessons completed (you might need to track this separately if not in current schema)
    const totalLessons = submissions.length;

    return {
      user: session.user,
      enrolledCourses: activeCourses,
      completedCourses: completedCourses,
      upcomingAssignments: upcomingAssignments,
      stats: {
        enrolledCount,
        completedCount,
        totalLessons,
        averageGrade,
      },
    };
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return {
      user: null,
      enrolledCourses: [],
      completedCourses: [],
      upcomingAssignments: [],
      stats: {
        enrolledCount: 0,
        completedCount: 0,
        totalLessons: 0,
        averageGrade: 0,
      },
    };
  }
}

export async function getContinueLearningCourses() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session || !session.user) {
      return [];
    }

    const userId = session.user.id;

    // Get active enrolled courses, limited to first 2
    const continueCourses = await db
      .select({
        enrollment: enrollments,
        course: courseTable,
      })
      .from(enrollments)
      .leftJoin(courseTable, eq(enrollments.courseId, courseTable.id))
      .where(
        and(eq(enrollments.userId, userId), eq(enrollments.status, 'active'))
      )
      .orderBy(desc(enrollments.enrolledAt))
      .limit(2);

    return continueCourses;
  } catch (error) {
    console.error('Error fetching continue learning courses:', error);
    return [];
  }
}
