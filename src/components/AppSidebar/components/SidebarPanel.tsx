'use client';

import { cn } from '@/lib/utils';

import { SidebarBrand } from './SidebarBrand';
import { SidebarCollapseToggle } from './SidebarCollapseToggle';
import { SidebarFooter } from './SidebarFooter';
import { SidebarNav } from './SidebarNav';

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
          'border-b border-border/40 pb-5',
          collapsed ? 'flex flex-col items-center gap-3 px-2' : 'px-6',
          showCollapseToggle && !collapsed && 'flex items-center gap-2'
        )}
        style={{
          paddingTop: 'calc(1.5rem + env(safe-area-inset-top))',
          paddingRight: showClosePadding
            ? 'calc(3.5rem + env(safe-area-inset-right))'
            : undefined,
        }}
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
