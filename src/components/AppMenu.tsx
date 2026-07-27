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
  SheetClose,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

import packageJson from '../../package.json';

const menuItems = [
  { href: '/', label: 'Podcasts', icon: Podcast },
  { href: '/reproduzidos', label: 'Lista de reprodução', icon: History },
];

function isActivePath(pathname: string, href: string) {
  return pathname === href || (href === '/' && pathname.startsWith('/podcast/'));
}

export function AppMenu() {
  const pathname = usePathname();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Abrir menu">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="flex w-[300px] flex-col gap-0 border-r border-border/50 bg-background/95 p-0 shadow-2xl shadow-black/20 backdrop-blur-xl sm:max-w-[300px]"
      >
        <div
          className="pointer-events-none absolute inset-0 -z-10"
          aria-hidden
          style={{
            background:
              'radial-gradient(ellipse 70% 40% at 0% 0%, hsl(var(--primary) / 0.1), transparent 55%)',
          }}
        />
        <SheetHeader
          className="space-y-0 border-b border-border/40 px-6 pb-5 text-left"
          style={{
            paddingTop: 'calc(1.5rem + env(safe-area-inset-top))',
            paddingLeft: 'calc(1.5rem + env(safe-area-inset-left))',
            paddingRight: 'calc(3.5rem + env(safe-area-inset-right))',
          }}
        >
          <SheetTitle className="flex items-center gap-2.5 text-left">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
              <svg
                className="h-5 w-5 text-primary"
                width="370"
                height="370"
                viewBox="0 0 370 370"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden
              >
                <path
                  d="M185.125 203.729V351.396"
                  stroke="currentColor"
                  strokeWidth="36.9167"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M67.7301 302.666C44.4764 279.441 28.634 249.841 22.2073 217.61C15.7805 185.38 19.0583 151.967 31.6258 121.599C44.1933 91.232 65.4859 65.2747 92.8095 47.0115C120.133 28.7483 152.26 19 185.125 19C217.99 19 250.117 28.7483 277.441 47.0115C304.764 65.2747 326.057 91.232 338.624 121.599C351.192 151.967 354.47 185.38 348.043 217.61C341.616 249.841 325.774 279.441 302.52 302.666"
                  stroke="currentColor"
                  strokeWidth="36.9167"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M250.468 250.614C263.351 237.697 272.118 221.252 275.66 203.356C279.203 185.459 277.361 166.914 270.369 150.064C263.377 133.213 251.548 118.813 236.375 108.682C221.203 98.5515 203.369 93.1445 185.125 93.1445C166.881 93.1445 149.047 98.5515 133.875 108.682C118.703 118.813 106.873 133.213 99.881 150.064C92.8889 166.914 91.0476 185.459 94.5897 203.356C98.1319 221.252 106.899 237.697 119.783 250.614"
                  stroke="currentColor"
                  strokeWidth="36.9167"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="text-xl font-bold tracking-tight text-primary">
              PodPocket
            </span>
          </SheetTitle>
        </SheetHeader>

        <nav
          className="flex-1 px-3 py-5"
          style={{
            paddingLeft: 'calc(0.75rem + env(safe-area-inset-left))',
            paddingRight: 'calc(0.75rem + env(safe-area-inset-right))',
          }}
        >
          <p className="mb-3 px-3 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground/70">
            Navegação
          </p>
          <div className="space-y-1">
            {menuItems.map(({ href, label, icon: Icon }) => {
              const active = isActivePath(pathname, href);

              return (
                <SheetClose asChild key={href}>
                  <Link
                    href={href}
                    className={cn(
                      'group relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-all duration-200',
                      active
                        ? 'bg-primary/10 font-medium text-primary shadow-sm shadow-primary/5'
                        : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                    )}
                  >
                    {active ? (
                      <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-primary" />
                    ) : null}
                    <span
                      className={cn(
                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors',
                        active
                          ? 'bg-primary/15 text-primary'
                          : 'bg-muted/50 text-muted-foreground group-hover:bg-muted group-hover:text-foreground'
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="truncate">{label}</span>
                  </Link>
                </SheetClose>
              );
            })}
          </div>
        </nav>

        <div
          className="mt-auto border-t border-border/40 px-4 pt-5"
          style={{
            paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))',
            paddingLeft: 'calc(1rem + env(safe-area-inset-left))',
            paddingRight: 'calc(1rem + env(safe-area-inset-right))',
          }}
        >
          <div className="rounded-2xl border border-border/50 bg-muted/30 p-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground/70">
              Desenvolvedor
            </p>
            <p className="mt-2 text-sm font-semibold tracking-tight">
              {packageJson.author.name}
            </p>
            <div className="mt-3 flex flex-col gap-1">
              <a
                href="https://github.com/glhrmoura"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-background/60 hover:text-foreground"
              >
                <Github className="h-4 w-4 shrink-0" />
                GitHub
              </a>
              <a
                href="mailto:mouraggui@gmail.com"
                className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-background/60 hover:text-foreground"
              >
                <Mail className="h-4 w-4 shrink-0" />
                <span className="truncate">mouraggui@gmail.com</span>
              </a>
            </div>
          </div>
          <p className="mt-3 px-1 text-[10px] tracking-wide text-muted-foreground/45">
            v{packageJson.version}
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
