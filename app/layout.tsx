import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import './globals.css';
import NextTopLoader from 'nextjs-toploader';
import { SITE_NAME } from '@/lib/constants';
import Providers from '@/components/providers';

const poppins = Poppins({
  weight: ['200', '300', '400', '500', '600', '700', '800'],
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: SITE_NAME,
  description: '',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en'>
      <body className={`${poppins.className} antialiased`}>
        <NextTopLoader />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
