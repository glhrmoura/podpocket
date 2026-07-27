import { listPodcasts } from '@/server/services/catalog';

import { Content } from '@/app/content';

export const revalidate = 3600;

export default function Home() {
  const podcasts = listPodcasts();

  return <Content podcasts={podcasts} />;
}
