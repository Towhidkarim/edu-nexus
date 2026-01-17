import { auth } from '@/auth/auth';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getStudentAssignmentAction } from '@/app/admin/assignment/_actions';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AssignmentSubmissionForm } from '../AssignmentSubmissionForm';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';

export default async function AssignmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const authResponse = await auth.api.getSession({ headers: await headers() });

  if (!authResponse?.user) {
    redirect('/sign-in');
  }

  const result = await getStudentAssignmentAction(id);

  if (!result.success) {
    return (
      <div className='py-10 container'>
        <div className='text-center'>
          <h1 className='font-bold text-3xl'>Error</h1>
          <p className='mt-2 mb-4 text-muted-foreground'>{result.error}</p>
          <Button asChild>
            <Link href='/dashboard/assignments'>
              <ArrowLeft className='mr-2 w-4 h-4' />
              Back to Assignments
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const assignment = result.data?.assignment;
  const dueDate = new Date(assignment?.dueDate ?? new Date());
  const now = new Date();
  const isOverdue = now > dueDate;

  return (
    <div className='py-10 container'>
      <Button variant='ghost' asChild className='mb-6'>
        <Link href='/dashboard/assignments'>
          <ArrowLeft className='mr-2 w-4 h-4' />
          Back to Assignments
        </Link>
      </Button>

      <div className='gap-6 grid grid-cols-1 lg:grid-cols-3'>
        {/* Assignment Details */}
        <div className='lg:col-span-2'>
          <Card>
            <CardHeader>
              <CardTitle className='text-3xl'>{assignment?.title}</CardTitle>
              <CardDescription>
                From: {result.data?.course?.title || 'Unknown Course'}
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-6'>
              {/* Due Date Status */}
              <div className='bg-yellow-50 p-4 border-l-4 border-l-yellow-500 rounded'>
                <p className='font-semibold text-yellow-900 text-sm'>
                  Due Date
                </p>
                <p className='font-bold text-yellow-900 text-lg'>
                  {format(dueDate, 'MMMM dd, yyyy HH:mm')}
                </p>
                {isOverdue && (
                  <p className='mt-1 text-yellow-700 text-sm'>
                    ⚠️ This assignment is overdue
                  </p>
                )}
              </div>

              {/* Assignment Description */}
              <div>
                <h3 className='mb-3 font-semibold text-lg'>Description</h3>
                <div className='bg-muted p-4 rounded text-sm break-words leading-relaxed whitespace-pre-wrap'>
                  {assignment?.description}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Submission Form */}
        <div className='lg:col-span-1'>
          <AssignmentSubmissionForm
            assignmentId={assignment?.id ?? ''}
            assignmentTitle={assignment?.title ?? ''}
          />
        </div>
      </div>
    </div>
  );
}
