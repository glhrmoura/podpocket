'use client';

import { cn } from '@/lib/utils';

import { useSidebar } from '@/components/AppSidebar/context/sidebar-context';
import { SidebarPanel } from '@/components/AppSidebar/components/SidebarPanel';
import { SidebarCollapseToggle } from '@/components/AppSidebar/components/SidebarCollapseToggle';

export function AppSidebar() {
  const { collapsed } = useSidebar();

  return (
    <>
      <aside
        className={cn('app-sidebar hidden md:flex')}
        data-collapsed={collapsed ? 'true' : 'false'}
      >
        <SidebarPanel collapsed={collapsed} />
      </aside>
      <SidebarCollapseToggle />
    </>
  );
}

export { MobileSidebar, MobileMenuSheet, BottomNavMenuButton } from '@/components/AppSidebar/components/MobileSidebar';
export {
  SidebarProvider,
  useSidebar,
} from '@/components/AppSidebar/context/sidebar-context';
