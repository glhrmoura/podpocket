'use client';

import { AppSidebar } from '@/components/AppSidebar';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="app-shell">
      <AppSidebar />
      <div className="app-content">{children}</div>
    </div>
  );
}
