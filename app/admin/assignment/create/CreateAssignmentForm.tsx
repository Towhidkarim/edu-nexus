'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { createAssignmentAction } from '../_actions';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { TCourse } from '@/drizzle/schema';

const formSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .min(5, 'Title must be at least 5 characters'),
  description: z
    .string()
    .min(1, 'Description is required')
    .min(20, 'Description must be at least 20 characters'),
  courseId: z.string().min(1, 'Course is required'),
  dueDate: z.string().min(1, 'Due date is required'),
});

type FormValues = z.infer<typeof formSchema>;

type Props = {
  courses: (TCourse & { instructorId?: string })[];
  userRole: string;
  userId: string;
};

export function CreateAssignmentForm({ courses, userRole, userId }: Props) {
  const router = useRouter();

  // Filter courses based on role
  const availableCourses =
    userRole === 'admin'
      ? courses
      : courses.filter((c) => c.instructorId === userId);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      courseId: '',
      dueDate: '',
    },
  });

  async function onSubmit(values: FormValues) {
    try {
      const dueDate = new Date(values.dueDate);
      if (dueDate < new Date()) {
        toast.error('Due date must be in the future');
        return;
      }

      const result = await createAssignmentAction({
        title: values.title,
        description: values.description,
        courseId: values.courseId,
        dueDate,
      });

      if (!result.success) {
        throw new Error(result.error);
      }

      toast.success('Assignment created successfully!');
      router.push('/admin/assignment');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create assignment');
    }
  }

  return (
    <div className='py-10 max-w-2xl container'>
      <Card>
        <CardHeader>
          <CardTitle>Create Assignment</CardTitle>
          <CardDescription>
            Create a new assignment for your course
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
              <FormField
                control={form.control}
                name='title'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assignment Title</FormLabel>
                    <FormControl>
                      <Input
                        placeholder='e.g., Build a Todo App with Next.js'
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      A clear, concise title for the assignment
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='courseId'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Course</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='Select a course' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableCourses.length === 0 ? (
                          <SelectItem value='no-courses' disabled>
                            No courses available
                          </SelectItem>
                        ) : (
                          availableCourses.map((course) => (
                            <SelectItem key={course.id} value={course.id}>
                              {course.title}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Select the course for this assignment
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='description'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder='Detailed description of the assignment, requirements, and submission guidelines...'
                        className='min-h-40'
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Provide detailed instructions and requirements for the
                      assignment
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='dueDate'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Due Date</FormLabel>
                    <FormControl>
                      <Input type='datetime-local' {...field} />
                    </FormControl>
                    <FormDescription>
                      When the assignment is due
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className='flex gap-4 pt-4'>
                <Button
                  type='submit'
                  className='flex-1'
                  disabled={form.formState.isSubmitting}
                >
                  {form.formState.isSubmitting ? (
                    <>
                      <Loader2 className='mr-2 w-4 h-4 animate-spin' />
                      Creating...
                    </>
                  ) : (
                    'Create Assignment'
                  )}
                </Button>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => router.back()}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
