'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { History, Podcast } from 'lucide-react';

import { SheetClose } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

import { isActivePath } from '@/components/AppSidebar/utils/isActivePath';
import { menuItems } from '@/components/AppSidebar/utils/menuItems';

const icons = {
  Podcast,
  History,
};

interface SidebarNavProps {
  closeOnNavigate?: boolean;
  collapsed?: boolean;
}

export function SidebarNav({
  closeOnNavigate = false,
  collapsed = false,
}: SidebarNavProps) {
  const pathname = usePathname();

  return (
    <nav className={cn('flex-1 py-5', collapsed ? 'px-2' : 'px-3')}>
      {!collapsed ? (
        <p className="mb-3 px-3 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground/70">
          Navegação
        </p>
      ) : null}
      <div className="space-y-1">
        {menuItems.map(({ href, label, iconName }) => {
          const Icon = icons[iconName];
          const active = isActivePath(pathname, href);
          const link = (
            <Link
              href={href}
              title={label}
              aria-label={label}
              className={cn(
                'group relative flex items-center rounded-xl text-sm transition-all duration-200',
                collapsed
                  ? 'justify-center p-0'
                  : 'gap-3 px-3 py-3',
                active
                  ? 'bg-primary/10 font-medium text-primary shadow-sm shadow-primary/5'
                  : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
              )}
            >
              {active && !collapsed ? (
                <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-primary" />
              ) : null}
              {collapsed ? (
                <span className="flex h-9 w-9 items-center justify-center">
                  <Icon className="h-5 w-5" />
                </span>
              ) : (
                <span
                  className={cn(
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors',
                    active
                      ? 'bg-primary/15 text-primary'
                      : 'bg-muted/50 text-muted-foreground group-hover:bg-muted group-hover:text-foreground'
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
              )}
              {!collapsed ? <span className="truncate">{label}</span> : null}
            </Link>
          );

          if (closeOnNavigate) {
            return (
              <SheetClose asChild key={href}>
                {link}
              </SheetClose>
            );
          }

          return <div key={href}>{link}</div>;
        })}
      </div>
    </nav>
  );
}
