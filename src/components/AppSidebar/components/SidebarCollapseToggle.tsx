'use client';

import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useSidebar } from '@/components/AppSidebar/context/SidebarContext';

export function SidebarCollapseToggle() {
  const { collapsed, toggleCollapsed } = useSidebar();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggleCollapsed}
      aria-label={collapsed ? 'Expandir menu' : 'Retrair menu'}
      title={collapsed ? 'Expandir' : 'Retrair'}
      className={cn(
        'fixed top-[calc(var(--app-topbar-height)/2)] z-[60] hidden h-8 w-8 -translate-y-1/2 rounded-xl border border-border/60 bg-background text-muted-foreground shadow-sm transition-[left,transform] duration-[0.25s] ease-in-out hover:bg-muted hover:text-foreground md:inline-flex',
        collapsed ? 'translate-x-3' : '-translate-x-1/2'
      )}
      style={{ left: 'var(--sidebar-width)' }}
    >
      {collapsed ? (
        <PanelLeftOpen className="h-4 w-4" />
      ) : (
        <PanelLeftClose className="h-4 w-4" />
      )}
    </Button>
  );
}
