'use client';

import { cn } from '@/lib/utils';

import { SidebarBrand } from '@/components/AppSidebar/components/SidebarBrand';
import { SidebarCollapseToggle } from '@/components/AppSidebar/components/SidebarCollapseToggle';
import { SidebarFooter } from '@/components/AppSidebar/components/SidebarFooter';
import { SidebarNav } from '@/components/AppSidebar/components/SidebarNav';

interface SidebarPanelProps {
  closeOnNavigate?: boolean;
  showClosePadding?: boolean;
  collapsed?: boolean;
  showCollapseToggle?: boolean;
}

export function SidebarPanel({
  closeOnNavigate = false,
  showClosePadding = false,
  collapsed = false,
  showCollapseToggle = false,
}: SidebarPanelProps) {
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden
        style={{
          background:
            'radial-gradient(ellipse 70% 40% at 0% 0%, hsl(var(--primary) / 0.1), transparent 55%)',
        }}
      />
      <div
        className={cn(
          'app-sidebar-header',
          collapsed
            ? 'h-auto min-h-[var(--app-topbar-height)] flex-col justify-center gap-1 px-2 py-3'
            : 'gap-2 px-6',
          showCollapseToggle && !collapsed && 'justify-between'
        )}
        style={
          showClosePadding
            ? {
                paddingRight: 'calc(3.5rem + env(safe-area-inset-right))',
              }
            : undefined
        }
      >
        <div
          className={cn(
            'min-w-0',
            showCollapseToggle && !collapsed && 'flex-1',
            collapsed && 'flex justify-center'
          )}
        >
          <SidebarBrand
            closeOnNavigate={closeOnNavigate}
            collapsed={collapsed}
          />
        </div>
        {showCollapseToggle ? <SidebarCollapseToggle /> : null}
      </div>
      <SidebarNav closeOnNavigate={closeOnNavigate} collapsed={collapsed} />
      <SidebarFooter collapsed={collapsed} />
    </div>
  );
}
