'use client';

import Link from 'next/link';

import { SheetClose } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

import { PodPocketMark } from '@/components/AppSidebar/components/PodPocketMark';

interface SidebarBrandProps {
  closeOnNavigate?: boolean;
  collapsed?: boolean;
}

export function SidebarBrand({
  closeOnNavigate = false,
  collapsed = false,
}: SidebarBrandProps) {
  const brand = (
    <Link
      href="/"
      className={cn(
        'flex h-9 min-w-0 items-center gap-2.5',
        collapsed && 'justify-center'
      )}
      title="PodPocket"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
        <PodPocketMark className="h-5 w-5 text-primary" />
      </span>
      {!collapsed ? (
        <span className="truncate text-xl font-bold leading-none tracking-tight text-primary">
          PodPocket
        </span>
      ) : null}
    </Link>
  );

  if (closeOnNavigate) {
    return <SheetClose asChild>{brand}</SheetClose>;
  }

  return brand;
}
