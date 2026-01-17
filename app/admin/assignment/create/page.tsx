import { auth } from '@/auth/auth';
import { TRoles } from '@/auth/roles';
import GetAllCourseInfoAction from '@/lib/actions/GetCourseInfoAction';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { CreateAssignmentForm } from './CreateAssignmentForm';

export default async function CreateAssignmentPage() {
  const authResponse = await auth.api.getSession({ headers: await headers() });

  if (!authResponse?.user) {
    redirect('/sign-in');
  }

  // Only allow admin and instructor
  if (!['admin', 'instructor'].includes(authResponse.user.role as TRoles)) {
    redirect('/dashboard');
  }

  const courses = await GetAllCourseInfoAction();

  return (
    <CreateAssignmentForm
      courses={courses}
      userRole={authResponse.user.role as TRoles}
      userId={authResponse.user.id}
    />
  );
}
