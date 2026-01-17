'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { TCourseInsertSchema } from '@/drizzle/schema';
import { COURSE_CATEGORIES, COURSE_LEVELS } from '@/lib/constants';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Save, Eye, ArrowLeft, Loader2, Trash2, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import z from 'zod';
import { useMutation } from '@tanstack/react-query';
import { CreateCourseAction } from '@/app/admin/course/create/_actions';
import { toast } from 'sonner';
import { CldUploadWidget } from 'next-cloudinary';
import Image from 'next/image';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

function CoursePreviewCard({
  data,
}: {
  data: {
    title: string;
    subTitle?: string;
    description: string;
    thumbnailUrl?: string;
    courseCategory: string;
    difficultyLevel: string;
    courseDuration: string;
    courseLanguage: string;
    prerequisites?: string;
    coursePrice: number;
  };
}) {
  return (
    <div className='mx-auto w-full max-w-md'>
      <Card className='hover:shadow-lg overflow-hidden transition-shadow'>
        {/* Thumbnail */}
        {data.thumbnailUrl && (
          <div className='relative bg-muted w-full h-40'>
            <Image
              src={data.thumbnailUrl}
              alt={data.title}
              fill
              className='object-cover'
            />
          </div>
        )}

        <CardContent className='space-y-3 p-4'>
          {/* Title */}
          <div>
            <h3 className='font-bold text-lg line-clamp-2'>{data.title}</h3>
            {data.subTitle && (
              <p className='text-muted-foreground text-sm line-clamp-1'>
                {data.subTitle}
              </p>
            )}
          </div>

          {/* Description */}
          <p className='text-muted-foreground text-sm line-clamp-2'>
            {data.description}
          </p>

          {/* Metadata */}
          <div className='gap-2 grid grid-cols-2 pt-2 text-xs'>
            <div className='flex items-center gap-1'>
              <span className='font-semibold'>Category:</span>
              <span className='text-muted-foreground capitalize'>
                {data.courseCategory.replace(/_/g, ' ')}
              </span>
            </div>
            <div className='flex items-center gap-1'>
              <span className='font-semibold'>Level:</span>
              <span className='text-muted-foreground capitalize'>
                {data.difficultyLevel}
              </span>
            </div>
            <div className='flex items-center gap-1'>
              <span className='font-semibold'>Duration:</span>
              <span className='text-muted-foreground'>
                {data.courseDuration}
              </span>
            </div>
            <div className='flex items-center gap-1'>
              <span className='font-semibold'>Language:</span>
              <span className='text-muted-foreground capitalize'>
                {data.courseLanguage}
              </span>
            </div>
          </div>

          {/* Prerequisites */}
          {data.prerequisites && (
            <div className='pt-2 border-t'>
              <p className='mb-1 font-semibold text-xs'>Prerequisites:</p>
              <p className='text-muted-foreground text-xs line-clamp-3'>
                {data.prerequisites}
              </p>
            </div>
          )}

          {/* Price and CTA */}
          <div className='flex justify-between items-center pt-3 border-t'>
            <div>
              <p className='font-bold text-2xl'>
                ${data.coursePrice}
                <span className='ml-1 font-normal text-muted-foreground text-xs'>
                  {data.coursePrice === 0 ? '(Free)' : ''}
                </span>
              </p>
            </div>
            <Button className='h-8 text-xs'>Enroll Now</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function CreateCourseForm() {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const formSchema = z.object({
    title: z.string().min(1, 'Title is required'),
    subTitle: z.string().optional(),
    description: z.string(),
    thumbnailUrl: z.string().url('Invalid URL').optional(),
    courseCategory: z.enum([
      'web_development',
      'cse_fundamentals',
      'mobile_development',
      'design',
      'data_science',
      'other',
    ]),
    difficultyLevel: z.enum(['beginner', 'intermediate', 'expert']),
    courseDuration: z.string().min(1, 'Duration is required'),
    courseLanguage: z.enum(['english', 'bangla']),
    prerequisites: z.string().optional(),
    coursePrice: z.number(),
    status: z.enum(['unpublished', 'published']),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      subTitle: '',
      description: '',
      thumbnailUrl: '',
      courseCategory: 'other',
      difficultyLevel: 'beginner',
      courseDuration: '',
      courseLanguage: 'english',
      prerequisites: '',
      coursePrice: 0,
      status: 'unpublished',
    },
  });

  const { mutateAsync: createCourse, isPending } = useMutation({
    mutationFn: CreateCourseAction,
    onSuccess: () => {
      toast.success('Course created successfully');
      // methods.reset(); // Reset form after successful creation
      // You might want to navigate to the courses list here
    },
    onError: (error: Error) => {
      toast.error('Failed to create course: ' + error.message);
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    console.log(values);
    try {
      const res = await createCourse({
        ...values,
        id: '',
        instructorId: '',
      });
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <div className='space-y-6 py-10'>
      {/* Header */}
      <div className='flex justify-between items-center'>
        <div className='flex items-center space-x-4'>
          <div>
            <h1 className='font-bold text-3xl'>Create New Course</h1>
            <p className='text-muted-foreground'>
              Build an engaging learning experience for your students
            </p>
          </div>
        </div>
        <div className='flex items-center space-x-2'>
          <Button variant='outline' onClick={() => setIsPreviewOpen(true)}>
            <Eye className='mr-2 w-4 h-4' />
            Preview
          </Button>
          {/* <Button
            variant='outline'

            // onClick={() => {
            //   form.setValue('status', 'unpublished');
            //   form.handleSubmit(onSubmit)();
            // }}
          >
            <Save className='mr-2 w-4 h-4' />
            Save Draft
          </Button> */}
          <Button
            type='button'
            disabled={isPending}
            onClick={form.handleSubmit((data) => {
              form.handleSubmit(onSubmit)();
            })}
          >
            {isPending && <Loader2 className='animate-spin' />}
            Publish Course
          </Button>
        </div>
      </div>

      {/* Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className='max-w-2xl max-h-[80vh] overflow-y-auto'>
          <DialogHeader>
            <DialogTitle>Course Preview</DialogTitle>
            <DialogDescription>
              This is how your course will appear to students
            </DialogDescription>
          </DialogHeader>
          <div className='py-4'>
            <CoursePreviewCard data={form.getValues()} />
          </div>
        </DialogContent>
      </Dialog>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className='space-y-6'
          id='course-form'
        >
          <div className='space-y-6 mx-auto max-w-3xl'>
            <Card>
              <CardHeader>
                <CardTitle>Course Details</CardTitle>
                <CardDescription>
                  Provide the basic information about your course
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-4'>
                {/* Title */}
                <FormField
                  control={form.control}
                  name='title'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Course Title *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder='e.g., Complete Web Development Bootcamp'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Subtitle */}
                <FormField
                  control={form.control}
                  name='subTitle'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Course Subtitle</FormLabel>
                      <FormControl>
                        <Input
                          placeholder='A brief, engaging description of your course'
                          {...field}
                          value={String(field.value)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Description */}
                <FormField
                  control={form.control}
                  name='description'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Course Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder='Describe what students will learn in this course...'
                          className='min-h-32'
                          {...field}
                          value={String(field.value)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Category & Level */}
                <div className='gap-4 grid md:grid-cols-2'>
                  <FormField
                    control={form.control}
                    name='courseCategory'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={String(field.value)}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Select category' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {COURSE_CATEGORIES.map((category) => (
                              <SelectItem key={category} value={category}>
                                {category}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='difficultyLevel'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Difficulty Level</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={String(field.value)}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Select level' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {COURSE_LEVELS.map((level) => (
                              <SelectItem key={level} value={level}>
                                {level}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Duration & Language */}
                <div className='gap-4 grid md:grid-cols-2'>
                  <FormField
                    control={form.control}
                    name='courseDuration'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Course Duration *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder='e.g., 8 weeks, 40 hours'
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='courseLanguage'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Language</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={String(field.value)}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Select language' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value='english'>English</SelectItem>
                            <SelectItem value='bangla'>Bangla</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Prerequisites */}
                <FormField
                  control={form.control}
                  name='prerequisites'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Prerequisites</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder='List any prerequisites for this course'
                          {...field}
                          value={String(field.value)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Thumbnail */}
                <FormField
                  control={form.control}
                  name='thumbnailUrl'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Course Thumbnail</FormLabel>
                      <div className='space-y-3'>
                        <CldUploadWidget
                          uploadPreset='edu-nexus'
                          onSuccess={(result: any) => {
                            const url = result.info.secure_url;
                            field.onChange(url);
                            toast.success('Image uploaded successfully');
                          }}
                          onError={() => {
                            toast.error('Failed to upload image');
                          }}
                        >
                          {({ open }) => (
                            <Button
                              type='button'
                              variant='outline'
                              onClick={() => open()}
                              className='w-full'
                            >
                              Upload Image
                            </Button>
                          )}
                        </CldUploadWidget>

                        {/* Display preview and URL */}
                        {field.value && (
                          <div className='space-y-2'>
                            <div className='relative bg-muted rounded-lg w-full h-48 overflow-hidden'>
                              <Image
                                src={field.value}
                                alt='Thumbnail preview'
                                fill
                                className='object-cover'
                              />
                            </div>
                            <div className='flex justify-between items-center gap-2'>
                              <div className='flex-1 break-all'>
                                <p className='text-muted-foreground text-xs truncate'>
                                  {field.value}
                                </p>
                              </div>
                              <Button
                                type='button'
                                variant='ghost'
                                size='sm'
                                onClick={() => field.onChange('')}
                              >
                                <Trash2 className='w-4 h-4' />
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Course Price */}
                <FormField
                  control={form.control}
                  name='coursePrice'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price USD</FormLabel>
                      <FormControl>
                        <Input
                          type='number'
                          placeholder='Enter price'
                          {...field}
                          value={String(field.value)}
                          onChange={(e) =>
                            field.onChange(Number(e.target.value))
                          }
                        />
                      </FormControl>
                      <FormDescription>
                        Enter 0 for free courses
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </div>
        </form>
      </Form>
    </div>
  );
}
