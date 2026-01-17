'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Plus, Upload, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { AddLessonAction } from '../_actions';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Textarea } from '@/components/ui/textarea';
import { CldUploadWidget } from 'next-cloudinary';

export default function AddLessonButton({ moduleId }: { moduleId: string }) {
  const [lessonName, setLessonName] = useState('');
  const [lessonText, setLessonText] = useState('');
  const [lessonDurationMins, setLessonDurationMins] = useState(0);
  const [lessonVideoUrl, setLessonVideoUrl] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();

  const handleModuleCreation = async () => {
    if (!lessonName.trim()) {
      toast.error('Please enter a lesson name');
      return;
    }
    if (!lessonVideoUrl) {
      toast.error('Please upload a video');
      return;
    }

    setIsLoading(true);
    const res = await AddLessonAction({
      moduleId,
      title: lessonName,
      content: lessonText,
      videoUrl: lessonVideoUrl,
      durationMinutes: lessonDurationMins,
      id: '',
    });
    setIsLoading(false);
    if (res.success) {
      toast.success('Lesson Added Successfully!');
      router.refresh();
      // Reset form
      setLessonName('');
      setLessonText('');
      setLessonDurationMins(0);
      setLessonVideoUrl('');
      setIsExpanded(false);
    }
  };

  return (
    <div className='w-full'>
      <Button onClick={() => setIsExpanded(!isExpanded)} className='w-full'>
        <Plus className='mr-2 w-4 h-4' />
        Add a New Lesson
        <ChevronDown
          className={`ml-auto h-4 w-4 transition-transform ${
            isExpanded ? 'rotate-180' : ''
          }`}
        />
      </Button>

      {isExpanded && (
        <div className='space-y-4 bg-card slide-in-from-top-2 mt-4 p-6 border rounded-lg animate-in duration-300 fade-in'>
          <div>
            <label className='font-medium text-sm'>Lesson Name *</label>
            <Input
              type='text'
              placeholder='Enter lesson name'
              value={lessonName}
              onChange={(e) => setLessonName(e.target.value)}
              className='mt-1'
            />
          </div>

          <div>
            <label className='font-medium text-sm'>Lesson Content</label>
            <Textarea
              placeholder='Enter lesson content'
              value={lessonText}
              onChange={(e) => setLessonText(e.target.value)}
              className='mt-1'
            />
          </div>

          <div>
            <label className='font-medium text-sm'>Duration (minutes)</label>
            <Input
              type='number'
              value={lessonDurationMins}
              min={0}
              onChange={(e) => setLessonDurationMins(Number(e.target.value))}
              placeholder='0'
              className='mt-1'
            />
          </div>

          <div>
            <label className='font-medium text-sm'>Video Upload *</label>
            <CldUploadWidget
              uploadPreset='edu-nexus'
              options={{ resourceType: 'video' }}
              onSuccess={(result: any) => {
                const videoUrl = result.info.secure_url;
                setLessonVideoUrl(videoUrl);
                toast.success('Video uploaded successfully!');
              }}
              onError={(error: any) => {
                toast.error('Video upload failed');
                console.error(error);
              }}
            >
              {({ open }) => (
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => open()}
                  className='mt-1 w-full'
                >
                  <Upload className='mr-2 w-4 h-4' />
                  {lessonVideoUrl ? 'Change Video' : 'Upload Video'}
                </Button>
              )}
            </CldUploadWidget>
            {lessonVideoUrl && (
              <div className='flex items-center mt-2 text-green-600 text-sm'>
                <span className='mr-1'>✓</span>
                <span>Video uploaded successfully</span>
              </div>
            )}
          </div>

          <div className='flex justify-end gap-2 pt-4'>
            <Button
              variant='outline'
              onClick={() => {
                setIsExpanded(false);
                setLessonName('');
                setLessonText('');
                setLessonDurationMins(0);
                setLessonVideoUrl('');
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleModuleCreation} disabled={isLoading}>
              {isLoading && <Loader2 className='mr-2 w-4 h-4 animate-spin' />}
              Add Lesson
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
