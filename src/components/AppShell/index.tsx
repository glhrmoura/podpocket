'use client';

import { Suspense } from 'react';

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
      <Suspense fallback={null}>
        <AppSidebar />
      </Suspense>
      <div className="app-content">{children}</div>
      <Suspense fallback={null}>
        <BottomNav />
      </Suspense>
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
