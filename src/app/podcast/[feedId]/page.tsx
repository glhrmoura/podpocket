import { notFound } from 'next/navigation';

import { getPodcastById } from '@/constants/podcasts';
import { getPodFeed } from '@/services/podcast';

import { PodcastContent } from './content';

export const revalidate = 3600;

interface PodcastPageProps {
  params: { feedId: string };
}

export default async function PodcastPage({ params }: PodcastPageProps) {
  const { feedId } = params;
  const podcast = getPodcastById(feedId);

  if (!podcast) {
    notFound();
  }

  const podcastFeed = await getPodFeed(feedId);

  return (
    <PodcastContent
      feedId={feedId}
      podcast={podcast}
      podcastFeed={podcastFeed}
    />
  );
}
