import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  BookOpen,
  Clock,
  Award,
  TrendingUp,
  Calendar,
  PlayCircle,
} from 'lucide-react';
import Link from 'next/link';
import { getDashboardData, getContinueLearningCourses } from './_actions';

export default async function DashboardPage() {
  const dashboardData = await getDashboardData();
  const continueCourses = await getContinueLearningCourses();

  const {
    user,
    stats,
    upcomingAssignments,
    enrolledCourses,
    completedCourses,
  } = dashboardData;

  const getUrgencyColor = (dueDate: Date) => {
    const now = new Date();
    const daysUntilDue = Math.ceil(
      (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysUntilDue <= 2) return { bg: 'bg-red-100', icon: 'text-red-600' };
    if (daysUntilDue <= 5)
      return { bg: 'bg-yellow-100', icon: 'text-yellow-600' };
    return { bg: 'bg-blue-100', icon: 'text-blue-600' };
  };

  const getUrgencyBadge = (dueDate: Date) => {
    const now = new Date();
    const daysUntilDue = Math.ceil(
      (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysUntilDue <= 2) return 'destructive';
    if (daysUntilDue <= 5) return 'secondary';
    return 'outline';
  };

  const getDaysText = (dueDate: Date) => {
    const now = new Date();
    const daysUntilDue = Math.ceil(
      (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysUntilDue === 0) return 'Due today';
    if (daysUntilDue === 1) return 'Due tomorrow';
    return `Due in ${daysUntilDue} days`;
  };

  return (
    <div className='flex flex-col gap-5'>
      <div>
        <h1 className='font-bold text-3xl'>
          Welcome back, {user?.name || 'Student'}!
        </h1>
        <p className='text-muted-foreground'>
          Here's what's happening with your learning journey.
        </p>
      </div>

      {/* Stats Cards */}
      <div className='gap-4 grid md:grid-cols-2 lg:grid-cols-4'>
        <Card>
          <CardHeader className='flex flex-row justify-between items-center space-y-0 pb-2'>
            <CardTitle className='font-medium text-sm'>
              Enrolled Courses
            </CardTitle>
            <BookOpen className='w-4 h-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='font-bold text-2xl'>{stats.enrolledCount}</div>
            <p className='text-muted-foreground text-xs'>Active courses</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='flex flex-row justify-between items-center space-y-0 pb-2'>
            <CardTitle className='font-medium text-sm'>
              Completed Courses
            </CardTitle>
            <Award className='w-4 h-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='font-bold text-2xl'>{stats.completedCount}</div>
            <p className='text-muted-foreground text-xs'>Finished</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='flex flex-row justify-between items-center space-y-0 pb-2'>
            <CardTitle className='font-medium text-sm'>Submissions</CardTitle>
            <Clock className='w-4 h-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='font-bold text-2xl'>{stats.totalLessons}</div>
            <p className='text-muted-foreground text-xs'>Total submissions</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='flex flex-row justify-between items-center space-y-0 pb-2'>
            <CardTitle className='font-medium text-sm'>Average Grade</CardTitle>
            <TrendingUp className='w-4 h-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='font-bold text-2xl'>{stats.averageGrade}%</div>
            <p className='text-muted-foreground text-xs'>Overall performance</p>
          </CardContent>
        </Card>
      </div>

      <div className='gap-6 grid md:grid-cols-2'>
        {/* Current Courses */}
        <Card>
          <CardHeader>
            <CardTitle>Continue Learning</CardTitle>
            <CardDescription>Pick up where you left off</CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            {continueCourses && continueCourses.length > 0 ? (
              continueCourses.map((item) => (
                <div key={item.course?.id} className='space-y-2'>
                  <div className='flex justify-between items-center'>
                    <h4 className='font-medium'>{item.course?.title}</h4>
                    <Badge variant='secondary'>In Progress</Badge>
                  </div>
                  <p className='text-muted-foreground text-sm line-clamp-2'>
                    {item.course?.description}
                  </p>
                  <Button asChild size='sm' className='w-full'>
                    <Link href={`/dashboard/my-courses/${item.course?.id}`}>
                      <PlayCircle className='mr-2 w-4 h-4' />
                      Continue Learning
                    </Link>
                  </Button>
                </div>
              ))
            ) : (
              <div className='py-6 text-center'>
                <p className='text-muted-foreground'>
                  No courses in progress yet
                </p>
                <Button asChild variant='outline' className='mt-2'>
                  <Link href='/all-courses'>Browse Courses</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Assignments */}
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Assignments</CardTitle>
            <CardDescription>Don't miss these deadlines</CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            {upcomingAssignments && upcomingAssignments.length > 0 ? (
              upcomingAssignments.map((item) => {
                const colors = getUrgencyColor(item.assignment!.dueDate);
                const badgeVariant = getUrgencyBadge(item.assignment!.dueDate);
                const daysText = getDaysText(item.assignment!.dueDate);

                return (
                  <div
                    key={item.assignment?.id}
                    className='flex items-center space-x-4'
                  >
                    <div
                      className={`flex justify-center items-center ${colors.bg} rounded-full w-10 h-10`}
                    >
                      <Calendar className={`w-5 h-5 ${colors.icon}`} />
                    </div>
                    <div className='flex-1 space-y-1'>
                      <p className='font-medium'>{item.assignment?.title}</p>
                      <p className='text-muted-foreground text-sm'>
                        {daysText}
                      </p>
                    </div>
                    <Badge variant={badgeVariant as any}>
                      {daysText.includes('today')
                        ? 'Today'
                        : daysText.includes('tomorrow')
                        ? 'Tomorrow'
                        : 'Pending'}
                    </Badge>
                  </div>
                );
              })
            ) : (
              <div className='py-6 text-center'>
                <p className='text-muted-foreground'>No upcoming assignments</p>
              </div>
            )}

            {upcomingAssignments && upcomingAssignments.length > 0 && (
              <Button
                asChild
                variant='outline'
                className='bg-transparent w-full'
              >
                <Link href='/dashboard/assignments'>View All Assignments</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Your Learning Overview</CardTitle>
          <CardDescription>Summary of your education progress</CardDescription>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            {enrolledCourses && enrolledCourses.length > 0 ? (
              <>
                <div className='flex items-center space-x-4'>
                  <div className='bg-blue-500 rounded-full w-2 h-2'></div>
                  <div className='flex-1'>
                    <p className='font-medium'>
                      {enrolledCourses.length} active course
                      {enrolledCourses.length !== 1 ? 's' : ''} in progress
                    </p>
                    <p className='text-muted-foreground text-sm'>
                      Keep learning and make progress
                    </p>
                  </div>
                </div>
                {completedCourses && completedCourses.length > 0 && (
                  <div className='flex items-center space-x-4'>
                    <div className='bg-green-500 rounded-full w-2 h-2'></div>
                    <div className='flex-1'>
                      <p className='font-medium'>
                        {completedCourses.length} course
                        {completedCourses.length !== 1 ? 's' : ''} completed
                      </p>
                      <p className='text-muted-foreground text-sm'>
                        Great job finishing your courses!
                      </p>
                    </div>
                  </div>
                )}
                {stats.totalLessons > 0 && (
                  <div className='flex items-center space-x-4'>
                    <div className='bg-purple-500 rounded-full w-2 h-2'></div>
                    <div className='flex-1'>
                      <p className='font-medium'>
                        {stats.totalLessons} assignment submission
                        {stats.totalLessons !== 1 ? 's' : ''}
                      </p>
                      <p className='text-muted-foreground text-sm'>
                        You're actively submitting assignments
                      </p>
                    </div>
                  </div>
                )}
                {stats.averageGrade > 0 && (
                  <div className='flex items-center space-x-4'>
                    <div className='bg-orange-500 rounded-full w-2 h-2'></div>
                    <div className='flex-1'>
                      <p className='font-medium'>
                        Average grade: {stats.averageGrade}%
                      </p>
                      <p className='text-muted-foreground text-sm'>
                        Keep up the excellent work!
                      </p>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className='py-6 text-center'>
                <p className='text-muted-foreground'>
                  You haven't enrolled in any courses yet
                </p>
                <Button asChild variant='outline' className='mt-2'>
                  <Link href='/all-courses'>Browse Courses</Link>
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
