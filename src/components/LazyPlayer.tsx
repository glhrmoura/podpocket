'use client';

import dynamic from 'next/dynamic';

export const LazyPlayer = dynamic(
  () => import('@/components/Player').then((module) => module.Player),
  { ssr: false }
);
