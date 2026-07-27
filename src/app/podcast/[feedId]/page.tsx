import { notFound } from 'next/navigation';

import { getPodcastById } from '@/server/services/catalog';
import { listEpisodesByPodcastId } from '@/server/services/episodes';

import { PodcastContent } from '@/app/podcast/[feedId]/content';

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

  const podcastFeed = await listEpisodesByPodcastId(feedId);

  return (
    <PodcastContent
      feedId={feedId}
      podcast={podcast}
      podcastFeed={podcastFeed}
    />
  );
}
