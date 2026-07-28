'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface CategorySeeMoreCardProps {
  category: string;
  label: string;
}

export function CategorySeeMoreCard({
  category,
  label,
}: CategorySeeMoreCardProps) {
  const href = `/search?category=${encodeURIComponent(category)}`;

  return (
    <Link
      href={href}
      className="group relative flex h-full w-full flex-col overflow-hidden rounded-3xl border border-border/50 bg-muted transition-colors hover:border-primary hover:bg-muted/80"
      aria-label={`Ver mais podcasts de ${label}`}
    >
      <div className="aspect-square" aria-hidden />
      <div className="px-2 pb-2.5 pt-2.5" aria-hidden>
        <p className="mb-1 min-h-[0.75rem] text-[9px] leading-none opacity-0">
          .
        </p>
        <h3 className="min-h-[2.5rem] text-sm leading-snug opacity-0">.</h3>
      </div>
      <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <ArrowRight className="h-7 w-7 text-muted-foreground transition-colors group-hover:text-foreground" />
      </span>
    </Link>
  );
}
