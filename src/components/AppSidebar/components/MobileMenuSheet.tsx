'use client';

import { useSidebar } from '@/components/AppSidebar/context/sidebar-context';
import { SidebarPanel } from '@/components/AppSidebar/components/SidebarPanel';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';

export function MobileMenuSheet() {
  const { mobileMenuOpen, setMobileMenuOpen } = useSidebar();

  return (
    <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
      <SheetContent
        side="left"
        className="flex w-[300px] flex-col gap-0 border-r border-border bg-sidebar/95 p-0 backdrop-blur-xl sm:max-w-[300px] md:hidden"
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SidebarPanel closeOnNavigate showClosePadding />
      </SheetContent>
    </Sheet>
  );
}
