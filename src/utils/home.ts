import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { getCategoryLabel } from '@/utils/category';
import { compareText } from '@/utils/collator';

export const FEATURED_PODCAST_NAMES = [
  'NerdCast',
  'RapaduraCast',
  'Scicast',
  'Matando Robôs Gigantes',
  'Hipsters Ponto Tech',
] as const;

export const CATEGORY_SECTION_LIMIT = 10;

export const INITIAL_SECTION_COUNT = 2;

export interface CategorySection {
  category: string;
  label: string;
  podcasts: PodcastCatalogItem[];
}

export function getFeaturedPodcasts(
  podcasts: PodcastCatalogItem[]
): PodcastCatalogItem[] {
  const byName = new Map(
    podcasts.map((podcast) => [podcast.name.toLowerCase(), podcast])
  );

  return FEATURED_PODCAST_NAMES.map((name) => byName.get(name.toLowerCase()))
    .filter((podcast): podcast is PodcastCatalogItem => Boolean(podcast));
}

export function groupPodcastsByCategory(
  podcasts: PodcastCatalogItem[]
): CategorySection[] {
  const groups = new Map<string, PodcastCatalogItem[]>();

  for (const podcast of podcasts) {
    const category = podcast.category || 'Outros';
    const current = groups.get(category);

    if (current) {
      current.push(podcast);
    } else {
      groups.set(category, [podcast]);
    }
  }

  return Array.from(groups.entries())
    .map(([category, items]) => ({
      category,
      label: getCategoryLabel(category) || category,
      podcasts: items.slice(0, CATEGORY_SECTION_LIMIT),
    }))
    .sort((a, b) => compareText(a.label, b.label));
}
