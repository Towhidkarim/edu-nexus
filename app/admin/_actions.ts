'use server';

import { auth } from '@/auth/auth';
import { db } from '@/drizzle/db';
import {
  courseTable,
  enrollments,
  assignmentTable,
  assignmentSubmissionTable,
  userTable,
  moduleTable,
} from '@/drizzle/schema';
import { TActionResponse } from '@/lib/types';
import { headers } from 'next/headers';
import { count, eq, desc, sum } from 'drizzle-orm';

export type DashboardStats = {
  totalUsers: number;
  totalCourses: number;
  totalAssignments: number;
  totalEnrollments: number;
  totalSalesAmount: number;
  recentCourses: Array<{
    id: string;
    title: string;
    instructorName: string;
    studentCount: number;
    status: string;
  }>;
  topInstructors: Array<{
    id: string;
    name: string;
    courseCount: number;
    studentCount: number;
  }>;
  userRole: 'admin' | 'instructor' | 'user';
};

export async function GetAdminDashboardStatsAction(): Promise<
  TActionResponse<DashboardStats>
> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user)
    return { message: 'Unauthorized', data: null as any, success: false };

  try {
    const userRole = session.user.role as 'admin' | 'instructor' | 'user';
    const userId = session.user.id;
    const isInstructor = userRole === 'instructor';
    const isAdmin = userRole === 'admin';

    // For instructors, filter by courses they created; for admins, show all
    let courseFilter = undefined;
    if (isInstructor) {
      courseFilter = eq(courseTable.instructorId, userId);
    }

    // Get total users count
    const usersResult = isAdmin
      ? await db.select({ count: count() }).from(userTable)
      : [{ count: 0 }]; // Instructors don't see total user count
    const totalUsers = usersResult[0]?.count || 0;

    // Get total courses count
    const coursesQuery = db.select({ count: count() }).from(courseTable);
    const coursesResult = courseFilter
      ? await coursesQuery.where(courseFilter)
      : await coursesQuery;
    const totalCourses = coursesResult[0]?.count || 0;

    // Get total assignments count
    let assignmentsResult;
    if (isInstructor) {
      assignmentsResult = await db
        .select({ count: count() })
        .from(assignmentTable)
        .innerJoin(courseTable, eq(courseTable.id, assignmentTable.courseId))
        .where(eq(courseTable.instructorId, userId));
    } else {
      assignmentsResult = await db
        .select({ count: count() })
        .from(assignmentTable);
    }
    const totalAssignments = assignmentsResult[0]?.count || 0;

    // Get total enrollments count
    let enrollmentsResult;
    if (isInstructor) {
      enrollmentsResult = await db
        .select({ count: count() })
        .from(enrollments)
        .innerJoin(courseTable, eq(courseTable.id, enrollments.courseId))
        .where(eq(courseTable.instructorId, userId));
    } else {
      enrollmentsResult = await db.select({ count: count() }).from(enrollments);
    }
    const totalEnrollments = enrollmentsResult[0]?.count || 0;

    // Get total sales amount
    let salesResult;
    if (isInstructor) {
      salesResult = await db
        .select({ totalSales: sum(courseTable.coursePrice) })
        .from(enrollments)
        .innerJoin(courseTable, eq(courseTable.id, enrollments.courseId))
        .where(eq(courseTable.instructorId, userId));
    } else {
      salesResult = await db
        .select({ totalSales: sum(courseTable.coursePrice) })
        .from(enrollments)
        .innerJoin(courseTable, eq(courseTable.id, enrollments.courseId));
    }
    const totalSalesAmount = Number(salesResult[0]?.totalSales ?? 0);

    // Get recent courses with instructor info
    let recentCoursesQuery = db
      .select({
        id: courseTable.id,
        title: courseTable.title,
        instructorId: courseTable.instructorId,
        status: courseTable.status,
      })
      .from(courseTable)
      .orderBy(desc(courseTable.createdAt))
      .limit(4);

    const recentCoursesData = await (isInstructor
      ? recentCoursesQuery.where(courseFilter!)
      : recentCoursesQuery);

    const recentCourses = await Promise.all(
      recentCoursesData.map(async (course) => {
        const instructor = await db
          .select({ name: userTable.name })
          .from(userTable)
          .where(eq(userTable.id, course.instructorId))
          .limit(1);

        const studentCountResult = await db
          .select({ count: count() })
          .from(enrollments)
          .where(eq(enrollments.courseId, course.id));

        return {
          id: course.id,
          title: course.title,
          instructorName: instructor[0]?.name || 'Unknown',
          studentCount: studentCountResult[0]?.count || 0,
          status: course.status,
        };
      })
    );

    // Get top instructors (only for admins)
    let topInstructors: Array<{
      id: string;
      name: string;
      courseCount: number;
      studentCount: number;
    }> = [];

    if (isAdmin) {
      const allInstructors = await db
        .selectDistinct({ instructorId: courseTable.instructorId })
        .from(courseTable);

      const topInstructorsData = await Promise.all(
        allInstructors.map(async ({ instructorId }) => {
          const instructor = await db
            .select({ id: userTable.id, name: userTable.name })
            .from(userTable)
            .where(eq(userTable.id, instructorId))
            .limit(1);

          const courseCountResult = await db
            .select({ count: count() })
            .from(courseTable)
            .where(eq(courseTable.instructorId, instructorId));

          const enrollmentCountResult = await db
            .select({ count: count() })
            .from(enrollments)
            .innerJoin(courseTable, eq(courseTable.id, enrollments.courseId))
            .where(eq(courseTable.instructorId, instructorId));

          return {
            id: instructorId,
            name: instructor[0]?.name || 'Unknown',
            courseCount: courseCountResult[0]?.count || 0,
            studentCount: enrollmentCountResult[0]?.count || 0,
          };
        })
      );

      // Sort by student count and take top 4
      topInstructors = topInstructorsData
        .sort((a, b) => b.studentCount - a.studentCount)
        .slice(0, 4);
    }

    return {
      success: true,
      data: {
        totalUsers,
        totalCourses,
        totalAssignments,
        totalEnrollments,
        totalSalesAmount,
        recentCourses,
        topInstructors,
        userRole,
      },
      message: 'Dashboard stats fetched successfully',
    };
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return {
      success: false,
      data: null as any,
      message: 'Failed to fetch dashboard statistics',
    };
  }
}

