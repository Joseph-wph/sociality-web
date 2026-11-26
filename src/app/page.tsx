'use client';

import dynamic from 'next/dynamic';

const SocialityApp = dynamic(() => import('../components/SocialityApp'), {
  ssr: false,
});

export default function HomePage() {
  return <SocialityApp />;
}
