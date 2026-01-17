'use client';

import { useState } from 'react';
import { Loader2, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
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
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { UpdateCourseAction } from '../_actions';
import { COURSE_CATEGORIES, COURSE_LEVELS } from '@/lib/constants';
import { TCourse, TCourseInsert, TCourseInsertSchema } from '@/drizzle/schema';
import z from 'zod';

interface EditCourseDialogProps {
  course: TCourse;
}

export default function EditCourseDialog({ course }: EditCourseDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const [formData, setFormData] = useState<TCourseInsert>({
    ...course,
    subTitle: course.subTitle || '',
    prerequisites: course.prerequisites || '',
    status: course.status as 'published' | 'unpublished',
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'coursePrice' ? parseInt(value) || 0 : value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.title.trim()) {
      toast.error('Course title is required');
      return;
    }
    if (!formData.description.trim()) {
      toast.error('Course description is required');
      return;
    }
    if (!formData.courseDuration.trim()) {
      toast.error('Course duration is required');
      return;
    }
    formData.id = course.id;
    const parsedFormData = TCourseInsertSchema.safeParse(formData);
    if (parsedFormData.error) return;

    setIsLoading(true);
    try {
      const res = await UpdateCourseAction({
        ...parsedFormData.data,
        id: course.id,
      });

      if (res.success) {
        toast.success('Course updated successfully!');
        setOpen(false);
        router.refresh();
      } else {
        toast.error('Failed to update course');
      }
    } catch (error) {
      console.error(error);
      toast.error('An error occurred while updating the course');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant='outline' size='sm'>
          <Pencil className='mr-2 w-4 h-4' />
          Edit Course
        </Button>
      </DialogTrigger>
      <DialogContent className='max-w-2xl max-h-screen overflow-y-auto'>
        <DialogHeader>
          <DialogTitle>Edit Course Details</DialogTitle>
          <DialogDescription>
            Update the course information below
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-4'>
          {/* Title */}
          <div className='space-y-2'>
            <Label htmlFor='title'>Course Title *</Label>
            <Input
              id='title'
              name='title'
              value={formData.title}
              onChange={handleInputChange}
              placeholder='Enter course title'
            />
          </div>

          {/* Subtitle */}
          <div className='space-y-2'>
            <Label htmlFor='subTitle'>Subtitle</Label>
            <Input
              id='subTitle'
              name='subTitle'
              value={formData.subTitle ?? ''}
              onChange={handleInputChange}
              placeholder='Enter course subtitle'
            />
          </div>

          {/* Description */}
          <div className='space-y-2'>
            <Label htmlFor='description'>Description *</Label>
            <Textarea
              id='description'
              name='description'
              value={formData.description}
              onChange={handleInputChange}
              placeholder='Enter course description'
              rows={4}
            />
          </div>

          <div className='gap-4 grid grid-cols-2'>
            {/* Duration */}
            <div className='space-y-2'>
              <Label htmlFor='courseDuration'>Duration *</Label>
              <Input
                id='courseDuration'
                name='courseDuration'
                value={formData.courseDuration}
                onChange={handleInputChange}
                placeholder='e.g., 10 hours'
              />
            </div>

            {/* Price */}
            <div className='space-y-2'>
              <Label htmlFor='coursePrice'>Price</Label>
              <Input
                id='coursePrice'
                name='coursePrice'
                type='number'
                value={formData.coursePrice}
                onChange={handleInputChange}
                placeholder='0'
              />
            </div>
          </div>

          <div className='gap-4 grid grid-cols-2'>
            {/* Category */}
            <div className='space-y-2'>
              <Label htmlFor='courseCategory'>Category</Label>
              <Select
                value={formData.courseCategory}
                onValueChange={(value) =>
                  handleSelectChange('courseCategory', value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder='Select category' />
                </SelectTrigger>
                <SelectContent>
                  {COURSE_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category.replace(/_/g, ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Difficulty Level */}
            <div className='space-y-2'>
              <Label htmlFor='difficultyLevel'>Level</Label>
              <Select
                value={formData.difficultyLevel}
                onValueChange={(value) =>
                  handleSelectChange('difficultyLevel', value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder='Select level' />
                </SelectTrigger>
                <SelectContent>
                  {COURSE_LEVELS.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className='gap-4 grid grid-cols-2'>
            {/* Language */}
            <div className='space-y-2'>
              <Label htmlFor='courseLanguage'>Language</Label>
              <Select
                value={formData.courseLanguage}
                onValueChange={(value) =>
                  handleSelectChange('courseLanguage', value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder='Select language' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='english'>English</SelectItem>
                  <SelectItem value='bangla'>Bangla</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Status */}
            <div className='space-y-2'>
              <Label htmlFor='status'>Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) =>
                  handleSelectChange(
                    'status',
                    value as 'published' | 'unpublished'
                  )
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder='Select status' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='published'>Published</SelectItem>
                  <SelectItem value='unpublished'>Unpublished</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Prerequisites */}
          <div className='space-y-2'>
            <Label htmlFor='prerequisites'>Prerequisites</Label>
            <Textarea
              id='prerequisites'
              name='prerequisites'
              value={formData.prerequisites ?? ''}
              onChange={handleInputChange}
              placeholder='Enter prerequisites (if any)'
              rows={2}
            />
          </div>
        </div>

        <div className='flex justify-end gap-3 mt-6'>
          <Button
            variant='outline'
            onClick={() => setOpen(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading && <Loader2 className='mr-2 w-4 h-4 animate-spin' />}
            {isLoading ? 'Updating...' : 'Update Course'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
