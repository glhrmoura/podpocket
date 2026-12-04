'use client';

import Link from 'next/link';

import { cn } from '@/lib/utils';

import { useSidebar } from '@/components/AppSidebar/context/sidebar-context';
import { PodPocketMark } from '@/components/AppSidebar/components/PodPocketMark';

interface SidebarBrandProps {
  closeOnNavigate?: boolean;
  collapsed?: boolean;
}

export function SidebarBrand({
  closeOnNavigate = false,
  collapsed = false,
}: SidebarBrandProps) {
  const { setMobileMenuOpen } = useSidebar();

  return (
    <Link
      href="/"
      onClick={closeOnNavigate ? () => setMobileMenuOpen(false) : undefined}
      className={cn(
        'flex h-9 min-w-0 items-center gap-2.5',
        collapsed && 'justify-center'
      )}
      title="PodPocket"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl">
        <PodPocketMark className="h-9 w-9 object-cover" />
      </span>
      {!collapsed ? (
        <span className="truncate text-xl font-bold leading-none tracking-tight text-primary">
          PodPocket
        </span>
      ) : null}
    </Link>
  );
}
