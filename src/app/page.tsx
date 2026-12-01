import { listPodcasts } from '@/server/services/catalog';
import {
  getFeaturedPodcasts,
  groupPodcastsByCategory,
} from '@/utils/home';

import { Content } from '@/app/content';

export const revalidate = 3600;

export default function Home() {
  const podcasts = listPodcasts();
  const featuredPodcasts = getFeaturedPodcasts(podcasts);
  const categorySections = groupPodcastsByCategory(podcasts).map((section) => ({
    ...section,
    podcasts: section.podcasts.map((podcast) => ({ ...podcast, description: '' })),
  }));

  return (
    <Content
      featuredPodcasts={featuredPodcasts}
      categorySections={categorySections}
    />
  );
}
