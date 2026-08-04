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

export const FAVORITES_META: PageMeta = {
  title: 'Favoritos',
  icon: 'favorites',
  parent: null,
};

export const WATCH_LATER_META: PageMeta = {
  title: 'Assistir mais tarde',
  icon: 'watchLater',
  parent: null,
};

export const SEARCH_META: PageMeta = {
  title: 'Buscar',
  icon: 'podcast',
  parent: { label: 'Podcasts', href: '/' },
};

export function getRouteMeta(pathname: string): PageMeta | null {
  if (pathname === '/') {
    return HOME_META;
  }

  if (pathname === '/history') {
    return HISTORY_META;
  }

  if (pathname === '/favorites') {
    return FAVORITES_META;
  }

  if (pathname === '/watch-later') {
    return WATCH_LATER_META;
  }

  if (pathname === '/search') {
    return SEARCH_META;
  }

  if (pathname.startsWith('/podcast/')) {
    return {
      title: null,
      icon: 'podcast' as PageIconName,
      parent: { label: 'Podcasts', href: '/' } satisfies PageParent,
    };
  }

  return null;
}
