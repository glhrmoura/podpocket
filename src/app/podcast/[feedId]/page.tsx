import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getPodcastById } from '@/server/services/catalog';
import { listEpisodesByPodcastId } from '@/server/services/episodes';

import {
  PodcastContent,
  PodcastEpisodes,
} from '@/app/podcast/[feedId]/content';

export const revalidate = 3600;

interface PodcastPageProps {
  params: { feedId: string };
}

export async function generateMetadata({
  params,
}: PodcastPageProps): Promise<Metadata> {
  const podcast = getPodcastById(params.feedId);

  if (!podcast) {
    return {};
  }

  return {
    title: `${podcast.name} - PodPocket`,
    description:
      podcast.description ||
      `Ouça os episódios mais recentes de ${podcast.name}`,
  };
}

export default async function PodcastPage({ params }: PodcastPageProps) {
  const { feedId } = params;
  const podcast = getPodcastById(feedId);

  if (!podcast) {
    notFound();
  }

  const podcastFeed = await listEpisodesByPodcastId(feedId);

  return (
    <PodcastContent podcast={podcast}>
      <PodcastEpisodes podcast={podcast} podcastFeed={podcastFeed} />
    </PodcastContent>
  );
}
