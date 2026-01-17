import { auth } from '@/auth/auth';
import { TRoles } from '@/auth/roles';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getAssignmentsAction } from './_actions';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { format } from 'date-fns';
import { Eye, Edit2, Trash2, Plus } from 'lucide-react';

export default async function AssignmentsPage() {
  const authResponse = await auth.api.getSession({ headers: await headers() });

  if (!authResponse?.user) {
    redirect('/sign-in');
  }

  // Only allow admin and instructor
  if (!['admin', 'instructor'].includes(authResponse.user.role as TRoles)) {
    redirect('/dashboard');
  }

  const result = await getAssignmentsAction();

  if (!result.success) {
    return (
      <div className='container py-10'>
        <div className='text-center'>
          <h1 className='text-3xl font-bold'>Error</h1>
          <p className='text-muted-foreground mt-2'>{result.error}</p>
        </div>
      </div>
    );
  }

  const assignments = result.data || [];

  return (
    <div className='container py-10'>
      <div className='flex items-center justify-between mb-8'>
        <div>
          <h1 className='text-3xl font-bold'>Assignments</h1>
          <p className='text-muted-foreground'>
            {authResponse.user.role === 'admin'
              ? 'Manage all assignments'
              : 'Manage your course assignments'}
          </p>
        </div>
        <Button asChild>
          <Link href='/admin/assignment/create'>
            <Plus className='mr-2 w-4 h-4' />
            Create Assignment
          </Link>
        </Button>
      </div>

      {assignments.length === 0 ? (
        <Card>
          <CardContent className='pt-8'>
            <div className='text-center'>
              <p className='text-muted-foreground mb-4'>
                No assignments yet
              </p>
              <Button asChild>
                <Link href='/admin/assignment/create'>Create First Assignment</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className='grid gap-4'>
          {assignments.map((item, index) => (
            <Card key={index}>
              <CardHeader>
                <div className='flex items-start justify-between'>
                  <div>
                    <CardTitle>{item.assignment.title}</CardTitle>
                    <CardDescription>
                      Course: {item.course?.title || 'Unknown'}
                    </CardDescription>
                  </div>
                  <div className='text-sm text-muted-foreground'>
                    Due: {format(new Date(item.assignment.dueDate), 'MMM dd, yyyy')}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className='text-sm mb-4 line-clamp-2'>
                  {item.assignment.description}
                </p>
                <div className='flex gap-2'>
                  <Button
                    variant='outline'
                    size='sm'
                    asChild
                  >
                    <Link
                      href={`/admin/assignment/view/${item.assignment.id}`}
                    >
                      <Eye className='mr-2 w-4 h-4' />
                      View Submissions
                    </Link>
                  </Button>
                  <Button
                    variant='outline'
                    size='sm'
                    disabled
                  >
                    <Edit2 className='mr-2 w-4 h-4' />
                    Edit
                  </Button>
                  <Button
                    variant='outline'
                    size='sm'
                    disabled
                  >
                    <Trash2 className='mr-2 w-4 h-4' />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
