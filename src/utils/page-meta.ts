import type { PageIconName, PageMeta, PageParent } from '@/contexts/page-meta-context';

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

export const LIBRARY_META: PageMeta = {
  title: 'Biblioteca',
  icon: 'library',
  parent: null,
};

export const WATCH_LATER_META: PageMeta = {
  title: 'Ouvir mais tarde',
  icon: 'watchLater',
  parent: null,
};

export const SEARCH_META: PageMeta = {
  title: 'Buscar',
  icon: 'podcast',
  parent: { label: 'Podcasts', href: '/' },
};

export const SETTINGS_META: PageMeta = {
  title: 'Configurações',
  icon: 'settings',
  parent: null,
};

export function getRouteMeta(pathname: string): PageMeta | null {
  if (pathname === '/') {
    return HOME_META;
  }

  if (pathname === '/history') {
    return HISTORY_META;
  }

  if (pathname === '/library') {
    return LIBRARY_META;
  }

  if (pathname === '/watch-later') {
    return WATCH_LATER_META;
  }

  if (pathname === '/search') {
    return SEARCH_META;
  }

  if (pathname === '/settings') {
    return SETTINGS_META;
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
