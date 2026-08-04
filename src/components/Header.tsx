'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useRouter } from 'nextjs-toploader/app';
import { ArrowLeft, Search } from 'lucide-react';

import {
  PageIconName,
  PageParent,
  useMeta,
} from '@/contexts/PageMetaContext';
import { getRouteMeta } from '@/utils/page-meta';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ThemeToggle';
import { MobileSidebar } from '@/components/AppSidebar';
import { PageTitleBar } from '@/components/PageTitleBar';

interface HeaderProps {
  title?: string | null;
  icon?: PageIconName | null;
  parent?: PageParent | null;
  searchQuery?: string;
  setSearchQuery?: (query: string) => void;
  searchPlaceholder?: string;
  searchNavigateTo?: string;
  searchAutoFocus?: boolean;
}

export function Header({
  title: titleProp,
  icon: iconProp,
  parent: parentProp,
  searchQuery = '',
  setSearchQuery,
  searchPlaceholder = 'Buscar episódios...',
  searchNavigateTo,
  searchAutoFocus = false,
}: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { title, icon, parent } = useMeta();
  const hasSearch = Boolean(setSearchQuery);
  const headerRef = useRef<HTMLElement>(null);

  const pageMeta = useMemo(() => {
    if (titleProp) {
      return {
        title: titleProp,
        icon: iconProp ?? ('podcast' as const),
        parent: parentProp ?? null,
      };
    }

    const routeMeta = getRouteMeta(pathname);

    if (routeMeta?.title && routeMeta.icon) {
      return {
        title: routeMeta.title,
        icon: routeMeta.icon,
        parent: routeMeta.parent,
      };
    }

    return {
      title: title ?? 'Podcasts',
      icon: icon ?? ('podcast' as const),
      parent: parent ?? null,
    };
  }, [pathname, title, icon, parent, titleProp, iconProp, parentProp]);

  const canGoBack = Boolean(pageMeta.parent);

  useLayoutEffect(() => {
    const element = headerRef.current;
    if (!element) return;

    const syncHeaderHeight = () => {
      document.documentElement.style.setProperty(
        '--app-header-height',
        `${element.offsetHeight}px`
      );
    };

    syncHeaderHeight();

    const observer = new ResizeObserver(syncHeaderHeight);
    observer.observe(element);
    window.addEventListener('resize', syncHeaderHeight);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', syncHeaderHeight);
    };
  }, [hasSearch, pageMeta.title, pathname]);

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push(pageMeta.parent?.href || '/');
    }
  };

  const submitSearch = () => {
    if (!searchNavigateTo) return;

    const trimmed = searchQuery.trim();
    const href = trimmed
      ? `${searchNavigateTo}?q=${encodeURIComponent(trimmed)}`
      : searchNavigateTo;

    router.push(href);
  };

  const searchField = (
    <div className="relative w-full md:w-80">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        placeholder={searchPlaceholder}
        className="h-9 rounded-2xl border-border/60 bg-muted/40 pl-10 transition-colors focus-visible:bg-background focus-visible:ring-0 focus-visible:ring-offset-0"
        value={searchQuery}
        autoFocus={searchAutoFocus}
        onChange={(e) => setSearchQuery?.(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return;
          e.preventDefault();
          if (searchNavigateTo) {
            submitSearch();
          }
        }}
      />
    </div>
  );

  const titleBar = (
    <PageTitleBar
      title={pageMeta.title}
      icon={pageMeta.icon}
      parent={pageMeta.parent}
      className="min-w-0"
    />
  );

  return (
    <header ref={headerRef} className="app-header">
      <div className="app-header-inner max-md:pb-3 max-md:pt-[calc(0.75rem+env(safe-area-inset-top))]">
        <div className="flex w-full flex-col gap-3 md:hidden">
          <div className="flex h-9 w-full items-center gap-2">
            {canGoBack ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={handleBack}
                aria-label="Voltar"
                className="h-9 w-9 shrink-0 rounded-xl border border-border/60 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            ) : null}
            <PageTitleBar
              title={pageMeta.title}
              icon={pageMeta.icon}
              className="min-w-0 flex-1"
            />
            <div className="flex h-9 shrink-0 items-center gap-1">
              <ThemeToggle />
              <MobileSidebar />
            </div>
          </div>
          {hasSearch ? searchField : null}
        </div>

        <div className="hidden h-full w-full items-center justify-between gap-4 md:flex">
          {titleBar}
          <div className="flex h-9 items-center gap-4">
            {hasSearch ? searchField : null}
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
