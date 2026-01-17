import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Calendar, Mail, Award, BookOpen, CheckCircle } from 'lucide-react';
import { auth } from '@/auth/auth';
import { db } from '@/drizzle/db';
import {
  courseTable,
  enrollments,
  assignmentSubmissionTable,
} from '@/drizzle/schema';
import { eq, desc } from 'drizzle-orm';
import { headers } from 'next/headers';

async function getProfileData() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session || !session.user) {
      return null;
    }

    const userId = session.user.id;

    // Get enrolled courses with course details
    const enrolledCoursesData = await db
      .select({
        enrollment: enrollments,
        course: courseTable,
      })
      .from(enrollments)
      .leftJoin(courseTable, eq(enrollments.courseId, courseTable.id))
      .where(eq(enrollments.userId, userId))
      .orderBy(desc(enrollments.enrolledAt));

    // Separate active and completed courses
    const activeCourses = enrolledCoursesData.filter(
      (e) => e.enrollment.status === 'active'
    );
    const completedCourses = enrolledCoursesData.filter(
      (e) => e.enrollment.status === 'completed'
    );

    // Get submissions for current user
    const submissions = await db
      .select()
      .from(assignmentSubmissionTable)
      .where(eq(assignmentSubmissionTable.userId, userId));

    // Calculate statistics
    const enrolledCount = activeCourses.length;
    const completedCount = completedCourses.length;

    // Calculate average grade from submissions
    const gradeSubmissions = submissions.filter((s) => s.grade !== null);
    const averageGrade =
      gradeSubmissions.length > 0
        ? Math.round(
            gradeSubmissions.reduce((sum, s) => sum + (s.grade || 0), 0) /
              gradeSubmissions.length
          )
        : 0;

    const totalLessons = submissions.length;

    return {
      user: session.user,
      enrolledCourses: activeCourses,
      completedCourses: completedCourses,
      stats: {
        enrolledCount,
        completedCount,
        totalLessons,
        averageGrade,
      },
    };
  } catch (error) {
    console.error('Error fetching profile data:', error);
    return null;
  }
}

