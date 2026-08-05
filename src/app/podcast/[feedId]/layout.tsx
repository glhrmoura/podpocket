import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';

import { getPodcastById } from '@/server/services/catalog';

import { PodcastContent } from '@/app/podcast/[feedId]/content';

interface PodcastLayoutProps {
  children: ReactNode;
  params: { feedId: string };
}

export default function PodcastLayout({
  children,
  params,
}: PodcastLayoutProps) {
  const podcast = getPodcastById(params.feedId);

  if (!podcast) {
    notFound();
  }

  return <PodcastContent podcast={podcast}>{children}</PodcastContent>;
}
