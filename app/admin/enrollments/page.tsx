import { auth } from '@/auth/auth';
import { TRoles } from '@/auth/roles';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { db } from '@/drizzle/db';
import {
  accountsTable,
  courseTable,
  enrollments,
  userTable,
} from '@/drizzle/schema';
import { desc, eq } from 'drizzle-orm';
import { headers } from 'next/headers';

export default async function page() {
  const session = await auth.api.getSession({ headers: await headers() });
  let enrollmentData = await db
    .select({
      userName: userTable.name,
      courseName: courseTable.title,
      amountPaid: courseTable.coursePrice,
      enrollmentDate: enrollments.enrolledAt,
      status: enrollments.status,
      userRole: userTable.role,
      userID: userTable.id,
    })
    .from(enrollments)
    .leftJoin(userTable, eq(userTable.id, enrollments.userId))
    .leftJoin(courseTable, eq(courseTable.id, enrollments.courseId))
    .orderBy(desc(enrollments.enrolledAt));

  if (session?.user.role === ('instructor' as TRoles))
    enrollmentData = enrollmentData.filter(
      (item) => item.userID === session.user.id
    );
  return (
    <div className='my-20'>
      {enrollmentData.length === 0 && (
        <div className='mx-auto my-5 text-muted-foreground text-lg text-center'>
          You have no enrollments yet
        </div>
      )}
      <Table>
        <TableCaption>A list of your enrollments.</TableCaption>
        <TableHeader className=''>
          <TableRow className='text-lg'>
            <TableHead className='w-[200px]'>User Name</TableHead>
            <TableHead>Course Name</TableHead>
            <TableHead>Amount Paid</TableHead>
            <TableHead className='text-right'>Enrolled At</TableHead>
            <TableHead className='text-right'>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {enrollmentData.map((item, index) => (
            <TableRow key={index}>
              <TableCell className='font-medium'>{item.userName}</TableCell>
              <TableCell>{item.courseName}</TableCell>
              <TableCell>
                {' '}
                <b>
                  {' '}
                  {item.amountPaid === 0 ? 'FREE' : `${item.amountPaid}$`}
                </b>{' '}
              </TableCell>
              <TableCell className='text-right'>
                {new Date(item.enrollmentDate ?? new Date()).toLocaleString(
                  'en-Us'
                )}
              </TableCell>
              <TableCell className='text-right'>{item.status} </TableCell>
              {/* <TableCell className='text-right'>$250.00</TableCell> */}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
