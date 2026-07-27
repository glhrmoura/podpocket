'use client';

import { cn } from '@/lib/utils';

import { useSidebar } from './context/SidebarContext';
import { SidebarPanel } from './components/SidebarPanel';
import { MobileSidebar } from './components/MobileSidebar';

export function AppSidebar() {
  const { collapsed } = useSidebar();

  return (
    <aside
      className={cn('app-sidebar hidden md:flex')}
      data-collapsed={collapsed ? 'true' : 'false'}
    >
      <SidebarPanel collapsed={collapsed} showCollapseToggle />
    </aside>
  );
}

export { MobileSidebar };
export { SidebarProvider, useSidebar } from './context/SidebarContext';
