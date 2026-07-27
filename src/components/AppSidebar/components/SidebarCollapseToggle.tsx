'use client';

import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

import { Button } from '@/components/ui/button';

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
      className="shrink-0 text-muted-foreground hover:text-foreground"
    >
      {collapsed ? (
        <PanelLeftOpen className="h-4 w-4" />
      ) : (
        <PanelLeftClose className="h-4 w-4" />
      )}
    </Button>
  );
}
