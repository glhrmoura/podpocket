'use client';

import { cn } from '@/lib/utils';

import { SidebarBrand } from '@/components/AppSidebar/components/SidebarBrand';
import { SidebarFooter } from '@/components/AppSidebar/components/SidebarFooter';
import { SidebarNav } from '@/components/AppSidebar/components/SidebarNav';

interface SidebarPanelProps {
  closeOnNavigate?: boolean;
  showClosePadding?: boolean;
  collapsed?: boolean;
}

export function SidebarPanel({
  closeOnNavigate = false,
  showClosePadding = false,
  collapsed = false,
}: SidebarPanelProps) {
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <div
        className={cn(
          'app-sidebar-header',
          collapsed ? 'justify-start pl-2.5 pr-5' : 'px-6'
        )}
        style={
          showClosePadding
            ? {
                paddingRight: 'calc(3.5rem + env(safe-area-inset-right))',
              }
            : undefined
        }
      >
        <div className="min-w-0">
          <SidebarBrand
            closeOnNavigate={closeOnNavigate}
            collapsed={collapsed}
          />
        </div>
      </div>
      <SidebarNav closeOnNavigate={closeOnNavigate} collapsed={collapsed} />
      <SidebarFooter collapsed={collapsed} />
    </div>
  );
}
