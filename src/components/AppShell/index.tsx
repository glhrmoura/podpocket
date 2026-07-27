'use client';

import { AppSidebar, SidebarProvider, useSidebar } from '@/components/AppSidebar';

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
