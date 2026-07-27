import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getPodcastById } from '@/server/services/catalog';
import { listEpisodesByPodcastId } from '@/server/services/episodes';
import { PodcastCatalogItem } from '@/types/podcast-catalog';

import {
  PodcastContent,
  PodcastEpisodes,
  PodcastEpisodesFallback,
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

async function PodcastEpisodesLoader({
  feedId,
  podcast,
}: {
  feedId: string;
  podcast: PodcastCatalogItem;
}) {
  const podcastFeed = await listEpisodesByPodcastId(feedId);

  return (
    <PodcastEpisodes
      feedId={feedId}
      podcast={podcast}
      podcastFeed={podcastFeed}
    />
  );
}

export default async function PodcastPage({ params }: PodcastPageProps) {
  const { feedId } = params;
  const podcast = getPodcastById(feedId);

  if (!podcast) {
    notFound();
  }

  return (
    <PodcastContent podcast={podcast}>
      <Suspense
        fallback={<PodcastEpisodesFallback podcastName={podcast.name} />}
      >
        <PodcastEpisodesLoader feedId={feedId} podcast={podcast} />
      </Suspense>
    </PodcastContent>
  );
}
