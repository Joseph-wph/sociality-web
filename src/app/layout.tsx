import type { Metadata } from 'next';
import './globals.css';
import { AppProviders } from '../lib/providers';

export const metadata: Metadata = {
  title: 'Sociality — Share Your Moments',
  description:
    'Modern social media platform built with Next.js, TypeScript, Tailwind CSS, shadcn/ui, Redux Toolkit & TanStack Query.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-black text-[#f6f9fe] antialiased selection:bg-[#7f51f9] selection:text-white">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
