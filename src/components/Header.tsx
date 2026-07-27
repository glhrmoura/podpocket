'use client';

import { useMemo } from 'react';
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
}

export function Header({
  title: titleProp,
  icon: iconProp,
  parent: parentProp,
  searchQuery = '',
  setSearchQuery,
  searchPlaceholder = 'Buscar episódios...',
}: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { title, icon, parent } = useMeta();
  const hasSearch = Boolean(setSearchQuery);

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

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push(pageMeta.parent?.href || '/');
    }
  };

  const searchField = (
    <div className="relative w-full md:w-80">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        placeholder={searchPlaceholder}
        className="h-9 pl-10 rounded-2xl border-border/60 bg-muted/40 focus-visible:bg-background transition-colors"
        value={searchQuery}
        onChange={(e) => setSearchQuery?.(e.target.value)}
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
    <header className="app-header">
      <div className="app-header-inner max-md:pb-3 max-md:pt-[calc(0.75rem+env(safe-area-inset-top))]">
        <div className="md:hidden flex flex-col gap-3 w-full">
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

        <div className="hidden md:flex h-full w-full items-center justify-between gap-4">
          {titleBar}
          <div className="flex h-9 items-center gap-4">
            {hasSearch && searchField}
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
