'use client';

import { useEffect, useState } from 'react';
import { CldVideoPlayer } from 'next-cloudinary';
import 'next-cloudinary/dist/cld-video-player.css';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Loader2 } from 'lucide-react';
import { getLessonVideoUrl } from '../_actions/getLessonVideo';
import { isValidCloudinaryVideoUrl } from '@/lib/utils/cloudinary';

interface LessonVideoPlayerProps {
  lessonId: string;
}

export function LessonVideoPlayer({ lessonId }: LessonVideoPlayerProps) {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [lessonTitle, setLessonTitle] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isInvalidUrl, setIsInvalidUrl] = useState(false);

  useEffect(() => {
    const fetchVideoUrl = async () => {
      try {
        setIsLoading(true);
        setError(null);
        setIsInvalidUrl(false);

        const response = await getLessonVideoUrl(lessonId);

        if (!response.success) {
          setError(response.message);
          setIsLoading(false);
          return;
        }

        const { videoUrl: fetchedUrl, lessonTitle: title } = response.data;

        setLessonTitle(title);

        // Validate that the URL is from Cloudinary
        if (fetchedUrl && !isValidCloudinaryVideoUrl(fetchedUrl)) {
          setIsInvalidUrl(true);
          setVideoUrl(null);
          setIsLoading(false);
          return;
        }

        setVideoUrl(fetchedUrl);
        setIsLoading(false);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to load video';
        setError(errorMessage);
        setIsLoading(false);
      }
    };

    if (lessonId) {
      fetchVideoUrl();
    }
  }, [lessonId]);

  // Loading state
  if (isLoading) {
    return (
      <Card className='w-full'>
        <CardHeader>
          <CardTitle>Loading video...</CardTitle>
        </CardHeader>
        <CardContent className='flex justify-center items-center py-32'>
          <Loader2 className='w-8 h-8 text-primary animate-spin' />
        </CardContent>
      </Card>
    );
  }

  // Error state
  if (error) {
    return (
      <Card className='bg-red-50 border-red-200 w-full'>
        <CardHeader>
          <CardTitle className='text-red-900'>Error Loading Video</CardTitle>
        </CardHeader>
        <CardContent>
          <Alert className='bg-red-100 border-red-300'>
            <AlertCircle className='w-4 h-4 text-red-600' />
            <AlertTitle className='text-red-900'>
              Failed to Load Lesson
            </AlertTitle>
            <AlertDescription className='text-red-800'>
              {error}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  // Invalid URL state (not from Cloudinary)
  if (isInvalidUrl) {
    return (
      <Card className='bg-yellow-50 border-yellow-200 w-full'>
        <CardHeader>
          <CardTitle className='text-yellow-900'>Invalid Video URL</CardTitle>
          <CardDescription className='text-yellow-700'>
            {lessonTitle && `Lesson: ${lessonTitle}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert className='bg-yellow-100 border-yellow-300'>
            <AlertCircle className='w-4 h-4 text-yellow-600' />
            <AlertTitle className='text-yellow-900'>
              Unsupported Video Source
            </AlertTitle>
            <AlertDescription className='text-yellow-800'>
              This lesson's video is not hosted on Cloudinary. The video player
              only supports Cloudinary-hosted videos. Please contact the
              instructor to update the video.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  // No video URL available
  if (!videoUrl) {
    return (
      <Card className='bg-gray-50 border-gray-300 w-full'>
        <CardHeader>
          <CardTitle>No Video Available</CardTitle>
          <CardDescription>
            {lessonTitle && `Lesson: ${lessonTitle}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert className='border-gray-300'>
            <AlertCircle className='w-4 h-4 text-gray-600' />
            <AlertTitle>Video Not Found</AlertTitle>
            <AlertDescription className='text-gray-600'>
              This lesson doesn't have a video available yet. Please check back
              later or contact the instructor.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  // Success: Display video player
  return (
    <Card className='w-full overflow-hidden'>
      <CardHeader>
        <CardTitle className='text-lg'>{lessonTitle}</CardTitle>
        <CardDescription>Lesson Video</CardDescription>
      </CardHeader>
      <CardContent className='p-0'>
        <div className='relative bg-black w-full aspect-video overflow-hidden'>
          <CldVideoPlayer
            src={videoUrl}
            width='1280'
            height='720'
            controls
            autoplay={false}
            className='w-full h-full'
            muted={false}
          />
        </div>
      </CardContent>
    </Card>
  );
}
