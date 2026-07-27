'use client';

import { Menu } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

import { SidebarPanel } from '@/components/AppSidebar/components/SidebarPanel';

export function MobileSidebar() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Abrir menu" className="h-9 w-9 md:hidden">
          <Menu className="h-4 w-4" />
        </Button>
      </SheetTrigger>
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
