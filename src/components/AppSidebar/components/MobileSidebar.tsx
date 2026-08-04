'use client';

import { Menu, PanelLeft } from 'lucide-react';

import { useSidebar } from '@/components/AppSidebar/context/SidebarContext';
import { SidebarPanel } from '@/components/AppSidebar/components/SidebarPanel';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

export function MobileMenuSheet() {
  const { mobileMenuOpen, setMobileMenuOpen } = useSidebar();

  return (
    <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
      <SheetContent
        side="left"
        className="flex w-[300px] flex-col gap-0 border-r border-border/50 bg-background/95 p-0 shadow-2xl shadow-black/20 backdrop-blur-xl sm:max-w-[300px] md:hidden"
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SidebarPanel closeOnNavigate showClosePadding />
      </SheetContent>
    </Sheet>
  );
}

export function MobileSidebar() {
  const { setMobileMenuOpen } = useSidebar();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label="Abrir menu"
      onClick={() => setMobileMenuOpen(true)}
      className="h-9 w-9 rounded-full text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground md:hidden"
    >
      <PanelLeft className="h-5 w-5" strokeWidth={1.75} />
    </Button>
  );
}

export function BottomNavMenuButton() {
  const { mobileMenuOpen, setMobileMenuOpen } = useSidebar();

  return (
    <button
      type="button"
      aria-label="Menu"
      aria-expanded={mobileMenuOpen}
      onClick={() => setMobileMenuOpen(true)}
      className={cn(
        'flex min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 py-1.5 text-[10px] font-medium leading-tight transition-colors',
        mobileMenuOpen
          ? 'text-primary'
          : 'text-muted-foreground hover:text-foreground'
      )}
    >
      <span
        className={cn(
          'flex h-8 w-8 items-center justify-center rounded-xl transition-colors',
          mobileMenuOpen ? 'bg-primary/15 text-primary' : 'bg-transparent'
        )}
      >
        <Menu className="h-5 w-5" />
      </span>
      <span className="line-clamp-2 max-w-full text-center">Menu</span>
    </button>
  );
}
