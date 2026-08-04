'use client';

import { AppSidebar, SidebarProvider, useSidebar } from '@/components/AppSidebar';
import { BottomNav } from '@/components/BottomNav';

interface AppShellProps {
  children: React.ReactNode;
}

function AppShellInner({ children }: AppShellProps) {
  const { collapsed } = useSidebar();

  return (
    <div
      className="app-shell"
      data-sidebar-collapsed={collapsed ? 'true' : 'false'}
    >
      <AppSidebar />
      <div className="app-content">{children}</div>
      <BottomNav />
    </div>
  );
}

export function AppShell({ children }: AppShellProps) {
  return (
    <SidebarProvider>
      <AppShellInner>{children}</AppShellInner>
    </SidebarProvider>
  );
}
