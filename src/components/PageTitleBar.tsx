'use client';

import Link from 'next/link';
import { ChevronRight, Clock, Home, History, Library, Podcast, Settings } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { PageIconName, PageParent } from '@/contexts/page-meta-context';
import { cn } from '@/lib/utils';

const pageIcons: Record<PageIconName, LucideIcon> = {
  home: Home,
  podcast: Podcast,
  history: History,
  library: Library,
  watchLater: Clock,
  settings: Settings,
};

interface PageTitleBarProps {
  title: string;
  icon: PageIconName;
  parent?: PageParent | null;
  className?: string;
}

export function PageTitleBar({
  title,
  icon,
  parent = null,
  className,
}: PageTitleBarProps) {
  const Icon = pageIcons[icon];

  return (
    <div className={cn('flex h-9 min-w-0 items-center gap-3', className)}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted/60 text-foreground">
        <Icon className="h-4 w-4" />
      </span>
      <div className="h-5 w-px shrink-0 bg-border" aria-hidden />
      <div className="flex min-w-0 items-center gap-1.5 text-sm leading-tight">
        {parent ? (
          <>
            <Link
              href={parent.href}
              className="shrink-0 text-muted-foreground transition-colors hover:text-foreground"
            >
              {parent.label}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/70" />
          </>
        ) : null}
        <h1 className="truncate font-semibold leading-tight tracking-tight text-foreground">
          {title}
        </h1>
      </div>
    </div>
  );
}
