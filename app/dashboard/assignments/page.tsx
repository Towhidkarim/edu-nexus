import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { auth } from '@/auth/auth';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from '@/drizzle/db';
import {
  assignmentTable,
  courseTable,
  enrollments,
  TAssignments,
  TCourse,
} from '@/drizzle/schema';
import { eq, inArray } from 'drizzle-orm';
import Link from 'next/link';
import { format } from 'date-fns';
import { ChevronRight } from 'lucide-react';

export default async function AssignmentsPage() {
  const authResponse = await auth.api.getSession({ headers: await headers() });

  if (!authResponse?.user) {
    redirect('/sign-in');
  }

  // Get all courses the student is enrolled in
  const enrolledCourses = await db
    .select({ courseId: enrollments.courseId })
    .from(enrollments)
    .where(eq(enrollments.userId, authResponse.user.id));

  const courseIds = enrolledCourses.map((e) => e.courseId);
  let assignments = [];
  assignments = await db
    .select({
      assignment: assignmentTable,
      course: courseTable,
    })
    .from(assignmentTable)
    .leftJoin(courseTable, eq(assignmentTable.courseId, courseTable.id))
    .where(inArray(assignmentTable.courseId, courseIds))
    .orderBy(assignmentTable.dueDate);

  return (
    <div className='space-y-8 mx-auto py-10 container'>
      <div>
        <h1 className='font-bold text-3xl'>Assignments</h1>
        <p className='text-muted-foreground'>
          View and submit assignments from your enrolled courses
        </p>
      </div>

      {assignments.length === 0 ? (
        <Card>
          <CardContent className='pt-8'>
            <div className='text-center'>
              <p className='mb-4 text-muted-foreground'>
                No assignments available in your enrolled courses
              </p>
              <Button asChild>
                <Link href='/all-courses'>Browse Courses</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className='gap-4 grid grid-cols-1'>
          {assignments?.map((item, index) => {
            const dueDate = new Date(item.assignment.dueDate);
            const now = new Date();
            const isOverdue = now > dueDate;

            return (
              <Card key={index} className='hover:shadow-lg transition-shadow'>
                <CardHeader>
                  <div className='flex justify-between items-start'>
                    <div className='flex-1'>
                      <CardTitle className='text-xl'>
                        {item.assignment.title}
                      </CardTitle>
                      <CardDescription>
                        {item.course?.title || 'Unknown Course'}
                      </CardDescription>
                    </div>
                    <div className='ml-4 text-right'>
                      <p className='font-semibold text-sm'>
                        Due: {format(dueDate, 'MMM dd, yyyy')}
                      </p>
                      {isOverdue && (
                        <p className='mt-1 font-semibold text-red-600 text-xs'>
                          Overdue
                        </p>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className='mb-4 text-muted-foreground text-sm line-clamp-2'>
                    {item.assignment.description}
                  </p>
                  <Button asChild className='w-full'>
                    <Link href={`/dashboard/assignments/${item.assignment.id}`}>
                      View & Submit
                      <ChevronRight className='ml-2 w-4 h-4' />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
