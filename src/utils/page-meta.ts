import { getPodcastById } from '@/constants/podcasts';
import type { PageIconName, PageMeta, PageParent } from '@/contexts/PageMetaContext';

export const HOME_META: PageMeta = {
  title: 'Podcasts',
  icon: 'podcast',
  parent: null,
};

export const HISTORY_META: PageMeta = {
  title: 'Lista de reprodução',
  icon: 'history',
  parent: null,
};

export function getRouteMeta(pathname: string): PageMeta | null {
  if (pathname === '/') {
    return HOME_META;
  }

  if (pathname === '/reproduzidos') {
    return HISTORY_META;
  }

  if (pathname.startsWith('/podcast/')) {
    const feedId = pathname.split('/')[2] || '';
    const podcast = feedId ? getPodcastById(feedId) : undefined;

    return {
      title: podcast?.name ?? 'Podcast',
      icon: 'podcast' as PageIconName,
      parent: { label: 'Podcasts', href: '/' } satisfies PageParent,
    };
  }

  return null;
}
