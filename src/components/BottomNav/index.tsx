'use client';

import { usePathname } from 'next/navigation';
import { Home, Library, Search } from 'lucide-react';

import { isActivePath } from '@/components/AppSidebar/utils/is-active-path';
import {
  BottomNavMenuButton,
  MobileMenuSheet,
} from '@/components/AppSidebar/components/MobileSidebar';
import { BottomNavItem } from '@/components/BottomNav/components/BottomNavItem';
import { bottomNavItems } from '@/components/BottomNav/utils/nav-items';

const icons = {
  Home,
  Search,
  Library,
};

export function BottomNav() {
  const pathname = usePathname();

  return (
    <>
      <nav
        className="app-bottom-nav fixed inset-x-0 bottom-0 z-[90] border-t border-border bg-background/95 backdrop-blur-xl md:hidden"
        aria-label="Navegação principal"
      >
        <div className="app-bottom-nav-inner flex items-stretch">
          {bottomNavItems.map((item) => (
            <BottomNavItem
              key={item.href}
              href={item.href}
              label={item.label}
              icon={icons[item.iconName]}
              active={isActivePath(pathname, item.href)}
            />
          ))}
          <BottomNavMenuButton />
        </div>
      </nav>
      <MobileMenuSheet />
    </>
  );
}
