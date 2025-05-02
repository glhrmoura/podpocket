import { Content } from '@/app/content';

import { getPodFeed } from '@/services/podcast';

export const revalidate = 3600;

export default async function Home() {
  const podcastFeed = await getPodFeed();

  return (
    <Content podcastFeed={podcastFeed} />
  );
} 