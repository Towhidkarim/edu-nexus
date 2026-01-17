'use client';

import React, { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import {
  Users,
  BookOpen,
  FileText,
  TrendingUp,
  Plus,
  Settings,
  Loader2,
  DollarSign,
} from 'lucide-react';
import {
  DashboardStats,
  GetAdminDashboardStatsAction,
  GetPlatformMetricsAction,
} from './_actions';

interface MetricsData {
  newEnrollments: number;
  assignmentSubmissions: number;
  completionRate: number;
}

export default function AdminPage() {
  const [dashboardData, setDashboardData] = useState<DashboardStats | null>(
    null
  );
  const [metricsData, setMetricsData] = useState<MetricsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [dashboardRes, metricsRes] = await Promise.all([
          GetAdminDashboardStatsAction(),
          GetPlatformMetricsAction(),
        ]);

        if (dashboardRes.success && dashboardRes.data) {
          setDashboardData(dashboardRes.data);
        }
        if (metricsRes.success && metricsRes.data) {
          setMetricsData(metricsRes.data);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);
  return (
    <section className='space-y-8 w-full'>
      {/* Header */}
      <div className='space-y-2'>
        <h1 className='font-bold text-3xl tracking-tight'>Administration</h1>
        <p className='text-muted-foreground'>
          Welcome back! Here's an overview of your platform's performance.
        </p>
      </div>

      {loading ? (
        <div className='flex justify-center items-center py-12'>
          <Loader2 className='w-8 h-8 text-muted-foreground animate-spin' />
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className='gap-4 grid md:grid-cols-2 lg:grid-cols-4'>
            <StatCard
              title='Total Users'
              value={dashboardData?.totalUsers.toLocaleString() || '0'}
              description='Active members'
              icon={<Users className='w-4 h-4' />}
              trend='+12% from last month'
              trendPositive
            />
            <StatCard
              title='Courses'
              value={dashboardData?.totalCourses.toLocaleString() || '0'}
              description='Published courses'
              icon={<BookOpen className='w-4 h-4' />}
              trend='+3 this month'
              trendPositive
            />
            <StatCard
              title='Total Sales'
              value={dashboardData?.totalSalesAmount.toLocaleString() || '0'}
              description='Active sales amount'
              icon={<DollarSign className='w-4 h-4' />}
              trend=''
              trendPositive={false}
            />
            <StatCard
              title='Enrollments'
              value={dashboardData?.totalEnrollments.toLocaleString() || '0'}
              description='Total enrollments'
              icon={<TrendingUp className='w-4 h-4' />}
              trend='+8% growth'
              trendPositive
            />
          </div>

          {/* Main Content Grid */}
          <div className='gap-6 grid lg:grid-cols-3'>
            {/* Quick Actions */}
            <Card className='lg:col-span-1'>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Manage your platform</CardDescription>
              </CardHeader>
              <CardContent className='space-y-3'>
                <Link href='/admin/course/create' className='block'>
                  <Button className='justify-start w-full' variant='outline'>
                    <Plus className='mr-2 w-4 h-4' />
                    Create New Course
                  </Button>
                </Link>
                <Link href='/admin/members' className='block'>
                  <Button className='justify-start w-full' variant='outline'>
                    <Users className='mr-2 w-4 h-4' />
                    Manage Members
                  </Button>
                </Link>
                <Link href='/admin/course' className='block'>
                  <Button className='justify-start w-full' variant='outline'>
                    <BookOpen className='mr-2 w-4 h-4' />
                    View Courses
                  </Button>
                </Link>
                <Button
                  className='justify-start w-full'
                  variant='outline'
                  disabled
                >
                  <Settings className='mr-2 w-4 h-4' />
                  Platform Settings
                </Button>
              </CardContent>
            </Card>

            {/* Recent Courses */}
            <Card className='lg:col-span-2'>
              <CardHeader>
                <CardTitle>Recent Courses</CardTitle>
                <CardDescription>
                  Latest courses added to the platform
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='space-y-4'>
                  {dashboardData && dashboardData.recentCourses.length > 0 ? (
                    dashboardData.recentCourses.map((course) => (
                      <RecentCourseItem
                        key={course.id}
                        title={course.title}
                        instructor={course.instructorName}
                        students={course.studentCount}
                        status={course.status}
                      />
                    ))
                  ) : (
                    <p className='text-muted-foreground text-sm'>
                      No courses yet
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Activity Overview */}
          <div className='gap-6 grid lg:grid-cols-2'>
            <Card>
              <CardHeader>
                <CardTitle>Platform Statistics</CardTitle>
                <CardDescription>Key metrics this month</CardDescription>
              </CardHeader>
              <CardContent>
                <div className='space-y-4'>
                  <StatItem
                    label='New Enrollments'
                    value={metricsData?.newEnrollments.toString() || '0'}
                    change='+15%'
                  />
                  <StatItem
                    label='Assignment Submissions'
                    value={metricsData?.assignmentSubmissions.toString() || '0'}
                    change='+8%'
                  />
                  <StatItem
                    label='Avg. Course Rating'
                    value='4.6/5'
                    change='+0.2'
                  />
                  <StatItem
                    label='Completion Rate'
                    value={`${metricsData?.completionRate || 0}%`}
                    change='+5%'
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Platform Health</CardTitle>
                <CardDescription>System status overview</CardDescription>
              </CardHeader>
              <CardContent>
                <div className='space-y-4'>
                  <HealthItem
                    label='API Response Time'
                    status='Healthy'
                    value='120ms'
                  />
                  <HealthItem
                    label='Database'
                    status='Healthy'
                    value='99.9% uptime'
                  />
                  <HealthItem
                    label='Storage'
                    status='Healthy'
                    value='45% used'
                  />
                  <HealthItem
                    label='User Engagement'
                    status='Healthy'
                    value='84% active'
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Top Instructors */}
          <Card>
            <CardHeader>
              <CardTitle>Top Instructors</CardTitle>
              <CardDescription>
                Best performing instructors by student count
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='gap-4 grid md:grid-cols-2 lg:grid-cols-4'>
                {dashboardData && dashboardData.topInstructors.length > 0 ? (
                  dashboardData.topInstructors.map((instructor) => (
                    <InstructorCard
                      key={instructor.id}
                      name={instructor.name}
                      courses={instructor.courseCount}
                      students={instructor.studentCount}
                    />
                  ))
                ) : (
                  <p className='col-span-full text-muted-foreground text-sm'>
                    No instructors yet
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </section>
  );
}

// Component: Stat Card
function StatCard({
  title,
  value,
  description,
  icon,
  trend,
  trendPositive,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
  trend: string;
  trendPositive: boolean;
}) {
  return (
    <Card>
      <CardHeader className='flex flex-row justify-between items-center space-y-0 pb-2'>
        <CardTitle className='font-medium text-sm'>{title}</CardTitle>
        <div className='text-muted-foreground'>{icon}</div>
      </CardHeader>
      <CardContent>
        <div className='font-bold text-2xl'>{value}</div>
        <p className='text-muted-foreground text-xs'>{description}</p>
        <p
          className={`text-xs mt-2 ${
            trendPositive ? 'text-green-600' : 'text-orange-600'
          }`}
        >
          {trend}
        </p>
      </CardContent>
    </Card>
  );
}

// Component: Recent Course Item
function RecentCourseItem({
  title,
  instructor,
  students,
  status,
}: {
  title: string;
  instructor: string;
  students: number;
  status: string;
}) {
  return (
    <div className='flex justify-between items-center p-3 border rounded-lg'>
      <div className='space-y-1'>
        <p className='font-medium text-sm'>{title}</p>
        <p className='text-muted-foreground text-xs'>{instructor}</p>
      </div>
      <div className='text-right'>
        <p className='font-medium text-sm'>{students} students</p>
        <p
          className={`text-xs ${
            status === 'Published' ? 'text-green-600' : 'text-yellow-600'
          }`}
        >
          {status}
        </p>
      </div>
    </div>
  );
}

// Component: Stat Item
function StatItem({
  label,
  value,
  change,
}: {
  label: string;
  value: string;
  change: string;
}) {
  return (
    <div className='flex justify-between items-center p-3 border rounded-lg'>
      <p className='text-muted-foreground text-sm'>{label}</p>
      <div className='text-right'>
        <p className='font-medium'>{value}</p>
        <p className='text-green-600 text-xs'>{change}</p>
      </div>
    </div>
  );
}

// Component: Health Item
function HealthItem({
  label,
  status,
  value,
}: {
  label: string;
  status: string;
  value: string;
}) {
  return (
    <div className='flex justify-between items-center p-3 border rounded-lg'>
      <div className='space-y-1'>
        <p className='font-medium text-sm'>{label}</p>
        <p className='text-muted-foreground text-xs'>{value}</p>
      </div>
      <div className='flex items-center gap-2'>
        <div className='bg-green-500 rounded-full w-2 h-2' />
        <span className='font-medium text-green-600 text-xs'>{status}</span>
      </div>
    </div>
  );
}

// Component: Instructor Card
function InstructorCard({
  name,
  courses,
  students,
}: {
  name: string;
  courses: number;
  students: number;
}) {
  return (
    <Card>
      <CardContent className='pt-6'>
        <div className='space-y-2 text-center'>
          <div className='bg-gradient-to-br from-blue-400 to-blue-600 mx-auto rounded-full w-10 h-10' />
          <p className='font-medium text-sm'>{name}</p>
          <div className='space-y-1 text-muted-foreground text-xs'>
            <p>{courses} Courses</p>
            <p>{students} Students</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
