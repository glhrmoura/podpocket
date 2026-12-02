import { listPodcasts } from '@/server/services/catalog';
import { CategorySection, groupPodcastsByCategory } from '@/utils/home';

export function listHomeSections(): CategorySection[] {
  return groupPodcastsByCategory(listPodcasts()).map((section) => ({
    ...section,
    podcasts: section.podcasts.map((podcast) => ({
      ...podcast,
      description: '',
    })),
  }));
}