export async function GetPlatformMetricsAction(): Promise<
  TActionResponse<{
    newEnrollments: number;
    assignmentSubmissions: number;
    completionRate: number;
    totalSalesAmount: number;
    userRole: 'admin' | 'instructor' | 'user';
  }>
> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user)
    return { message: 'Unauthorized', data: null as any, success: false };

  try {
    const userRole = session.user.role as 'admin' | 'instructor' | 'user';
    const userId = session.user.id;
    const isInstructor = userRole === 'instructor';

    // Get new enrollments
    const newEnrollmentsResult = await (isInstructor
      ? db
          .select({ count: count() })
          .from(enrollments)
          .innerJoin(courseTable, eq(courseTable.id, enrollments.courseId))
          .where(eq(courseTable.instructorId, userId))
      : db.select({ count: count() }).from(enrollments));

    // Get assignment submissions
    const submissionsResult = await (isInstructor
      ? db
          .select({ count: count() })
          .from(assignmentSubmissionTable)
          .innerJoin(
            assignmentTable,
            eq(assignmentTable.id, assignmentSubmissionTable.assignmentId)
          )
          .innerJoin(courseTable, eq(courseTable.id, assignmentTable.courseId))
          .where(eq(courseTable.instructorId, userId))
      : db.select({ count: count() }).from(assignmentSubmissionTable));

    // Get completed enrollments
    const completedEnrollments = await (isInstructor
      ? db
          .select({ count: count() })
          .from(enrollments)
          .innerJoin(courseTable, eq(courseTable.id, enrollments.courseId))
          .where(eq(courseTable.instructorId, userId))
      : db
          .select({ count: count() })
          .from(enrollments)
          .where(eq(enrollments.status, 'completed')));

    // Get all enrollments for completion rate
    const allEnrollments = await (isInstructor
      ? db
          .select({ count: count() })
          .from(enrollments)
          .innerJoin(courseTable, eq(courseTable.id, enrollments.courseId))
          .where(eq(courseTable.instructorId, userId))
      : db.select({ count: count() }).from(enrollments));

    const completionRate =
      allEnrollments[0]?.count > 0
        ? Math.round(
            ((completedEnrollments[0]?.count || 0) / allEnrollments[0].count) *
              100
          )
        : 0;

    // Get total sales amount
    const salesResult = await (isInstructor
      ? db
          .select({ totalSales: sum(courseTable.coursePrice) })
          .from(enrollments)
          .innerJoin(courseTable, eq(courseTable.id, enrollments.courseId))
          .where(eq(courseTable.instructorId, userId))
      : db
          .select({ totalSales: sum(courseTable.coursePrice) })
          .from(enrollments)
          .innerJoin(courseTable, eq(courseTable.id, enrollments.courseId)));
    const totalSalesAmount = Number(salesResult[0]?.totalSales ?? 0);

    return {
      success: true,
      data: {
        newEnrollments: Number(newEnrollmentsResult[0]?.count ?? 0),
        assignmentSubmissions: Number(submissionsResult[0]?.count ?? 0),
        completionRate,
        totalSalesAmount,
        userRole,
      },
      message: 'Metrics fetched successfully',
    };
  } catch (error) {
    console.error('Error fetching metrics:', error);
    return {
      success: false,
      data: null as any,
      message: 'Failed to fetch metrics',
    };
  }
}
