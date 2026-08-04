'use client';

import { usePathname } from 'next/navigation';
import { Clock, Home, Library, Search } from 'lucide-react';

import { isActivePath } from '@/components/AppSidebar/utils/isActivePath';
import { BottomNavItem } from '@/components/BottomNav/components/BottomNavItem';
import { bottomNavItems } from '@/components/BottomNav/utils/navItems';

const icons = {
  Home,
  Search,
  Library,
  Clock,
};

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="app-bottom-nav fixed inset-x-0 bottom-0 z-[90] border-t border-border/50 bg-background/95 backdrop-blur-xl md:hidden"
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
      </div>
    </nav>
  );
}
