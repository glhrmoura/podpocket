'use client';

import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

interface BottomNavItemProps {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
}

export function BottomNavItem({
  href,
  label,
  icon: Icon,
  active,
}: BottomNavItemProps) {
  return (
    <Link
      href={href}
      prefetch={false}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 py-1.5 text-[10px] font-medium leading-tight transition-colors',
        active
          ? 'text-primary'
          : 'text-muted-foreground hover:text-foreground'
      )}
    >
      <span
        className={cn(
          'flex h-8 w-8 items-center justify-center rounded-xl transition-colors',
          active ? 'bg-primary/15 text-primary' : 'bg-transparent'
        )}
      >
        <Icon className="h-5 w-5" />
      </span>
      <span className="line-clamp-2 max-w-full text-center">{label}</span>
    </Link>
  );
}
