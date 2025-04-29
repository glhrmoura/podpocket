import { Content } from '@/app/content';

import { getPodFeed } from '@/services/podcast';

export default async function Home() {
  const podcastFeed = await getPodFeed();

  return (
    <Content podcastFeed={podcastFeed} />
  );
} 