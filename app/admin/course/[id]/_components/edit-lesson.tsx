'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Upload, ChevronDown, Edit } from 'lucide-react';
import { useState, useEffect } from 'react';
import { EditLessonAction } from '../_actions';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Textarea } from '@/components/ui/textarea';
import { CldUploadWidget } from 'next-cloudinary';

interface EditLessonButtonProps {
  lessonId: string;
  initialTitle: string;
  initialContent: string;
  initialDuration: number;
  initialVideoUrl: string;
}

export default function EditLessonButton({
  lessonId,
  initialTitle,
  initialContent,
  initialDuration,
  initialVideoUrl,
}: EditLessonButtonProps) {
  const [lessonName, setLessonName] = useState(initialTitle);
  const [lessonText, setLessonText] = useState(initialContent);
  const [lessonDurationMins, setLessonDurationMins] = useState(initialDuration);
  const [lessonVideoUrl, setLessonVideoUrl] = useState(initialVideoUrl);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();

  useEffect(() => {
    setLessonName(initialTitle);
    setLessonText(initialContent);
    setLessonDurationMins(initialDuration);
    setLessonVideoUrl(initialVideoUrl);
  }, [initialTitle, initialContent, initialDuration, initialVideoUrl]);

  const handleLessonUpdate = async () => {
    if (!lessonName.trim()) {
      toast.error('Please enter a lesson name');
      return;
    }
    if (!lessonVideoUrl) {
      toast.error('Please provide a video URL');
      return;
    }

    setIsLoading(true);
    const res = await EditLessonAction({
      id: lessonId,
      title: lessonName,
      content: lessonText,
      videoUrl: lessonVideoUrl,
      durationMinutes: lessonDurationMins,
    });
    setIsLoading(false);
    if (res.success) {
      toast.success('Lesson Updated Successfully!');
      router.refresh();
      setIsExpanded(false);
    } else {
      toast.error('Failed to update lesson');
    }
  };

  return (
    <div className='w-full'>
      <Button
        onClick={() => setIsExpanded(!isExpanded)}
        variant='outline'
        size='sm'
        className='gap-2'
      >
        <Edit className='w-4 h-4' />
        Edit
        <ChevronDown
          className={`h-4 w-4 transition-transform ${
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
                setLessonName(initialTitle);
                setLessonText(initialContent);
                setLessonDurationMins(initialDuration);
                setLessonVideoUrl(initialVideoUrl);
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleLessonUpdate} disabled={isLoading}>
              {isLoading && <Loader2 className='mr-2 w-4 h-4 animate-spin' />}
              Update Lesson
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
