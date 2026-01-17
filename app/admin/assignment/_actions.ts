'use server';

import { db } from '@/drizzle/db';
import {
  assignmentTable,
  assignmentSubmissionTable,
  courseTable,
  enrollments,
} from '@/drizzle/schema';
import { auth } from '@/auth/auth';
import { revalidatePath } from 'next/cache';
import { nanoid } from 'nanoid';
import { headers } from 'next/headers';
import { eq, and } from 'drizzle-orm';
import { TRoles } from '@/auth/roles';

// Create a new assignment
export async function createAssignmentAction(data: {
  title: string;
  description: string;
  courseId: string;
  dueDate: Date;
}) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      throw new Error('Unauthorized');
    }

    // Verify user is admin or instructor of the course
    const course = await db
      .select()
      .from(courseTable)
      .where(eq(courseTable.id, data.courseId))
      .limit(1);

    if (!course.length) {
      throw new Error('Course not found');
    }

    // Check if user is admin or the course instructor
    if (
      session.user.role !== 'admin' &&
      course[0].instructorId !== session.user.id
    ) {
      throw new Error('Unauthorized');
    }

    const assignmentId = nanoid(10);
    await db.insert(assignmentTable).values({
      id: assignmentId,
      title: data.title,
      description: data.description,
      courseId: data.courseId,
      dueDate: data.dueDate,
    });

    revalidatePath('/admin/assignment');
    return { success: true, data: { id: assignmentId } };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// Get all assignments (filtered by role)
export async function getAssignmentsAction() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      throw new Error('Unauthorized');
    }

    let assignments;

    if (session.user.role === 'admin') {
      // Admin sees all assignments
      assignments = await db
        .select({
          assignment: assignmentTable,
          course: courseTable,
        })
        .from(assignmentTable)
        .leftJoin(courseTable, eq(assignmentTable.courseId, courseTable.id));
    } else if (session.user.role === ('instructor' as TRoles)) {
      // Instructor sees assignments for their courses
      assignments = await db
        .select({
          assignment: assignmentTable,
          course: courseTable,
        })
        .from(assignmentTable)
        .leftJoin(courseTable, eq(assignmentTable.courseId, courseTable.id))
        .where(eq(courseTable.instructorId, session.user.id));

      console.log(assignments);
    } else {
      // Regular users shouldn't access this
      throw new Error('Unauthorized');
    }

    return { success: true, data: assignments };
  } catch (error: any) {
    console.log(error);
    return { success: false, error: error.message };
  }
}

// Get assignment by ID
export async function getAssignmentByIdAction(assignmentId: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      throw new Error('Unauthorized');
    }

    const assignment = await db
      .select({
        assignment: assignmentTable,
        course: courseTable,
      })
      .from(assignmentTable)
      .leftJoin(courseTable, eq(assignmentTable.courseId, courseTable.id))
      .where(eq(assignmentTable.id, assignmentId))
      .limit(1);

    if (!assignment.length) {
      throw new Error('Assignment not found');
    }

    // Check permissions
    const courseInstructor = assignment[0].course?.instructorId;
    if (session.user.role !== 'admin' && courseInstructor !== session.user.id) {
      throw new Error('Unauthorized');
    }

    return { success: true, data: assignment[0] };
  } catch (error: any) {
    console.log(error);
    return { success: false, error: error.message };
  }
}

// Get submissions for an assignment (instructor/admin only)
export async function getAssignmentSubmissionsAction(assignmentId: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      throw new Error('Unauthorized');
    }

    // First verify the assignment and course ownership
    const assignment = await db
      .select({
        assignment: assignmentTable,
        course: courseTable,
      })
      .from(assignmentTable)
      .leftJoin(courseTable, eq(assignmentTable.courseId, courseTable.id))
      .where(eq(assignmentTable.id, assignmentId))
      .limit(1);

    if (!assignment.length) {
      throw new Error('Assignment not found');
    }

    // Check permissions
    const courseInstructor = assignment[0].course?.instructorId;
    if (session.user.role !== 'admin' && courseInstructor !== session.user.id) {
      throw new Error('Unauthorized');
    }

    // Get all submissions
    const submissions = await db
      .select()
      .from(assignmentSubmissionTable)
      .where(eq(assignmentSubmissionTable.assignmentId, assignmentId));

    return { success: true, data: submissions };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// Get student's assignment view (enrolled courses only)
