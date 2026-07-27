'use client';

import { cn } from '@/lib/utils';

import { useSidebar } from '@/components/AppSidebar/context/SidebarContext';
import { SidebarPanel } from '@/components/AppSidebar/components/SidebarPanel';
import { MobileSidebar } from '@/components/AppSidebar/components/MobileSidebar';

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
export {
  SidebarProvider,
  useSidebar,
} from '@/components/AppSidebar/context/SidebarContext';
