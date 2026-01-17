import { auth } from '@/auth/auth';
import { TRoles } from '@/auth/roles';
import { CourseCard } from '@/components/layout/course/course-card';
import CourseCardAdmin from '@/components/layout/course/course-card-admin';
import { GetAllCourseInfoAdminAction } from '@/lib/actions/GetCourseInfoAction';
import { Item } from '@radix-ui/react-select';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import React from 'react';

export default async function page() {
  let courseData = await GetAllCourseInfoAdminAction();
  const authResponse = await auth.api.getSession({ headers: await headers() });
  if (!authResponse?.user) redirect('/');

  if (authResponse?.user.role === ('instructor' as TRoles))
    courseData = courseData.filter(
      (item) => item.courseInfo?.instructorId === authResponse.user.id
    );
  return (
    <section className='my-5'>
      <h1 className='text-3xl'>Courses</h1>
      <p className='text-muted-foreground'>
        A list of all courses on the platform created by you
      </p>
      {courseData.length === 0 && (
        <div className='mx-auto my-20 text-muted-foreground text-lg text-center'>
          You have not created any courses yet!
        </div>
      )}
      <div className='gap-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mx-4 my-5'>
        {courseData.map((course, index) => (
          <CourseCardAdmin key={index} courseInfo={course.courseInfo} />
        ))}
      </div>
    </section>
  );
}
