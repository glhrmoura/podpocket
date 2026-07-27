'use client';

import { SidebarPanel } from './components/SidebarPanel';
import { MobileSidebar } from './components/MobileSidebar';

export function AppSidebar() {
  return (
    <aside className="app-sidebar hidden md:flex">
      <SidebarPanel />
    </aside>
  );
}

export { MobileSidebar };
