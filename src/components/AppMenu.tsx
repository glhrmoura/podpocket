'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Github, Mail, History, Podcast } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

import packageJson from '../../package.json';

const menuItems = [
  { href: '/', label: 'Podcasts', icon: Podcast },
  { href: '/reproduzidos', label: 'Lista de reprodução', icon: History },
];

export function AppMenu() {
  const pathname = usePathname();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Abrir menu">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="flex flex-col gap-0 p-0 w-[280px] sm:max-w-[280px]">
        <SheetHeader
          className="px-6 pb-4 border-b border-border text-left"
          style={{
            paddingTop: 'calc(1.5rem + env(safe-area-inset-top))',
            paddingLeft: 'calc(1.5rem + env(safe-area-inset-left))',
            paddingRight: 'calc(1.5rem + env(safe-area-inset-right))',
          }}
        >
          <SheetTitle className="text-primary">PodPocket</SheetTitle>
        </SheetHeader>
        <nav
          className="flex-1 px-4 py-4 space-y-1"
          style={{
            paddingLeft: 'calc(1rem + env(safe-area-inset-left))',
            paddingRight: 'calc(1rem + env(safe-area-inset-right))',
          }}
        >
          {menuItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
                pathname === href || (href === '/' && pathname.startsWith('/podcast/'))
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-foreground hover:bg-muted'
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>
        <div
          className="mt-auto border-t border-border px-6 py-5 space-y-4"
          style={{
            paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))',
            paddingLeft: 'calc(1.5rem + env(safe-area-inset-left))',
            paddingRight: 'calc(1.5rem + env(safe-area-inset-right))',
          }}
        >
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
              Desenvolvedor
            </p>
            <p className="text-sm font-medium mb-3">{packageJson.author.name}</p>
            <div className="flex flex-col gap-2">
              <a
                href="https://github.com/glhrmoura"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Github className="h-4 w-4" />
                GitHub
              </a>
              <a
                href="mailto:mouraggui@gmail.com"
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Mail className="h-4 w-4" />
                mouraggui@gmail.com
              </a>
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground/50">v{packageJson.version}</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
