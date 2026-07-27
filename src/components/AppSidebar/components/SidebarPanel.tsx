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
          collapsed ? 'justify-center px-2' : 'px-6'
        )}
        style={
          showClosePadding
            ? {
                height:
                  'calc(var(--app-topbar-height) + env(safe-area-inset-top))',
                paddingTop: 'env(safe-area-inset-top)',
                paddingLeft: 'calc(1.5rem + env(safe-area-inset-left))',
                paddingRight: 'calc(3.5rem + env(safe-area-inset-right))',
              }
            : undefined
        }
      >
        <div
          className={cn('min-w-0', collapsed && 'flex w-full justify-center')}
        >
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
