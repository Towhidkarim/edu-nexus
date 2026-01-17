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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { toast } from 'sonner';
import { Loader2, ExternalLink } from 'lucide-react';
import { gradeSubmissionAction } from '../_actions';
import { useState } from 'react';
import { format } from 'date-fns';

const gradeSchema = z.object({
  grade: z
    .string()
    .refine((val) => !Number.isNaN(parseInt(val, 10)), {
      message: 'Grade must be a number',
    })
    .refine((val) => {
      const num = parseInt(val, 10);
      return num >= 0 && num <= 100;
    }, 'Grade must be between 0 and 100'),
  feedback: z.string().min(1, 'Feedback is required'),
});

type GradeFormValues = z.infer<typeof gradeSchema>;

type Submission = {
  id: string;
  assignmentId: string;
  userId: string;
  content: string;
  submissionUrl: string | null;
  grade: number | null;
  feedback: string | null;
  submittedAt: Date | null;
};

type Props = {
  submission: Submission;
  onGradeUpdate: () => void;
};

export function SubmissionCard({ submission, onGradeUpdate }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const form = useForm<GradeFormValues>({
    resolver: zodResolver(gradeSchema),
    defaultValues: {
      grade: submission.grade?.toString() || '',
      feedback: submission.feedback || '',
    },
  });

  async function onSubmit(values: GradeFormValues) {
    try {
      const result = await gradeSubmissionAction(submission.id, {
        grade: parseInt(values.grade, 10),
        feedback: values.feedback,
      });

      if (!result.success) {
        throw new Error(result.error);
      }

      toast.success('Submission graded successfully!');
      setIsOpen(false);
      onGradeUpdate();
    } catch (error: any) {
      toast.error(error.message || 'Failed to grade submission');
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className='flex justify-between items-start'>
          <div>
            <CardTitle className='text-lg'>
              Submission {submission.id}
            </CardTitle>
            <CardDescription>
              Submitted:{' '}
              {format(
                new Date(submission.submittedAt ?? new Date()),
                'MMM dd, yyyy HH:mm'
              )}
            </CardDescription>
          </div>
          <div className='text-right'>
            {submission.grade !== null ? (
              <div>
                <p className='font-bold text-2xl'>{submission.grade}%</p>
                <p className='text-muted-foreground text-sm'>Graded</p>
              </div>
            ) : (
              <p className='font-medium text-muted-foreground text-sm'>
                Not graded
              </p>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className='space-y-4'>
        <div>
          <h4 className='mb-2 font-semibold'>Submission Content</h4>
          <p className='bg-muted p-3 rounded text-sm break-words whitespace-pre-wrap'>
            {submission.content}
          </p>
        </div>

        {submission.submissionUrl && (
          <div>
            <h4 className='mb-2 font-semibold'>Submission Link</h4>
            <Button variant='outline' size='sm' asChild>
              <a
                href={submission.submissionUrl}
                target='_blank'
                rel='noopener noreferrer'
              >
                <ExternalLink className='mr-2 w-4 h-4' />
                View Link
              </a>
            </Button>
          </div>
        )}

        {submission.feedback && (
          <div>
            <h4 className='mb-2 font-semibold'>Feedback</h4>
            <p className='bg-muted p-3 rounded text-sm break-words whitespace-pre-wrap'>
              {submission.feedback}
            </p>
          </div>
        )}

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className='w-full'>
              {submission.grade !== null ? 'Update Grade' : 'Grade Submission'}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Grade Submission</DialogTitle>
              <DialogDescription>
                Provide a grade and feedback for this submission
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className='space-y-4'
              >
                <FormField
                  control={form.control}
                  name='grade'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Grade (0-100)</FormLabel>
                      <FormControl>
                        <Input
                          type='number'
                          min='0'
                          max='100'
                          placeholder='85'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='feedback'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Feedback</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder='Provide constructive feedback...'
                          className='min-h-24'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type='submit'
                  className='w-full'
                  disabled={form.formState.isSubmitting}
                >
                  {form.formState.isSubmitting ? (
                    <>
                      <Loader2 className='mr-2 w-4 h-4 animate-spin' />
                      Grading...
                    </>
                  ) : (
                    'Submit Grade'
                  )}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