export default async function ProfilePage() {
  const profileData = await getProfileData();

  if (!profileData) {
    return (
      <div className='space-y-6'>
        <div>
          <h1 className='font-bold text-3xl'>Profile</h1>
          <p className='text-muted-foreground'>
            Please sign in to view your profile
          </p>
        </div>
      </div>
    );
  }

  const user = profileData.user;
  const userInitials = `${user.name?.charAt(0) || 'U'}`;

  const achievements = [
    {
      id: 1,
      title: 'First Course Enrolled',
      description: 'Started your first course',
      earned: profileData.stats.enrolledCount > 0,
    },
    {
      id: 2,
      title: 'Course Completer',
      description: 'Completed a course',
      earned: profileData.stats.completedCount > 0,
    },
    {
      id: 3,
      title: 'Assignment Master',
      description: 'Submitted assignments',
      earned: profileData.stats.totalLessons > 0,
    },
    {
      id: 4,
      title: 'High Achiever',
      description: 'Maintained 80%+ average grade',
      earned: profileData.stats.averageGrade >= 80,
    },
    {
      id: 5,
      title: 'Dedicated Learner',
      description: 'Completed 5 courses',
      earned: profileData.stats.completedCount >= 5,
    },
    {
      id: 6,
      title: 'Excellence Badge',
      description: 'Perfect score on an assignment',
      earned: profileData.stats.averageGrade === 100,
    },
  ];

  const learningStats = [
    { label: 'Courses Enrolled', value: profileData.stats.enrolledCount },
    { label: 'Courses Completed', value: profileData.stats.completedCount },
    { label: 'Assignments Submitted', value: profileData.stats.totalLessons },
    { label: 'Average Grade', value: `${profileData.stats.averageGrade}%` },
  ];

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='font-bold text-3xl'>Profile</h1>
        <p className='text-muted-foreground'>
          Manage your account and track your learning progress
        </p>
      </div>

      <Tabs defaultValue='overview' className='space-y-4'>
        <TabsList>
          <TabsTrigger value='overview'>Overview</TabsTrigger>
          <TabsTrigger value='achievements'>Achievements</TabsTrigger>
          <TabsTrigger value='courses'>My Courses</TabsTrigger>
        </TabsList>

        <TabsContent value='overview' className='space-y-6'>
          {/* Profile Header */}
          <Card>
            <CardContent className='pt-6'>
              <div className='flex md:flex-row flex-col items-start md:items-center gap-6'>
                <Avatar className='w-24 h-24'>
                  <AvatarImage
                    src={user.image || undefined}
                    alt={user.name || 'User'}
                  />
                  <AvatarFallback className='font-bold text-2xl'>
                    {userInitials}
                  </AvatarFallback>
                </Avatar>
                <div className='flex-1 space-y-2'>
                  <h2 className='font-bold text-2xl'>{user.name || 'User'}</h2>
                  <div className='flex md:flex-row flex-col items-start md:items-center gap-4 text-muted-foreground text-sm'>
                    <div className='flex items-center space-x-1'>
                      <Mail className='w-4 h-4' />
                      <span>{user.email}</span>
                    </div>
                    <div className='flex items-center space-x-1'>
                      <Calendar className='w-4 h-4' />
                      <span>
                        Joined{' '}
                        {new Date(user.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                        })}
                      </span>
                    </div>
                  </div>
                  {profileData && (
                    <div className='flex gap-2 pt-2'>
                      {profileData.stats.enrolledCount > 0 && (
                        <Badge variant='secondary'>Active Learner</Badge>
                      )}
                      {profileData.stats.completedCount > 0 && (
                        <Badge>Course Completer</Badge>
                      )}
                      {profileData.stats.averageGrade >= 80 && (
                        <Badge variant='outline'>High Achiever</Badge>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Learning Statistics */}
          <div className='gap-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4'>
            {learningStats.map((stat, index) => (
              <Card key={index}>
                <CardContent className='pt-6'>
                  <div className='space-y-2'>
                    <p className='text-muted-foreground text-sm'>
                      {stat.label}
                    </p>
                    <p className='font-bold text-3xl'>{stat.value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Achievements Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Your Achievements</CardTitle>
              <CardDescription>
                Milestones you've reached so far
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='gap-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3'>
                {achievements
                  .filter((a) => a.earned)
                  .slice(0, 3)
                  .map((achievement) => (
                    <div
                      key={achievement.id}
                      className='flex items-center space-x-3 bg-yellow-50 p-3 border border-yellow-200 rounded-lg'
                    >
                      <div className='flex flex-shrink-0 justify-center items-center bg-yellow-100 rounded-full w-10 h-10'>
                        <Award className='w-5 h-5 text-yellow-600' />
                      </div>
                      <div className='min-w-0'>
                        <p className='font-medium text-sm'>
                          {achievement.title}
                        </p>
                        <p className='text-muted-foreground text-xs'>
                          {achievement.description}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
              {achievements.filter((a) => a.earned).length === 0 && (
                <div className='py-8 text-muted-foreground text-center'>
                  <p>Complete courses and assignments to earn achievements!</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Current Courses */}
          {profileData.enrolledCourses.filter((e) => e.course).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Currently Enrolled</CardTitle>
                <CardDescription>
                  {profileData.enrolledCourses.filter((e) => e.course).length}{' '}
                  active course
                  {profileData.enrolledCourses.filter((e) => e.course)
                    .length !== 1
                    ? 's'
                    : ''}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='space-y-3'>
                  {profileData.enrolledCourses
                    .filter((e) => e.course)
                    .slice(0, 3)
                    .map((enrollment) => (
                      <div
                        key={enrollment.course!.id}
                        className='flex items-center space-x-4 hover:bg-muted/50 p-4 border rounded-lg transition'
                      >
                        <BookOpen className='flex-shrink-0 w-8 h-8 text-primary' />
                        <div className='flex-1 min-w-0'>
                          <h4 className='font-medium truncate'>
                            {enrollment.course!.title}
                          </h4>
                          <p className='text-muted-foreground text-sm'>
                            {enrollment
                              .course!.difficultyLevel.charAt(0)
                              .toUpperCase() +
                              enrollment.course!.difficultyLevel.slice(1)}{' '}
                            •{' '}
                            {enrollment
                              .course!.courseLanguage.charAt(0)
                              .toUpperCase() +
                              enrollment.course!.courseLanguage.slice(1)}
                          </p>
                        </div>
                        <Badge variant='outline'>In Progress</Badge>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value='achievements' className='space-y-6'>
          <Card>
            <CardHeader>
              <CardTitle>All Achievements</CardTitle>
              <CardDescription>
                Track your learning milestones and accomplishments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='gap-4 grid md:grid-cols-2 lg:grid-cols-3'>
                {achievements.map((achievement) => (
                  <div
                    key={achievement.id}
                    className={`p-4 border rounded-lg transition ${
                      achievement.earned
                        ? 'bg-yellow-50 border-yellow-200'
                        : 'bg-muted/50'
                    }`}
                  >
                    <div className='flex items-start space-x-3'>
                      <div
                        className={`flex items-center justify-center w-12 h-12 rounded-full flex-shrink-0 ${
                          achievement.earned ? 'bg-yellow-100' : 'bg-muted'
                        }`}
                      >
                        <Award
                          className={`h-6 w-6 ${
                            achievement.earned
                              ? 'text-yellow-600'
                              : 'text-muted-foreground'
                          }`}
                        />
                      </div>
                      <div className='flex-1 min-w-0'>
                        <h4 className='font-medium'>{achievement.title}</h4>
                        <p className='text-muted-foreground text-sm'>
                          {achievement.description}
                        </p>
                        {achievement.earned && (
                          <Badge variant='secondary' className='mt-2'>
                            Earned
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value='courses' className='space-y-6'>
          {/* Active Courses */}
          {profileData.enrolledCourses.filter((e) => e.course).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Active Courses</CardTitle>
                <CardDescription>
                  {profileData.enrolledCourses.filter((e) => e.course).length}{' '}
                  course
                  {profileData.enrolledCourses.filter((e) => e.course)
                    .length !== 1
                    ? 's'
                    : ''}{' '}
                  in progress
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='space-y-3'>
                  {profileData.enrolledCourses
                    .filter((e) => e.course)
                    .map((enrollment) => (
                      <div
                        key={enrollment.course!.id}
                        className='hover:bg-muted/50 p-4 border rounded-lg transition'
                      >
                        <div className='flex justify-between items-start gap-4'>
                          <div className='flex-1 min-w-0'>
                            <h4 className='font-semibold truncate'>
                              {enrollment.course!.title}
                            </h4>
                            <p className='mt-1 text-muted-foreground text-sm'>
                              {enrollment.course!.description?.substring(
                                0,
                                100
                              )}
                              {enrollment.course!.description?.length! > 100
                                ? '...'
                                : ''}
                            </p>
                            <div className='flex flex-wrap gap-2 mt-2'>
                              <Badge variant='outline' className='text-xs'>
                                {enrollment
                                  .course!.difficultyLevel.charAt(0)
                                  .toUpperCase() +
                                  enrollment.course!.difficultyLevel.slice(1)}
                              </Badge>
                              <Badge variant='outline' className='text-xs'>
                                {enrollment
                                  .course!.courseLanguage.charAt(0)
                                  .toUpperCase() +
                                  enrollment.course!.courseLanguage.slice(1)}
                              </Badge>
                            </div>
                          </div>
                          <Badge className='flex-shrink-0'>Active</Badge>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Completed Courses */}
          {profileData.completedCourses.filter((e) => e.course).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Completed Courses</CardTitle>
                <CardDescription>
                  {profileData.completedCourses.filter((e) => e.course).length}{' '}
                  course
                  {profileData.completedCourses.filter((e) => e.course)
                    .length !== 1
                    ? 's'
                    : ''}{' '}
                  finished
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='space-y-3'>
                  {profileData.completedCourses
                    .filter((e) => e.course)
                    .map((enrollment) => (
                      <div
                        key={enrollment.course!.id}
                        className='bg-green-50 p-4 border border-green-200 rounded-lg'
                      >
                        <div className='flex justify-between items-start gap-4'>
                          <div className='flex-1 min-w-0'>
                            <div className='flex items-center gap-2'>
                              <h4 className='font-semibold truncate'>
                                {enrollment.course!.title}
                              </h4>
                              <CheckCircle className='flex-shrink-0 w-5 h-5 text-green-600' />
                            </div>
                            <p className='mt-1 text-muted-foreground text-sm'>
                              {enrollment.course!.description?.substring(
                                0,
                                100
                              )}
                              {enrollment.course!.description?.length! > 100
                                ? '...'
                                : ''}
                            </p>
                            <div className='flex flex-wrap gap-2 mt-2'>
                              <Badge variant='outline' className='text-xs'>
                                {enrollment
                                  .course!.difficultyLevel.charAt(0)
                                  .toUpperCase() +
                                  enrollment.course!.difficultyLevel.slice(1)}
                              </Badge>
                              <Badge variant='outline' className='text-xs'>
                                {enrollment
                                  .course!.courseLanguage.charAt(0)
                                  .toUpperCase() +
                                  enrollment.course!.courseLanguage.slice(1)}
                              </Badge>
                            </div>
                          </div>
                          <Badge className='flex-shrink-0' variant='secondary'>
                            Completed
                          </Badge>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}

          {profileData.enrolledCourses.filter((e) => e.course).length === 0 &&
            profileData.completedCourses.filter((e) => e.course).length ===
              0 && (
              <Card>
                <CardContent className='pt-6'>
                  <div className='py-8 text-center'>
                    <BookOpen className='opacity-50 mx-auto mb-4 w-12 h-12 text-muted-foreground' />
                    <p className='font-medium text-muted-foreground'>
                      You haven't enrolled in any courses yet
                    </p>
                    <p className='mt-1 text-muted-foreground text-sm'>
                      Explore our course catalog to get started
                    </p>
                    <Button className='mt-4'>Browse Courses</Button>
                  </div>
                </CardContent>
              </Card>
            )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
