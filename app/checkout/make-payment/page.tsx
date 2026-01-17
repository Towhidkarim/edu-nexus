import { auth } from '@/auth/auth';
import NavBar from '@/components/layout/Navbar';
import { ROUTES } from '@/lib/constants';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import React from 'react';
import CheckoutPage from './CheckoutPage';
import { GetCourseInfoByIdAction } from '@/lib/actions/GetCourseInfoByIdAction';

export default async function MakePaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const courseId = Array.isArray(params.courseId)
    ? params.courseId[0]
    : params.courseId;

  if (!courseId) redirect('/');

  const authResponse = await auth.api.getSession({ headers: await headers() });
  if (!authResponse?.user) redirect(ROUTES.signIn);

  const course = await GetCourseInfoByIdAction(courseId as string);
  if (!course) redirect('/all-courses');

  return (
    <main className='bg-gradient-to-b from-slate-50 to-slate-100 mt-20 min-h-screen'>
      <NavBar />
      <div className='mx-auto px-4 sm:px-6 lg:px-8 py-8 max-w-6xl'>
        <div className='mb-8'>
          <h1 className='font-bold text-gray-900 text-3xl'>
            Complete Your Purchase
          </h1>
          <p className='mt-2 text-gray-600'>
            Secure payment processing by Stripe
          </p>
        </div>

        <div className='gap-8 grid lg:grid-cols-3'>
          {/* Course Summary Card */}
          <div className='lg:col-span-2'>
            <CheckoutPage
              amountUSD={course.coursePrice}
              courseId={courseId as string}
              courseName={course.title}
            />
          </div>

          {/* Order Summary Sidebar */}
          <div className='space-y-6'>
            <div className='top-20 sticky space-y-6 bg-white shadow-sm p-6 border border-gray-200 rounded-xl'>
              <div>
                <h3 className='font-semibold text-gray-900 text-lg'>
                  Order Summary
                </h3>
              </div>

              <div className='space-y-4 pt-4 border-gray-200 border-t'>
                {course.thumbnailUrl && (
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className='rounded-lg w-full h-32 object-cover'
                  />
                )}

                <div>
                  <h4 className='font-semibold text-gray-900'>
                    {course.title}
                  </h4>
                  {course.subTitle && (
                    <p className='mt-1 text-gray-600 text-sm'>
                      {course.subTitle}
                    </p>
                  )}
                </div>

                <div className='space-y-2 pt-4 border-gray-200 border-t text-sm'>
                  <div className='flex justify-between'>
                    <span className='text-gray-600'>Course Price</span>
                    <span className='font-medium text-gray-900'>
                      ${course.coursePrice.toFixed(2)}
                    </span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-gray-600'>Duration</span>
                    <span className='font-medium text-gray-900'>
                      {course.courseDuration}
                    </span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-gray-600'>Level</span>
                    <span className='inline-block bg-blue-100 px-3 py-1 rounded-full font-medium text-blue-800 text-xs capitalize'>
                      {course.difficultyLevel}
                    </span>
                  </div>
                </div>

                <div className='space-y-2 pt-4 border-gray-200 border-t'>
                  <div className='flex justify-between'>
                    <span className='font-semibold text-gray-900'>
                      Total Amount
                    </span>
                    <span className='font-bold text-blue-600 text-2xl'>
                      ${course.coursePrice.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className='bg-blue-50 p-3 rounded-lg text-blue-800 text-xs'>
                  ✓ After successful payment, you'll have instant access to all
                  course materials
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
