import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getPodcastById } from '@/server/services/catalog';
import { listEpisodesByPodcastId } from '@/server/services/episodes';

import { PodcastEpisodes } from '@/app/podcast/[feedId]/content';

export const revalidate = 3600;

const FIRST_PAINT_EPISODES = 12;

export function generateStaticParams() {
  return [];
}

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

  const episodes = await listEpisodesByPodcastId(feedId);
  const initialEpisodes = episodes
    .slice(0, FIRST_PAINT_EPISODES)
    .map((episode) => ({ ...episode, description: '' }));

  return (
    <PodcastEpisodes
      podcast={podcast}
      initialEpisodes={initialEpisodes}
      totalCount={episodes.length}
    />
  );
}
