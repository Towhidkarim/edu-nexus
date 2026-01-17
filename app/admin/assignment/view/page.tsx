import { auth } from '@/auth/auth';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  getAssignmentByIdAction,
  getAssignmentSubmissionsAction,
} from '../_actions';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { SubmissionCard } from './SubmissionCard';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default async function ViewAssignmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const authResponse = await auth.api.getSession({ headers: await headers() });

  if (!authResponse?.user) {
    redirect('/sign-in');
  }

  const assignmentResult = await getAssignmentByIdAction(id);
  if (!assignmentResult.success) {
    return (
      <div className='py-10 container'>
        <div className='text-center'>
          <h1 className='font-bold text-3xl'>Error</h1>
          <p className='mt-2 text-muted-foreground'>{assignmentResult.error}</p>
          <Button asChild className='mt-4'>
            <Link href='/admin/assignment'>Back to Assignments</Link>
          </Button>
        </div>
      </div>
    );
  }

  const submissionsResult = await getAssignmentSubmissionsAction(id);
  const submissions = submissionsResult.success
    ? submissionsResult.data || []
    : [];

  const assignment = assignmentResult.data;

  return (
    <div className='py-10 container'>
      <div className='mb-8'>
        <Button variant='ghost' asChild className='mb-4'>
          <Link href='/admin/assignment'>
            <ArrowLeft className='mr-2 w-4 h-4' />
            Back to Assignments
          </Link>
        </Button>

        <Card className='mt-4'>
          <CardHeader>
            <div className='flex justify-between items-start'>
              <div>
                <CardTitle>{assignment?.assignment.title}</CardTitle>
                <CardDescription>
                  Course: {assignment?.course?.title || 'Unknown'}
                </CardDescription>
              </div>
              <div className='text-right'>
                <p className='text-muted-foreground text-sm'>
                  Due:{' '}
                  {new Date(
                    assignment?.assignment.dueDate ?? new Date()
                  ).toLocaleDateString()}
                </p>
                <p className='mt-2 font-semibold text-lg'>
                  {submissions.length} submission
                  {submissions.length !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className='bg-muted p-4 rounded'>
              <p className='text-sm whitespace-pre-wrap'>
                {assignment?.assignment.description}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className='mb-6 font-bold text-2xl'>Submissions</h2>
        {submissions.length === 0 ? (
          <Card>
            <CardContent className='pt-8'>
              <p className='text-muted-foreground text-center'>
                No submissions yet
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className='gap-4 grid'>
            {submissions.map((submission) => (
              <SubmissionCard
                key={submission.id}
                submission={submission}
                onGradeUpdate={() => {
                  // This would trigger a re-fetch in a real app
                  // For now, just a placeholder
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
