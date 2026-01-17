import { GalleryVerticalEnd } from 'lucide-react';
import signUpImage from '@/public/images/undraw_teaching.svg';
import { LoginForm } from '@/components/layout/sign-in/sign-in-form';
import { SITE_NAME } from '@/lib/constants';
import SignUpForm from '@/components/layout/sign-up/sign-up-form';
import Link from 'next/link';
import Image from 'next/image';

export default function LoginPage() {
  return (
    <div className='grid lg:grid-cols-2 min-h-svh'>
      <div className='hidden lg:block relative bg-muted'>
        <Image
          src={signUpImage}
          alt='Sign Up'
          className='absolute inset-0 dark:brightness-[0.2] dark:grayscale w-full h-full object-cover scale-65'
        />
      </div>
      <div className='flex flex-col gap-4 p-6 md:p-10'>
        <div className='flex justify-center md:justify-start gap-2'>
          <Link href='/' className='flex items-center gap-2 font-medium'>
            <div className='flex justify-center items-center bg-primary rounded-md size-6 text-primary-foreground'>
              <GalleryVerticalEnd className='size-4' />
            </div>
            {SITE_NAME}
          </Link>
        </div>
        <div className='flex flex-row-reverse flex-1 justify-center items-center'>
          <div className='w-full max-w-md'>
            <SignUpForm />
          </div>
        </div>
      </div>
    </div>
  );
}
