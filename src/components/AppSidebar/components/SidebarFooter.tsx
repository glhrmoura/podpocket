'use client';

import { Github, Mail } from 'lucide-react';

import { cn } from '@/lib/utils';

import packageJson from '../../../../package.json';

interface SidebarFooterProps {
  collapsed?: boolean;
}

export function SidebarFooter({ collapsed = false }: SidebarFooterProps) {
  return (
    <div
      className={cn(
        'mt-auto border-t border-border/40 pt-5',
        collapsed ? 'px-2' : 'px-4'
      )}
      style={{
        paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))',
      }}
    >
      {collapsed ? (
        <div className="flex flex-col items-center gap-1">
          <a
            href="https://github.com/glhrmoura"
            target="_blank"
            rel="noreferrer"
            title="GitHub"
            aria-label="GitHub"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
          >
            <Github className="h-4 w-4" />
          </a>
          <a
            href="mailto:mouraggui@gmail.com"
            title="mouraggui@gmail.com"
            aria-label="Enviar e-mail"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
          >
            <Mail className="h-4 w-4" />
          </a>
        </div>
      ) : (
        <>
          <div className="rounded-3xl border border-border/50 bg-muted/30 p-4">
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
                className="flex items-center gap-2.5 rounded-xl px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-background/60 hover:text-foreground"
              >
                <Github className="h-4 w-4 shrink-0" />
                GitHub
              </a>
              <a
                href="mailto:mouraggui@gmail.com"
                className="flex items-center gap-2.5 rounded-xl px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-background/60 hover:text-foreground"
              >
                <Mail className="h-4 w-4 shrink-0" />
                <span className="truncate">mouraggui@gmail.com</span>
              </a>
            </div>
          </div>
          <p className="mt-3 px-1 text-[10px] tracking-wide text-muted-foreground/45">
            v{packageJson.version}
          </p>
        </>
      )}
    </div>
  );
}