export async function getStudentAssignmentAction(assignmentId: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      throw new Error('Unauthorized');
    }

    // Get assignment and course
    const assignment = await db
      .select({
        assignment: assignmentTable,
        course: courseTable,
      })
      .from(assignmentTable)
      .leftJoin(courseTable, eq(assignmentTable.courseId, courseTable.id))
      .where(eq(assignmentTable.id, assignmentId))
      .limit(1);

    if (!assignment.length) {
      throw new Error('Assignment not found');
    }

    // Check if student is enrolled in the course
    const courseId = assignment[0].assignment.courseId;
    const enrollment = await db
      .select()
      .from(enrollments)
      .where(
        and(
          eq(enrollments.userId, session.user.id),
          eq(enrollments.courseId, courseId)
        )
      )
      .limit(1);

    if (!enrollment.length) {
      throw new Error('Not enrolled in this course');
    }

    return { success: true, data: assignment[0] };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// Update assignment
export async function updateAssignmentAction(
  assignmentId: string,
  data: {
    title?: string;
    description?: string;
    dueDate?: Date;
  }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      throw new Error('Unauthorized');
    }

    // Verify ownership
    const assignment = await db
      .select({
        assignment: assignmentTable,
        course: courseTable,
      })
      .from(assignmentTable)
      .leftJoin(courseTable, eq(assignmentTable.courseId, courseTable.id))
      .where(eq(assignmentTable.id, assignmentId))
      .limit(1);

    if (!assignment.length) {
      throw new Error('Assignment not found');
    }

    const courseInstructor = assignment[0].course?.instructorId;
    if (session.user.role !== 'admin' && courseInstructor !== session.user.id) {
      throw new Error('Unauthorized');
    }

    const updateData: any = {};
    if (data.title) updateData.title = data.title;
    if (data.description) updateData.description = data.description;
    if (data.dueDate) updateData.dueDate = data.dueDate;

    await db
      .update(assignmentTable)
      .set(updateData)
      .where(eq(assignmentTable.id, assignmentId));

    revalidatePath('/admin/assignment');
    return { success: true, data: null };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// Delete assignment
export async function deleteAssignmentAction(assignmentId: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      throw new Error('Unauthorized');
    }

    // Verify ownership
    const assignment = await db
      .select({
        assignment: assignmentTable,
        course: courseTable,
      })
      .from(assignmentTable)
      .leftJoin(courseTable, eq(assignmentTable.courseId, courseTable.id))
      .where(eq(assignmentTable.id, assignmentId))
      .limit(1);

    if (!assignment.length) {
      throw new Error('Assignment not found');
    }

    const courseInstructor = assignment[0].course?.instructorId;
    if (session.user.role !== 'admin' && courseInstructor !== session.user.id) {
      throw new Error('Unauthorized');
    }

    await db
      .delete(assignmentTable)
      .where(eq(assignmentTable.id, assignmentId));

    revalidatePath('/admin/assignment');
    return { success: true, data: null };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// Grade a submission
export async function gradeSubmissionAction(
  submissionId: string,
  data: {
    grade: number;
    feedback: string;
  }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      throw new Error('Unauthorized');
    }

    // Get the submission
    const submission = await db
      .select({
        submission: assignmentSubmissionTable,
        assignment: assignmentTable,
        course: courseTable,
      })
      .from(assignmentSubmissionTable)
      .leftJoin(
        assignmentTable,
        eq(assignmentSubmissionTable.assignmentId, assignmentTable.id)
      )
      .leftJoin(courseTable, eq(assignmentTable.courseId, courseTable.id))
      .where(eq(assignmentSubmissionTable.id, submissionId))
      .limit(1);

    if (!submission.length) {
      throw new Error('Submission not found');
    }

    // Check permissions (instructor or admin)
    const courseInstructor = submission[0].course?.instructorId;
    if (session.user.role !== 'admin' && courseInstructor !== session.user.id) {
      throw new Error('Unauthorized');
    }

    await db
      .update(assignmentSubmissionTable)
      .set({
        grade: data.grade,
        feedback: data.feedback,
      })
      .where(eq(assignmentSubmissionTable.id, submissionId));

    revalidatePath('/admin/assignment');
    return { success: true, data: null };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
